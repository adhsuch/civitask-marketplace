// Middleware validasi generik berbasis Zod.
// Pakai: router.post("/x", validate(someSchema), controller)
// Jika data tidak valid -> 400 dengan daftar error per-field.
// Jika valid -> req.body diganti dengan data yang sudah ter-parse/ter-coerce.
const validate = (schema) => (req, res, next) => {
  const result = schema.safeParse(req.body);

  if (!result.success) {
    return res.status(400).json({
      message: "Validation error",
      errors: result.error.issues.map((issue) => ({
        field: issue.path.join("."),
        message: issue.message,
      })),
    });
  }

  req.body = result.data;
  next();
};

module.exports = validate;
