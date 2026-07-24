const mongoose = require('mongoose');
const { toJsonId } = require('./toJsonId');

const userSchema = new mongoose.Schema(
  {
    name: { type: String, required: true, trim: true },
    email: { type: String, required: true, trim: true, lowercase: true },
    role: { type: String, required: true, trim: true },
  },
  {
    toJSON: { transform: toJsonId },
    toObject: { transform: toJsonId },
  }
);

userSchema.index({ email: 1 }, { unique: true });

module.exports = mongoose.model('User', userSchema);
