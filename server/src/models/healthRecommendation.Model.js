import mongoose from "mongoose";

const healthRecommendationSchema = new mongoose.Schema({
  user: {
    type: mongoose.Schema.Types.ObjectId,
    ref: "User",
    required: true,
  },
  category: {
    type: String,
    enum: ["nutrition", "exercise", "lifestyle", "medical", "other"],
    required: true,
  },
  title: {
    type: String,
    required: true,
    trim: true,
  },
  details: {
    type: String,
    required: true,
    trim: true,
  },
  steps: [{
    type: String,
    trim: true,
  }],
  links: [{
    type: String,
    trim: true,
  }],
  status: {
    type: String,
    enum: ["pending", "completed", "ignored"],
    default: "pending",
  },
  priority: {
    type: String,
    enum: ["low", "medium", "high"],
    default: "medium",
  },
  createdAt: {
    type: Date,
    default: Date.now,
  }
}, {
  timestamps: true,
});

export default mongoose.model("HealthRecommendation", healthRecommendationSchema);
