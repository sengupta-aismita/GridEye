import mongoose from "mongoose";

const detectionSchema = new mongoose.Schema(
  {
    personDetected: {
      type: Boolean,
      default: false,
    },

    confidence: {
      type: Number,
      default: 0,
    },
  },
  {
    timestamps: true,
  }
);

export const Detection = mongoose.model(
  "Detection",
  detectionSchema
);