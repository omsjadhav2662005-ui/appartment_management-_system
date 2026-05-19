const Vehicle = require("../models/Vehicle");
const Resident = require("../models/Resident");

const getVehicles = async (req, res) => {
  try {
    const filter = {};
    if (req.query.type) filter.vehicleType = req.query.type;
    if (req.query.residentId) filter.residentId = req.query.residentId;
    if (req.query.search) {
      filter.$or = [
        { vehicleNumber: { $regex: req.query.search, $options: "i" } },
        { vehicleName: { $regex: req.query.search, $options: "i" } },
        { parkingSlot: { $regex: req.query.search, $options: "i" } },
      ];
    }

    const vehicles = await Vehicle.find(filter)
      .populate({ path: "residentId", select: "name phone", populate: [{ path: "wing", select: "wingName" }, { path: "flat", select: "flatNumber" }] })
      .sort({ createdAt: -1 });
    res.json({ success: true, count: vehicles.length, data: vehicles });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

const getVehicle = async (req, res) => {
  try {
    const vehicle = await Vehicle.findById(req.params.id).populate("residentId", "name phone flat wing");
    if (!vehicle) return res.status(404).json({ success: false, message: "Vehicle not found" });
    res.json({ success: true, data: vehicle });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

const createVehicle = async (req, res) => {
  try {
    const vehicle = await Vehicle.create(req.body);
    await Resident.findByIdAndUpdate(req.body.residentId, { $inc: { vehicleCount: 1 } });
    await vehicle.populate({ path: "residentId", select: "name phone" });
    res.status(201).json({ success: true, message: "Vehicle added successfully", data: vehicle });
  } catch (error) {
    res.status(400).json({ success: false, message: error.message });
  }
};

const updateVehicle = async (req, res) => {
  try {
    const vehicle = await Vehicle.findByIdAndUpdate(req.params.id, req.body, { new: true, runValidators: true }).populate("residentId", "name phone");
    if (!vehicle) return res.status(404).json({ success: false, message: "Vehicle not found" });
    res.json({ success: true, message: "Vehicle updated", data: vehicle });
  } catch (error) {
    res.status(400).json({ success: false, message: error.message });
  }
};

const deleteVehicle = async (req, res) => {
  try {
    const vehicle = await Vehicle.findByIdAndDelete(req.params.id);
    if (!vehicle) return res.status(404).json({ success: false, message: "Vehicle not found" });
    await Resident.findByIdAndUpdate(vehicle.residentId, { $inc: { vehicleCount: -1 } });
    res.json({ success: true, message: "Vehicle deleted successfully" });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

module.exports = { getVehicles, getVehicle, createVehicle, updateVehicle, deleteVehicle };
