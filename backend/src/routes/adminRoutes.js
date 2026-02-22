const express = require("express");
const authMiddleware = require("../middleware/auth");
const {
  login,
  getDashboard,
  getBookings,
  updateBookingStatus,
} = require("../controllers/adminController");

const router = express.Router();

router.post("/login", login);

router.use(authMiddleware);

router.get("/dashboard", getDashboard);
router.get("/bookings", getBookings);
router.patch("/bookings/:id/status", updateBookingStatus);

module.exports = router;
