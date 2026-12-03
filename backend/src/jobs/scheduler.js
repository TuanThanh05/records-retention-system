import { pool } from '../config/database.js';
import { getSettings } from '../core/settings.js';
import { todayVN, timeVN } from '../core/time.js';
import { logger } from '../core/logger.js';
import { runExpiryScan, hasDueDemoRecords, DEMO_NOTE } from './expiryScan.js';
import { isDemoMode } from '../core/demo.js';
import { runDisposalExecution, hasDueBatches } from './disposalExecution.js';
import { runBackup } from './backup.js';
import { runAuditAnchor } from './auditAnchor.js';
import { env } from '../config/env.js';

// Tác vụ hằng ngày theo JOB_RUN_TIME; sao lưu chỉ chạy khi đã cấu hình khóa và tài khoản sao lưu
const JOBS = { EXPIRY_SCAN: runExpiryScan, ...(env.backupEnabled && { BACKUP: runBackup }) };

// Hôm nay (giờ VN) tác vụ đã chạy theo lịch chưa (bỏ qua lần SKIPPED và lần quét do chế độ demo gọi)
async function ranToday(jobName) {
  const [[row]] = await pool.query(
    `SELECT COUNT(*) AS n FROM job_runs WHERE job_name = ? AND run_type = 'SCHEDULED' AND result <> 'SKIPPED'
       AND (note IS NULL OR note NOT LIKE ?) AND started_at >= TIMESTAMP(?) - INTERVAL 7 HOUR`, [jobName, `${DEMO_NOTE}%`, todayVN()]);
  return Number(row.n) > 0;
}

// Lần chạy thực hiện hủy gần đây (15 phút) có lỗi không: có thì chờ, tránh thử lại liên tục mỗi phút
async function failedRecently() {
  const [[row]] = await pool.query(
    `SELECT COUNT(*) AS n FROM job_runs WHERE job_name = 'DISPOSAL_EXECUTION' AND result IN ('PARTIAL','FAILED')
       AND started_at >= UTC_TIMESTAMP(3) - INTERVAL 15 MINUTE`);
  return Number(row.n) > 0;
}

// Giờ neo nhật ký hằng ngày (giờ Việt Nam)
export const ANCHOR_TIME = '23:55';

// Mỗi phút: có đợt đến giờ hủy thì thực hiện hủy; từ 23:55 neo nhật ký nếu hôm nay chưa neo; đã qua giờ JOB_RUN_TIME mà hôm nay chưa quét hạn thì quét (chạy bù khi máy bật lại).
// Chế độ demo: có hồ sơ tính hạn theo giây đã đến hạn thì quét hạn ngay, không chờ JOB_RUN_TIME
export async function tick(now = new Date()) {
  if (await hasDueBatches() && !(await failedRecently())) await runDisposalExecution();
  if (await isDemoMode(pool) && await hasDueDemoRecords(now)) await runExpiryScan({ demo: true });
  if (timeVN(now) >= ANCHOR_TIME && !(await ranToday('AUDIT_ANCHOR'))) await runAuditAnchor();
  const { JOB_RUN_TIME } = await getSettings(pool, ['JOB_RUN_TIME']);
  if (timeVN(now) < JOB_RUN_TIME) return;
  for (const [name, run] of Object.entries(JOBS)) {
    if (!(await ranToday(name))) await run();
  }
}

// Chế độ demo kiểm tra mỗi 10 giây để hạn và giờ hủy tính theo giây chạy đúng lúc; bình thường mỗi phút
const DEMO_TICK_MS = 10_000;
const NORMAL_TICK_MS = 60_000;

// Bật bộ hẹn giờ tác vụ định kỳ; trả về hàm dừng
export function startScheduler() {
  let busy = false;
  let last = 0;
  const loop = async () => {
    if (busy) return;
    busy = true;
    try {
      const now = Date.now();
      if (now - last < NORMAL_TICK_MS - 1000 && !(await isDemoMode(pool))) return;
      last = now;
      await tick();
    } catch (err) {
      logger.error({ err }, 'Bộ hẹn giờ tác vụ lỗi');
    } finally {
      busy = false;
    }
  };
  const timer = setInterval(loop, DEMO_TICK_MS);
  timer.unref();
  loop();
  return () => clearInterval(timer);
}
