/**
 * Auth route definitions.
 * Maps /register, /login, and /me HTTP endpoints to auth controller functions.
 */
const express = require('express');
const { body } = require('express-validator');
const { register, login, me } = require('../controllers/authController');
const { protect } = require('../middleware/auth');

// Express Router keeps the routes for this feature in one small module.
const router = express.Router();

router.post(
  '/register',
  [body('token').notEmpty(), body('username').isLength({ min: 3 }), body('password').isLength({ min: 6 })],
  register
);
router.post('/login', login);
router.get('/me', protect, me);

module.exports = router;
