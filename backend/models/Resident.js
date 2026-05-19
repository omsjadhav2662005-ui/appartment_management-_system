const mongoose = require("mongoose");

const residentSchema = new mongoose.Schema(
  {
    name: { type: String, required: true, trim: true },
    email: { type: String, lowercase: true, trim: true },
    phone: { type: String, trim: true },
    alternatePhone: { type: String, trim: true },
    familyMembers: { type: Number, default: 1 },
    wing: { type: mongoose.Schema.Types.ObjectId, ref: "Wing", required: true },
    flat: { type: mongoose.Schema.Types.ObjectId, ref: "Flat", required: true },
    residentStatus: {
      type: String,
      enum: ["Active", "Inactive", "Left"],
      default: "Active",
    },
    occupancyType: {
      type: String,
      enum: ["Owner", "Tenant"],
      required: true,
    },
    vehicleCount: { type: Number, default: 0 },
    moveInDate: { type: Date, default: Date.now },
    moveOutDate: { type: Date },
    idProof: { type: String, default: "" },
    emergencyContact: { type: String, default: "" },
    notes: { type: String, default: "" },
  },
  { timestamps: true }
);

module.exports = mongoose.model("Resident", residentSchema);
