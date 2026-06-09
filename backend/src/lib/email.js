const nodemailer = require("nodemailer");
const config = require("../config/env");

// ====== TRANSPORT EMAIL ======
// Kredensial dibaca dari .env (tiap orang isi punyanya sendiri):
//   EMAIL_USER = alamat Gmail pengirim
//   EMAIL_PASS = App Password Gmail (16 karakter, BUKAN password login biasa)
//   EMAIL_FROM = (opsional) nama tampilan, default: "CIVITASK <EMAIL_USER>"
//
// Jika EMAIL_USER/EMAIL_PASS belum diisi -> otomatis MODE STUB (cetak ke
// console), supaya yang belum setup email tetap bisa menjalankan app.
const EMAIL_USER = process.env.EMAIL_USER;
const EMAIL_PASS = process.env.EMAIL_PASS;
const EMAIL_FROM =
  process.env.EMAIL_FROM || (EMAIL_USER ? `CIVITASK <${EMAIL_USER}>` : null);

let transporter = null;
if (EMAIL_USER && EMAIL_PASS) {
  transporter = nodemailer.createTransport({
    service: "gmail",
    auth: { user: EMAIL_USER, pass: EMAIL_PASS },
  });
}

const sendEmail = async ({ to, subject, html }) => {
  // Mode stub: kredensial belum diset
  if (!transporter) {
    console.log("\n========== [EMAIL STUB - kredensial belum diset] ==========");
    console.log("To      :", to);
    console.log("Subject :", subject);
    console.log("Body    :", html);
    console.log("(Isi EMAIL_USER & EMAIL_PASS di .env untuk kirim email nyata)");
    console.log("===========================================================\n");
    return;
  }

  // Mode nyata: kirim via Gmail SMTP
  await transporter.sendMail({
    from: EMAIL_FROM,
    to,
    subject,
    text: html, // konten saat ini berupa teks biasa
    html: String(html).replace(/\n/g, "<br>"),
  });
  console.log(`[EMAIL] Terkirim ke ${to} (subjek: "${subject}")`);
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
