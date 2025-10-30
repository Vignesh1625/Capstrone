import MedicalLog from "../models/userMedicalLog.Model.js";
import { validateMedicalLog } from "../utils/validators.js";
import { fetchDeviceData } from "../utils/dummyDeviceConnector.js";

// @desc    Create a medical log
// @route   POST /api/medical-logs
// @access  Private
export const createMedicalLog = async (req, res) => {
  try {
    const { activityType, duration, distance, intensity, caloriesBurned, date } = req.body;

    // Validate required fields
    const errors = validateMedicalLog({ activityType, duration, distance, intensity, caloriesBurned });
    if (errors.length > 0) {
      return res.status(400).json({
        success: false,
        message: errors.join(', '),
      });
    }

    // Create medical log
    const medicalLog = await MedicalLog.create({
      user: req.user.id,
      activityType,
      duration,
      distance, // Added
      intensity,
      caloriesBurned,
      date: date || Date.now(),
    });

    res.status(201).json({
      success: true,
      data: {
        _id: medicalLog._id,
        user: medicalLog.user,
        activityType: medicalLog.activityType,
        duration: medicalLog.duration,
        distance: medicalLog.distance,
        intensity: medicalLog.intensity,
        caloriesBurned: medicalLog.caloriesBurned,
        date: medicalLog.date,
      },
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};

// @desc    Get all medical logs for the current user
// @route   GET /api/medical-logs
// @access  Private
export const getMedicalLogs = async (req, res) => {
  try {
    const { activityType, dateStart, dateEnd } = req.query;
    const filter = { user: req.user.id };
    if (activityType) filter.activityType = activityType;
    if (dateStart || dateEnd) {
      filter.date = {};
      if (dateStart) filter.date.$gte = new Date(dateStart);
      if (dateEnd) filter.date.$lte = new Date(dateEnd);
    }
    const medicalLogs = await MedicalLog.find(filter).sort({ date: -1 });
    res.json({
      success: true,
      data: medicalLogs,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};

// @desc    Update a medical log
// @route   PUT /api/medical-logs/:id
// @access  Private
export const updateMedicalLog = async (req, res) => {
  try {
    const { activityType, duration, distance, intensity, caloriesBurned, date } = req.body;
    const medicalLog = await MedicalLog.findById(req.params.id);

    if (!medicalLog) {
      return res.status(404).json({
        success: false,
        message: "Medical log not found",
      });
    }

    // Check if the log belongs to the user
    if (medicalLog.user.toString() !== req.user.id) {
      return res.status(403).json({
        success: false,
        message: "Not authorized to update this log",
      });
    }

    // Validate provided fields
    const errors = validateMedicalLog({
      activityType: activityType || medicalLog.activityType,
      duration: duration || medicalLog.duration,
      distance: distance || medicalLog.distance,
      intensity: intensity || medicalLog.intensity,
      caloriesBurned: caloriesBurned || medicalLog.caloriesBurned,
    });
    if (errors.length > 0) {
      return res.status(400).json({
        success: false,
        message: errors.join(', '),
      });
    }

    // Update fields if provided
    medicalLog.activityType = activityType || medicalLog.activityType;
    medicalLog.duration = duration || medicalLog.duration;
    medicalLog.distance = distance || medicalLog.distance;
    medicalLog.intensity = intensity || medicalLog.intensity;
    medicalLog.caloriesBurned = caloriesBurned || medicalLog.caloriesBurned;
    medicalLog.date = date || medicalLog.date;

    const updatedLog = await medicalLog.save();

    res.json({
      success: true,
      data: {
        _id: updatedLog._id,
        user: updatedLog.user,
        activityType: updatedLog.activityType,
        duration: updatedLog.duration,
        distance: updatedLog.distance,
        intensity: updatedLog.intensity,
        caloriesBurned: updatedLog.caloriesBurned,
        date: updatedLog.date,
      },
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};

// @desc    Delete a medical log
// @route   DELETE /api/medical-logs/:id
// @access  Private
export const deleteMedicalLog = async (req, res) => {
  try {
    const medicalLog = await MedicalLog.findById(req.params.id);

    if (!medicalLog) {
      return res.status(404).json({
        success: false,
        message: "Medical log not found",
      });
    }

    // Check if the log belongs to the user
    if (medicalLog.user.toString() !== req.user.id) {
      return res.status(403).json({
        success: false,
        message: "Not authorized to delete this log",
      });
    }

    await medicalLog.deleteOne();

    res.json({
      success: true,
      message: "Medical log deleted",
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};

// @desc    Import medical log from device/app
// @route   POST /api/medical-logs/import
// @access  Private
export const importMedicalLog = async (req, res) => {
  try {
    const { type } = req.body;
    if (!type) {
      return res.status(400).json({ success: false, message: 'Type is required' });
    }
    const data = await fetchDeviceData(type, req.user._id);
    const errors = validateMedicalLog(data);
    if (errors.length > 0) {
      return res.status(400).json({ success: false, message: errors.join(', ') });
    }
    const medicalLog = await MedicalLog.create({
      user: req.user.id,
      activityType: data.activityType,
      duration: data.duration,
      distance: data.distance,
      intensity: data.intensity,
      caloriesBurned: data.caloriesBurned,
      date: data.date || Date.now(),
    });
    res.status(201).json({
      success: true,
      data: {
        _id: medicalLog._id,
        user: medicalLog.user,
        activityType: medicalLog.activityType,
        duration: medicalLog.duration,
        distance: medicalLog.distance,
        intensity: medicalLog.intensity,
        caloriesBurned: medicalLog.caloriesBurned,
        date: medicalLog.date,
      },
    });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};