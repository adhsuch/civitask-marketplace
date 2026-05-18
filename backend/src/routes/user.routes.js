const express = require("express");
const authMiddleware = require("../middleware/auth.middleware");

const {
  getUserProfile,
  updateMyProfile,
} = require("../controllers/user.controller");

const router = express.Router();

router.get("/:id", getUserProfile);
router.put("/me/profile", authMiddleware, updateMyProfile);

module.exports = router;