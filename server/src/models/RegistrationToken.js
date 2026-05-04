/**
 * Mongoose RegistrationToken model.
 * Stores HR-generated registration link history, token expiry, email, status and which user used the token.
 */
const mongoose = require('mongoose');

// HR-generated registration token. The token is valid for three hours and can be used once.
const registrationTokenSchema = new mongoose.Schema(
  {
    token: { type: String, required: true, unique: true },
    email: { type: String, required: true, lowercase: true, trim: true },
    fullName: String,
    registrationLink: String,
    status: { type: String, enum: ['Sent', 'Registered', 'Expired'], default: 'Sent' },
    expiresAt: { type: Date, required: true },
    createdBy: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
    usedBy: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
  },
  { timestamps: true }
);

registrationTokenSchema.methods.isExpired = function isExpired() {
  return this.expiresAt.getTime() < Date.now();
};

module.exports = mongoose.model('RegistrationToken', registrationTokenSchema);
