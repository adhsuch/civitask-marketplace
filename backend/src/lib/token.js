const crypto = require("crypto");
const prisma = require("./prisma");

// Masa berlaku token per jenis
const TOKEN_TTL_MS = {
  EMAIL_VERIFICATION: 24 * 60 * 60 * 1000, // 24 jam
  PASSWORD_RESET: 60 * 60 * 1000, // 1 jam
};

const hashToken = (raw) =>
  crypto.createHash("sha256").update(raw).digest("hex");

// Membuat token baru: kembalikan token MENTAH (untuk dikirim ke user),
// tapi simpan hanya HASH-nya di DB. Token lama bertipe sama dihapus
// supaya hanya satu yang aktif per user per jenis.
const createToken = async (userId, type) => {
  const raw = crypto.randomBytes(32).toString("hex");
  const tokenHash = hashToken(raw);
  const expiresAt = new Date(Date.now() + TOKEN_TTL_MS[type]);

  await prisma.token.deleteMany({ where: { userId, type } });
  await prisma.token.create({ data: { userId, tokenHash, type, expiresAt } });

  return raw;
};

// Memverifikasi token mentah. Mengembalikan userId jika valid, null jika tidak.
// Token bersifat sekali pakai: dihapus setelah dikonsumsi (atau jika kedaluwarsa).
const consumeToken = async (raw, type) => {
  if (!raw) return null;

  const tokenHash = hashToken(raw);
  const token = await prisma.token.findUnique({ where: { tokenHash } });

  if (!token || token.type !== type) return null;

  if (token.expiresAt < new Date()) {
    await prisma.token.delete({ where: { id: token.id } });
    return null;
  }

  await prisma.token.delete({ where: { id: token.id } });
  return token.userId;
};

module.exports = { createToken, consumeToken };
