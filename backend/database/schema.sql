CREATE DATABASE IF NOT EXISTS patna_cab_service;
USE patna_cab_service;

CREATE TABLE IF NOT EXISTS admins (
  id INT AUTO_INCREMENT PRIMARY KEY,
  name VARCHAR(100) NOT NULL,
  email VARCHAR(150) NOT NULL UNIQUE,
  password_hash VARCHAR(255) NOT NULL,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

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
);

-- Default admin password (plaintext): Admin@123
-- Store a secure hash in production.
