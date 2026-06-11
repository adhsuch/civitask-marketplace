# Vercel Migration Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Migrate CIVITASK ke Vercel menggunakan pendekatan "wrap Express" — frontend sebagai Vite SPA statis, backend sebagai satu serverless function yang membungkus Express app yang sudah ada.

**Architecture:** Backend Express di-export sebagai module (tanpa `server.listen`) sehingga Vercel bisa membungkusnya sebagai satu serverless function melalui `backend/api/index.js`. Frontend Vite di-deploy sebagai static site di project Vercel terpisah. Real-time Socket.io diganti dengan polling sederhana di `TaskDetail.jsx` (hanya 1 halaman yang terpengaruh).

**Tech Stack:** Express 5, Prisma 7 + `@prisma/adapter-pg`, pg.Pool, Vite 8, React 19, Vercel CLI / Vercel Dashboard

---

## Peta File

| Aksi | File | Perubahan |
|---|---|---|
| Modify | `backend/src/lib/prisma.js` | Tambah `pg.Pool` explicit dengan `max: 1` |
| Modify | `backend/src/index.js` | Hapus socket.io, `http.createServer`, `server.listen`; tambah `require.main` guard; export `app` |
| Modify | `backend/src/controllers/application.controller.js` | Hapus 4 blok `if (req.io) { ... }` |
| Modify | `backend/package.json` | Tambah `start`/`build` scripts; hapus `socket.io` dari dependencies |
| Create | `backend/api/index.js` | Entry point Vercel — re-export Express app |
| Create | `backend/vercel.json` | Routing: semua request → `api/index.js` |
| Modify | `frontend/src/pages/TaskDetail.jsx` | Ganti socket.io useEffect dengan polling interval 10 detik |
| Modify | `frontend/package.json` | Hapus `socket.io-client` dari dependencies |
| Create | `frontend/vercel.json` | SPA routing fix — semua path → `index.html` |

---

## Task 1: Update Prisma untuk Serverless Connection Pooling

**Files:**
- Modify: `backend/src/lib/prisma.js`

**Masalah:** `PrismaPg({ connectionString })` secara internal membuat `pg.Pool` dengan default max connection yang tinggi. Di serverless, setiap function invocation bisa membuat pool baru → kehabisan koneksi Supabase (default max 100).

**Fix:** Buat `pg.Pool` eksplisit dengan `max: 1` dan serahkan ke `PrismaPg`.

- [ ] **Step 1: Edit `backend/src/lib/prisma.js`**

Ganti seluruh isi file dengan:

```javascript
require("dotenv").config();

const { PrismaClient } = require("@prisma/client");
const { PrismaPg } = require("@prisma/adapter-pg");
const { Pool } = require("pg");

// max: 1 mencegah connection exhaustion di lingkungan serverless (Vercel).
// Setiap function invocation adalah proses isolasi, sehingga membatasi pool
// ke 1 koneksi per instance lebih aman daripada membiarkan pg membuat pool besar.
const pool = new Pool({
  connectionString: process.env.DATABASE_URL,
  max: 1,
});

const adapter = new PrismaPg(pool);

const prisma = new PrismaClient({
  adapter,
  omit: {
    user: {
      passwordHash: true,
    },
  },
});

module.exports = prisma;
```

- [ ] **Step 2: Verifikasi modul `pg` sudah ada**

```powershell
cat backend/package.json | Select-String "\"pg\""
```

Expected output mengandung: `"pg": "^8.20.0"` — sudah ada, tidak perlu install.

- [ ] **Step 3: Commit**

```powershell
git add backend/src/lib/prisma.js
git commit -m "fix(db): limit pg.Pool to 1 connection per serverless instance"
```

---

## Task 2: Hapus Socket.io dari Backend

**Files:**
- Modify: `backend/src/index.js`
- Modify: `backend/src/controllers/application.controller.js`

- [ ] **Step 1: Edit `backend/src/index.js`**

Ganti seluruh isi file dengan versi tanpa socket.io dan dengan export + `require.main` guard:

```javascript
// Memuat & memvalidasi env (JWT_SECRET, DATABASE_URL) harus paling awal.
const config = require("./config/env");

const express = require("express");
const cors = require("cors");
const helmet = require("helmet");
const rateLimit = require("express-rate-limit");
const authRoutes = require("./routes/auth.routes");
const categoryRoutes = require("./routes/category.routes");
const taskRoutes = require("./routes/task.routes");
const applicationRoutes = require("./routes/application.routes");
const reviewRoutes = require("./routes/review.routes");
const dashboardRoutes = require("./routes/dashboard.routes");
const userRoutes = require("./routes/user.routes");

const app = express();

// Di belakang Cloudflare Tunnel (lokal) atau Vercel (prod): percayai 1 hop proxy
// agar rate-limit memakai IP asli dari X-Forwarded-For, bukan IP loopback.
app.set("trust proxy", 1);

// Security headers (clickjacking, MIME-sniffing, dsb)
app.use(helmet());

// Hanya izinkan origin frontend yang terdaftar (bukan "*")
app.use(cors({ origin: config.allowedOrigins }));

// Vercel infrastructure limit ~4.5MB; base64 ~33% overhead → praktis ~3.3MB file asli.
// Turunkan dari 15mb ke 4mb agar tidak misleading (Vercel tetap reject di infra level).
app.use(express.json({ limit: "4mb" }));

// Rate limit ketat khusus endpoint auth (anti brute-force login/register)
const authLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 10,
  standardHeaders: true,
  legacyHeaders: false,
  validate: { xForwardedForHeader: false },
  message: { message: "Terlalu banyak percobaan. Coba lagi beberapa menit lagi." },
});

// Rate limit umum yang lebih longgar untuk seluruh API
const apiLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 300,
  standardHeaders: true,
  legacyHeaders: false,
  validate: { xForwardedForHeader: false },
});

app.use("/api", apiLimiter);
app.use("/api/auth", authLimiter, authRoutes);
app.use("/api/categories", categoryRoutes);
app.use("/api/tasks", taskRoutes);
app.use("/api/applications", applicationRoutes);
app.use("/api/reviews", reviewRoutes);
app.use("/api/dashboard", dashboardRoutes);
app.use("/api/users", userRoutes);

app.get("/", (req, res) => {
  res.json({ message: "CIVITASK API RUNNING" });
});

// Jalankan server hanya saat dieksekusi langsung (local dev: `node src/index.js`).
// Saat di-require oleh Vercel (api/index.js), blok ini tidak dieksekusi.
if (require.main === module) {
  app.listen(config.port, () => {
    console.log(`Server running on port ${config.port}`);
  });
}

module.exports = app;
```

- [ ] **Step 2: Edit `backend/src/controllers/application.controller.js`**

Hapus 4 blok `if (req.io)`. Berikut perubahan per fungsi:

**Fungsi `applyTask` — hapus baris 54–56:**
```javascript
// HAPUS blok ini:
    if (req.io) {
      req.io.to(`task_${id}`).emit('application_update');
    }
```

**Fungsi `acceptApplication` — hapus baris 116–118:**
```javascript
// HAPUS blok ini:
    if (req.io) {
      req.io.to(`task_${application.taskId}`).emit('application_update');
    }
```

**Fungsi `editApplication` — hapus baris 150–152:**
```javascript
// HAPUS blok ini:
    if (req.io) {
      req.io.to(`task_${application.taskId}`).emit('application_update');
    }
```

**Fungsi `deleteApplication` — hapus baris 176–178:**
```javascript
// HAPUS blok ini:
    if (req.io) {
      req.io.to(`task_${application.taskId}`).emit('application_update');
    }
```

- [ ] **Step 3: Verifikasi tidak ada sisa referensi socket.io di backend**

```powershell
Select-String -Path "backend\src\**\*.js" -Pattern "socket|req\.io|emit\(" -Recurse
```

Expected: tidak ada output (0 matches).

- [ ] **Step 4: Commit**

```powershell
git add backend/src/index.js backend/src/controllers/application.controller.js
git commit -m "feat: remove socket.io from backend, export Express app for serverless"
```

---

## Task 3: Buat Vercel Entry Point untuk Backend

**Files:**
- Create: `backend/api/index.js`
- Create: `backend/vercel.json`

- [ ] **Step 1: Buat direktori dan file `backend/api/index.js`**

```javascript
// Entry point untuk Vercel serverless function.
// Vercel mengimpor file ini sebagai module, kemudian memanggil exported handler
// untuk setiap incoming request. Express app menangani routing-nya sendiri.
module.exports = require("../src/index");
```

- [ ] **Step 2: Buat `backend/vercel.json`**

```json
{
  "version": 2,
  "builds": [
    {
      "src": "api/index.js",
      "use": "@vercel/node"
    }
  ],
  "rewrites": [
    {
      "source": "/(.*)",
      "destination": "/api/index.js"
    }
  ]
}
```

Penjelasan: `rewrites` memastikan semua path (termasuk `/api/tasks`, `/api/auth/login`, dll.) diteruskan ke Express app, yang kemudian menangani routing internalnya sendiri.

- [ ] **Step 3: Update `backend/package.json` — tambah scripts dan hapus socket.io**

Ganti section `"scripts"` dan `"dependencies"` menjadi:

```json
{
  "name": "backend",
  "version": "1.0.0",
  "description": "",
  "main": "src/index.js",
  "scripts": {
    "dev": "nodemon src/index.js",
    "start": "node src/index.js",
    "build": "npx prisma generate"
  },
  "keywords": [],
  "author": "",
  "license": "ISC",
  "type": "commonjs",
  "dependencies": {
    "@prisma/adapter-pg": "^7.8.0",
    "@prisma/client": "^7.8.0",
    "bcrypt": "^6.0.0",
    "cors": "^2.8.6",
    "dotenv": "^17.4.2",
    "express": "^5.2.1",
    "express-rate-limit": "^8.5.2",
    "helmet": "^8.2.0",
    "jsonwebtoken": "^9.0.3",
    "nodemailer": "^8.0.10",
    "pg": "^8.20.0",
    "zod": "^4.4.3"
  },
  "devDependencies": {
    "nodemon": "^3.1.14",
    "prisma": "^7.8.0"
  }
}
```

Catatan: `socket.io` dihapus dari `dependencies`.

- [ ] **Step 4: Commit**

```powershell
git add backend/api/index.js backend/vercel.json backend/package.json
git commit -m "feat: add Vercel entry point and routing config for backend"
```

---

## Task 4: Ganti Socket.io dengan Polling di Frontend

**Files:**
- Modify: `frontend/src/pages/TaskDetail.jsx`
- Modify: `frontend/package.json`

**Masalah:** `TaskDetail.jsx` baris 10–62 menggunakan socket.io untuk menerima notifikasi real-time ketika ada perubahan lamaran. Di Vercel (serverless), socket.io tidak bisa jalan. Solusi: poll `/tasks/:id` setiap 10 detik — `fetchTask()` sudah ada dan tinggal dipanggil berulang.

- [ ] **Step 1: Edit `frontend/src/pages/TaskDetail.jsx` — ganti socket useEffect**

Baris 10: hapus import socket.io:
```javascript
// HAPUS baris ini:
import { io } from "socket.io-client";
```

Baris 49–62: ganti blok `useEffect` yang berisi socket dengan polling:

```javascript
// GANTI:
  useEffect(() => {
    fetchTask();

    const socket = io(import.meta.env.VITE_API_URL || "http://localhost:5000");
    socket.emit("joinTask", id);

    socket.on("application_update", () => {
      fetchTask();
    });

    return () => {
      socket.disconnect();
    };
  }, [id]);

// DENGAN:
  useEffect(() => {
    fetchTask();
    const interval = setInterval(fetchTask, 10000);
    return () => clearInterval(interval);
  }, [id]);
```

- [ ] **Step 2: Verifikasi tidak ada sisa referensi socket.io di frontend**

```powershell
Select-String -Path "frontend\src\**\*.jsx" -Pattern "socket|socket\.io" -Recurse
```

Expected: tidak ada output.

- [ ] **Step 3: Update `frontend/package.json` — hapus socket.io-client**

Hapus baris `"socket.io-client": "^4.8.3"` dari `"dependencies"`.

Hasil section dependencies:
```json
"dependencies": {
  "axios": "^1.16.1",
  "framer-motion": "^12.40.0",
  "lucide-react": "^1.16.0",
  "react": "^19.2.6",
  "react-dom": "^19.2.6",
  "react-router-dom": "^7.15.1"
}
```

- [ ] **Step 4: Test lokal — pastikan polling bekerja**

```powershell
cd frontend; npm install; npm run dev
```

Buka `http://localhost:5173`, navigasi ke TaskDetail. Buka DevTools → Network tab. Verifikasi request ke `/tasks/:id` muncul kembali setiap ~10 detik.

- [ ] **Step 5: Commit**

```powershell
git add frontend/src/pages/TaskDetail.jsx frontend/package.json
git commit -m "feat: replace socket.io with 10s polling in TaskDetail"
```

---

## Task 5: Buat `frontend/vercel.json` untuk SPA Routing

**Files:**
- Create: `frontend/vercel.json`

**Masalah:** React Router menangani routing di sisi client. Kalau user langsung akses `https://civitask.vercel.app/dashboard`, Vercel mencari file `dashboard/index.html` yang tidak ada → 404. Fix: redirect semua path ke `index.html`.

- [ ] **Step 1: Buat `frontend/vercel.json`**

```json
{
  "rewrites": [
    {
      "source": "/(.*)",
      "destination": "/index.html"
    }
  ]
}
```

- [ ] **Step 2: Commit**

```powershell
git add frontend/vercel.json
git commit -m "fix(frontend): add Vercel SPA routing rewrite"
```

---

## Task 6: Deploy Backend ke Vercel

**Tidak ada perubahan file — ini adalah langkah di Vercel Dashboard.**

- [ ] **Step 1: Push branch ke remote**

```powershell
git push origin ver-1
```

- [ ] **Step 2: Buat Vercel project untuk backend**

1. Buka [vercel.com/new](https://vercel.com/new)
2. Import repository GitHub `tubes-tekplat-CIVITASK`
3. **Root Directory:** `backend`
4. **Framework Preset:** Other
5. **Build Command:** `npm run build` (ini menjalankan `prisma generate`)
6. **Output Directory:** *(kosongkan)*
7. **Install Command:** `npm install`

- [ ] **Step 3: Set environment variables di Vercel backend project**

Di tab **Settings → Environment Variables**, tambahkan:

| Key | Value | Notes |
|---|---|---|
| `DATABASE_URL` | `postgresql://user:pass@HOST:6543/postgres?pgbouncer=true` | Pakai port 6543 (PgBouncer) dari Supabase |
| `DIRECT_URL` | `postgresql://user:pass@HOST:5432/postgres` | Port 5432 langsung, untuk referensi |
| `JWT_SECRET` | *(salin dari `.env` lokal)* | Harus ≥32 karakter |
| `JWT_EXPIRES_IN` | `7d` | |
| `FRONTEND_URL` | `https://<nama-project-frontend>.vercel.app` | Bisa diupdate setelah frontend deployed |
| `EMAIL_USER` | *(Gmail address)* | |
| `EMAIL_PASS` | *(Gmail App Password)* | |
| `EMAIL_FROM` | *(display name)* | |

**Catatan penting untuk `DATABASE_URL`:** Tambahkan `?pgbouncer=true` di akhir connection string PgBouncer (port 6543). Contoh:
```
postgresql://postgres.xxxx:PASSWORD@aws-0-ap-southeast-1.pooler.supabase.com:6543/postgres?pgbouncer=true
```

- [ ] **Step 4: Trigger deploy dan verifikasi**

Klik **Deploy**. Setelah selesai, buka URL backend Vercel (contoh: `https://civitask-backend.vercel.app/`) di browser.

Expected response:
```json
{ "message": "CIVITASK API RUNNING" }
```

Jika ada error, cek **Deployments → Function Logs** di Vercel Dashboard.

---

## Task 7: Deploy Frontend ke Vercel

**Tidak ada perubahan file — ini adalah langkah di Vercel Dashboard.**

- [ ] **Step 1: Buat Vercel project untuk frontend**

1. Kembali ke [vercel.com/new](https://vercel.com/new)
2. Import repository yang **sama**
3. **Root Directory:** `frontend`
4. **Framework Preset:** Vite
5. **Build Command:** `npm run build`
6. **Output Directory:** `dist`
7. **Install Command:** `npm install`

- [ ] **Step 2: Set environment variable frontend**

| Key | Value |
|---|---|
| `VITE_API_URL` | URL backend Vercel dari Task 6 (contoh: `https://civitask-backend.vercel.app`) |

- [ ] **Step 3: Update FRONTEND_URL di backend**

Setelah frontend deployed dan dapat URL-nya (contoh: `https://civitask-frontend.vercel.app`), update `FRONTEND_URL` di environment variables backend project di Vercel Dashboard.

Redeploy backend (atau tambahkan URL baru ke nilai yang sudah ada, dipisah koma):
```
FRONTEND_URL=https://civitask-frontend.vercel.app,http://localhost:5173
```

- [ ] **Step 4: Trigger deploy frontend dan verifikasi end-to-end**

Setelah deploy selesai:

1. Buka URL frontend Vercel
2. Coba **Register** akun baru → verifikasi email dikirim
3. **Login** → masuk Dashboard
4. **Buat task** → muncul di Marketplace
5. Buka **TaskDetail** → verifikasi halaman load dan aplikasi muncul
6. Dari akun lain, **apply ke task** → tunggu ≤10 detik → verifikasi aplikasi muncul tanpa refresh manual
7. **Accept application** → verifikasi status task berubah ke IN_PROGRESS

---

## Catatan Penting

### Body Size Limit
Vercel infrastructure mem-reject request body >4.5MB **sebelum** menyentuh Express. Ini berarti upload file (base64) yang lebih besar dari ~3.3MB (file asli sebelum encoding) akan gagal dengan error 413 dari Vercel, bukan dari app. Ini adalah trade-off yang diterima untuk deployment di Vercel — jika menjadi masalah nyata, solusinya adalah migrasi upload ke Supabase Storage.

### Polling vs Real-time
Polling 10 detik membuat update lamaran terasa delay hingga 10 detik dibanding Socket.io yang instan. Untuk use case task management, ini acceptable. Jika ingin lebih responsif tanpa Socket.io, bisa turunkan interval ke 3–5 detik setelah deployment stabil.

### Local Dev
Tidak ada yang berubah untuk local dev. `npm run dev` di backend tetap jalan via `nodemon src/index.js`, yang sekarang menggunakan `require.main === module` guard untuk memanggil `app.listen()` hanya saat dijalankan langsung.
