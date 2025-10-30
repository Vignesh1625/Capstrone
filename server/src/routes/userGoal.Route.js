import express from "express";
import { protect } from "../middleware/userAuth.Middleware.js";
import {
  createGoal,
  getGoals,
  updateGoal,
  deleteGoal
} from "../controllers/userGoal.Controller.js";

const router = express.Router();

router.post("/", protect, createGoal);
router.get("/", protect, getGoals);
router.put("/:id", protect, updateGoal);
router.delete("/:id", protect, deleteGoal);

export default router;