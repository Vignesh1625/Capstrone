import mongoose from "mongoose";

const providerSchema = new mongoose.Schema({
  name: { type: String, required: true },
  type: { type: String, enum: ["healthcare", "insurance"], required: true },
  specialties: [{ type: String }],
  contactInfo: {
    email: { type: String },
    phone: { type: String },
    website: { type: String }
  },
  compatible: { type: Boolean, default: true },
  rating: { type: Number, min: 0, max: 5, default: 0 },
  reviews: [{
    user: { type: mongoose.Schema.Types.ObjectId, ref: "User" },
    comment: { type: String },
    rating: { type: Number, min: 0, max: 5 }
  }]
}, { timestamps: true });

export default mongoose.model("Provider", providerSchema);
