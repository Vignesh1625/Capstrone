import mongoose from "mongoose";

const providerConnectionSchema = new mongoose.Schema({
  user: {
    type: mongoose.Schema.Types.ObjectId,
    ref: "User",
    required: true,
  },
  provider: {
    type: mongoose.Schema.Types.ObjectId,
    ref: "Provider",
    required: true,
  },
  sharedData: [{
    type: String, // e.g. "vitalSigns", "medicalLogs", "recommendations"
  }],
  messages: [{
    sender: { type: String, enum: ["user", "provider"], required: true },
    content: { type: String, required: true },
    timestamp: { type: Date, default: Date.now }
  }],
  videoChatUrl: { type: String },
  appointments: [{
    date: { type: Date, required: true },
    type: { type: String, enum: ["consultation", "follow-up", "insurance"], required: true },
    status: { type: String, enum: ["scheduled", "completed", "cancelled"], default: "scheduled" },
    notes: { type: String }
  }]
}, { timestamps: true });

export default mongoose.model("ProviderConnection", providerConnectionSchema);
