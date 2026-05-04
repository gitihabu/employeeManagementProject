/**
 * Employee visa route definitions.
 * Maps current employee visa case GET and document upload endpoints.
 */
const express = require('express');
const upload = require('../middleware/upload');
const { protect } = require('../middleware/auth');
const { getMyVisaCase, uploadVisaDocument } = require('../controllers/visaController');

// Express Router keeps the routes for this feature in one small module.
const router = express.Router();

router.get('/me', protect, getMyVisaCase);
router.post('/upload/:docType', protect, upload.single('file'), uploadVisaDocument);

module.exports = router;
