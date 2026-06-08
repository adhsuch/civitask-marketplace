require("dotenv").config();

// Validasi environment variable penting saat startup.
// Server menolak berjalan kalau secret tidak ada / lemah, supaya tidak ada
// celah token bisa dipalsukan akibat JWT_SECRET kosong atau mudah ditebak.

const jwtSecret = process.env.JWT_SECRET;

if (!jwtSecret || jwtSecret.length < 32) {
  console.error(
    "[FATAL] JWT_SECRET tidak diset atau terlalu pendek (minimal 32 karakter).\n" +
      "Buat secret acak dengan:\n" +
      '  node -e "console.log(require(\'crypto\').randomBytes(48).toString(\'hex\'))"'
  );
  process.exit(1);
}

if (!process.env.DATABASE_URL) {
  console.error("[FATAL] DATABASE_URL tidak diset.");
  process.exit(1);
}

// Daftar origin frontend yang diizinkan (CORS). Bisa lebih dari satu,
// dipisah koma di env: FRONTEND_URL="https://app.com,https://staging.app.com"
const allowedOrigins = (process.env.FRONTEND_URL || "http://localhost:5173")
  .split(",")
  .map((o) => o.trim())
  .filter(Boolean);

module.exports = {
  jwtSecret,
  jwtExpiresIn: process.env.JWT_EXPIRES_IN || "7d",
  allowedOrigins,
  port: process.env.PORT || 5000,
};
