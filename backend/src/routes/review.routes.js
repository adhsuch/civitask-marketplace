const express = require("express");
const authMiddleware = require("../middleware/auth.middleware");
const validate = require("../middleware/validate.middleware");
const { reviewSchema } = require("../validators/schemas");

const {
  createReview,
} = require("../controllers/review.controller");

const router = express.Router();

router.post("/tasks/:id", authMiddleware, validate(reviewSchema), createReview);

module.exports = router;