const express = require('express');
const bcrypt = require('bcryptjs');
const db = require('../config/db');
const { signToken, authMiddleware } = require('../middleware/auth');

const router = express.Router();
const COOKIE_OPTIONS = { httpOnly: true, maxAge: 24 * 60 * 60 * 1000, sameSite: 'lax', path: '/' };
const TOKEN_EXPIRY_HOURS = 24;

function getExpiry() {
  const d = new Date();
  d.setHours(d.getHours() + TOKEN_EXPIRY_HOURS);
  return d;
}

// POST /register
router.post('/register', async (req, res) => {
  try {
    const { username, email, password, phone } = req.body || {};
    if (!username || !email || !password) {
      return res.status(400).json({ success: false, message: 'Username, email and password required' });
    }
    const hashed = await bcrypt.hash(password, 10);
    await db.query(
      'INSERT INTO kodusers (username, email, password, balance, phone, role) VALUES (?, ?, ?, 100000, ?, ?)',
      [username.trim(), email.trim(), hashed, phone || null, 'Customer']
    );
    res.status(201).json({ success: true, message: 'Registration successful' });
  } catch (err) {
    if (err.code === 'ER_DUP_ENTRY') {
      return res.status(409).json({ success: false, message: 'Username or email already exists' });
    }
    res.status(500).json({ success: false, message: err.message || 'Registration failed' });
  }
});

// POST /login
router.post('/login', async (req, res) => {
  try {
    const { username, password } = req.body || {};
    if (!username || !password) {
      return res.status(400).json({ success: false, message: 'Username and password required' });
    }
    const users = await db.query(
      'SELECT uid, username, password, role FROM kodusers WHERE username = ? LIMIT 1',
      [username.trim()]
    );
    const user = users[0];
    if (!user || !(await bcrypt.compare(password, user.password))) {
      return res.status(401).json({ success: false, message: 'Invalid credentials' });
    }
    const payload = {
      sub: user.username,
      uid: user.uid,
      claim: user.username,
      urole: user.role,
    };
    const token = signToken(payload, `${TOKEN_EXPIRY_HOURS}h`);
    const expiry = getExpiry();
    await db.query('INSERT INTO CJWT (token, uid, expiry) VALUES (?, ?, ?)', [token, user.uid, expiry]);
    res.cookie('token', token, COOKIE_OPTIONS);
    res.json({ success: true, message: 'Login successful', user: { username: user.username, role: user.role } });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message || 'Login failed' });
  }
});

// POST /getBalance (protected) – diagram shows “Check Balance” sending JWT in cookie
router.get('/getBalance', authMiddleware, async (req, res) => {
  try {
    const username = req.user.sub;
    const rows = await db.query('SELECT balance FROM kodusers WHERE username = ? LIMIT 1', [username]);
    const user = rows[0];
    if (!user) {
      return res.status(404).json({ success: false, message: 'User not found' });
    }
    res.json({ success: true, balance: Number(user.balance) });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message || 'Failed to get balance' });
  }
});

// POST logout (optional – clear cookie and optionally invalidate token in DB)
router.post('/logout', (req, res) => {
  res.clearCookie('token', { path: '/' });
  res.json({ success: true, message: 'Logged out' });
});

module.exports = router;
