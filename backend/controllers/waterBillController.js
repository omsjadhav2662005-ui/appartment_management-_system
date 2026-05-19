const WaterBill = require("../models/WaterBill");

const getWaterBills = async (req, res) => {
  try {
    const filter = {};
    if (req.query.residentId) filter.residentId = req.query.residentId;
    if (req.query.status) filter.paymentStatus = req.query.status;
    if (req.query.month) filter.month = req.query.month;
    if (req.query.year) filter.year = Number(req.query.year);
    if (req.query.wing) filter.wingId = req.query.wing;

    const bills = await WaterBill.find(filter)
      .populate({ path: "residentId", select: "name phone", populate: [{ path: "flat", select: "flatNumber" }, { path: "wing", select: "wingName" }] })
      .populate("flatId", "flatNumber")
      .populate("wingId", "wingName")
      .sort({ createdAt: -1 });
    res.json({ success: true, count: bills.length, data: bills });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

const getWaterBill = async (req, res) => {
  try {
    const bill = await WaterBill.findById(req.params.id).populate("residentId", "name phone email").populate("flatId", "flatNumber").populate("wingId", "wingName");
    if (!bill) return res.status(404).json({ success: false, message: "Bill not found" });
    res.json({ success: true, data: bill });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

const createWaterBill = async (req, res) => {
  try {
    const bill = await WaterBill.create(req.body);
    res.status(201).json({ success: true, message: "Water bill created", data: bill });
  } catch (error) {
    res.status(400).json({ success: false, message: error.message });
  }
};

const updateWaterBill = async (req, res) => {
  try {
    if (req.body.paymentStatus === "Paid" && !req.body.paidDate) {
      req.body.paidDate = new Date();
    }
    const bill = await WaterBill.findByIdAndUpdate(req.params.id, req.body, { new: true, runValidators: true });
    if (!bill) return res.status(404).json({ success: false, message: "Bill not found" });
    res.json({ success: true, message: "Water bill updated", data: bill });
  } catch (error) {
    res.status(400).json({ success: false, message: error.message });
  }
};

const deleteWaterBill = async (req, res) => {
  try {
    const bill = await WaterBill.findByIdAndDelete(req.params.id);
    if (!bill) return res.status(404).json({ success: false, message: "Bill not found" });
    res.json({ success: true, message: "Water bill deleted" });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

const getWaterBillSummary = async (req, res) => {
  try {
    const { year } = req.query;
    const matchStage = year ? { year: Number(year) } : {};
    const summary = await WaterBill.aggregate([
      { $match: matchStage },
      { $group: { _id: "$paymentStatus", total: { $sum: "$amount" }, count: { $sum: 1 } } },
    ]);
    res.json({ success: true, data: summary });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

module.exports = { getWaterBills, getWaterBill, createWaterBill, updateWaterBill, deleteWaterBill, getWaterBillSummary };
