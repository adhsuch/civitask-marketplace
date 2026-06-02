const prisma = require("../lib/prisma");

const createTask = async (req, res) => {
  try {
    const { title, description, budget, deadline, categoryId, locationType, estimatedTime, attachmentUrl } = req.body;

    const task = await prisma.task.create({
      data: {
        title,
        description,
        budget: Number(budget),
        deadline: new Date(deadline),
        categoryId: Number(categoryId),
        locationType,
        estimatedTime,
        attachmentUrl,
        ownerId: req.user.id,
      },
      include: {
        owner: true,
        category: true,
      },
    });

    res.status(201).json({
      message: "Create task success",
      task,
    });
  } catch (error) {
    console.log(error);
    res.status(500).json({
      message: "Internal server error",
    });
  }
};

const getTasks = async (req, res) => {
  try {
    const oneDayAgo = new Date(Date.now() - 24 * 60 * 60 * 1000);

    const tasks = await prisma.task.findMany({
      where: {
        OR: [
          { status: { not: "COMPLETED" } },
          { 
            status: "COMPLETED", 
            updatedAt: { gte: oneDayAgo } 
          }
        ]
      },
      orderBy: {
        createdAt: "desc",
      },
      include: {
        owner: true,
        category: true,
        applications: true,
      },
    });

    res.json({
      message: "Get tasks success",
      tasks,
    });
  } catch (error) {
    console.log(error);
    res.status(500).json({
      message: "Internal server error",
    });
  }
};

const getTaskById = async (req, res) => {
  try {
    const { id } = req.params;

    const task = await prisma.task.findUnique({
      where: {
        id: Number(id),
      },
      include: {
        owner: {
          include: {
            _count: {
              select: { reviewsGot: true }
            }
          }
        },
        category: true,
        applications: {
          include: {
            applicant: true,
          },
        },
        reviews: true,
      },
    });

    if (!task) {
      return res.status(404).json({
        message: "Task not found",
      });
    }

    res.json({
      message: "Get task detail success",
      task,
    });
  } catch (error) {
    console.log(error);
    res.status(500).json({
      message: "Internal server error",
    });
  }
};

const completeTask = async (req, res) => {
  try {
    const { id } = req.params;

    const task = await prisma.task.findUnique({
      where: { id: Number(id) },
    });

    if (!task) {
      return res.status(404).json({
        message: "Task not found",
      });
    }

    if (task.ownerId !== req.user.id) {
      return res.status(403).json({
        message: "Only task owner can complete this task",
      });
    }

    if (task.status !== "IN_PROGRESS") {
      return res.status(400).json({
        message: "Only in-progress task can be completed",
      });
    }

    const updatedTask = await prisma.task.update({
      where: { id: Number(id) },
      data: {
        status: "COMPLETED",
      },
    });

    res.json({
      message: "Task completed successfully",
      task: updatedTask,
    });
  } catch (error) {
    console.log(error);
    res.status(500).json({
      message: "Internal server error",
    });
  }
};

const deleteTask = async (req, res) => {
  try {
    const { id } = req.params;

    const task = await prisma.task.findUnique({
      where: { id: Number(id) },
    });

    if (!task) {
      return res.status(404).json({
        message: "Task not found",
      });
    }

    if (task.ownerId !== req.user.id) {
      return res.status(403).json({
        message: "Only task owner can delete this task",
      });
    }

    await prisma.task.delete({
      where: { id: Number(id) },
    });

    res.json({
      message: "Task deleted successfully",
    });
  } catch (error) {
    console.log(error);
    res.status(500).json({
      message: "Internal server error",
    });
  }
};

module.exports = {
  createTask,
  getTasks,
  getTaskById,
  completeTask,
  deleteTask,
};