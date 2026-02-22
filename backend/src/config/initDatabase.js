const mysql = require("mysql2/promise");
const bcrypt = require("bcryptjs");
const pool = require("./db");

function normalizeEnvValue(value) {
  if (typeof value !== "string") return value;
  const trimmed = value.trim();
  if (
    (trimmed.startsWith('"') && trimmed.endsWith('"')) ||
    (trimmed.startsWith("'") && trimmed.endsWith("'"))
  ) {
    return trimmed.slice(1, -1);
  }
  return trimmed;
}

const DEFAULT_ADMIN = {
  name: "Super Admin",
  email: "admin@patnacabs.com",
  password: "Admin@123",
};

async function initDatabase() {
  const dbName = normalizeEnvValue(process.env.DB_NAME) || "patna_cab_service";
  const connection = await mysql.createConnection({
    host: normalizeEnvValue(process.env.DB_HOST) || "localhost",
    port: Number(process.env.DB_PORT || 3306),
    user: normalizeEnvValue(process.env.DB_USER) || "root",
    password: normalizeEnvValue(process.env.DB_PASSWORD) || "",
  });

  await connection.query(`CREATE DATABASE IF NOT EXISTS \`${dbName}\``);
  await connection.end();

  await pool.query(`
    CREATE TABLE IF NOT EXISTS admins (
      id INT AUTO_INCREMENT PRIMARY KEY,
      name VARCHAR(100) NOT NULL,
      email VARCHAR(150) NOT NULL UNIQUE,
      password_hash VARCHAR(255) NOT NULL,
      created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
    )
  `);

  await pool.query(`
    CREATE TABLE IF NOT EXISTS bookings (
      id INT AUTO_INCREMENT PRIMARY KEY,
      customer_name VARCHAR(120) NOT NULL,
      phone VARCHAR(20) NOT NULL,
      pickup_location VARCHAR(150) NOT NULL,
      drop_location VARCHAR(150) NOT NULL,
      pickup_date DATE NOT NULL,
      pickup_time TIME NOT NULL,
      cab_type VARCHAR(60) NOT NULL,
      passengers INT NOT NULL,
      special_note TEXT,
      status ENUM('pending', 'confirmed', 'completed', 'cancelled') DEFAULT 'pending',
      created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
    )
  `);

  const [admins] = await pool.query("SELECT id FROM admins WHERE email = ?", [DEFAULT_ADMIN.email]);

  if (admins.length === 0) {
    const hash = await bcrypt.hash(DEFAULT_ADMIN.password, 10);
    await pool.query(
      "INSERT INTO admins (name, email, password_hash) VALUES (?, ?, ?)",
      [DEFAULT_ADMIN.name, DEFAULT_ADMIN.email, hash]
    );
    console.log("Default admin created:");
    console.log(`Email: ${DEFAULT_ADMIN.email}`);
    console.log(`Password: ${DEFAULT_ADMIN.password}`);
  }
}

module.exports = initDatabase;
