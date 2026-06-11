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
  // Secara global, JANGAN pernah ikut sertakan passwordHash di hasil query.
  // Ini menutup kebocoran hash di semua endpoint (register, login, getMe,
  // dan semua include owner/applicant/reviewer) sekaligus.
  // Login meng-override ini dengan `omit: { passwordHash: false }` karena
  // memang butuh hash untuk bcrypt.compare.
  omit: {
    user: {
      passwordHash: true,
    },
  },
});

module.exports = prisma;
