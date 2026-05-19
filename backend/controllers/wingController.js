const Wing = require("../models/Wing");
const Flat = require("../models/Flat");

const getWings = async (req, res) => {
  try {
    const wings = await Wing.find().sort({ wingName: 1 });
    const wingsWithStats = await Promise.all(
      wings.map(async (wing) => {
        const totalFlats = await Flat.countDocuments({ wing: wing._id });
        const occupiedFlats = await Flat.countDocuments({ wing: wing._id, occupancyStatus: "Occupied" });
        return { ...wing.toObject(), totalFlats, occupiedFlats, vacantFlats: totalFlats - occupiedFlats };
      })
    );
    res.json({ success: true, count: wings.length, data: wingsWithStats });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

const getWing = async (req, res) => {
  try {
    const wing = await Wing.findById(req.params.id);
    if (!wing) return res.status(404).json({ success: false, message: "Wing not found" });
    res.json({ success: true, data: wing });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

const createWing = async (req, res) => {
  try {
    const wing = await Wing.create(req.body);
    res.status(201).json({ success: true, message: "Wing created successfully", data: wing });
  } catch (error) {
    res.status(400).json({ success: false, message: error.message });
  }
};

const updateWing = async (req, res) => {
  try {
    const wing = await Wing.findByIdAndUpdate(req.params.id, req.body, { new: true, runValidators: true });
    if (!wing) return res.status(404).json({ success: false, message: "Wing not found" });
    res.json({ success: true, message: "Wing updated", data: wing });
  } catch (error) {
    res.status(400).json({ success: false, message: error.message });
  }
};

const deleteWing = async (req, res) => {
  try {
    const flatsCount = await Flat.countDocuments({ wing: req.params.id });
    if (flatsCount > 0) {
      return res.status(400).json({ success: false, message: `Cannot delete wing. It has ${flatsCount} flats associated.` });
    }
    const wing = await Wing.findByIdAndDelete(req.params.id);
    if (!wing) return res.status(404).json({ success: false, message: "Wing not found" });
    res.json({ success: true, message: "Wing deleted successfully" });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

module.exports = { getWings, getWing, createWing, updateWing, deleteWing };
