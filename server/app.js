import express from "express";
import cors from "cors";
import dotenv from "dotenv";
import connectDB from "./src/config/db.js";
import userAuthRoutes from "./src/routes/userAuth.Route.js";
import userMedicalLogRoutes from "./src/routes/userMedicalLog.Route.js";
import userVitalSignRoutes from "./src/routes/userVitalSign.Route.js";
import healthRecommendationRoutes from "./src/routes/healthRecommendation.Route.js";
import providerConnectionRoutes from "./src/routes/providerConnection.Route.js";
import userGoalRoutes from "./src/routes/userGoal.Route.js"; // New
import reminderRoutes from "./src/routes/reminder.Route.js"; // New
import requestLogger from "./src/utils/request-logger.js";
import errorLogger from "./src/utils/error-Logger.js";
import { Server as SocketIO } from "socket.io";
import http from "http";

dotenv.config();

// Connect to MongoDB
connectDB();

const app = express();

// Middleware
app.use(cors());
app.use(express.json());
app.use(express.urlencoded({ extended: true }));
app.use(requestLogger);

// Routes
app.use('/api/auth', userAuthRoutes);
app.use('/api/medical-logs', userMedicalLogRoutes);
app.use('/api/vital-signs', userVitalSignRoutes);
app.use('/api/recommendations', healthRecommendationRoutes);
app.use('/api/providers', providerConnectionRoutes);
app.use('/api/goals', userGoalRoutes); // New
app.use('/api/reminders', reminderRoutes); // New

// Health check route
app.get('/', (req, res) => {
  res.json({ 
    success: true, 
    message: 'HealthPulse API is running',
    version: '1.0.0'
  });
});

// Error logging middleware
app.use(errorLogger);

// Error handling middleware
app.use((err, req, res, next) => {
  console.error(err.stack);
  res.status(500).json({ 
    success: false, 
    message: 'Something went wrong!',
    error: process.env.NODE_ENV === 'development' ? err.message : undefined
  });
});

// 404 handler
app.use((req, res) => {
  res.status(404).json({ 
    success: false, 
    message: 'Route not found' 
  });
});

const PORT = process.env.PORT || 5000;

const server = http.createServer(app);
const io = new SocketIO(server, {
  cors: {
    origin: "*",
    methods: ["GET", "POST"]
  }
});

// Socket.io for provider messaging, notifications, and reminders
io.on("connection", (socket) => {
  console.log("Provider/user connected:", socket.id);

  socket.on("joinProviderRoom", ({ userId, providerId }) => {
    const room = `provider_${providerId}_user_${userId}`;
    socket.join(room);
  });

  socket.on("joinUserRoom", ({ userId }) => {
    socket.join(`user_${userId}`);
  });

  socket.on("sendMessage", async ({ room, sender, content, userId, providerId }) => {
    io.to(room).emit("receiveMessage", { sender, content, timestamp: new Date() });
  });

  socket.on("sendNotification", ({ userId, message }) => {
    io.to(`user_${userId}`).emit("notification", { message, timestamp: new Date() });
  });

  socket.on("sendReminder", ({ userId, message }) => {
    io.to(`user_${userId}`).emit("notification", { message, timestamp: new Date() });
  });

  socket.on("disconnect", () => {
    console.log("Socket disconnected:", socket.id);
  });
});

server.listen(PORT, () => {
  console.log(`🚀 Server running on port ${PORT}`);
});