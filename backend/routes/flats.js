const express = require("express");
const router = express.Router();
const { getFlats, getFlat, createFlat, updateFlat, deleteFlat } = require("../controllers/flatController");
const { protect } = require("../middleware/auth");
router.use(protect);
router.route("/").get(getFlats).post(createFlat);
router.route("/:id").get(getFlat).put(updateFlat).delete(deleteFlat);
module.exports = router;
