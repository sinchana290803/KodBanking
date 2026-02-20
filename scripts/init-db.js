/**
 * Creates kodusers and CJWT tables in Aiven MySQL if they do not exist.
 * Run: npm run init-db
 */
require('dotenv').config({ path: require('path').join(__dirname, '..', '.env') });
const db = require('../config/db');

const CREATE_KODUSERS = `
CREATE TABLE IF NOT EXISTS kodusers (
  uid INT AUTO_INCREMENT PRIMARY KEY,
  username VARCHAR(255) NOT NULL UNIQUE,
  email VARCHAR(255) NOT NULL,
  password VARCHAR(255) NOT NULL,
  balance DECIMAL(18,2) NOT NULL DEFAULT 100000.00,
  phone VARCHAR(50) DEFAULT NULL,
  role ENUM('Customer', 'manager', 'admin') NOT NULL DEFAULT 'Customer',
  createdAt TIMESTAMP DEFAULT CURRENT_TIMESTAMP
)`;

const CREATE_CJWT = `
CREATE TABLE IF NOT EXISTS CJWT (
  tid INT AUTO_INCREMENT PRIMARY KEY,
  token VARCHAR(1024) NOT NULL,
  uid INT NOT NULL,
  expiry DATETIME NOT NULL,
  createdAt TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (uid) REFERENCES kodusers(uid) ON DELETE CASCADE,
  INDEX idx_token (token(255)),
  INDEX idx_uid_expiry (uid, expiry)
)`;

async function init() {
  try {
    const pool = await db.getPool();
    await pool.execute(CREATE_KODUSERS);
    console.log('Table kodusers ready.');
    await pool.execute(CREATE_CJWT);
    console.log('Table CJWT ready.');
    process.exit(0);
  } catch (err) {
    console.error('Init DB failed:', err.message);
    process.exit(1);
  }
}

init();
