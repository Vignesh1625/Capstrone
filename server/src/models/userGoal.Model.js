import mongoose from "mongoose";

const activityTypes = [
  "Running",
  "Walking",
  "Cycling",
  "Gym Workout",
  "Swimming",
  "Other",
];

const goalSchema = new mongoose.Schema({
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
  target: {
    type: String,
    enum: {
      values: ["distance", "time", "calories"],
      message: "Target must be 'distance', 'time', or 'calories'",
    },
    required: [true, "Target is required"],
  },
  value: {
    type: Number,
    required: [true, "Target value is required"],
    min: [0, "Target value cannot be negative"],
  },
  deadline: {
    type: Date,
    required: [true, "Deadline is required"],
  },
}, {
  timestamps: true,
});

export default mongoose.model("Goal", goalSchema);