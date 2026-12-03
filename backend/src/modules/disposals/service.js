import { pool } from '../../config/database.js';
import { withTx } from '../../core/tx.js';
import { AppError } from '../../core/errors.js';
import { nextCode } from '../../core/codes.js';
import { formatDateVN, formatDateTimeVN } from '../../core/time.js';
import { getSettings } from '../../core/settings.js';
import { isDemoMode } from '../../core/demo.js';
import { notifyUsers, notifyRole, notifyDepartmentHead, departmentHeads } from '../../core/notify.js';
import { certificateOf } from '../certificates/service.js';
import { exportTable } from '../../core/exporter.js';
import { BATCH_STATUS_VN } from '../../core/labels.js';
import * as repo from './repo.js';

const PAGE_SIZE = 20;
const flag = (v) => Boolean(Number(v));
const sameId = (a, b) => String(a) === String(b);
const parseJson = (v) => (typeof v === 'string' ? JSON.parse(v) : v);
const DRAFT_REMOVE_REASON = 'Bỏ khỏi đợt khi lập nháp';
// Về Nháp thì xóa kết quả phê duyệt cũ: gửi lại phải được phê duyệt lại
const RESET_APPROVAL = { approver_id: null, approved_at: null, approval_comment: null, scheduled_at: null };

// Dạng gọn của đợt cho danh sách
function summary(b) {
  return {
    code: b.code, status: b.status, department: b.department_code, reason: b.reason, recordCount: Number(b.included_count),
    createdBy: b.created_by_email, createdAt: b.created_at, submittedAt: b.submitted_at, scheduledAt: b.scheduled_at,
    lastReturnReason: b.last_return_reason,
  };
}

// Chi tiết đợt (BM05, BM12): danh mục hồ sơ, hồ sơ bị rút kèm lý do, lịch sử xét duyệt
async function detail(conn, code) {
  const b = await repo.findBatch(conn, code);
  const items = await repo.batchItems(conn, b.id);
  const history = await repo.batchHistory(conn, code);
  const cert = b.status === 'COMPLETED' ? await certificateOf(conn, b.id) : null;
  const item = (x) => ({
    code: x.code, title: x.title, recordStatus: x.record_status, documentType: { code: x.type_code, name: x.type_name },
    label: { code: x.label_code, versionNo: x.version_no }, documentDate: x.document_date, expiryDate: x.expiry_date,
    isOnHold: flag(x.is_on_hold), itemStatus: x.item_status, reason: x.withdraw_reason,
  });
  return {
    ...summary(b), departmentName: b.department_name, cancelReason: b.cancel_reason,
    approval: b.approver_id ? { approver: b.approver_email, approvedAt: b.approved_at, comment: b.approval_comment } : null,
    startedAt: b.started_at, completedAt: b.completed_at,
    certificate: cert ? { no: cert.certificate_no, issuedAt: cert.issued_at, sha256: cert.pdf_sha256 } : null,
    records: items.filter((x) => x.item_status === 'INCLUDED' || x.item_status === 'DISPOSED').map((x) => ({
      ...item(x), attemptCount: x.attempt_count, lastError: x.last_error, disposedAt: x.disposed_at })),
    removed: items.filter((x) => x.item_status === 'WITHDRAWN').map(item),
    history: history.map((h) => ({ seq: Number(h.seq), at: h.occurred_at, action: h.action, result: h.result, by: h.actor_email, details: parseJson(h.details) })),
  };
}

// Xem được đợt: phạm vi ALL hoặc cùng phòng ban
function requireVisible(user, scope, b) {
  if (!b || !(scope === 'ALL' || sameId(b.department_id, user.departmentId))) throw AppError.notFound('Không tìm thấy đợt hủy');
}

// Khóa đợt do chính Trưởng phòng lập, đang Nháp
async function lockOwnDraft(conn, user, code) {
  const b = await repo.findBatch(conn, code, { forUpdate: true });
  if (!b) throw AppError.notFound('Không tìm thấy đợt hủy');
  if (!sameId(b.created_by, user.id)) throw new AppError(403, 'NOT_BATCH_OWNER', 'Chỉ người lập đợt được thao tác');
  if (b.status !== 'DRAFT') throw AppError.conflict('Chỉ thao tác được khi đợt ở trạng thái Nháp');
  return b;
}

// Lý do một hồ sơ không vào được đợt; null = được
function entryProblem(r, departmentId, batchCode) {
  if (!sameId(r.department_id, departmentId)) return 'Hồ sơ không thuộc phòng ban của đợt';
  if (r.status !== 'EXPIRED') return 'Hồ sơ không ở trạng thái Hết hạn';
  if (flag(r.is_on_hold)) return 'Hồ sơ đang bị phong tỏa';
  if (flag(r.pending_extension)) return 'Hồ sơ có đề xuất gia hạn đang chờ duyệt';
  if (!flag(r.is_disposal_eligible)) return 'Hồ sơ chưa có dấu Đủ điều kiện hủy';
  if (r.open_batch && r.open_batch !== batchCode) return `Hồ sơ đang nằm trong đợt ${r.open_batch}`;
  return null;
}

// Khóa và kiểm tra danh sách hồ sơ đưa vào đợt; có hồ sơ sai thì báo lỗi theo từng mã
async function checkEntries(conn, codes, departmentId, batchCode) {
  const rows = await repo.lockCandidates(conn, codes);
  const found = new Map(rows.map((r) => [r.code, r]));
  const problems = codes.map((c) => {
    const r = found.get(c);
    const msg = r ? entryProblem(r, departmentId, batchCode) : 'Không tìm thấy hồ sơ';
    return msg && { field: c, message: msg };
  }).filter(Boolean);
  if (problems.length) throw AppError.unprocessable('Có hồ sơ không hợp lệ; chỉnh sửa lại đợt', problems);
  return rows;
}

// ---------- Trưởng phòng lập đợt cho phòng mình ----------

// Lập đợt hủy Nháp cho phòng của người lập (BM05)
export async function createBatch(actor, user, { reason, recordCodes }) {
  const code = await withTx(actor, async ({ conn, audit }) => {
    const [[d]] = await conn.query('SELECT id, code FROM departments WHERE id = ?', [user.departmentId]);
    const rows = await checkEntries(conn, recordCodes, d.id, null);
    const c = await nextCode(conn, 'DISPOSAL_BATCH', { departmentCode: d.code });
    const id = await repo.insertBatch(conn, { code: c, departmentId: d.id, reason, createdBy: user.id });
    await repo.includeRecords(conn, id, rows.map((r) => r.id));
    await audit({ action: 'DISPOSAL_BATCH_CREATE', objectType: 'DISPOSAL_BATCH', objectCode: c, details: { department: d.code, records: recordCodes } });
    return c;
  });
  return detail(pool, code);
}

// Sửa đợt Nháp: lý do, thêm / bớt hồ sơ (bớt = rút kèm lý do vì không được xóa dòng)
export async function updateBatch(actor, user, code, { reason, addRecordCodes = [], removeRecordCodes = [], removeReason }) {
  await withTx(actor, async ({ conn, audit }) => {
    const b = await lockOwnDraft(conn, user, code);
    const items = await repo.batchItems(conn, b.id, { forUpdate: true });
    const included = new Map(items.filter((x) => x.item_status === 'INCLUDED').map((x) => [x.code, x]));
    const both = addRecordCodes.filter((c) => removeRecordCodes.includes(c));
    if (both.length) throw AppError.unprocessable('Một hồ sơ vừa thêm vừa bớt', both.map((c) => ({ field: c, message: 'Chọn thêm hoặc bớt' })));
    const missing = removeRecordCodes.filter((c) => !included.has(c));
    if (missing.length) throw AppError.unprocessable('Có hồ sơ không nằm trong đợt', missing.map((c) => ({ field: c, message: 'Hồ sơ không nằm trong đợt' })));
    const toAdd = addRecordCodes.filter((c) => !included.has(c));
    const rows = await checkEntries(conn, toAdd, b.department_id, b.code);
    if (included.size - removeRecordCodes.length + rows.length < 1) throw AppError.conflict('Đợt phải còn ít nhất 1 hồ sơ; muốn bỏ đợt thì dùng Hủy bỏ đợt');
    if (reason) await repo.updateBatch(conn, b.id, { reason });
    await repo.setItemStatus(conn, b.id, removeRecordCodes.map((c) => included.get(c).record_id), 'WITHDRAWN', removeReason ?? DRAFT_REMOVE_REASON);
    await repo.includeRecords(conn, b.id, rows.map((r) => r.id));
    await audit({ action: 'DISPOSAL_BATCH_UPDATE', objectType: 'DISPOSAL_BATCH', objectCode: code,
      details: { reasonChanged: Boolean(reason), added: toAdd, removed: removeRecordCodes, removeReason: removeRecordCodes.length ? removeReason ?? DRAFT_REMOVE_REASON : null } });
  });
  return detail(pool, code);
}

// Hủy bỏ đợt Nháp (trạng thái cuối); hồ sơ giữ Hết hạn và dấu Đủ điều kiện hủy
export async function cancelBatch(actor, user, code, { reason }) {
  await withTx(actor, async ({ conn, audit }) => {
    const b = await lockOwnDraft(conn, user, code);
    const items = await repo.batchItems(conn, b.id, { forUpdate: true });
    await repo.setItemStatus(conn, b.id, items.filter((x) => x.item_status === 'INCLUDED').map((x) => x.record_id), 'WITHDRAWN', `Đợt bị hủy bỏ: ${reason}`.slice(0, 500));
    await repo.updateBatch(conn, b.id, { status: 'CANCELLED', cancel_reason: reason });
    await audit({ action: 'DISPOSAL_BATCH_CANCEL', objectType: 'DISPOSAL_BATCH', objectCode: code, details: { reason } });
  });
  return detail(pool, code);
}

// Gửi đợt cho Giám đốc phê duyệt: kiểm tra lại từng hồ sơ, hồ sơ sang Chờ duyệt hủy, khóa danh mục
export async function submitBatch(actor, user, code) {
  await withTx(actor, async ({ conn, audit }) => {
    const b = await lockOwnDraft(conn, user, code);
    const items = (await repo.batchItems(conn, b.id, { forUpdate: true })).filter((x) => x.item_status === 'INCLUDED');
    if (!items.length) throw AppError.conflict('Đợt chưa có hồ sơ');
    const rows = await checkEntries(conn, items.map((x) => x.code), b.department_id, b.code);
    await repo.setRecordsStatus(conn, rows.map((r) => r.id), 'PENDING_DISPOSAL');
    await repo.updateBatch(conn, b.id, { status: 'PENDING_APPROVAL', submitted_at: 'NOW' });
    await audit({ action: 'DISPOSAL_BATCH_SUBMIT', objectType: 'DISPOSAL_BATCH', objectCode: code, details: { records: rows.map((r) => r.code) } });
    for (const r of rows) await audit({ action: 'RECORD_DISPOSAL_SUBMIT', objectType: 'RECORD', objectCode: r.code, details: { batch: code } });
    await notifyRole(conn, 'DIRECTOR', { type: 'ACTION_REQUIRED', objectType: 'DISPOSAL_BATCH', objectCode: code,
      message: `Đợt hủy ${code} (${rows.length} hồ sơ) chờ phê duyệt` });
  });
  return detail(pool, code);
}

// Đưa đợt về Nháp (trả lại / thu hồi): hồ sơ Chờ duyệt hủy → Hết hạn, xóa kết quả phê duyệt cũ
async function backToDraft(conn, audit, b, { action, reason, extra = {} }) {
  const items = (await repo.batchItems(conn, b.id, { forUpdate: true })).filter((x) => x.item_status === 'INCLUDED');
  await repo.setRecordsStatus(conn, items.filter((x) => x.record_status === 'PENDING_DISPOSAL').map((x) => x.record_id), 'EXPIRED');
  await repo.updateBatch(conn, b.id, { status: 'DRAFT', last_return_reason: reason, ...RESET_APPROVAL, ...extra });
  await audit({ action, objectType: 'DISPOSAL_BATCH', objectCode: b.code, details: { reason, fromStatus: b.status } });
  for (const x of items) await audit({ action: 'RECORD_DISPOSAL_RETURN', objectType: 'RECORD', objectCode: x.code, details: { batch: b.code } });
}

// ---------- Giám đốc phê duyệt, trả lại, thu hồi ----------

// Khóa đợt cho Giám đốc ở trạng thái cho trước; người phê duyệt khác người lập đợt
async function lockDirector(conn, user, code, status) {
  const b = await repo.findBatch(conn, code, { forUpdate: true });
  if (!b) throw AppError.notFound('Không tìm thấy đợt hủy');
  if (sameId(b.created_by, user.id)) throw new AppError(403, 'SEPARATION_OF_DUTIES', 'Người phê duyệt phải khác người lập đợt');
  if (b.status !== status) throw AppError.conflict(status === 'APPROVED' ? 'Chỉ thu hồi được đợt Đã phê duyệt' : 'Đợt không ở trạng thái Chờ phê duyệt');
  return b;
}

// Báo người lập đợt và Trưởng phòng hiện tại của phòng (không gửi trùng nếu là một người)
async function notifyCreatorAndHead(conn, b, payload) {
  await notifyUsers(conn, [b.created_by], payload);
  const head = (await departmentHeads(conn, [b.department_id])).get(String(b.department_id));
  if (head !== String(b.created_by)) await notifyDepartmentHead(conn, b.department_id, payload);
}

// Phê duyệt đợt: thời điểm hủy dự kiến = lúc duyệt + DISPOSAL_WAIT_DAYS ngày (chế độ demo: + DISPOSAL_WAIT_SECONDS giây)
export async function approveBatch(actor, user, code, { comment }) {
  await withTx(actor, async ({ conn, audit }) => {
    const b = await lockDirector(conn, user, code, 'PENDING_APPROVAL');
    const demo = await isDemoMode(conn);
    const { DISPOSAL_WAIT_DAYS, DISPOSAL_WAIT_SECONDS } = await getSettings(conn, ['DISPOSAL_WAIT_DAYS', 'DISPOSAL_WAIT_SECONDS']);
    await conn.query(
      `UPDATE disposal_batches SET status = 'APPROVED', approver_id = ?, approved_at = UTC_TIMESTAMP(3), approval_comment = ?,
         scheduled_at = UTC_TIMESTAMP(3) + INTERVAL ? ${demo ? 'SECOND' : 'DAY'} WHERE id = ?`,
      [user.id, comment ?? null, demo ? DISPOSAL_WAIT_SECONDS : DISPOSAL_WAIT_DAYS, b.id]);
    const [[{ scheduled_at: at }]] = await conn.query('SELECT scheduled_at FROM disposal_batches WHERE id = ?', [b.id]);
    await audit({ action: 'DISPOSAL_BATCH_APPROVE', objectType: 'DISPOSAL_BATCH', objectCode: code,
      details: { comment: comment ?? null, scheduledAt: at, ...(demo ? { waitSeconds: DISPOSAL_WAIT_SECONDS, demoMode: true } : { waitDays: DISPOSAL_WAIT_DAYS }) } });
    const vn = new Date(new Date(at).getTime() + 7 * 3600_000).toISOString();
    await notifyCreatorAndHead(conn, b, { type: 'REVIEW_RESULT', objectType: 'DISPOSAL_BATCH', objectCode: code,
      message: `Đợt hủy ${code} đã được phê duyệt; dự kiến thực hiện hủy ${vn.slice(11, 16)} ngày ${formatDateVN(vn.slice(0, 10))}` });
  });
  return detail(pool, code);
}

// Trả lại đợt: về Nháp kèm lý do, gửi lại thì phải được phê duyệt lại
export async function returnBatch(actor, user, code, { reason }) {
  await withTx(actor, async ({ conn, audit }) => {
    const b = await lockDirector(conn, user, code, 'PENDING_APPROVAL');
    await backToDraft(conn, audit, b, { action: 'DISPOSAL_BATCH_RETURN', reason });
    await notifyCreatorAndHead(conn, b, { type: 'REVIEW_RESULT', objectType: 'DISPOSAL_BATCH', objectCode: code,
      message: `Đợt hủy ${code} bị Giám đốc trả lại: ${reason}` });
  });
  return detail(pool, code);
}

// Thu hồi quyết định hủy (BM17): chỉ khi hệ thống chưa bắt đầu hủy
export async function revokeBatch(actor, user, code, { reason }) {
  await withTx(actor, async ({ conn, audit }) => {
    const b = await lockDirector(conn, user, code, 'APPROVED');
    if (b.started_at) throw AppError.conflict('Hệ thống đã bắt đầu thực hiện hủy; không thu hồi được');
    await backToDraft(conn, audit, b, { action: 'DISPOSAL_BATCH_REVOKE', reason });
    await notifyCreatorAndHead(conn, b, { type: 'REVIEW_RESULT', objectType: 'DISPOSAL_BATCH', objectCode: code,
      message: `Giám đốc thu hồi quyết định hủy đợt ${code}: ${reason}` });
  });
  return detail(pool, code);
}

// ---------- Xem ----------

// Theo dõi đợt hủy theo phạm vi (Trưởng phòng: phòng mình; Giám đốc: tất cả)
export async function listBatches(user, scope, q) {
  const { total, rows } = await repo.listBatches(pool, q, { departmentId: scope === 'ALL' ? null : user.departmentId, page: q.page, pageSize: PAGE_SIZE });
  return { page: q.page, pageSize: PAGE_SIZE, total, items: rows.map(summary) };
}

// Chi tiết một đợt trong phạm vi
export async function getBatch(user, scope, code) {
  requireVisible(user, scope, await repo.findBatch(pool, code));
  return detail(pool, code);
}

// ---------- Phong tỏa rút hồ sơ khỏi đợt (5.4 CN11) ----------

// Rút hồ sơ vừa bị phong tỏa khỏi đợt chưa kết thúc; đợt hết hồ sơ thì về Nháp (trừ đợt đã bắt đầu hủy)
export async function withdrawForHold(conn, audit, recordIds, holdCode) {
  const rows = await repo.openBatchesOf(conn, recordIds);
  const reason = `Rút do phong tỏa theo lệnh ${holdCode}`;
  const batches = new Map();
  for (const r of rows) {
    await repo.setItemStatus(conn, r.id, [r.record_id], 'WITHDRAWN', reason);
    if (r.record_status === 'PENDING_DISPOSAL') await repo.setRecordsStatus(conn, [r.record_id], 'EXPIRED');
    await audit({ action: 'RECORD_DISPOSAL_WITHDRAW', objectType: 'RECORD', objectCode: r.record_code, details: { batch: r.code, hold: holdCode } });
    batches.set(r.id, [...(batches.get(r.id) ?? []), r]);
  }
  for (const [id, list] of batches) {
    const b = list[0];
    const [[{ n }]] = await conn.query("SELECT COUNT(*) AS n FROM disposal_batch_records WHERE batch_id = ? AND item_status = 'INCLUDED'", [id]);
    const empty = Number(n) === 0;
    const toDraft = empty && b.status !== 'DRAFT' && !b.started_at;
    if (toDraft) await repo.updateBatch(conn, id, { status: 'DRAFT', last_return_reason: 'Mọi hồ sơ trong đợt bị rút do phong tỏa', ...RESET_APPROVAL });
    await audit({ action: 'DISPOSAL_BATCH_WITHDRAW', objectType: 'DISPOSAL_BATCH', objectCode: b.code,
      details: { records: list.map((x) => x.record_code), hold: holdCode, backToDraft: toDraft } });
    await notifyCreatorAndHead(conn, b, { type: 'SYSTEM_CHANGE', objectType: 'DISPOSAL_BATCH', objectCode: b.code,
      message: `Đợt hủy ${b.code}: rút ${list.length} hồ sơ do phong tỏa ${holdCode}${toDraft ? '; đợt không còn hồ sơ nên về Nháp' : ''}` });
  }
}

// Xuất danh mục hồ sơ đề nghị hủy BM05 của một đợt trong phạm vi ra XLSX / PDF; không chứa nội dung file; ghi nhật ký
export async function exportBatch(actor, user, scope, code, format) {
  const b = await repo.findBatch(pool, code);
  requireVisible(user, scope, b);
  const items = (await repo.batchItems(pool, b.id)).filter((x) => x.item_status === 'INCLUDED' || x.item_status === 'DISPOSED');
  const [sizes] = items.length ? await pool.query(
    `SELECT f.record_id, COUNT(*) AS n, SUM(v.size_bytes) AS bytes FROM files f
     JOIN file_versions v ON v.file_id = f.id AND v.version_no = (SELECT MAX(v2.version_no) FROM file_versions v2 WHERE v2.file_id = f.id)
     WHERE f.record_id IN (?) AND f.is_active GROUP BY f.record_id`, [items.map((x) => x.record_id)]) : [[]];
  const sizeOf = new Map(sizes.map((r) => [String(r.record_id), r]));
  const out = await exportTable(format, {
    title: 'PHIẾU ĐỀ XUẤT HỦY VÀ DANH MỤC HỒ SƠ (BM05)',
    meta: [['Mã đợt hủy', b.code], ['Phòng ban', `${b.department_name} (${b.department_code})`], ['Lý do đề xuất hủy', b.reason],
      ['Người lập, ngày lập', `${b.created_by_name} (${b.created_by_email}) – ${formatDateTimeVN(b.created_at)}`],
      ['Trạng thái đợt', BATCH_STATUS_VN[b.status]], ['Số hồ sơ trong đợt', items.length]],
    columns: [
      { header: 'STT', key: 'no', width: 6, pdfWidth: 25 }, { header: 'Mã hồ sơ', key: 'code', width: 24, pdfWidth: 95 },
      { header: 'Tiêu đề', key: 'title', width: 40 }, { header: 'Loại tài liệu', key: 'type', width: 24, pdfWidth: 90 },
      { header: 'Nhãn', key: 'label', width: 14, pdfWidth: 55 }, { header: 'Ngày tài liệu', key: 'documentDate', width: 14, pdfWidth: 55 },
      { header: 'Ngày hết hạn', key: 'expiryDate', width: 14, pdfWidth: 55 }, { header: 'Số file', key: 'files', width: 8, pdfWidth: 35 },
      { header: 'Tổng dung lượng (byte)', key: 'bytes', width: 18, pdfWidth: 70 },
    ],
    rows: items.map((x, i) => {
      const sz = sizeOf.get(String(x.record_id));
      return { no: i + 1, code: x.code, title: x.title, type: x.type_name, label: `${x.label_code} v${x.version_no}`,
        documentDate: formatDateVN(x.document_date), expiryDate: formatDateVN(x.expiry_date), files: Number(sz?.n ?? 0), bytes: Number(sz?.bytes ?? 0) };
    }),
  });
  await withTx(actor, ({ audit }) => audit({ action: 'DISPOSAL_BATCH_EXPORT', objectType: 'DISPOSAL_BATCH', objectCode: code, details: { format, rows: items.length } }));
  return out;
}
