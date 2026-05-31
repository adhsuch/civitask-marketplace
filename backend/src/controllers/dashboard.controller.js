const prisma = require("../lib/prisma");

const getMyTasks = async (req, res) => {
  try {
    const tasks = await prisma.task.findMany({
      where: {
        ownerId: req.user.id,
      },
      orderBy: {
        createdAt: "desc",
      },
      include: {
        category: true,
        applications: {
          include: {
            applicant: true,
          },
        },
        reviews: true,
      },
    });

    res.json({
      message: "Get my tasks success",
      tasks,
    });
  } catch (error) {
    console.log(error);
    res.status(500).json({ message: "Internal server error" });
  }
};

const getMyApplications = async (req, res) => {
  try {
    const applications = await prisma.application.findMany({
      where: {
        applicantId: req.user.id,
      },
      orderBy: {
        createdAt: "desc",
      },
      include: {
        task: {
          include: {
            owner: true,
            category: true,
          },
        },
      },
    });

    res.json({
      message: "Get my applications success",
      applications,
    });
  } catch (error) {
    console.log(error);
    res.status(500).json({ message: "Internal server error" });
  }
};

const getDashboardStats = async (req, res) => {
  try {
    const createdTasks = await prisma.task.count({
      where: { ownerId: req.user.id },
    });

    const applicationsSent = await prisma.application.count({
      where: { applicantId: req.user.id },
    });

    const completedTasks = await prisma.task.count({
      where: {
        ownerId: req.user.id,
        status: "COMPLETED",
      },
    });

    const acceptedApplications = await prisma.application.count({
      where: {
        applicantId: req.user.id,
        status: "ACCEPTED",
        task: {
          status: {
            not: "COMPLETED"
          }
        }
      },
    });

    res.json({
      message: "Get dashboard stats success",
      stats: {
        createdTasks,
        applicationsSent,
        completedTasks,
        acceptedApplications,
        ratingAvg: req.user.ratingAvg,
      },
    });
  } catch (error) {
    console.log(error);
    res.status(500).json({ message: "Internal server error" });
  }
};

module.exports = {
  getMyTasks,
  getMyApplications,
  getDashboardStats,
};