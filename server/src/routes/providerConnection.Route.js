import express from "express";
import { protect } from "../middleware/userAuth.Middleware.js";
import {
  connectProvider,
  sendMessage,
  shareHealthData,
  scheduleAppointment,
  getAppointments,
  getProviderDirectory,
  addProviderReview,
  importDeviceData
} from "../controllers/providerConnection.Controller.js";

const router = express.Router();

router.post("/connect", protect, connectProvider);
router.post("/:connectionId/message", protect, sendMessage);
router.put("/:connectionId/share", protect, shareHealthData);
router.post("/:connectionId/appointment", protect, scheduleAppointment);
router.get("/appointments", protect, getAppointments);
router.get("/directory", protect, getProviderDirectory);
router.post("/provider/:providerId/review", protect, addProviderReview);
router.post("/import-device", protect, importDeviceData);

export default router;
