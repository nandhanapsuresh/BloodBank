-- Schema for BloodBank
-- WARNING: this will drop any existing 'bloodbank' database when applied.
DROP DATABASE IF EXISTS bloodbank;
CREATE DATABASE bloodbank;
USE bloodbank;

CREATE TABLE IF NOT EXISTS donors (
  id INT AUTO_INCREMENT PRIMARY KEY,
  name VARCHAR(255) NOT NULL,
  blood_type VARCHAR(10) NOT NULL,
  city VARCHAR(255),
  phone VARCHAR(50)
);

CREATE TABLE IF NOT EXISTS inventory (
  blood_type VARCHAR(10) PRIMARY KEY,
  units INT NOT NULL DEFAULT 0
);

CREATE TABLE IF NOT EXISTS requests (
  id INT AUTO_INCREMENT PRIMARY KEY,
  blood_type VARCHAR(10) NOT NULL,
  amount INT NOT NULL,
  hospital VARCHAR(255),
  status VARCHAR(50) DEFAULT 'pending',
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);
