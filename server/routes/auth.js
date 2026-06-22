const express = require('express');
const router = express.Router();
const bcrypt = require('bcryptjs');
const dbHelper = require('../utils/dbHelper');

// POST /api/auth/login
router.post('/login', async (req, res) => {
  try {
    const { email, password } = req.body;

    if (!email || !password) {
      return res.status(400).json({ error: 'Email and password are required.' });
    }

    // Standardize input
    const normalizedEmail = email.toLowerCase().trim();

    // Query admin user
    const user = await dbHelper.getUserByEmail(normalizedEmail);
    if (!user) {
      return res.status(401).json({ error: 'Invalid credentials.' });
    }

    // Verify password
    const isMatch = await bcrypt.compare(password, user.password);
    if (!isMatch) {
      return res.status(401).json({ error: 'Invalid credentials.' });
    }

    // Set session details
    req.session.userId = user._id;
    req.session.email = user.email;

    return res.json({ message: 'Login successful', email: user.email });
  } catch (error) {
    console.error('Login error:', error);
    return res.status(500).json({ error: 'Server error during login.' });
  }
});

// POST /api/auth/logout
router.post('/logout', (req, res) => {
  req.session.destroy((err) => {
    if (err) {
      console.error('Logout error:', err);
      return res.status(500).json({ error: 'Could not log out. Server error.' });
    }
    res.clearCookie('connect.sid');
    return res.json({ message: 'Logged out successfully' });
  });
});

const { requireAdmin } = require('../middleware/auth');

// GET /api/auth/status
router.get('/status', (req, res) => {
  if (req.session && req.session.userId) {
    return res.json({ isAuthenticated: true, email: req.session.email });
  }
  return res.json({ isAuthenticated: false });
});

// POST /api/auth/update-password
router.post('/update-password', requireAdmin, async (req, res) => {
  try {
    const { oldPassword, newPassword } = req.body;
    if (!oldPassword || !newPassword) {
      return res.status(400).json({ error: 'Both current and new passwords are required.' });
    }
    if (newPassword.length < 6) {
      return res.status(400).json({ error: 'New password must be at least 6 characters long.' });
    }

    // Retrieve active user
    const user = await dbHelper.getUserByEmail(req.session.email);
    if (!user) {
      return res.status(404).json({ error: 'Administrator user not found.' });
    }

    // Verify current password
    const isMatch = await bcrypt.compare(oldPassword, user.password);
    if (!isMatch) {
      return res.status(400).json({ error: 'Incorrect current password.' });
    }

    // Perform password update
    await dbHelper.updateUserPassword(req.session.userId || user._id, newPassword);
    
    return res.json({ message: 'Password updated successfully.' });
  } catch (error) {
    console.error('Password update error:', error);
    return res.status(500).json({ error: 'Server error during password update.' });
  }
});

module.exports = router;

