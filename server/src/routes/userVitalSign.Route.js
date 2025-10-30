import express from "express";
import { protect } from "../middleware/userAuth.Middleware.js";
import {
  createVitalSign,
  getVitalSigns,
  updateVitalSign,
  deleteVitalSign,
  importVitalSign
} from "../controllers/userVitalSign.Controller.js";

const router = express.Router();

router.post("/", protect, createVitalSign);
router.get("/", protect, getVitalSigns);
router.put("/:id", protect, updateVitalSign);
router.delete("/:id", protect, deleteVitalSign);
router.post("/import", protect, importVitalSign); // New route for vital sign import

export default router;