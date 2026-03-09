import express from 'express';
import path from 'path';
import cors from 'cors';
import { createProxyMiddleware } from 'http-proxy-middleware';
import { fileURLToPath } from 'url';

// Lightweight proxy server for development/production static serving.
// This server no longer uses Prisma — all API requests are proxied to the real backend.

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const app = express();
const PORT = process.env.PORT || 5175;

app.use(cors());

// Proxy /api/* to backend server
app.use('/api', createProxyMiddleware({ target: process.env.BACKEND_URL || 'http://127.0.0.1:3000', changeOrigin: true, secure: false }));

// Serve built frontend if present
const distPath = path.join(__dirname, '../dist');
app.use(express.static(distPath));

app.get('*', (req, res) => {
  const indexPath = path.join(distPath, 'index.html');
  res.sendFile(indexPath);
});

app.listen(PORT, () => console.log(`Frontend helper server running at http://localhost:${PORT}`));