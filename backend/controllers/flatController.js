const Flat = require("../models/Flat");
const Resident = require("../models/Resident");

const getFlats = async (req, res) => {
  try {
    const filter = {};
    if (req.query.wing) filter.wing = req.query.wing;
    if (req.query.status) filter.occupancyStatus = req.query.status;
    if (req.query.type) filter.flatType = req.query.type;

    const flats = await Flat.find(filter).populate("wing", "wingName").sort({ flatNumber: 1 });
    res.json({ success: true, count: flats.length, data: flats });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

const getFlat = async (req, res) => {
  try {
    const flat = await Flat.findById(req.params.id).populate("wing", "wingName");
    if (!flat) return res.status(404).json({ success: false, message: "Flat not found" });
    const residents = await Resident.find({ flat: flat._id, residentStatus: "Active" });
    res.json({ success: true, data: { ...flat.toObject(), residents } });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

const createFlat = async (req, res) => {
  try {
    const flat = await Flat.create(req.body);
    await flat.populate("wing", "wingName");
    res.status(201).json({ success: true, message: "Flat created successfully", data: flat });
  } catch (error) {
    res.status(400).json({ success: false, message: error.message });
  }
};

const updateFlat = async (req, res) => {
  try {
    const flat = await Flat.findByIdAndUpdate(req.params.id, req.body, { new: true, runValidators: true }).populate("wing", "wingName");
    if (!flat) return res.status(404).json({ success: false, message: "Flat not found" });
    res.json({ success: true, message: "Flat updated", data: flat });
  } catch (error) {
    res.status(400).json({ success: false, message: error.message });
  }
};

const deleteFlat = async (req, res) => {
  try {
    const residentsCount = await Resident.countDocuments({ flat: req.params.id });
    if (residentsCount > 0) {
      return res.status(400).json({ success: false, message: `Cannot delete flat. It has ${residentsCount} residents.` });
    }
    const flat = await Flat.findByIdAndDelete(req.params.id);
    if (!flat) return res.status(404).json({ success: false, message: "Flat not found" });
    res.json({ success: true, message: "Flat deleted successfully" });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

module.exports = { getFlats, getFlat, createFlat, updateFlat, deleteFlat };
