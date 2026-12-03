import { env } from '../config/env.js';
import { getSettings } from './settings.js';

// Chế độ demo đang bật: tham số DEMO_MODE = 1 và môi trường cho phép (ALLOW_DEMO_MODE, mặc định tắt ở production)
export async function isDemoMode(conn) {
  if (!env.allowDemoMode) return false;
  const { DEMO_MODE } = await getSettings(conn, ['DEMO_MODE']);
  return DEMO_MODE === 1;
}
