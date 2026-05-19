const express = require("express");
const router = express.Router();
const { getWings, getWing, createWing, updateWing, deleteWing } = require("../controllers/wingController");
const { protect } = require("../middleware/auth");
router.use(protect);
router.route("/").get(getWings).post(createWing);
router.route("/:id").get(getWing).put(updateWing).delete(deleteWing);
module.exports = router;
