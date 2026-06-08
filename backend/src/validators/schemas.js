const { z } = require("zod");

// URL opsional yang hanya boleh http/https (mencegah avatarUrl/attachmentUrl
// berisi `javascript:` atau skema berbahaya lain -> proteksi XSS).
const httpUrl = z
  .string()
  .trim()
  .refine(
    (v) => v === "" || /^https?:\/\/.+/i.test(v),
    "URL harus diawali http:// atau https://"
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
  attachmentUrl: httpUrl,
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
  avatarUrl: httpUrl,
  faculty: z.string().trim().max(100).nullish(),
  major: z.string().trim().max(100).nullish(),
  batch: z.coerce.number().int().min(1900).max(2100).nullish(),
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
