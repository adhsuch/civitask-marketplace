const express = require("express");
const authMiddleware = require("../middleware/auth.middleware");

const {
  acceptApplication,
  editApplication,
  deleteApplication,
} = require("../controllers/application.controller");

const router = express.Router();

router.patch("/:id/accept", authMiddleware, acceptApplication);
router.patch("/:id", authMiddleware, editApplication);
router.delete("/:id", authMiddleware, deleteApplication);

module.exports = router;