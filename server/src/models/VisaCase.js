/**
 * Mongoose VisaCase model.
 * Tracks F1/OPT document workflow: OPT Receipt, OPT EAD, I-983 and I-20 with approval status and feedback.
 */
const mongoose = require('mongoose');

// One visa document step, including upload info, status, feedback and HR review metadata.
const visaStepSchema = new mongoose.Schema(
  {
    docType: { type: String, enum: ['OPT_RECEIPT', 'OPT_EAD', 'I_983', 'I_20'], required: true },
    label: String,
    status: { type: String, enum: ['Not Uploaded', 'Pending', 'Approved', 'Rejected'], default: 'Not Uploaded' },
    file: {
      name: String,
      path: String,
      mimeType: String,
      uploadedAt: Date,
    },
    feedback: String,
    reviewedBy: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
    reviewedAt: Date,
  },
  { _id: false }
);

// A full OPT case for one employee. It owns all required visa steps.
const visaCaseSchema = new mongoose.Schema(
  {
    user: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true, unique: true },
    workAuthorization: {
      title: String,
      startDate: String,
      endDate: String,
    },
    status: { type: String, enum: ['In Progress', 'Complete'], default: 'In Progress' },
    steps: [visaStepSchema],
  },
  { timestamps: true }
);

visaCaseSchema.methods.getNextStep = function getNextStep() {
  const order = ['OPT_RECEIPT', 'OPT_EAD', 'I_983', 'I_20'];
  for (const docType of order) {
    const step = this.steps.find((s) => s.docType === docType);
    if (!step || step.status !== 'Approved') return step;
  }
  return null;
};

module.exports = mongoose.model('VisaCase', visaCaseSchema);
