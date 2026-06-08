const express = require("express");
const authMiddleware = require("../middleware/auth.middleware");
const validate = require("../middleware/validate.middleware");
const {
  createTaskSchema,
  applicationSchema,
} = require("../validators/schemas");
const {
  createTask,
  getTasks,
  getTaskById,
  completeTask,
  deleteTask,
} = require("../controllers/task.controller");

const router = express.Router();

const { applyTask } = require("../controllers/application.controller");

router.get("/", getTasks);
router.get("/:id", getTaskById);
router.post("/", authMiddleware, validate(createTaskSchema), createTask);
router.post("/:id/apply", authMiddleware, validate(applicationSchema), applyTask);
router.patch("/:id/complete", authMiddleware, completeTask);
router.delete("/:id", authMiddleware, deleteTask);

module.exports = router;