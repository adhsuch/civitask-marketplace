const { z } = require("zod");

// URL opsional untuk avatar/attachment.
// Mengizinkan http(s) ATAU data: URL (foto/file di-upload sebagai base64
// `data:` URL oleh frontend). Tetap menolak skema berbahaya seperti
// `javascript:` -> proteksi XSS.
const mediaUrl = z
  .string()
  .trim()
  .refine(
    (v) => v === "" || /^https?:\/\//i.test(v) || /^data:/i.test(v),
    "URL harus http(s):// atau data: URL"
  )
  .nullish();

const registerSchema = z.object({
  name: z.string().trim().min(1, "Nama wajib diisi").max(100),
  email: z.email("Format email tidak valid").max(255),
  password: z
    .string()
    .min(8, "Password minimal 8 karakter")
    .max(100, "Password terlalu panjang"),
});

const loginSchema = z.object({
  email: z.email("Format email tidak valid"),
  password: z.string().min(1, "Password wajib diisi"),
});

const verifyEmailSchema = z.object({
  token: z.string().min(1, "Token wajib diisi"),
});

const forgotPasswordSchema = z.object({
  email: z.email("Format email tidak valid"),
});

const resetPasswordSchema = z.object({
  token: z.string().min(1, "Token wajib diisi"),
  password: z
    .string()
    .min(8, "Password minimal 8 karakter")
    .max(100, "Password terlalu panjang"),
});

const createTaskSchema = z.object({
  title: z.string().trim().min(1, "Judul wajib diisi").max(200),
  description: z.string().trim().min(1, "Deskripsi wajib diisi").max(5000),
  budget: z.coerce
    .number()
    .int("Budget harus bilangan bulat")
    .positive("Budget harus lebih dari 0"),
  deadline: z.coerce
    .date()
    .refine((d) => d > new Date(), "Deadline harus di masa depan"),
  categoryId: z.coerce.number().int().positive("Kategori tidak valid"),
  locationType: z.string().trim().max(100).nullish(),
  estimatedTime: z.string().trim().max(100).nullish(),
  attachmentUrl: mediaUrl,
});

const applicationSchema = z.object({
  message: z.string().trim().min(1, "Pesan wajib diisi").max(2000),
  bidPrice: z.coerce
    .number()
    .int("Harga harus bilangan bulat")
    .positive("Harga harus lebih dari 0"),
});

const reviewSchema = z.object({
  rating: z.coerce
    .number()
    .int()
    .min(1, "Rating minimal 1")
    .max(5, "Rating maksimal 5"),
  comment: z.string().trim().max(2000).nullish(),
});

const updateProfileSchema = z.object({
  name: z.string().trim().min(1).max(100).optional(),
  bio: z.string().trim().max(1000).nullish(),
  skills: z.string().trim().max(500).nullish(),
  avatarUrl: mediaUrl,
  faculty: z.string().trim().max(100).nullish(),
  major: z.string().trim().max(100).nullish(),
  // batch kosong ("") diperlakukan sebagai "tidak diisi" supaya tidak ter-coerce
  // jadi 0 dan gagal cek min(1900).
  batch: z.preprocess(
    (v) => (v === "" || v === null ? undefined : v),
    z.coerce.number().int().min(1900).max(2100).optional()
  ),
  whatsapp: z.string().trim().max(30).nullish(),
});

module.exports = {
  registerSchema,
  loginSchema,
  verifyEmailSchema,
  forgotPasswordSchema,
  resetPasswordSchema,
  createTaskSchema,
  applicationSchema,
  reviewSchema,
  updateProfileSchema,
};
