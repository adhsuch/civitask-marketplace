const prisma = require("../lib/prisma");

const getUserProfile = async (req, res) => {
  try {
    const { id } = req.params;

    const user = await prisma.user.findUnique({
      where: { id: Number(id) },
      select: {
        id: true,
        name: true,
        // email TIDAK diekspos di profil publik (mencegah email enumeration).
        // Email hanya boleh dilihat pemilik akun lewat /api/auth/me.
        bio: true,
        skills: true,
        avatarUrl: true,
        faculty: true,
        major: true,
        batch: true,
        whatsapp: true,
        ratingAvg: true,
        createdAt: true,
        reviewsGot: {
          include: {
            reviewer: {
              select: {
                id: true,
                name: true,
              },
            },
            task: {
              select: {
                id: true,
                title: true,
              },
            },
          },
        },
      },
    });

    if (!user) {
      return res.status(404).json({
        message: "User not found",
      });
    }

    res.json({
      message: "Get user profile success",
      user,
    });
  } catch (error) {
    console.log(error);
    res.status(500).json({
      message: "Internal server error",
    });
  }
};

const updateMyProfile = async (req, res) => {
  try {
    const { name, bio, skills, avatarUrl, faculty, major, batch, whatsapp } = req.body;

    const user = await prisma.user.update({
      where: { id: req.user.id },
      data: {
        name,
        bio,
        skills,
        avatarUrl,
        faculty,
        major,
        batch: batch ? parseInt(batch) : null,
        whatsapp,
      },
    });

    res.json({
      message: "Update profile success",
      user,
    });
  } catch (error) {
    console.log(error);
    res.status(500).json({
      message: "Internal server error",
    });
  }
};

module.exports = {
  getUserProfile,
  updateMyProfile,
};