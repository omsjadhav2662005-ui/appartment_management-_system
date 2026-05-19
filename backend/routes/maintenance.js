const express = require("express");
const router = express.Router();
const { getMaintenanceBills, getMaintenanceBill, createMaintenanceBill, updateMaintenanceBill, deleteMaintenanceBill, getMaintenanceSummary } = require("../controllers/maintenanceController");
const { protect } = require("../middleware/auth");
router.use(protect);
router.get("/summary", getMaintenanceSummary);
router.route("/").get(getMaintenanceBills).post(createMaintenanceBill);
router.route("/:id").get(getMaintenanceBill).put(updateMaintenanceBill).delete(deleteMaintenanceBill);
module.exports = router;
