const bcrypt = require("bcryptjs");
const jwt = require("jsonwebtoken");
const pool = require("../config/db");

const STATUS_LIST = ["pending", "confirmed", "completed", "cancelled"];

async function login(req, res) {
  try {
    const { email, password } = req.body;
    if (!email || !password) {
      return res.status(400).json({ message: "Email and password are required." });
    }

    const [rows] = await pool.query("SELECT id, name, email, password_hash FROM admins WHERE email = ?", [
      email.trim(),
    ]);

    if (rows.length === 0) {
      return res.status(401).json({ message: "Invalid email or password." });
    }

    const admin = rows[0];
    const isMatch = await bcrypt.compare(password, admin.password_hash);
    if (!isMatch) {
      return res.status(401).json({ message: "Invalid email or password." });
    }

    const token = jwt.sign(
      { id: admin.id, name: admin.name, email: admin.email },
      process.env.JWT_SECRET || "development_secret",
      { expiresIn: process.env.JWT_EXPIRES_IN || "8h" }
    );

    return res.json({
      message: "Login successful",
      token,
      admin: {
        id: admin.id,
        name: admin.name,
        email: admin.email,
      },
    });
  } catch (error) {
    console.error("Admin login error:", error);
    return res.status(500).json({ message: "Could not login right now." });
  }
}

async function getDashboard(req, res) {
  try {
    const [totalRows] = await pool.query("SELECT COUNT(*) AS total FROM bookings");
    const [pendingRows] = await pool.query("SELECT COUNT(*) AS total FROM bookings WHERE status = 'pending'");
    const [confirmedRows] = await pool.query("SELECT COUNT(*) AS total FROM bookings WHERE status = 'confirmed'");
    const [completedRows] = await pool.query("SELECT COUNT(*) AS total FROM bookings WHERE status = 'completed'");

    const [latestBookings] = await pool.query(
      `
        SELECT
          id,
          customer_name AS customerName,
          phone,
          pickup_location AS pickupLocation,
          drop_location AS dropLocation,
          pickup_date AS pickupDate,
          pickup_time AS pickupTime,
          cab_type AS cabType,
          passengers,
          special_note AS specialNote,
          status,
          created_at AS createdAt
        FROM bookings
        ORDER BY created_at DESC
        LIMIT 8
      `
    );

    return res.json({
      stats: {
        totalBookings: totalRows[0].total,
        pendingBookings: pendingRows[0].total,
        confirmedBookings: confirmedRows[0].total,
        completedBookings: completedRows[0].total,
      },
      latestBookings,
      admin: req.admin,
    });
  } catch (error) {
    console.error("Dashboard fetch error:", error);
    return res.status(500).json({ message: "Could not load dashboard." });
  }
}

async function getBookings(req, res) {
  try {
    const statusFilter = req.query.status;
    let query = `
      SELECT
        id,
        customer_name AS customerName,
        phone,
        pickup_location AS pickupLocation,
        drop_location AS dropLocation,
        pickup_date AS pickupDate,
        pickup_time AS pickupTime,
        cab_type AS cabType,
        passengers,
        special_note AS specialNote,
        status,
        created_at AS createdAt
      FROM bookings
    `;
    const params = [];

    if (statusFilter && STATUS_LIST.includes(statusFilter)) {
      query += " WHERE status = ?";
      params.push(statusFilter);
    }

    query += " ORDER BY created_at DESC";

    const [bookings] = await pool.query(query, params);
    return res.json({ bookings });
  } catch (error) {
    console.error("Bookings fetch error:", error);
    return res.status(500).json({ message: "Could not load bookings." });
  }
}

async function updateBookingStatus(req, res) {
  try {
    const { id } = req.params;
    const { status } = req.body;

    if (!STATUS_LIST.includes(status)) {
      return res.status(400).json({ message: "Invalid status value." });
    }

    const [result] = await pool.query("UPDATE bookings SET status = ? WHERE id = ?", [status, id]);

    if (result.affectedRows === 0) {
      return res.status(404).json({ message: "Booking not found." });
    }

    return res.json({ message: "Booking status updated." });
  } catch (error) {
    console.error("Booking update error:", error);
    return res.status(500).json({ message: "Could not update booking status." });
  }
}

module.exports = {
  login,
  getDashboard,
  getBookings,
  updateBookingStatus,
};
