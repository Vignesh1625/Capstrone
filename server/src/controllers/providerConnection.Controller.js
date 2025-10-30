import ProviderConnection from "../models/providerConnection.Model.js";
import Provider from "../models/provider.Model.js";
import { fetchDeviceData } from "../utils/dummyDeviceConnector.js";
import { io } from "socket.io-client";
import { validateSharedData } from "../utils/validators.js";

// Initialize Socket.IO client for provider chat server
const providerSocket = io('http://localhost:4001', {
  auth: { token: 'provider-token' }
});

// Assume io is exported from app.js or initialized here for demonstration
let io;
export function setSocketIO(socketInstance) {
  io = socketInstance;
}

// Connect to provider
export const connectProvider = async (req, res) => {
  try {
    const { providerId, sharedData } = req.body;
    const provider = await Provider.findById(providerId);
    if (!provider || !provider.compatible) {
      return res.status(400).json({ success: false, message: "Provider not compatible or not found." });
    }
    if (sharedData && sharedData.length > 0) {
      const errors = validateSharedData(sharedData);
      if (errors.length > 0) {
        return res.status(400).json({ success: false, message: errors.join(', ') });
      }
    }
    const connection = await ProviderConnection.create({
      user: req.user.id,
      provider: providerId,
      sharedData: sharedData || []
    });
    res.status(201).json({ success: true, data: connection });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// Send secure message
export const sendMessage = async (req, res) => {
  try {
    const { connectionId } = req.params;
    const { content } = req.body;
    const connection = await ProviderConnection.findOne({ _id: connectionId, user: req.user.id });
    if (!connection) return res.status(404).json({ success: false, message: "Connection not found." });
    connection.messages.push({ sender: "user", content });
    await connection.save();
    // Emit message via socket.io to main app and provider server
    if (io) {
      const room = `provider_${connection.provider}_user_${req.user.id}`;
      io.to(room).emit("receiveMessage", { sender: "user", content, timestamp: new Date() });
      providerSocket.emit('sendProviderMessage', {
        userId: req.user.id,
        providerId: connection.provider.toString(),
        content
      });
    }
    res.json({ success: true, data: connection.messages });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// Share health data
export const shareHealthData = async (req, res) => {
  try {
    const { connectionId } = req.params;
    const { sharedData } = req.body;
    const connection = await ProviderConnection.findOne({ _id: connectionId, user: req.user.id });
    if (!connection) return res.status(404).json({ success: false, message: "Connection not found." });
    if (sharedData && sharedData.length > 0) {
      const errors = validateSharedData(sharedData);
      if (errors.length > 0) {
        return res.status(400).json({ success: false, message: errors.join(', ') });
      }
      connection.sharedData = sharedData;
      await connection.save();
    }
    res.json({ success: true, data: connection.sharedData });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// Schedule appointment
export const scheduleAppointment = async (req, res) => {
  try {
    const { connectionId } = req.params;
    const { date, type, notes } = req.body;
    const connection = await ProviderConnection.findOne({ _id: connectionId, user: req.user.id });
    if (!connection) return res.status(404).json({ success: false, message: "Connection not found." });
    if (!date || !type) {
      return res.status(400).json({ success: false, message: "Date and type are required." });
    }
    connection.appointments.push({ date, type, notes });
    await connection.save();
    // Emit notification
    if (io) {
      io.to(`user_${req.user.id}`).emit("notification", {
        message: `Appointment scheduled for ${new Date(date).toLocaleDateString()}`,
        timestamp: new Date()
      });
      providerSocket.emit('sendProviderNotification', {
        userId: req.user.id,
        message: `New appointment scheduled by user ${req.user.id} for ${new Date(date).toLocaleDateString()}`
      });
    }
    res.json({ success: true, data: connection.appointments });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// Get appointments
export const getAppointments = async (req, res) => {
  try {
    const connections = await ProviderConnection.find({ user: req.user.id }).populate("provider");
    const appointments = connections.flatMap(conn => conn.appointments.map(app => ({
      ...app.toObject(),
      provider: conn.provider
    })));
    res.json({ success: true, data: appointments });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// Get provider directory
export const getProviderDirectory = async (req, res) => {
  try {
    const providers = await Provider.find({ compatible: true });
    res.json({ success: true, data: providers });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// Add provider review
export const addProviderReview = async (req, res) => {
  try {
    const { providerId } = req.params;
    const { comment, rating } = req.body;
    const provider = await Provider.findById(providerId);
    if (!provider) return res.status(404).json({ success: false, message: "Provider not found." });
    provider.reviews.push({ user: req.user.id, comment, rating });
    provider.rating = provider.reviews.reduce((sum, r) => sum + r.rating, 0) / provider.reviews.length;
    await provider.save();
    res.json({ success: true, data: provider.reviews });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// Example endpoint to import data from device/app
export const importDeviceData = async (req, res) => {
  try {
    const { type } = req.body;
    const data = await fetchDeviceData(type, req.user.id);
    res.json({ success: true, data });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};