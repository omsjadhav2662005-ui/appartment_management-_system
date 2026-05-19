const express = require("express");
const router = express.Router();
const { loginAdmin, getProfile, updateProfile } = require("../controllers/authController");
const { protect } = require("../middleware/auth");

router.post("/login", loginAdmin);
router.get("/profile", protect, getProfile);
router.put("/profile", protect, updateProfile);

module.exports = router;
