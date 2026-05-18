const express = require("express");
const authMiddleware = require("../middleware/auth.middleware");

const {
  acceptApplication,
} = require("../controllers/application.controller");

const router = express.Router();

router.patch("/:id/accept", authMiddleware, acceptApplication);

module.exports = router;