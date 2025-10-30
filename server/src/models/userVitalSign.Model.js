import mongoose from "mongoose";

const userVitalSignSchema = new mongoose.Schema({
  user: {
    type: mongoose.Schema.Types.ObjectId,
    ref: "User",
    required: true,
  },
  bloodPressure: {
    systolic: { type: Number, min: 50, max: 250 },
    diastolic: { type: Number, min: 30, max: 150 },
  },
  heartRate: {
    type: Number,
    min: 30,
    max: 220,
  },
  weight: {
    type: Number,
    min: 0,
    max: 500,
  },
  bloodSugar: {
    type: Number,
    min: 0,
    max: 1000,
  },
  cholesterol: {
    type: Number,
    min: 0,
    max: 1000,
  },
  date: {
    type: Date,
    default: Date.now,
  },
}, {
  timestamps: true,
});

export default mongoose.model("VitalSign", userVitalSignSchema);
