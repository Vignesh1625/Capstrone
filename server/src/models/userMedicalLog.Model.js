import mongoose from "mongoose";

// Define activity types
const activityTypes = [
  "Running",
  "Walking",
  "Cycling",
  "Gym Workout",
  "Swimming",
  "Other",
];

const userMedicalLogSchema = new mongoose.Schema(
  {
    user: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: [true, "User reference is required"],
    },
    activityType: {
      type: String,
      enum: {
        values: activityTypes,
        message: "Invalid activity type. Must be one of: {VALUE}",
      },
      required: [true, "Activity type is required"],
    },
    duration: {
      type: Number,
      required: [true, "Duration is required"],
      min: [0, "Duration cannot be negative"],
    }, // in minutes
    distance: {
      type: Number,
      min: [0, "Distance cannot be negative"],
      max: [100, "Distance cannot exceed 100 km"], // Added for User Story 2
    }, // in km
    intensity: {
      type: String,
      enum: {
        values: ["Low", "Medium", "High"],
        message: "Intensity must be 'Low', 'Medium', or 'High'",
      },
      required: [true, "Intensity is required"],
    },
    caloriesBurned: {
      type: Number,
      required: [true, "Calories burned is required"],
      min: [0, "Calories burned cannot be negative"],
    },
    date: {
      type: Date,
      default: Date.now,
    },
  },
  {
    timestamps: true,
  }
);

export default mongoose.model("MedicalLog", userMedicalLogSchema);