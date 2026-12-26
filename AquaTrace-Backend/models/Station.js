const mongoose = require("mongoose");

const readingSchema = new mongoose.Schema(
  {
    waterLevel: {
      type: Number,
      required: true,
      min: 0
    },
    rainfall: {
      type: Number,
      default: null,
      min: 0
    },
    recordedAt: {
      type: Date,
      required: true
    }
  },
  { _id: true }
);

const stationSchema = new mongoose.Schema(
  {
    stationName: {
      type: String,
      required: true,
      trim: true
    },
    location: {
      type: String,
      required: true,
      trim: true
    },
    district: {
      type: String,
      required: true,
      trim: true
    },
    latitude: {
      type: Number,
      required: true,
      min: -90,
      max: 90
    },
    longitude: {
      type: Number,
      required: true,
      min: -180,
      max: 180
    },
    stationType: {
      type: String,
      default: "Observation Well"
    },
    status: {
      type: String,
      enum: ["Active", "Inactive"],
      default: "Active"
    },
    readings: {
      type: [readingSchema],
      default: []
    },
    createdBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User"
    }
  },
  { timestamps: true }
);

module.exports = mongoose.model("Station", stationSchema);
