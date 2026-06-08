const express = require("express");
const authMiddleware = require("../middleware/auth.middleware");
const validate = require("../middleware/validate.middleware");
const { updateProfileSchema } = require("../validators/schemas");

const {
  getUserProfile,
  updateMyProfile,
} = require("../controllers/user.controller");

const router = express.Router();

router.get("/:id", getUserProfile);
router.put("/me/profile", authMiddleware, validate(updateProfileSchema), updateMyProfile);

module.exports = router;