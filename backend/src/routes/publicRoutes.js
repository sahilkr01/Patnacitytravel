const express = require("express");
const { createBooking, getCabTypes } = require("../controllers/publicController");

const router = express.Router();

router.get("/health", (req, res) => {
  res.json({ message: "API is running" });
});

router.get("/cab-types", getCabTypes);
router.post("/bookings", createBooking);

module.exports = router;
