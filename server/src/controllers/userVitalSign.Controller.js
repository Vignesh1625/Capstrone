import VitalSign from "../models/userVitalSign.Model.js";
import { io } from "socket.io-client";

// Initialize Socket.IO client for notifications
const socket = io('http://localhost:5000');

// Healthy ranges for alerts
const HEALTHY_RANGES = {
  bloodPressure: { systolic: { min: 90, max: 140 }, diastolic: { min: 60, max: 90 } },
  heartRate: { min: 60, max: 100 },
  bloodSugar: { min: 70, max: 120 },
  cholesterol: { min: 150, max: 200 },
};

// @desc    Create a vital sign log
// @route   POST /api/vital-signs
// @access  Private
export const createVitalSign = async (req, res) => {
  try {
    const { bloodPressure, heartRate, weight, bloodSugar, cholesterol, date } = req.body;

    // Basic validation
    if (!bloodPressure && !heartRate && !weight && !bloodSugar && !cholesterol) {
      return res.status(400).json({ success: false, message: "At least one vital sign must be provided." });
    }

    const vitalSign = await VitalSign.create({
      user: req.user.id,
      bloodPressure,
      heartRate,
      weight,
      bloodSugar,
      cholesterol,
      date: date || Date.now(),
    });

    // Check for out-of-range values and send alerts
    const alerts = [];
    if (bloodPressure) {
      if (bloodPressure.systolic < HEALTHY_RANGES.bloodPressure.systolic.min || bloodPressure.systolic > HEALTHY_RANGES.bloodPressure.systolic.max) {
        alerts.push(`Systolic BP (${bloodPressure.systolic}) out of range`);
      }
      if (bloodPressure.diastolic < HEALTHY_RANGES.bloodPressure.diastolic.min || bloodPressure.diastolic > HEALTHY_RANGES.bloodPressure.diastolic.max) {
        alerts.push(`Diastolic BP (${bloodPressure.diastolic}) out of range`);
      }
    }
    if (heartRate && (heartRate < HEALTHY_RANGES.heartRate.min || heartRate > HEALTHY_RANGES.heartRate.max)) {
      alerts.push(`Heart rate (${heartRate}) out of range`);
    }
    if (bloodSugar && (bloodSugar < HEALTHY_RANGES.bloodSugar.min || bloodSugar > HEALTHY_RANGES.bloodSugar.max)) {
      alerts.push(`Blood sugar (${bloodSugar}) out of range`);
    }
    if (cholesterol && (cholesterol < HEALTHY_RANGES.cholesterol.min || cholesterol > HEALTHY_RANGES.cholesterol.max)) {
      alerts.push(`Cholesterol (${cholesterol}) out of range`);
    }
    if (alerts.length > 0) {
      socket.emit('sendNotification', {
        userId: req.user.id,
        message: `Vital sign alert: ${alerts.join(', ')}`,
      });
    }

    res.status(201).json({ success: true, data: vitalSign });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// @desc    Get all vital sign logs for the current user
// @route   GET /api/vital-signs
// @access  Private
export const getVitalSigns = async (req, res) => {
  try {
    const { dateStart, dateEnd } = req.query;
    const filter = { user: req.user.id };
    if (dateStart || dateEnd) {
      filter.date = {};
      if (dateStart) filter.date.$gte = new Date(dateStart);
      if (dateEnd) filter.date.$lte = new Date(dateEnd);
    }
    const vitalSigns = await VitalSign.find(filter).sort({ date: -1 });
    res.json({ success: true, data: vitalSigns });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// @desc    Update a vital sign log
// @route   PUT /api/vital-signs/:id
// @access  Private
export const updateVitalSign = async (req, res) => {
  try {
    const vitalSign = await VitalSign.findById(req.params.id);
    if (!vitalSign) {
      return res.status(404).json({ success: false, message: "Vital sign log not found" });
    }
    if (vitalSign.user.toString() !== req.user.id) {
      return res.status(403).json({ success: false, message: "Not authorized to update this log" });
    }

    // Update fields if provided
    ["bloodPressure", "heartRate", "weight", "bloodSugar", "cholesterol", "date"].forEach(field => {
      if (req.body[field] !== undefined) vitalSign[field] = req.body[field];
    });

    // Check for out-of-range values
    const alerts = [];
    if (vitalSign.bloodPressure) {
      if (vitalSign.bloodPressure.systolic < HEALTHY_RANGES.bloodPressure.systolic.min || vitalSign.bloodPressure.systolic > HEALTHY_RANGES.bloodPressure.systolic.max) {
        alerts.push(`Systolic BP (${vitalSign.bloodPressure.systolic}) out of range`);
      }
      if (vitalSign.bloodPressure.diastolic < HEALTHY_RANGES.bloodPressure.diastolic.min || vitalSign.bloodPressure.diastolic > HEALTHY_RANGES.bloodPressure.diastolic.max) {
        alerts.push(`Diastolic BP (${vitalSign.bloodPressure.diastolic}) out of range`);
      }
    }
    if (vitalSign.heartRate && (vitalSign.heartRate < HEALTHY_RANGES.heartRate.min || vitalSign.heartRate > HEALTHY_RANGES.heartRate.max)) {
      alerts.push(`Heart rate (${vitalSign.heartRate}) out of range`);
    }
    if (vitalSign.bloodSugar && (vitalSign.bloodSugar < HEALTHY_RANGES.bloodSugar.min || vitalSign.bloodSugar > HEALTHY_RANGES.bloodSugar.max)) {
      alerts.push(`Blood sugar (${vitalSign.bloodSugar}) out of range`);
    }
    if (vitalSign.cholesterol && (vitalSign.cholesterol < HEALTHY_RANGES.cholesterol.min || vitalSign.cholesterol > HEALTHY_RANGES.cholesterol.max)) {
      alerts.push(`Cholesterol (${vitalSign.cholesterol}) out of range`);
    }
    if (alerts.length > 0) {
      socket.emit('sendNotification', {
        userId: req.user.id,
        message: `Vital sign alert: ${alerts.join(', ')}`,
      });
    }

    const updatedLog = await vitalSign.save();
    res.json({ success: true, data: updatedLog });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// @desc    Delete a vital sign log
// @route   DELETE /api/vital-signs/:id
// @access  Private
export const deleteVitalSign = async (req, res) => {
  try {
    const vitalSign = await VitalSign.findById(req.params.id);
    if (!vitalSign) {
      return res.status(404).json({ success: false, message: "Vital sign log not found" });
    }
    if (vitalSign.user.toString() !== req.user.id) {
      return res.status(403).json({ success: false, message: "Not authorized to delete this log" });
    }
    await vitalSign.deleteOne();
    res.json({ success: true, message: "Vital sign log deleted" });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// @desc    Import vital sign from device/app
// @route   POST /api/vital-signs/import
// @access  Private
export const importVitalSign = async (req, res) => {
  try {
    const { type } = req.body;
    if (!type) {
      return res.status(400).json({ success: false, message: 'Type is required' });
    }
    const data = await fetchDeviceData(type, req.user._id);
    if (!data.bloodPressure && !data.heartRate && !data.weight && !data.bloodSugar && !data.cholesterol) {
      return res.status(400).json({ success: false, message: "No valid vital sign data provided" });
    }
    const vitalSign = await VitalSign.create({
      user: req.user.id,
      bloodPressure: data.bloodPressure,
      heartRate: data.heartRate,
      weight: data.weight,
      bloodSugar: data.bloodSugar,
      cholesterol: data.cholesterol,
      date: data.date || Date.now(),
    });
    // Check for out-of-range values
    const alerts = [];
    if (vitalSign.bloodPressure) {
      if (vitalSign.bloodPressure.systolic < HEALTHY_RANGES.bloodPressure.systolic.min || vitalSign.bloodPressure.systolic > HEALTHY_RANGES.bloodPressure.systolic.max) {
        alerts.push(`Systolic BP (${vitalSign.bloodPressure.systolic}) out of range`);
      }
      if (vitalSign.bloodPressure.diastolic < HEALTHY_RANGES.bloodPressure.diastolic.min || vitalSign.bloodPressure.diastolic > HEALTHY_RANGES.bloodPressure.diastolic.max) {
        alerts.push(`Diastolic BP (${vitalSign.bloodPressure.diastolic}) out of range`);
      }
    }
    if (vitalSign.heartRate && (vitalSign.heartRate < HEALTHY_RANGES.heartRate.min || vitalSign.heartRate > HEALTHY_RANGES.heartRate.max)) {
      alerts.push(`Heart rate (${vitalSign.heartRate}) out of range`);
    }
    if (vitalSign.bloodSugar && (vitalSign.bloodSugar < HEALTHY_RANGES.bloodSugar.min || vitalSign.bloodSugar > HEALTHY_RANGES.bloodSugar.max)) {
      alerts.push(`Blood sugar (${vitalSign.bloodSugar}) out of range`);
    }
    if (vitalSign.cholesterol && (vitalSign.cholesterol < HEALTHY_RANGES.cholesterol.min || vitalSign.cholesterol > HEALTHY_RANGES.cholesterol.max)) {
      alerts.push(`Cholesterol (${vitalSign.cholesterol}) out of range`);
    }
    if (alerts.length > 0) {
      socket.emit('sendNotification', {
        userId: req.user.id,
        message: `Vital sign alert: ${alerts.join(', ')}`,
      });
    }
    res.status(201).json({ success: true, data: vitalSign });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};