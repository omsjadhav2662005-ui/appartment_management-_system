const Resident = require("../models/Resident");
const Flat = require("../models/Flat");
const Vehicle = require("../models/Vehicle");

const getResidents = async (req, res) => {
  try {
    const filter = {};
    if (req.query.wing) filter.wing = req.query.wing;
    if (req.query.flat) filter.flat = req.query.flat;
    if (req.query.status) filter.residentStatus = req.query.status;
    if (req.query.type) filter.occupancyType = req.query.type;
    if (req.query.search) {
      filter.$or = [
        { name: { $regex: req.query.search, $options: "i" } },
        { email: { $regex: req.query.search, $options: "i" } },
        { phone: { $regex: req.query.search, $options: "i" } },
      ];
    }

    const residents = await Resident.find(filter)
      .populate("wing", "wingName")
      .populate("flat", "flatNumber flatType")
      .sort({ createdAt: -1 });
    res.json({ success: true, count: residents.length, data: residents });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

const getResident = async (req, res) => {
  try {
    const resident = await Resident.findById(req.params.id)
      .populate("wing", "wingName")
      .populate("flat", "flatNumber flatType floorNumber");
    if (!resident) return res.status(404).json({ success: false, message: "Resident not found" });
    const vehicles = await Vehicle.find({ residentId: resident._id });
    res.json({ success: true, data: { ...resident.toObject(), vehicles } });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

const createResident = async (req, res) => {
  try {
    const resident = await Resident.create(req.body);
    // Update flat occupancy
    await Flat.findByIdAndUpdate(req.body.flat, { occupancyStatus: "Occupied" });
    await resident.populate("wing", "wingName");
    await resident.populate("flat", "flatNumber flatType");
    res.status(201).json({ success: true, message: "Resident added successfully", data: resident });
  } catch (error) {
    res.status(400).json({ success: false, message: error.message });
  }
};

const updateResident = async (req, res) => {
  try {
    const resident = await Resident.findByIdAndUpdate(req.params.id, req.body, { new: true, runValidators: true })
      .populate("wing", "wingName")
      .populate("flat", "flatNumber flatType");
    if (!resident) return res.status(404).json({ success: false, message: "Resident not found" });

    // If status changed to Left, update flat to Vacant
    if (req.body.residentStatus === "Left") {
      const otherActiveResidents = await Resident.countDocuments({
        flat: resident.flat._id,
        residentStatus: "Active",
        _id: { $ne: resident._id },
      });
      if (otherActiveResidents === 0) {
        await Flat.findByIdAndUpdate(resident.flat._id, { occupancyStatus: "Vacant" });
      }
    }

    res.json({ success: true, message: "Resident updated", data: resident });
  } catch (error) {
    res.status(400).json({ success: false, message: error.message });
  }
};

const deleteResident = async (req, res) => {
  try {
    const resident = await Resident.findByIdAndDelete(req.params.id);
    if (!resident) return res.status(404).json({ success: false, message: "Resident not found" });
    // Delete associated vehicles
    await Vehicle.deleteMany({ residentId: req.params.id });
    res.json({ success: true, message: "Resident deleted successfully" });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

module.exports = { getResidents, getResident, createResident, updateResident, deleteResident };
