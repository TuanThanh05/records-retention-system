import { writeFile } from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { createApp } from '../src/app.js';
import { buildOpenApi } from '../src/docs/openapi.js';
import { closeDb } from '../src/config/database.js';

const OUT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../../docs/openapi.json');

// Ghi tài liệu OpenAPI ra docs/openapi.json ở thư mục gốc repo để frontend dùng (mở bằng editor.swagger.io hoặc Postman)
async function main() {
  const spec = buildOpenApi(createApp());
  await writeFile(OUT, `${JSON.stringify(spec, null, 2)}\n`);
  console.log(`Đã ghi ${path.relative(process.cwd(), OUT)} (${Object.keys(spec.paths).length} đường dẫn)`);
  await closeDb();
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
