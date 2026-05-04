/**
 * HR controller.
 * Implements registration token generation, token history, employee listing/detail, onboarding lists, HR seed account and visa case listing.
 */
const crypto = require('crypto');
const bcrypt = require('bcryptjs');
const asyncHandler = require('../utils/asyncHandler');
const { sendEmail } = require('../utils/email');
const User = require('../models/User');
const RegistrationToken = require('../models/RegistrationToken');
const OnboardingApplication = require('../models/OnboardingApplication');
const VisaCase = require('../models/VisaCase');

const generateRegistrationToken = asyncHandler(async (req, res) => {
  const { email, fullName } = req.body;
  if (!email || !/^\S+@\S+\.\S+$/.test(email)) {
    return res.status(400).json({ message: 'A valid email is required.' });
  }

  const token = crypto.randomBytes(24).toString('hex');
  const registrationLink = `${process.env.CLIENT_URL || 'http://localhost:5173'}/register/${token}`;
  const expiresAt = new Date(Date.now() + 3 * 60 * 60 * 1000);

  const record = await RegistrationToken.create({
    token,
    email,
    fullName,
    registrationLink,
    expiresAt,
    createdBy: req.user._id,
  });

  await sendEmail({
    to: email,
    subject: 'Employee portal registration link',
    text: `Hello ${fullName || ''}, register here within 3 hours: ${registrationLink}`,
    html: `<p>Hello ${fullName || ''},</p><p>Please register within 3 hours:</p><p><a href="${registrationLink}">${registrationLink}</a></p>`,
  });

  res.status(201).json(record);
});

const listRegistrationTokens = asyncHandler(async (req, res) => {
  const tokens = await RegistrationToken.find().sort({ createdAt: -1 });
  res.json(tokens);
});

const listEmployees = asyncHandler(async (req, res) => {
  const employees = await User.find({ role: 'employee' }).select('-passwordHash').sort({ 'profile.lastName': 1, username: 1 });
  res.json(employees);
});

const getEmployee = asyncHandler(async (req, res) => {
  const employee = await User.findOne({ _id: req.params.id, role: 'employee' }).select('-passwordHash');
  if (!employee) return res.status(404).json({ message: 'Employee not found.' });
  res.json(employee);
});

const listOnboardingApplications = asyncHandler(async (req, res) => {
  const query = {};
  if (req.query.status) query.status = req.query.status;
  const applications = await OnboardingApplication.find(query).populate('user', 'username email onboardingStatus').sort({ updatedAt: -1 });
  res.json(applications);
});

// HR endpoint: fetch exactly one onboarding application.
// This supports the PDF requirement that clicking "View Application" opens a full form view in a new browser tab.
const getOnboardingApplication = asyncHandler(async (req, res) => {
  const application = await OnboardingApplication.findById(req.params.id).populate('user', 'username email onboardingStatus');
  if (!application) return res.status(404).json({ message: 'Application not found.' });
  res.json(application);
});

const createDefaultHr = async () => {
  const existing = await User.findOne({ username: 'hr' });
  if (existing) return existing;
  const passwordHash = await bcrypt.hash('hr123456', 12);
  return User.create({
    username: 'hr',
    email: 'hr@example.com',
    passwordHash,
    role: 'hr',
    onboardingStatus: 'Approved',
    profile: { firstName: 'HR', lastName: 'Admin' },
  });
};

const listVisaCases = asyncHandler(async (req, res) => {
  const cases = await VisaCase.find().populate('user', 'username email profile onboardingStatus').sort({ updatedAt: -1 });
  res.json(cases);
});

module.exports = {
  generateRegistrationToken,
  listRegistrationTokens,
  listEmployees,
  getEmployee,
  listOnboardingApplications,
  getOnboardingApplication,
  createDefaultHr,
  listVisaCases,
};
