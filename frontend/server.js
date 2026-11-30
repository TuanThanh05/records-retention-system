// Máy chủ nhỏ cho frontend: phục vụ index.html và chuyển tiếp /api sang backend,
// để trình duyệt coi giao diện và API là cùng một nguồn (cookie phiên gửi tự động).
// Chạy: node server.js   (mặc định cổng 5173, backend http://localhost:3000)
import http from 'node:http';
import fs from 'node:fs';

const PORT = Number(process.env.PORT || 5173);
const API = new URL(process.env.API || 'http://localhost:3000');
const page = new URL('./index.html', import.meta.url);

http.createServer((req, res) => {
  if (req.url.startsWith('/api')) {
    const up = http.request({ host: API.hostname, port: API.port, path: req.url, method: req.method, headers: { ...req.headers, host: API.host } }, (r) => {
      res.writeHead(r.statusCode, r.headers);
      r.pipe(res);
    });
    up.on('error', () => {
      res.writeHead(502, { 'Content-Type': 'application/json' });
      res.end(JSON.stringify({ error: { message: 'Không kết nối được backend. Hãy chạy backend (npm run dev) trước.' } }));
    });
    req.pipe(up);
    return;
  }
  res.writeHead(200, { 'Content-Type': 'text/html; charset=utf-8' });
  fs.createReadStream(page).pipe(res);
}).listen(PORT, () => console.log(`Frontend: http://localhost:${PORT}  →  API: ${API.origin}`));
