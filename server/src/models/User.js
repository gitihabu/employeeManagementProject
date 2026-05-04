/**
 * Mongoose User model.
 * Stores login credentials, role, onboarding status, profile sections, emergency contacts and uploaded documents.
 */
const mongoose = require('mongoose');

// Reusable embedded schema for any uploaded document stored on a profile.
const documentSchema = new mongoose.Schema(
  {
    type: String,
    name: String,
    path: String,
    mimeType: String,
    uploadedAt: { type: Date, default: Date.now },
  },
  { _id: false }
);

// Main user schema. HR is represented as a user with role='hr'; employees use role='employee'.
const userSchema = new mongoose.Schema(
  {
    username: { type: String, required: true, unique: true, trim: true, lowercase: true },
    email: { type: String, required: true, unique: true, trim: true, lowercase: true },
    passwordHash: { type: String, required: true },
    role: { type: String, enum: ['employee', 'hr'], default: 'employee' },
    onboardingStatus: { type: String, enum: ['Never Submitted', 'Pending', 'Approved', 'Rejected'], default: 'Never Submitted' },
    profile: {
      firstName: String,
      lastName: String,
      middleName: String,
      preferredName: String,
      profilePicture: documentSchema,
      ssn: String,
      dateOfBirth: String,
      gender: String,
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
      employment: {
        visaTitle: String,
        visaStartDate: String,
        visaEndDate: String,
      },
      reference: {
        firstName: String,
        lastName: String,
        middleName: String,
        phone: String,
        email: String,
        relationship: String,
      },
      emergencyContacts: [
        {
          firstName: String,
          lastName: String,
          middleName: String,
          phone: String,
          email: String,
          relationship: String,
        },
      ],
      documents: [documentSchema],
    },
  },
  { timestamps: true }
);

module.exports = mongoose.model('User', userSchema);
