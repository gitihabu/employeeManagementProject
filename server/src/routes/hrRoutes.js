/**
 * HR route definitions.
 * Applies HR-only authorization to every route and maps HR hiring/profile/visa actions.
 */
const express = require('express');
const { protect, requireRole } = require('../middleware/auth');
const {
  generateRegistrationToken,
  listRegistrationTokens,
  listEmployees,
  getEmployee,
  listOnboardingApplications,
  getOnboardingApplication,
  listVisaCases,
} = require('../controllers/hrController');
const { reviewApplication } = require('../controllers/onboardingController');
const { reviewVisaStep, notifyEmployee } = require('../controllers/visaController');

// Express Router keeps the routes for this feature in one small module.
const router = express.Router();

router.use(protect, requireRole('hr'));

router.post('/registration-tokens', generateRegistrationToken);
router.get('/registration-tokens', listRegistrationTokens);
router.get('/employees', listEmployees);
router.get('/employees/:id', getEmployee);
router.get('/onboarding', listOnboardingApplications);
router.get('/onboarding/:id', getOnboardingApplication);
router.put('/onboarding/:id/review', reviewApplication);
router.get('/visa-cases', listVisaCases);
router.put('/visa-cases/:caseId/steps/:docType/review', reviewVisaStep);
router.post('/visa-cases/:caseId/notify', notifyEmployee);

module.exports = router;
