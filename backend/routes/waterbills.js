const express = require("express");
const router = express.Router();
const { getWaterBills, getWaterBill, createWaterBill, updateWaterBill, deleteWaterBill, getWaterBillSummary } = require("../controllers/waterBillController");
const { protect } = require("../middleware/auth");
router.use(protect);
router.get("/summary", getWaterBillSummary);
router.route("/").get(getWaterBills).post(createWaterBill);
router.route("/:id").get(getWaterBill).put(updateWaterBill).delete(deleteWaterBill);
module.exports = router;
