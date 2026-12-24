import express from "express";
import mongoose from "mongoose";
import rateLimit from "express-rate-limit";

const categories = [
  "Learning content",
  "Career roadmaps",
  "Practice and tests",
  "Technical issue",
  "Feature suggestion",
  "Other",
];

const feedbackSchema = new mongoose.Schema(
  {
    category: {
      type: String,
      enum: categories,
      required: true,
    },

    rating: {
      type: Number,
      min: 1,
      max: 5,
      default: null,
    },

    message: {
      type: String,
      required: true,
      trim: true,
      minlength: 10,
      maxlength: 2000,
    },

    email: {
      type: String,
      trim: true,
      maxlength: 254,
      default: "",
    },
  },
  {
    timestamps: true,
    collection: "feedback",
  }
);

const Feedback =
  mongoose.models.Feedback ||
  mongoose.model("Feedback", feedbackSchema);

export function feedbackRouter({
  save = (data) => Feedback.create(data),
} = {}) {
  const router = express.Router();

  const limiter = rateLimit({
    windowMs: 10 * 60 * 1000,
    limit: 10,
    standardHeaders: true,
    legacyHeaders: false,
    message: {
      error: "Too many submissions. Please try again later.",
    },
  });

  router.post(
    "/feedback",
    limiter,
    async (req, res, next) => {

      const {
        category,
        rating = null,
        message,
        email = "",
      } = req.body || {};

      if (!categories.includes(category)) {
        return res.status(400).json({
          error: "Choose a valid feedback category.",
        });
      }

      if (
        typeof message !== "string" ||
        message.trim().length < 10 ||
        message.trim().length > 2000
      ) {
        return res.status(400).json({
          error: "Please enter 10 to 2,000 characters.",
        });
      }

      if (
        rating !== null &&
        (
          !Number.isInteger(rating) ||
          rating < 1 ||
          rating > 5
        )
      ) {
        return res.status(400).json({
          error: "Rating must be between 1 and 5.",
        });
      }

      if (
        typeof email !== "string" ||
        email.length > 254 ||
        (
          email.trim() &&
          !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(
            email.trim()
          )
        )
      ) {
        return res.status(400).json({
          error: "Enter a valid email or leave it blank.",
        });
      }

      try {
        await save({
          category,
          rating,
          message: message.trim(),
          email: email.trim(),
        });

        res.status(201).json({
          message: "Your feedback has been received.",
        });

      } catch (error) {
        next(error);
      }
    }
  );

  return router;
}