const express = require("express");
const authMiddleware = require("../middleware/auth.middleware");
const validate = require("../middleware/validate.middleware");
const { applicationSchema } = require("../validators/schemas");

const {
  acceptApplication,
  editApplication,
  deleteApplication,
} = require("../controllers/application.controller");

const router = express.Router();

router.patch("/:id/accept", authMiddleware, acceptApplication);
router.patch("/:id", authMiddleware, validate(applicationSchema), editApplication);
router.delete("/:id", authMiddleware, deleteApplication);

module.exports = router;