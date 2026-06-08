const config = require("../config/env");

// ====== TRANSPORT EMAIL ======
// Saat ini STUB: email hanya dicetak ke console (tidak benar-benar terkirim).
// Untuk produksi, ganti isi sendEmail() dengan provider nyata. Tanda tangan
// fungsi sengaja dibuat stabil agar pemanggil (sendVerificationEmail dll)
// tidak perlu diubah saat beralih ke email sungguhan.
//
// Contoh dengan Resend:
//   const { Resend } = require("resend");
//   const resend = new Resend(process.env.RESEND_API_KEY);
//   await resend.emails.send({ from: "no-reply@civitask.app", to, subject, html });
const sendEmail = async ({ to, subject, html }) => {
  console.log("\n========== [EMAIL STUB] ==========");
  console.log("To      :", to);
  console.log("Subject :", subject);
  console.log("Body    :", html);
  console.log("==================================\n");
};

// Origin frontend pertama dipakai sebagai basis tautan di email
const frontendBase = () => config.allowedOrigins[0];

const sendVerificationEmail = async (user, rawToken) => {
  const link = `${frontendBase()}/verify-email?token=${rawToken}`;
  await sendEmail({
    to: user.email,
    subject: "Verifikasi email CIVITASK",
    html: `Halo ${user.name}, verifikasi email Anda lewat tautan berikut (berlaku 24 jam):\n${link}`,
  });
};

const sendPasswordResetEmail = async (user, rawToken) => {
  const link = `${frontendBase()}/reset-password?token=${rawToken}`;
  await sendEmail({
    to: user.email,
    subject: "Reset password CIVITASK",
    html: `Halo ${user.name}, reset password Anda lewat tautan berikut (berlaku 1 jam). Abaikan jika Anda tidak meminta ini:\n${link}`,
  });
};

module.exports = { sendEmail, sendVerificationEmail, sendPasswordResetEmail };
