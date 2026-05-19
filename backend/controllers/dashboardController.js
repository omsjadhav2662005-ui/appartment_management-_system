const Wing = require("../models/Wing");
const Flat = require("../models/Flat");
const Resident = require("../models/Resident");
const Vehicle = require("../models/Vehicle");
const Maintenance = require("../models/Maintenance");
const WaterBill = require("../models/WaterBill");

const getDashboardStats = async (req, res) => {
  try {
    const [
      totalWings, totalFlats, occupiedFlats, vacantFlats,
      totalResidents, activeResidents, totalVehicles,
      pendingMaintenance, paidMaintenance,
      pendingWater, paidWater,
    ] = await Promise.all([
      Wing.countDocuments(),
      Flat.countDocuments(),
      Flat.countDocuments({ occupancyStatus: "Occupied" }),
      Flat.countDocuments({ occupancyStatus: "Vacant" }),
      Resident.countDocuments(),
      Resident.countDocuments({ residentStatus: "Active" }),
      Vehicle.countDocuments(),
      Maintenance.aggregate([{ $match: { paymentStatus: "Pending" } }, { $group: { _id: null, total: { $sum: "$amount" }, count: { $sum: 1 } } }]),
      Maintenance.aggregate([{ $match: { paymentStatus: "Paid" } }, { $group: { _id: null, total: { $sum: "$amount" }, count: { $sum: 1 } } }]),
      WaterBill.aggregate([{ $match: { paymentStatus: "Pending" } }, { $group: { _id: null, total: { $sum: "$amount" }, count: { $sum: 1 } } }]),
      WaterBill.aggregate([{ $match: { paymentStatus: "Paid" } }, { $group: { _id: null, total: { $sum: "$amount" }, count: { $sum: 1 } } }]),
    ]);

    // Monthly collection for current year
    const currentYear = new Date().getFullYear();
    const monthlyCollection = await Maintenance.aggregate([
      { $match: { year: currentYear, paymentStatus: "Paid" } },
      { $group: { _id: "$month", total: { $sum: "$amount" } } },
      { $sort: { _id: 1 } },
    ]);

    // Recent activities
    const recentResidents = await Resident.find().sort({ createdAt: -1 }).limit(5).populate("wing", "wingName").populate("flat", "flatNumber");
    const recentMaintenance = await Maintenance.find({ paymentStatus: "Paid" }).sort({ paidDate: -1 }).limit(5).populate("residentId", "name");

    res.json({
      success: true,
      data: {
        overview: {
          totalWings, totalFlats, occupiedFlats, vacantFlats,
          totalResidents, activeResidents, totalVehicles,
          occupancyRate: totalFlats > 0 ? Math.round((occupiedFlats / totalFlats) * 100) : 0,
        },
        financials: {
          maintenancePending: pendingMaintenance[0]?.total || 0,
          maintenancePendingCount: pendingMaintenance[0]?.count || 0,
          maintenanceCollected: paidMaintenance[0]?.total || 0,
          waterPending: pendingWater[0]?.total || 0,
          waterPendingCount: pendingWater[0]?.count || 0,
          waterCollected: paidWater[0]?.total || 0,
          totalPending: (pendingMaintenance[0]?.total || 0) + (pendingWater[0]?.total || 0),
          totalCollected: (paidMaintenance[0]?.total || 0) + (paidWater[0]?.total || 0),
        },
        monthlyCollection,
        recentResidents,
        recentMaintenance,
      },
    });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

module.exports = { getDashboardStats };
