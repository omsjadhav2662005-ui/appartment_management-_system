const mongoose = require("mongoose");

const waterBillSchema = new mongoose.Schema(
  {
    residentId: { type: mongoose.Schema.Types.ObjectId, ref: "Resident", required: true },
    flatId: { type: mongoose.Schema.Types.ObjectId, ref: "Flat" },
    wingId: { type: mongoose.Schema.Types.ObjectId, ref: "Wing" },
    previousReading: { type: Number, default: 0 },
    currentReading: { type: Number, required: true },
    meterReading: { type: Number },
    unitConsumed: { type: Number },
    ratePerUnit: { type: Number, default: 5 },
    amount: { type: Number, required: true },
    month: { type: String, required: true },
    year: { type: Number, required: true },
    dueDate: { type: Date },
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
  },
  { timestamps: true }
);

waterBillSchema.pre("save", function (next) {
  this.unitConsumed = this.currentReading - this.previousReading;
  this.meterReading = this.currentReading;
  next();
});

module.exports = mongoose.model("WaterBill", waterBillSchema);
