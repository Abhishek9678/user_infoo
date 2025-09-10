const express = require("express");
const router = express.Router();
const { register, login, getUserProfile } = require("../controllers/userController");
const { protect } = require("../middleware/auth");

// Public routes
router.post("/register", register);
router.post("/login", login);

// Protected routes
router.route("/profile").get(protect, getUserProfile);

module.exports = router;
