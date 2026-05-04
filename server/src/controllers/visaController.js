/**
 * Visa controller.
 * Lets employees upload allowed next OPT documents and lets HR approve/reject steps or send reminder emails.
 */
const asyncHandler = require('../utils/asyncHandler');
const VisaCase = require('../models/VisaCase');
const { sendEmail } = require('../utils/email');

// Required OPT document order. A user cannot skip ahead until the previous step is approved.
const order = ['OPT_RECEIPT', 'OPT_EAD', 'I_983', 'I_20'];
// Human-readable labels displayed in reminders and the UI.
const labels = {
  OPT_RECEIPT: 'OPT Receipt',
  OPT_EAD: 'OPT EAD',
  I_983: 'I-983',
  I_20: 'I-20',
};

// Convert server disk paths into browser URLs for preview/download.
const fileUrl = (path) => (path ? `/uploads/${path.split(/[\\/]/).pop()}` : '');

// Prepare a visa case for API response by adding file URLs and the next incomplete step.
const normalizeCase = (visaCase) => {
  if (!visaCase) return null;
  const obj = visaCase.toObject ? visaCase.toObject() : visaCase;
  obj.steps = (obj.steps || []).map((step) => ({
    ...step,
    file: step.file?.path ? { ...step.file, url: fileUrl(step.file.path) } : step.file,
  }));
  obj.nextStep = obj.steps.find((step) => step.status !== 'Approved') || null;
  return obj;
};

// Employee endpoint: return the logged-in user's visa case with computed step messages.
const getMyVisaCase = asyncHandler(async (req, res) => {
  const visaCase = await VisaCase.findOne({ user: req.user._id });
  res.json(normalizeCase(visaCase));
});

// Employee endpoint: upload the next allowed OPT document.
const uploadVisaDocument = asyncHandler(async (req, res) => {
  const { docType } = req.params;
  if (!order.includes(docType)) return res.status(400).json({ message: 'Invalid document type.' });
  if (!req.file) return res.status(400).json({ message: 'Please upload a file.' });

  const visaCase = await VisaCase.findOne({ user: req.user._id });
  if (!visaCase) return res.status(404).json({ message: 'No OPT visa case found for this user.' });

  const stepIndex = order.indexOf(docType);
  const previousApproved = stepIndex === 0 || order.slice(0, stepIndex).every((type) => visaCase.steps.find((s) => s.docType === type)?.status === 'Approved');
  if (!previousApproved) return res.status(400).json({ message: 'You can only upload the next document after previous documents are approved.' });

  const step = visaCase.steps.find((s) => s.docType === docType);
  if (!step) return res.status(400).json({ message: 'Step not found.' });
  if (step.status === 'Pending') return res.status(400).json({ message: 'This document is already pending HR review.' });
  if (step.status === 'Approved') return res.status(400).json({ message: 'This document is already approved.' });

  step.status = 'Pending';
  step.feedback = '';
  step.file = {
    name: req.file.originalname,
    path: req.file.path,
    mimeType: req.file.mimetype,
    uploadedAt: new Date(),
  };

  await visaCase.save();
  res.status(201).json(normalizeCase(visaCase));
});

// HR endpoint: approve or reject a pending OPT document and optionally save feedback.
const reviewVisaStep = asyncHandler(async (req, res) => {
  const { caseId, docType } = req.params;
  const { status, feedback } = req.body;
  if (!['Approved', 'Rejected'].includes(status)) return res.status(400).json({ message: 'Status must be Approved or Rejected.' });

  const visaCase = await VisaCase.findById(caseId).populate('user', 'email profile username');
  if (!visaCase) return res.status(404).json({ message: 'Visa case not found.' });

  const step = visaCase.steps.find((s) => s.docType === docType);
  if (!step) return res.status(404).json({ message: 'Visa step not found.' });

  step.status = status;
  step.feedback = status === 'Rejected' ? feedback || 'Please upload a corrected document.' : '';
  step.reviewedBy = req.user._id;
  step.reviewedAt = new Date();

  if (visaCase.steps.every((s) => s.docType === docType || s.status === 'Approved') && docType === 'I_20' && status === 'Approved') {
    visaCase.status = 'Complete';
  }

  await visaCase.save();
  res.json(normalizeCase(visaCase));
});

// HR endpoint: send the employee a reminder email about their next visa step.
const notifyEmployee = asyncHandler(async (req, res) => {
  const visaCase = await VisaCase.findById(req.params.caseId).populate('user', 'email profile username');
  if (!visaCase) return res.status(404).json({ message: 'Visa case not found.' });
  const next = visaCase.steps.find((s) => s.status !== 'Approved');
  const name = visaCase.user.profile?.preferredName || visaCase.user.profile?.firstName || visaCase.user.username;

  await sendEmail({
    to: visaCase.user.email,
    subject: 'Reminder: Visa document next step',
    text: `Hello ${name}, your next step is: ${next ? labels[next.docType] : 'All documents approved'}.`,
    html: `<p>Hello ${name},</p><p>Your next step is: <strong>${next ? labels[next.docType] : 'All documents approved'}</strong>.</p>`,
  });

  res.json({ message: 'Notification sent or mocked.', nextStep: next || null });
});

module.exports = { getMyVisaCase, uploadVisaDocument, reviewVisaStep, notifyEmployee, normalizeCase };
