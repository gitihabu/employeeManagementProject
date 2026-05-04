/**
 * Authentication controller.
 * Implements registration through token, login with password check, JWT signing and /me current-user response.
 */
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const { validationResult } = require('express-validator');
const asyncHandler = require('../utils/asyncHandler');
const User = require('../models/User');
const RegistrationToken = require('../models/RegistrationToken');

// Create the JWT stored in localStorage on the frontend. It contains only the user id and role.
const signToken = (user) =>
  jwt.sign({ id: user._id, role: user.role }, process.env.JWT_SECRET || 'dev_secret', { expiresIn: '1d' });

// Remove sensitive fields before sending a user object to the browser.
const sanitizeUser = (user) => ({
  id: user._id,
  username: user.username,
  email: user.email,
  role: user.role,
  onboardingStatus: user.onboardingStatus,
  profile: user.profile,
});

// Register a new employee using an HR-generated registration token.
const register = asyncHandler(async (req, res) => {
  const errors = validationResult(req);
  if (!errors.isEmpty()) return res.status(400).json({ message: 'Invalid input.', errors: errors.array() });

  const { token, username, password } = req.body;
  const registrationToken = await RegistrationToken.findOne({ token });

  if (!registrationToken) return res.status(400).json({ message: 'Invalid registration token.' });
  if (registrationToken.status !== 'Sent' || registrationToken.isExpired()) {
    registrationToken.status = 'Expired';
    await registrationToken.save();
    return res.status(400).json({ message: 'Registration token has expired or was already used.' });
  }

  const existing = await User.findOne({ $or: [{ username: username.toLowerCase() }, { email: registrationToken.email }] });
  if (existing) return res.status(409).json({ message: 'Username or email already exists.' });

  const passwordHash = await bcrypt.hash(password, 12);
  const user = await User.create({
    username: username.toLowerCase(),
    email: registrationToken.email,
    passwordHash,
    role: 'employee',
  });

  registrationToken.status = 'Registered';
  registrationToken.usedBy = user._id;
  await registrationToken.save();

  res.status(201).json({ token: signToken(user), user: sanitizeUser(user) });
});

// Log in either HR or employee. The role is read from the user document after password verification.
const login = asyncHandler(async (req, res) => {
  const { username, password } = req.body;
  const user = await User.findOne({ username: String(username || '').toLowerCase() });

  if (!user) return res.status(401).json({ message: 'Invalid username or password.' });

  const matches = await bcrypt.compare(password, user.passwordHash);
  if (!matches) return res.status(401).json({ message: 'Invalid username or password.' });

  res.json({ token: signToken(user), user: sanitizeUser(user) });
});

// Return the currently logged-in user based on the JWT processed by protect middleware.
const me = asyncHandler(async (req, res) => {
  res.json({ user: sanitizeUser(req.user) });
});

module.exports = { register, login, me, sanitizeUser };
