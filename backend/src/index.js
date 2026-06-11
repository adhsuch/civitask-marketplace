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
