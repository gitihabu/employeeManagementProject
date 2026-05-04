/**
 * Mongoose OnboardingApplication model.
 * Stores the submitted onboarding form, status, HR feedback, files and review metadata.
 */
const mongoose = require('mongoose');

// Embedded document metadata for files submitted with onboarding.
const uploadedDocSchema = new mongoose.Schema(
  {
    type: String,
    name: String,
    path: String,
    mimeType: String,
    uploadedAt: { type: Date, default: Date.now },
  },
  { _id: false }
);

// Reusable person/contact schema used by reference and emergency contacts.
const contactSchema = new mongoose.Schema(
  {
    firstName: String,
    lastName: String,
    middleName: String,
    phone: String,
    email: String,
    relationship: String,
  },
  { _id: false }
);

// One employee onboarding submission. Status controls whether employee can edit/resubmit.
const onboardingApplicationSchema = new mongoose.Schema(
  {
    user: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
    status: { type: String, enum: ['Pending', 'Approved', 'Rejected'], default: 'Pending' },
    feedback: String,
    personalInfo: {
      firstName: String,
      lastName: String,
      middleName: String,
      preferredName: String,
      ssn: String,
      dateOfBirth: String,
      gender: String,
      email: String,
    },
    address: {
      building: String,
      street: String,
      city: String,
      state: String,
      zip: String,
    },
    contact: {
      cellPhone: String,
      workPhone: String,
    },
    workAuthorization: {
      isPermanentResidentOrCitizen: Boolean,
      visaTitle: String,
      otherVisaTitle: String,
      startDate: String,
      endDate: String,
    },
    reference: contactSchema,
    emergencyContacts: [contactSchema],
    documents: [uploadedDocSchema],
    reviewedBy: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
    reviewedAt: Date,
  },
  { timestamps: true }
);

module.exports = mongoose.model('OnboardingApplication', onboardingApplicationSchema);
