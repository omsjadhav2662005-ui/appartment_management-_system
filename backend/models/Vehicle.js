const mongoose = require("mongoose");

const vehicleSchema = new mongoose.Schema(
  {
    residentId: { type: mongoose.Schema.Types.ObjectId, ref: "Resident", required: true },
    vehicleType: { type: String, enum: ["Car", "Bike"], required: true },
    vehicleNumber: { type: String, required: true, uppercase: true, trim: true },
    vehicleName: { type: String, trim: true },
    vehicleColor: { type: String, trim: true },
    parkingSlot: { type: String, trim: true },
    isActive: { type: Boolean, default: true },
  },
  { timestamps: true }
);

module.exports = mongoose.model("Vehicle", vehicleSchema);
