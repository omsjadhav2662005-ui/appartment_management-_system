const mongoose = require("mongoose");

const flatSchema = new mongoose.Schema(
  {
    flatNumber: { type: String, required: true, trim: true },
    wing: { type: mongoose.Schema.Types.ObjectId, ref: "Wing", required: true },
    floorNumber: { type: Number, default: 1 },
    flatType: { type: String, enum: ["1BHK", "2BHK", "3BHK"], required: true },
    occupancyStatus: {
      type: String,
      enum: ["Occupied", "Vacant"],
      default: "Vacant",
    },
    squareFeet: { type: Number, default: 0 },
    monthlyMaintenance: { type: Number, default: 0 },
  },
  { timestamps: true }
);

flatSchema.index({ flatNumber: 1, wing: 1 }, { unique: true });

module.exports = mongoose.model("Flat", flatSchema);
