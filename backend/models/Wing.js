const mongoose = require("mongoose");

const wingSchema = new mongoose.Schema(
  {
    wingName: { type: String, required: true, unique: true, uppercase: true, trim: true },
    totalFloors: { type: Number, default: 0 },
    description: { type: String, default: "" },
    totalFlats: { type: Number, default: 0 },
  },
  { timestamps: true }
);

module.exports = mongoose.model("Wing", wingSchema);
