const mongoose = require("mongoose");

const maintenanceSchema = new mongoose.Schema(
  {
    residentId: { type: mongoose.Schema.Types.ObjectId, ref: "Resident", required: true },
    flatId: { type: mongoose.Schema.Types.ObjectId, ref: "Flat" },
    wingId: { type: mongoose.Schema.Types.ObjectId, ref: "Wing" },
    amount: { type: Number, required: true },
    month: { type: String, required: true },
    year: { type: Number, required: true },
    dueDate: { type: Date, required: true },
    paidDate: { type: Date },
    paymentStatus: {
      type: String,
      enum: ["Paid", "Pending", "Overdue"],
      default: "Pending",
    },
    paymentMethod: {
      type: String,
      enum: ["Cash", "Online", "Cheque", "UPI"],
    },
    transactionId: { type: String, default: "" },
    notes: { type: String, default: "" },
    lateFee: { type: Number, default: 0 },
  },
  { timestamps: true }
);

module.exports = mongoose.model("Maintenance", maintenanceSchema);
