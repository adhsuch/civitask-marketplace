const prisma = require("../lib/prisma");

const applyTask = async (req, res) => {
  try {
    const { id } = req.params;
    const { message, bidPrice } = req.body;

    const task = await prisma.task.findUnique({
      where: { id: Number(id) },
    });

    if (!task) {
      return res.status(404).json({ message: "Task not found" });
    }

    if (task.ownerId === req.user.id) {
      return res.status(400).json({
        message: "You cannot apply to your own task",
      });
    }

    if (task.status !== "OPEN") {
      return res.status(400).json({
        message: "Task is not open for applications",
      });
    }

    const existingApplication = await prisma.application.findFirst({
      where: {
        taskId: Number(id),
        applicantId: req.user.id,
      },
    });

    if (existingApplication) {
      return res.status(400).json({
        message: "You already applied to this task",
      });
    }

    const application = await prisma.application.create({
      data: {
        taskId: Number(id),
        applicantId: req.user.id,
        message,
        bidPrice: Number(bidPrice),
      },
      include: {
        applicant: true,
        task: true,
      },
    });

    if (req.io) {
      req.io.to(`task_${id}`).emit('application_update');
    }

    res.status(201).json({
      message: "Apply task success",
      application,
    });
  } catch (error) {
    console.log(error);
    res.status(500).json({ message: "Internal server error" });
  }
};

const acceptApplication = async (req, res) => {
  try {
    const { id } = req.params;

    const application = await prisma.application.findUnique({
      where: { id: Number(id) },
      include: { task: true },
    });

    if (!application) {
      return res.status(404).json({ message: "Application not found" });
    }

    if (application.task.ownerId !== req.user.id) {
      return res.status(403).json({
        message: "Only task owner can accept applications",
      });
    }

    if (application.task.status !== "OPEN") {
      return res.status(400).json({
        message: "Task is not open",
      });
    }

    await prisma.application.updateMany({
      where: {
        taskId: application.taskId,
      },
      data: {
        status: "REJECTED",
      },
    });

    const acceptedApplication = await prisma.application.update({
      where: { id: Number(id) },
      data: {
        status: "ACCEPTED",
      },
    });

    const updatedTask = await prisma.task.update({
      where: { id: application.taskId },
      data: {
        status: "IN_PROGRESS",
      },
    });

    if (req.io) {
      req.io.to(`task_${application.taskId}`).emit('application_update');
    }

    res.json({
      message: "Application accepted successfully",
      application: acceptedApplication,
      task: updatedTask,
    });
  } catch (error) {
    console.log(error);
    res.status(500).json({ message: "Internal server error" });
  }
};

const editApplication = async (req, res) => {
  try {
    const { id } = req.params;
    const { message, bidPrice } = req.body;

    const application = await prisma.application.findUnique({
      where: { id: Number(id) },
      include: { task: true },
    });

    if (!application) return res.status(404).json({ message: "Application not found" });
    if (application.applicantId !== req.user.id) return res.status(403).json({ message: "Not authorized" });
    if (application.status !== "PENDING") return res.status(400).json({ message: "Only pending applications can be edited" });

    const updated = await prisma.application.update({
      where: { id: Number(id) },
      data: { message, bidPrice: Number(bidPrice) },
    });

    if (req.io) {
      req.io.to(`task_${application.taskId}`).emit('application_update');
    }

    res.json({ message: "Application updated", application: updated });
  } catch (error) {
    console.log(error);
    res.status(500).json({ message: "Internal server error" });
  }
};

const deleteApplication = async (req, res) => {
  try {
    const { id } = req.params;

    const application = await prisma.application.findUnique({
      where: { id: Number(id) },
    });

    if (!application) return res.status(404).json({ message: "Application not found" });
    if (application.applicantId !== req.user.id) return res.status(403).json({ message: "Not authorized" });

    await prisma.application.delete({
      where: { id: Number(id) },
    });

    if (req.io) {
      req.io.to(`task_${application.taskId}`).emit('application_update');
    }

    res.json({ message: "Application deleted" });
  } catch (error) {
    console.log(error);
    res.status(500).json({ message: "Internal server error" });
  }
};

module.exports = {
  applyTask,
  acceptApplication,
  editApplication,
  deleteApplication,
};