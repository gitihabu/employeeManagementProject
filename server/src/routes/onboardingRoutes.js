/**
 * Onboarding route definitions.
 * Maps employee onboarding fetch/submit endpoints and configures multipart file field names.
 */
const express = require('express');
const upload = require('../middleware/upload');
const { protect } = require('../middleware/auth');
const { getMyApplication, submitApplication } = require('../controllers/onboardingController');

// Express Router keeps the routes for this feature in one small module.
const router = express.Router();

router.get('/me', protect, getMyApplication);
router.post(
  '/',
  protect,
  upload.fields([
    { name: 'profilePicture', maxCount: 1 },
    { name: 'driverLicense', maxCount: 1 },
    { name: 'workAuthorization', maxCount: 1 },
    { name: 'optReceipt', maxCount: 1 },
  ]),
  submitApplication
);

module.exports = router;
