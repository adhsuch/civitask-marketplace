require("dotenv").config();

const { PrismaClient } = require("@prisma/client");
const { PrismaPg } = require("@prisma/adapter-pg");

const adapter = new PrismaPg({
  connectionString: process.env.DATABASE_URL,
});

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