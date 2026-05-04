/**
 * Onboarding controller.
 * Handles employee application fetch/submit, file mapping, HR review, profile creation and OPT visa case creation.
 */
const asyncHandler = require('../utils/asyncHandler');
const OnboardingApplication = require('../models/OnboardingApplication');
const User = require('../models/User');
const VisaCase = require('../models/VisaCase');

// Convert an uploaded file path into the browser-accessible /uploads URL.
const fileUrl = (path) => (path ? `/uploads/${path.split(/[\\/]/).pop()}` : '');

// Convert Multer's req.files object into the normalized document array saved in MongoDB.
const mapFiles = (files = {}) => {
  const docs = [];
  Object.entries(files).forEach(([field, fileList]) => {
    fileList.forEach((file) => {
      docs.push({
        type: field,
        name: file.originalname,
        path: file.path,
        mimeType: file.mimetype,
      });
    });
  });
  return docs;
};

// Employee endpoint: fetch the latest onboarding application for the logged-in employee.
const getMyApplication = asyncHandler(async (req, res) => {
  const app = await OnboardingApplication.findOne({ user: req.user._id }).sort({ updatedAt: -1 });
  res.json(app || null);
});

// Employee endpoint: submit or resubmit onboarding data and uploaded documents.
const submitApplication = asyncHandler(async (req, res) => {
  const data = JSON.parse(req.body.data || '{}');
  const existing = await OnboardingApplication.findOne({ user: req.user._id });

  if (existing && existing.status === 'Pending') {
    return res.status(400).json({ message: 'Your application is already pending HR review.' });
  }
  if (existing && existing.status === 'Approved') {
    return res.status(400).json({ message: 'Your application is already approved.' });
  }

  const documents = mapFiles(req.files);
  const payload = {
    user: req.user._id,
    status: 'Pending',
    feedback: '',
    personalInfo: { ...(data.personalInfo || {}), email: req.user.email },
    address: data.address || {},
    contact: data.contact || {},
    workAuthorization: data.workAuthorization || {},
    reference: data.reference || {},
    emergencyContacts: data.emergencyContacts || [],
    documents,
  };

  const app = existing ? await OnboardingApplication.findByIdAndUpdate(existing._id, payload, { new: true }) : await OnboardingApplication.create(payload);
  await User.findByIdAndUpdate(req.user._id, { onboardingStatus: 'Pending' });
  res.status(201).json(app);
});

// When an approved application is for F1/OPT, create the multi-step visa case used by the visa pages.
const createVisaCaseIfNeeded = async (user, application) => {
  const visaTitle = application.workAuthorization?.visaTitle || application.workAuthorization?.otherVisaTitle || '';
  if (!/OPT|F1/i.test(visaTitle)) return null;

  const optReceipt = application.documents.find((doc) => doc.type === 'workAuthorization' || doc.type === 'optReceipt');
  const steps = [
    {
      docType: 'OPT_RECEIPT',
      label: 'OPT Receipt',
      status: optReceipt ? 'Pending' : 'Not Uploaded',
      file: optReceipt
        ? { name: optReceipt.name, path: optReceipt.path, mimeType: optReceipt.mimeType, uploadedAt: optReceipt.uploadedAt }
        : undefined,
    },
    { docType: 'OPT_EAD', label: 'OPT EAD', status: 'Not Uploaded' },
    { docType: 'I_983', label: 'I-983', status: 'Not Uploaded' },
    { docType: 'I_20', label: 'I-20', status: 'Not Uploaded' },
  ];

  return VisaCase.findOneAndUpdate(
    { user: user._id },
    {
      user: user._id,
      workAuthorization: {
        title: visaTitle,
        startDate: application.workAuthorization?.startDate,
        endDate: application.workAuthorization?.endDate,
      },
      status: 'In Progress',
      steps,
    },
    { upsert: true, new: true }
  );
};

// HR endpoint: approve or reject an onboarding application and copy approved info into the user's profile.
const reviewApplication = asyncHandler(async (req, res) => {
  const { status, feedback } = req.body;
  if (!['Approved', 'Rejected'].includes(status)) return res.status(400).json({ message: 'Status must be Approved or Rejected.' });

  const app = await OnboardingApplication.findById(req.params.id).populate('user');
  if (!app) return res.status(404).json({ message: 'Application not found.' });

  app.status = status;
  app.feedback = status === 'Rejected' ? feedback || 'Please update and resubmit.' : '';
  app.reviewedBy = req.user._id;
  app.reviewedAt = new Date();
  await app.save();

  const user = await User.findById(app.user._id);
  user.onboardingStatus = status;

  if (status === 'Approved') {
    const profilePicture = app.documents.find((doc) => doc.type === 'profilePicture');
    const docs = app.documents.map((doc) => ({ type: doc.type, name: doc.name, path: doc.path, mimeType: doc.mimeType }));
    user.profile = {
      ...user.profile,
      ...app.personalInfo,
      email: user.email,
      profilePicture,
      address: app.address,
      contact: app.contact,
      employment: {
        visaTitle: app.workAuthorization?.visaTitle || app.workAuthorization?.otherVisaTitle || '',
        visaStartDate: app.workAuthorization?.startDate,
        visaEndDate: app.workAuthorization?.endDate,
      },
      reference: app.reference,
      emergencyContacts: app.emergencyContacts,
      documents: docs,
    };
    await createVisaCaseIfNeeded(user, app);
  }

  await user.save();
  res.json(app);
});

const addDocumentUrls = (application) => {
  if (!application) return application;
  const obj = application.toObject ? application.toObject() : application;
  obj.documents = (obj.documents || []).map((doc) => ({ ...doc, url: fileUrl(doc.path) }));
  return obj;
};

module.exports = { getMyApplication, submitApplication, reviewApplication, addDocumentUrls };
