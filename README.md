# CIVITASK

CIVITASK adalah platform *task marketplace* khusus untuk mahasiswa. Platform ini dirancang untuk memudahkan mahasiswa dalam mencari bantuan tugas atau menawarkan jasa keahlian mereka. Dengan alur kerja yang intuitif, pengguna dapat memposting tugas, melakukan penawaran (*bidding*), menerima pekerja lepas (*freelancer*), dan memberikan ulasan kinerja.

## 🚀 Fitur Utama

- **Autentikasi Aman & Cerdas:** Register, login, dan manajemen sesi. Dilengkapi fitur *1-hour Inactivity Timeout* di mana sesi login pengguna akan dipertahankan selama 1 jam, dan jika tidak ada aktivitas lebih dari batas waktu tersebut, sistem akan otomatis melakukan *logout* demi keamanan.
- **Profil Pengguna Interaktif:** Pengguna dapat memperbarui data profil, mengunggah avatar, menambahkan daftar keahlian (*skills*), dan menautkan kontak WhatsApp yang akan otomatis diformat. Terdapat integrasi tautan langsung untuk mengirim pesan WhatsApp antar pengguna.
- **Marketplace Tugas (Jelajahi Tugas):** Temukan tugas berdasarkan kategori. Dilengkapi *state loading* dan indikator kosong (*empty state*) yang dinamis dan terhindar dari *flickering* (kedipan teks).
- **Sistem Lamaran Tugas (Bidding):** 
  - Pelamar dapat mengajukan penawaran harga dan pesan (*cover letter*).
  - Pelamar memiliki kendali penuh untuk **mengedit** tawaran harga/pesannya atau **membatalkan lamaran** secara keseluruhan.
  - Setiap tindakan krusial dilindungi oleh *Custom Confirmation Pop-up* yang elegan (menggantikan *window.confirm* bawaan browser).
- **Real-Time Auto-Refresh (WebSockets):** Terintegrasi penuh dengan `socket.io`. Pembuat tugas akan melihat pembaruan data secara seketika (*real-time*) di halaman *Task Detail* setiap kali ada pengguna yang melamar, mengedit, atau membatalkan lamaran, tanpa perlu me-refresh halaman!
- **Manajemen & Dashboard Tugas:** Halaman dasbor khusus untuk melihat statistik tugas, status aplikasi, serta mengelola (*Accept/Complete*) tugas dengan cepat.
- **Sistem Ulasan (Review & Rating):** Setelah tugas diselesaikan, pembuat tugas dapat memberikan rating bintang dan ulasan yang akan langsung tampil di halaman profil *freelancer*.

## 🔄 Core Interaction (Alur Kerja Utama)

1. Pengguna A membuat sebuah *Task* (Tugas).
2. Pengguna B menjelajahi *Marketplace* dan melakukan *Apply* pada tugas tersebut.
3. Pengguna A melihat lamaran masuk secara *real-time* dan memilih untuk menerima (*Accept*) Pengguna B.
4. Pengguna B mengerjakan tugas.
5. Setelah selesai, Pengguna A menandai tugas selesai (*Complete Task*).
6. Pengguna A memberikan *Review* dan *Rating* atas pekerjaan Pengguna B.

## 🛠️ Tech Stack

### Frontend
- **React.js** (dikembangkan dengan Vite)
- **React Router DOM** untuk navigasi halaman
- **Axios** untuk komunikasi HTTP ke API
- **Socket.io-client** untuk koneksi WebSockets (*Real-time updates*)
- **Lucide-React** untuk perbendaharaan ikon modern UI
- **Vanilla CSS** untuk styling responsif & dinamis (Gaya desain *Glassmorphism*, palet warna modern, interaksi *hover*, mikro-animasi, *custom modals*)

### Backend
- **Node.js** & **Express.js** untuk REST API
- **Prisma ORM** berinteraksi dengan database **PostgreSQL**
- **JWT (JSON Web Token)** untuk Autentikasi & Keamanan Endpoint
- **Socket.io** terintegrasi pada server HTTP Express untuk WebSockets
- **Bcrypt** untuk enkripsi (*hashing*) kata sandi pengguna

## 📂 Struktur Proyek

```text
civitask/
├── backend/          # Source code untuk REST API & WebSockets (Node.js/Express)
│   ├── prisma/       # Skema Database PostgreSQL (schema.prisma)
│   └── src/          # Controller, Middleware, Routes
└── frontend/         # Source code antarmuka pengguna (React + Vite)
    ├── src/
    │   ├── components/ # Komponen reusable (contoh: ProtectedRoute)
    │   ├── pages/      # Halaman utama (Home, Dashboard, Profile, TaskDetail, dsb)
    │   └── services/   # Konfigurasi Axios & AuthStorage
```

## 💻 Cara Menjalankan Secara Lokal (Development)

Pastikan **Node.js** dan sistem basis data **PostgreSQL** sudah terpasang di perangkatmu.

### 1. Setup Database & Backend
Buka terminal dan masuk ke direktori `backend/`:
```bash
cd backend
npm install
```
Konfigurasi file `.env` di folder `backend/`:
```env
DATABASE_URL="postgresql://user:password@localhost:5432/civitask"
JWT_SECRET="rahasia_jwt_kamu"
PORT=5000
```
Migrasikan skema database dan jalankan server:
```bash
npx prisma db push
npx prisma generate
npm run dev
```

### 2. Setup Frontend
Buka tab terminal baru dan masuk ke direktori `frontend/`:
```bash
cd frontend
npm install
npm run dev
```
Aplikasi *frontend* akan otomatis berjalan, akses antarmukanya melalui browser di alamat `http://localhost:5173`.
