const bcrypt = require("bcrypt");
const prisma = require("../lib/prisma");
const jwt = require("jsonwebtoken");
const config = require("../config/env");
const { createToken, consumeToken } = require("../lib/token");
const {
  sendVerificationEmail,
  sendPasswordResetEmail,
} = require("../lib/email");

const register = async (req, res) => {
  try {
    const { name, email, password } = req.body;

    // cek email sudah dipakai atau belum
    const existingUser = await prisma.user.findUnique({
      where: {
        email,
      },
    });

    if (existingUser) {
      return res.status(400).json({
        message: "Email already registered",
      });
    }

    // hash password
    const hashedPassword = await bcrypt.hash(password, 10);

    // create user
    const user = await prisma.user.create({
      data: {
        name,
        email,
        passwordHash: hashedPassword,
      },
    });

    // kirim email verifikasi (saat ini stub -> tercetak di console server)
    const verifyToken = await createToken(user.id, "EMAIL_VERIFICATION");
    await sendVerificationEmail(user, verifyToken);

    res.status(201).json({
      message: "Register success. Silakan cek email untuk verifikasi.",
      user,
    });
  } catch (error) {
    console.log(error);

    res.status(500).json({
      message: "Internal server error",
    });
  }
};

const login = async (req, res) => {
  try {
    const { email, password } = req.body;

    // cek user — override omit global agar passwordHash ikut terambil,
    // karena dibutuhkan untuk verifikasi bcrypt di bawah.
    const user = await prisma.user.findUnique({
      where: {
        email,
      },
      omit: {
        passwordHash: false,
      },
    });

    if (!user) {
      return res.status(400).json({
        message: "Invalid credentials",
      });
    }

    // cek password
    const isPasswordValid = await bcrypt.compare(
      password,
      user.passwordHash
    );

    if (!isPasswordValid) {
      return res.status(400).json({
        message: "Invalid credentials",
      });
    }

    // generate token
    const token = jwt.sign(
      {
        userId: user.id,
      },
      config.jwtSecret,
      {
        expiresIn: config.jwtExpiresIn,
      }
    );

    // jangan kirim passwordHash ke client
    const { passwordHash, ...safeUser } = user;

    res.json({
      message: "Login success",
      token,
      user: safeUser,
    });
  } catch (error) {
    console.log(error);

    res.status(500).json({
      message: "Internal server error",
    });
  }
};

const getMe = async (req, res) => {
  res.json({
    message: "Get current user success",
    user: req.user,
  });
};

// Verifikasi email lewat token yang dikirim saat register
const verifyEmail = async (req, res) => {
  try {
    const { token } = req.body;

    const userId = await consumeToken(token, "EMAIL_VERIFICATION");
    if (!userId) {
      return res.status(400).json({
        message: "Token verifikasi tidak valid atau sudah kedaluwarsa",
      });
    }

    await prisma.user.update({
      where: { id: userId },
      data: { emailVerified: true },
    });

    res.json({ message: "Email berhasil diverifikasi" });
  } catch (error) {
    console.log(error);
    res.status(500).json({ message: "Internal server error" });
  }
};

// Permintaan reset password. Selalu balas pesan yang sama, baik email
// terdaftar maupun tidak, agar tidak bisa dipakai menebak email terdaftar.
const forgotPassword = async (req, res) => {
  try {
    const { email } = req.body;

    const user = await prisma.user.findUnique({ where: { email } });
    if (user) {
      const resetToken = await createToken(user.id, "PASSWORD_RESET");
      await sendPasswordResetEmail(user, resetToken);
    }

    res.json({
      message: "Jika email terdaftar, tautan reset password telah dikirim.",
    });
  } catch (error) {
    console.log(error);
    res.status(500).json({ message: "Internal server error" });
  }
};

// Set password baru memakai token reset
const resetPassword = async (req, res) => {
  try {
    const { token, password } = req.body;

    const userId = await consumeToken(token, "PASSWORD_RESET");
    if (!userId) {
      return res.status(400).json({
        message: "Token reset tidak valid atau sudah kedaluwarsa",
      });
    }

    const hashedPassword = await bcrypt.hash(password, 10);
    await prisma.user.update({
      where: { id: userId },
      data: { passwordHash: hashedPassword },
    });

    res.json({ message: "Password berhasil diperbarui. Silakan login kembali." });
  } catch (error) {
    console.log(error);
    res.status(500).json({ message: "Internal server error" });
  }
};

module.exports = {
  register,
  login,
  getMe,
  verifyEmail,
  forgotPassword,
  resetPassword,
};