const pool = require("../config/db");

const ALLOWED_CAB_TYPES = ["Sedan", "SUV", "Prime SUV", "Tempo Traveller"];

function isValidDate(dateString) {
  const date = new Date(dateString);
  return !Number.isNaN(date.getTime());
}

async function createBooking(req, res) {
  try {
    const {
      customerName,
      phone,
      pickupLocation,
      dropLocation,
      pickupDate,
      pickupTime,
      cabType,
      passengers,
      specialNote,
    } = req.body;

    if (
      !customerName ||
      !phone ||
      !pickupLocation ||
      !dropLocation ||
      !pickupDate ||
      !pickupTime ||
      !cabType ||
      !passengers
    ) {
      return res.status(400).json({ message: "All required booking fields must be provided." });
    }

    if (!ALLOWED_CAB_TYPES.includes(cabType)) {
      return res.status(400).json({ message: "Invalid cab type selected." });
    }

    if (!isValidDate(pickupDate)) {
      return res.status(400).json({ message: "Pickup date is invalid." });
    }

    const passengerCount = Number(passengers);
    if (Number.isNaN(passengerCount) || passengerCount <= 0 || passengerCount > 20) {
      return res.status(400).json({ message: "Passenger count must be between 1 and 20." });
    }

    const [result] = await pool.query(
      `
        INSERT INTO bookings (
          customer_name,
          phone,
          pickup_location,
          drop_location,
          pickup_date,
          pickup_time,
          cab_type,
          passengers,
          special_note
        ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)
      `,
      [
        customerName.trim(),
        phone.trim(),
        pickupLocation.trim(),
        dropLocation.trim(),
        pickupDate,
        pickupTime,
        cabType,
        passengerCount,
        specialNote ? specialNote.trim() : null,
      ]
    );

    return res.status(201).json({
      message: "Booking request submitted successfully.",
      bookingId: result.insertId,
    });
  } catch (error) {
    console.error("Error creating booking:", error);
    return res.status(500).json({ message: "Could not submit booking right now." });
  }
}

function getCabTypes(req, res) {
  return res.json({ cabTypes: ALLOWED_CAB_TYPES });
}

module.exports = {
  createBooking,
  getCabTypes,
};
