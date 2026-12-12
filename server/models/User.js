const { Schema, model } = require('mongoose');
const userSchema = new Schema({
  role: { type: String, enum: ['customer', 'artisan', 'admin'], required: true },
  name: { type: String, trim: true, maxlength: 80, default: '' },
  email: { type: String, required: true, unique: true, lowercase: true, trim: true },
  isVerified: { type: Boolean, default: false },
  status: { type: String, enum: ['pending', 'approved', 'rejected', 'blocked'], default: 'approved' },
  rejectionReason: { type: String, maxlength: 300, default: '' },
  favourites: [{ type: Schema.Types.ObjectId, ref: 'Product' }]
}, { timestamps: true });
userSchema.index({ role: 1, status: 1 });
module.exports = model('User', userSchema);
