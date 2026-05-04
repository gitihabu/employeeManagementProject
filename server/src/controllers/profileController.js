/**
 * Profile controller.
 * Lets an authenticated employee fetch and update their own profile only.
 */
const asyncHandler = require('../utils/asyncHandler');
const User = require('../models/User');

const fileUrl = (path) => (path ? `/uploads/${path.split(/[\\/]/).pop()}` : '');

const normalizeProfile = (user) => {
  const obj = user.toObject ? user.toObject() : user;
  if (obj.profile?.profilePicture?.path) obj.profile.profilePicture.url = fileUrl(obj.profile.profilePicture.path);
  if (obj.profile?.documents) {
    obj.profile.documents = obj.profile.documents.map((doc) => ({ ...doc, url: fileUrl(doc.path) }));
  }
  delete obj.passwordHash;
  return obj;
};

const getMyProfile = asyncHandler(async (req, res) => {
  const user = await User.findById(req.user._id).select('-passwordHash');
  res.json(normalizeProfile(user));
});

const updateMyProfile = asyncHandler(async (req, res) => {
  const allowed = ['firstName', 'lastName', 'middleName', 'preferredName', 'ssn', 'dateOfBirth', 'gender', 'address', 'contact', 'employment', 'reference', 'emergencyContacts'];
  const updates = {};
  allowed.forEach((key) => {
    if (Object.prototype.hasOwnProperty.call(req.body, key)) updates[`profile.${key}`] = req.body[key];
  });

  const user = await User.findByIdAndUpdate(req.user._id, { $set: updates }, { new: true }).select('-passwordHash');
  res.json(normalizeProfile(user));
});

module.exports = { getMyProfile, updateMyProfile, normalizeProfile };
