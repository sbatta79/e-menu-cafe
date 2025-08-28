-- sql/create_schema.sql
CREATE DATABASE IF NOT EXISTS emenu CHARACTER SET utf8mb4 COLLATE utf8mb4_general_ci;
USE emenu;

-- Users (for login)
CREATE TABLE IF NOT EXISTS users (
  id INT AUTO_INCREMENT PRIMARY KEY,
  username VARCHAR(120) NOT NULL UNIQUE,
  password_hash VARCHAR(255) NOT NULL,
  role ENUM('admin','attendant') NOT NULL DEFAULT 'attendant',
  created_at DATETIME NOT NULL
);

-- Customers (loyalty list)
CREATE TABLE IF NOT EXISTS customers (
  id INT AUTO_INCREMENT PRIMARY KEY,
  name VARCHAR(120) NOT NULL,
  phone VARCHAR(40) NOT NULL UNIQUE,
  created_at DATETIME NOT NULL
);

-- Tables in the cafe
CREATE TABLE IF NOT EXISTS tables (
  id INT AUTO_INCREMENT PRIMARY KEY,
  name VARCHAR(50) NOT NULL UNIQUE
);

-- Orders
CREATE TABLE IF NOT EXISTS orders (
  id INT AUTO_INCREMENT PRIMARY KEY,
  table_id INT NOT NULL,
  attendant_name VARCHAR(120) NOT NULL,
  customer_id INT NOT NULL,
  currency VARCHAR(10) NOT NULL DEFAULT 'USD',
  rate DECIMAL(12,4) NOT NULL DEFAULT 1.0000,
  grand_total_usd DECIMAL(12,2) NOT NULL DEFAULT 0.00,
  created_at DATETIME NOT NULL,
  FOREIGN KEY (table_id) REFERENCES tables(id),
  FOREIGN KEY (customer_id) REFERENCES customers(id)
);

-- Order items
CREATE TABLE IF NOT EXISTS order_items (
  id INT AUTO_INCREMENT PRIMARY KEY,
  order_id INT NOT NULL,
  item_name VARCHAR(200) NOT NULL,
  qty INT NOT NULL,
  unit_price_usd DECIMAL(12,2) NOT NULL,
  line_total_usd DECIMAL(12,2) NOT NULL,
  type VARCHAR(20) DEFAULT NULL,
  category VARCHAR(50) DEFAULT NULL,
  FOREIGN KEY (order_id) REFERENCES orders(id)
);
