const express = require("express");
const authMiddleware = require("../middleware/auth.middleware");

const {
  getMyTasks,
  getMyApplications,
  getDashboardStats,
} = require("../controllers/dashboard.controller");

const router = express.Router();

router.get("/my-tasks", authMiddleware, getMyTasks);
router.get("/my-applications", authMiddleware, getMyApplications);
router.get("/stats", authMiddleware, getDashboardStats);

module.exports = router;