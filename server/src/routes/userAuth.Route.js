import express from "express";
import { register, login, getMe, updateProfile, importProfile } from "../controllers/userAuth.Controller.js";
import { protect } from "../middleware/userAuth.Middleware.js";

const router = express.Router();

// Auth Routes
router.post('/register', register);
router.post('/login', login);
router.get('/me', protect, getMe);
router.put('/profile', protect, updateProfile);
router.post('/import-profile', protect, importProfile); // New route for profile import

export default router;