# CIVITASK

CIVITASK adalah platform _task marketplace_ khusus untuk mahasiswa. Platform ini dirancang untuk memudahkan mahasiswa dalam mencari bantuan tugas atau menawarkan jasa keahlian mereka. Dengan alur kerja yang intuitif, pengguna dapat memposting tugas, melakukan penawaran (_bidding_), menerima pekerja lepas (_freelancer_), dan memberikan ulasan kinerja.

## Fitur Utama

- **Autentikasi Lanjutan & Keamanan Ketat:** Register, login, fitur _Lupa Password_ (Reset Password), dan verifikasi email.
  - Terintegrasi dengan **SMTP Gmail (Nodemailer)** untuk pengiriman token unik ke email pengguna secara nyata.
  - Dilengkapi fitur _1-hour Inactivity Timeout_ untuk otomatis _logout_ bila tidak ada aktivitas.
  - Perlindungan maksimal API dengan **Rate Limiting**, **Helmet** (pengamanan _header_ HTTP), **CORS** ketat, dan validasi data (_schemas_) menggunakan _middleware_.
- **Profil Pengguna Interaktif:** Pengguna dapat memperbarui data profil, mengunggah avatar, menambahkan daftar keahlian (_skills_), dan menautkan kontak WhatsApp yang akan otomatis diformat. Terdapat integrasi tautan langsung untuk mengirim pesan WhatsApp antar pengguna.
- **Marketplace Tugas (Jelajahi Tugas):** Temukan tugas berdasarkan kategori. Dilengkapi _state loading_ dan indikator kosong (_empty state_) yang dinamis dan terhindar dari _flickering_ (kedipan teks).
- **Sistem Lamaran Tugas (Bidding):**
  - Pelamar dapat mengajukan penawaran harga dan pesan (_cover letter_).
  - Pelamar memiliki kendali penuh untuk **mengedit** tawaran harga/pesannya atau **membatalkan lamaran** secara keseluruhan.
  - Setiap tindakan krusial dilindungi oleh _Custom Confirmation Pop-up_ yang elegan (menggantikan _window.confirm_ bawaan browser).
- **Real-Time Auto-Refresh (WebSockets):** Terintegrasi penuh dengan `socket.io`. Pembuat tugas akan melihat pembaruan data secara seketika (_real-time_) di halaman _Task Detail_ setiap kali ada pengguna yang melamar, mengedit, atau membatalkan lamaran, tanpa perlu me-refresh halaman!
- **Manajemen & Dashboard Tugas:** Halaman dasbor khusus untuk melihat statistik tugas, status aplikasi, serta mengelola (_Accept/Complete_) tugas dengan cepat.
- **Sistem Ulasan (Review & Rating):** Setelah tugas diselesaikan, pembuat tugas dapat memberikan rating bintang dan ulasan yang akan langsung tampil di halaman profil _freelancer_.

## Core Interaction (Alur Kerja Utama)

1. Pengguna A membuat sebuah _Task_ (Tugas).
2. Pengguna B menjelajahi _Marketplace_ dan melakukan _Apply_ pada tugas tersebut.
3. Pengguna A melihat lamaran masuk secara _real-time_ dan memilih untuk menerima (_Accept_) Pengguna B.
4. Pengguna B mengerjakan tugas.
5. Setelah selesai, Pengguna A menandai tugas selesai (_Complete Task_).
6. Pengguna A memberikan _Review_ dan _Rating_ atas pekerjaan Pengguna B.

## Tech Stack

### Frontend

- **React.js** (dikembangkan dengan Vite)
- **React Router DOM** untuk navigasi halaman
- **Axios** untuk komunikasi HTTP ke API
- **Socket.io-client** untuk koneksi WebSockets (_Real-time updates_)
- **Lucide-React** untuk perbendaharaan ikon modern UI
- **Vanilla CSS** untuk styling responsif & dinamis (Gaya desain _Glassmorphism_, palet warna modern, interaksi _hover_, mikro-animasi, _custom modals_)

### Backend

- **Node.js** & **Express.js** untuk REST API
- **Prisma ORM** berinteraksi dengan database **PostgreSQL**
- **JWT (JSON Web Token)** untuk Autentikasi & Keamanan Endpoint
- **Socket.io** terintegrasi pada server HTTP Express untuk WebSockets
- **Bcrypt** untuk enkripsi (_hashing_) kata sandi pengguna
- **Nodemailer** untuk pengiriman email transaksional via SMTP (Verifikasi & Lupa Password)
- **Helmet & Express Rate Limit** untuk pencegahan serangan umum dan pengamanan API

## Struktur Proyek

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
