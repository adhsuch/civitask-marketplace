const prisma = require("../lib/prisma");

const createReview = async (req, res) => {
  try {
    const { id } = req.params;
    const { rating, comment } = req.body;

    const task = await prisma.task.findUnique({
      where: { id: Number(id) },
      include: {
        applications: true,
      },
    });

    if (!task) {
      return res.status(404).json({ message: "Task not found" });
    }

    if (task.ownerId !== req.user.id) {
      return res.status(403).json({
        message: "Only task owner can review freelancer",
      });
    }

    if (task.status !== "COMPLETED") {
      return res.status(400).json({
        message: "Task must be completed before review",
      });
    }

    const acceptedApplication = task.applications.find(
      (app) => app.status === "ACCEPTED"
    );

    if (!acceptedApplication) {
      return res.status(400).json({
        message: "No accepted freelancer found",
      });
    }

    const existingReview = await prisma.review.findFirst({
      where: {
        taskId: task.id,
        reviewerId: req.user.id,
        revieweeId: acceptedApplication.applicantId,
      },
    });

    if (existingReview) {
      return res.status(400).json({
        message: "You already reviewed this task",
      });
    }

    const review = await prisma.review.create({
      data: {
        taskId: task.id,
        reviewerId: req.user.id,
        revieweeId: acceptedApplication.applicantId,
        rating: Number(rating),
        comment,
      },
    });

    const reviews = await prisma.review.findMany({
      where: {
        revieweeId: acceptedApplication.applicantId,
      },
    });

    const ratingAvg =
      reviews.reduce((sum, item) => sum + item.rating, 0) / reviews.length;

    await prisma.user.update({
      where: {
        id: acceptedApplication.applicantId,
      },
      data: {
        ratingAvg,
      },
    });

    res.status(201).json({
      message: "Review created successfully",
      review,
      ratingAvg,
    });
  } catch (error) {
    console.log(error);
    res.status(500).json({ message: "Internal server error" });
  }
};

module.exports = {
  createReview,
};