# Laporan Analisis Platform: CIVITASK

Laporan ini disusun untuk menjawab kriteria arsitektur, fungsionalitas, tata kelola, dan keberlanjutan dari platform **CIVITASK**, sebuah _task marketplace_ khusus mahasiswa.

---

## 1. Problem Statement

**Mengapa platform ini dibutuhkan?**
Mahasiswa seringkali dihadapkan pada dua masalah utama yang bertolak belakang:

1. Sebagian mahasiswa merasa kewalahan dengan beban tugas akademik, proyek, atau kesibukan organisasi sehingga membutuhkan bantuan untuk menyelesaikannya.
2. Di sisi lain, terdapat mahasiswa yang memiliki waktu luang dan keahlian spesifik (seperti desain grafis, pemrograman, penulisan), namun kesulitan mencari wadah untuk memonetisasi keahlian tersebut di lingkungan kampus.

**CIVITASK** hadir sebagai solusi yang menjembatani kedua masalah tersebut. Platform ini menyediakan ekosistem _peer-to-peer_ (mahasiswa-ke-mahasiswa) yang aman dan terstruktur agar mereka bisa saling mendelegasikan tugas (sebagai klien) atau mencari penghasilan tambahan (sebagai _freelancer_).

---

## 2. Arsitektur Platform (Architecture Flow)

Arsitektur CIVITASK dibangun dengan prinsip pemisahan lapisan (_separation of concerns_) yang jelas antara data, layanan, dan antarmuka.

### A. Infrastructure Layer

**Bagaimana platform mengelola data dan resource secara terpusat?**

- **Database Terpusat:** Platform menggunakan **PostgreSQL** sebagai basis data relasional utama untuk menyimpan entitas krusial seperti Pengguna, Tugas, Lamaran, dan Ulasan.
- **ORM (Object-Relational Mapping):** Menggunakan **Prisma ORM** sebagai jembatan komunikasi antara aplikasi dan database. Prisma memastikan tipe data yang ketat (_type-safe_) dan skema database yang termigrasi dengan baik terpusat di sisi server.
- **Penyimpanan:** Pengelolaan sesi dan _state_ pengguna diamankan secara terpusat di infrastruktur _backend_, sementara _file_ ringan seperti avatar pengguna disimpan dalam format Base64 secara efisien di dalam database.

### B. Service Layer

**Bagaimana fungsionalitas platform dipisahkan dari tampilan?**

- **RESTful API:** _Backend_ dibangun menggunakan **Node.js** dan **Express.js**, bertindak murni sebagai penyedia layanan (_Service Layer_). Seluruh logika bisnis (seperti algoritma _bidding_, validasi akses, pengiriman email) dipisahkan dari antarmuka visual. Hal ini membuat layanan API CIVITASK sangat modular dan _agnostic_ (bisa dikonsumsi oleh aplikasi Web React saat ini, dan siap digunakan oleh aplikasi _Mobile_ di masa depan tanpa mengubah kode _backend_).
- **Real-time Engine:** Menggunakan **Socket.io** sebagai layanan komunikasi dua arah, memungkinkan pembaruan data mengalir langsung dari _Infrastructure Layer_ ke _Client_ secara seketika (_real-time auto-refresh_).

---

## 3. Fungsionalitas & Core Interaction

**Mekanisme utama pertukaran nilai antara produsen dan konsumen:**
Alur transaksi dan pertukaran data di CIVITASK berjalan melalui skenario berikut:

1. **Pembuatan Nilai (Post Task):** Konsumen (Pembuat Tugas) memasukkan detail pekerjaan, tenggat waktu, dan anggaran (budget). Data ini dilempar ke _Marketplace_.
2. **Penawaran (Bidding/Apply):** Produsen (_Freelancer_) menjelajahi tugas dan mengirimkan proposal penawaran (harga nego & pesan).
3. **Pertukaran (Acceptance):** Konsumen memvalidasi proposal dan menyetujui salah satu produsen. Status tugas berubah menjadi _In Progress_.
4. **Penyelesaian:** Setelah pekerjaan di dunia nyata/digital selesai, konsumen menekan tombol _Complete Task_.
5. **Sistem Ulasan (Feedback Loop):** Konsumen memberikan rating dan ulasan tertulis. Ini merupakan pertukaran "nilai" non-materi yang menjadi aset bagi produsen di masa depan.

---

## 4. Tata Kelola & Keamanan (Governance & Trust)

**Bagaimana platform memastikan hanya user legal yang bisa bertransaksi?**
CIVITASK menerapkan sistem pengaturan dan validasi yang sangat ketat:

- **Autentikasi Lapis Ganda:** Pengguna harus mendaftar dan memverifikasi identitas mereka melalui **Email Verification** nyata menggunakan integrasi _SMTP Gmail (Nodemailer)_. Tersedia juga sistem _Reset Password_ yang aman menggunakan token unik.
- **Otorisasi Berbasis JWT:** Transaksi hanya dapat diakses oleh pengguna yang memiliki _JSON Web Token_ valid. Sistem juga dilengkapi _1-hour Inactivity Timeout_ untuk menghindari penyalahgunaan akun jika perangkat ditinggalkan.
- **Validasi dan Pengamanan HTTP:** Menggunakan **Helmet** untuk mengamankan _header_ HTTP, **CORS** yang dibatasi, serta **Rate Limiting** untuk mencegah serangan spam. Input data divalidasi dengan _middleware schemas_ untuk mencegah injeksi berbahaya.
- **Aturan Main (Business Rules):** Sistem menolak tindakan ilegal secara otomatis (Misal: pengguna tidak bisa melamar tugasnya sendiri, hanya pemilik tugas yang bisa membatalkan/menyelesaikan tugas).

---

## 5. Ekosistem & Keberlanjutan (Ecosystem Incentives)

**Apa nilai tambah yang membuat platform ini berkelanjutan?**

- **Sistem Reputasi (Rating & Review):** Ini adalah _currency_ (mata uang) sosial di dalam CIVITASK. _Freelancer_ didorong untuk terus memberikan hasil kerja terbaik agar mendapatkan _rating_ bintang 5. _Rating_ tinggi akan mempermudah mereka mendapatkan klien berikutnya.
- **Fleksibilitas Peran Ganda:** Berbeda dengan struktur perusahaan tradisional, setiap pengguna di CIVITASK dapat menjadi Konsumen (saat mereka butuh bantuan) dan menjadi Produsen (saat mereka ingin membantu). Sirkulasi peran ini memastikan selalu ada pasokan permintaan (_demand_) dan penawaran (_supply_) di dalam satu ekosistem mahasiswa.

---

## 6. Referensi

Dalam merancang fungsionalitas dan interaksi pasar (_marketplace_), CIVITASK mengambil referensi dari model bisnis _Gig Economy Platform_ yang sudah terbukti sukses, antara lain:

1. **Upwork & Freelancer.com:** Sebagai referensi utama untuk sistem _Bidding_ (lamaran dengan harga yang bisa dinegosiasi), _Cover Letter_, dan alur kerja antara klien dengan pekerja lepas.
2. **Fiverr:** Menginspirasi sistem _Rating & Review_ yang terbuka sebagai bentuk _social proof_ dan _trust-building_.
3. **Sribu (Lokal):** Menjadi referensi pengelolaan pasar talenta lokal dengan fokus yang lebih spesifik dan terarah.

_(Meskipun terinspirasi dari platform raksasa tersebut, CIVITASK memodifikasi skalanya agar hiper-lokal dan berfokus pada kebutuhan mikro-akademik di kalangan mahasiswa)._

---

## 7. Live Demo

Presentasi menunjukkan:

- Interaksi login dua pengguna yang berbeda.
- Alur pembuatan tugas hingga muncul di Marketplace.
- Interaksi pengguna kedua melamar tugas (Bidding).
- Real-time update (Socket.io) saat lamaran masuk ke dashboard pembuat tugas.
- Proses penyelesaian tugas hingga pemberian review.
