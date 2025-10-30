import express from "express";
import { protect } from "../middleware/userAuth.Middleware.js";
import {
  createMedicalLog,
  getMedicalLogs,
  updateMedicalLog,
  deleteMedicalLog
} from "../controllers/userMedicalLog.Controller.js";

const router = express.Router();

router.post("/", protect, createMedicalLog);
router.get("/", protect, getMedicalLogs);
router.put("/:id", protect, updateMedicalLog);
router.delete("/:id", protect, deleteMedicalLog);

export default router;
