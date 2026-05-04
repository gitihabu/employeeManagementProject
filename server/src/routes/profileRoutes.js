/**
 * Profile route definitions.
 * Maps current employee profile GET/PUT endpoints.
 */
const express = require('express');
const { protect } = require('../middleware/auth');
const { getMyProfile, updateMyProfile } = require('../controllers/profileController');

// Express Router keeps the routes for this feature in one small module.
const router = express.Router();

router.get('/me', protect, getMyProfile);
router.put('/me', protect, updateMyProfile);

module.exports = router;
