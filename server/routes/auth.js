const express = require('express');
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const rateLimit = require('express-rate-limit');
const User = require('../models/User');
const router = express.Router();

// Rate limiting for auth routes
const authLimiter = rateLimit({
  windowMs: 15 * 60 * 1000, // 15 minutes
  max: 20, // limit each IP to 20 requests per window
  message: { msg: 'Too many attempts, please try again after 15 minutes' },
  standardHeaders: true,
  legacyHeaders: false,
});

router.post('/register', authLimiter, async (req, res) => {
  const { username, password, email } = req.body;

  // Input validation
  if (!username || typeof username !== 'string' || username.trim().length < 3) {
    return res.status(400).json({ msg: 'Username must be at least 3 characters' });
  }
  if (!password || typeof password !== 'string' || password.length < 6) {
    return res.status(400).json({ msg: 'Password must be at least 6 characters' });
  }

  // Sanitize username
  const sanitizedUsername = username.trim().replace(/[<>]/g, '');

  // Validate email if provided
  if (email && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
    return res.status(400).json({ msg: 'Invalid email format' });
  }

  try {
    const hashed = await bcrypt.hash(password, 10);
    const userData = { username: sanitizedUsername, password: hashed };
    if (email) userData.email = email.trim().toLowerCase();
    const newUser = new User(userData);
    await newUser.save();
    res.json({ msg: 'User created' });
  } catch (err) {
    res.status(400).json({ msg: 'User already exists' });
  }
});

router.post('/login', authLimiter, async (req, res) => {
  const { username, password } = req.body;

  // Input validation
  if (!username || typeof username !== 'string') {
    return res.status(400).json({ msg: 'Username is required' });
  }
  if (!password || typeof password !== 'string') {
    return res.status(400).json({ msg: 'Password is required' });
  }

  try {
    const user = await User.findOne({ username: username.trim() });
    if (!user) return res.status(400).json({ msg: 'User not found' });

    const isMatch = await bcrypt.compare(password, user.password);
    if (!isMatch) return res.status(400).json({ msg: 'Invalid credentials' });

    const token = jwt.sign({ id: user._id }, process.env.JWT_SECRET, { expiresIn: '1d' });
    res.json({ token });
  } catch (err) {
    res.status(500).json({ msg: 'Server error' });
  }
});

module.exports = router;
