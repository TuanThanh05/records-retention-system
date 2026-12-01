import path from 'node:path';
import { mkdir, open, readFile } from 'node:fs/promises';
import { pool } from '../config/database.js';
import { env } from '../config/env.js';
import { withTx, SYSTEM_ACTOR } from '../core/tx.js';
import { runJob } from './runner.js';

export const ANCHOR_FILE = path.resolve(env.ANCHOR_DIR, 'audit-anchors.log');

// Ghi thêm một dòng điểm neo (seq, hash) vào tệp chỉ ghi thêm ngoài CSDL, ép ghi xuống đĩa
async function appendLine(entry) {
  await mkdir(path.dirname(ANCHOR_FILE), { recursive: true });
  const fh = await open(ANCHOR_FILE, 'a', 0o640);
  try {
    await fh.appendFile(`${JSON.stringify(entry)}\n`);
    await fh.sync();
  } finally {
    await fh.close();
  }
}

// Tác vụ điểm neo: lấy đầu chuỗi (hoặc giá trị vừa kiểm tra toàn vẹn) ghi ra tệp neo, ghi nhật ký AUDIT_ANCHOR
export function runAuditAnchor({ runType = 'SCHEDULED', triggeredBy = null, source = 'SCHEDULED', point = null } = {}) {
  return runJob('AUDIT_ANCHOR', { runType, triggeredBy }, async () => {
    let p = point;
    if (!p) {
      const [[head]] = await pool.query('SELECT last_seq, last_hash FROM audit_chain_head WHERE id = 1');
      p = { seq: Number(head.last_seq), hash: head.last_hash };
    }
    const entry = { seq: p.seq, hash: p.hash, at: new Date().toISOString(), source };
    await appendLine(entry);
    await withTx(SYSTEM_ACTOR, ({ audit }) => audit({ action: 'AUDIT_ANCHOR', objectType: 'AUDIT_LOG', objectCode: String(entry.seq),
      details: { seq: entry.seq, hash: entry.hash, source } }));
    return { processed: 1, errors: 0, note: `Neo bản ghi số ${entry.seq}` };
  });
}

// Đọc toàn bộ tệp neo; dòng không đọc được giữ lại với cờ invalid để báo khi đối chiếu
export async function readAnchors() {
  let text;
  try {
    text = await readFile(ANCHOR_FILE, 'utf8');
  } catch (err) {
    if (err.code === 'ENOENT') return null;
    throw err;
  }
  return text.split('\n').filter((l) => l.trim()).map((l, i) => {
    try {
      const a = JSON.parse(l);
      if (!Number.isInteger(a.seq) || a.seq < 0 || !/^[0-9a-f]{64}$/.test(a.hash)) throw new Error('bad');
      return { line: i + 1, seq: a.seq, hash: a.hash, at: a.at ?? null, source: a.source ?? null };
    } catch {
      return { line: i + 1, invalid: true };
    }
  });
}
