const { Schema, model } = require('mongoose');
const otpSchema = new Schema({
  email: { type: String, required: true, lowercase: true },
  purpose: { type: String, enum: ['login', 'admin'], required: true },
  codeHash: { type: String, required: true },
  attempts: { type: Number, default: 0 },
  locked: { type: Boolean, default: false },
  lastSentAt: { type: Date, default: Date.now },
  expiresAt: { type: Date, required: true }
});
otpSchema.index({ email: 1, purpose: 1 }, { unique: true });
otpSchema.index({ expiresAt: 1 }, { expireAfterSeconds: 0 });
module.exports = model('Otp', otpSchema);
