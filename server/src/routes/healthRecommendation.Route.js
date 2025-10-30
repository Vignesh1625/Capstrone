import express from "express";
import { protect } from "../middleware/userAuth.Middleware.js";
import {
  createRecommendation,
  getRecommendations,
  updateRecommendationStatus,
  deleteRecommendation,
  generateRecommendations
} from "../controllers/healthRecommendation.Controller.js";

const router = express.Router();

router.post("/", protect, createRecommendation);
router.get("/", protect, getRecommendations);
router.patch("/:id/status", protect, updateRecommendationStatus);
router.delete("/:id", protect, deleteRecommendation);
router.post("/generate", protect, generateRecommendations); // New route for generating recommendations

export default router;