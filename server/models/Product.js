const { Schema, model } = require('mongoose');
const s = new Schema({
  artisan: { type: Schema.Types.ObjectId, ref: 'User', required: true },
  profile: { type: Schema.Types.ObjectId, ref: 'ArtisanProfile', required: true },
  title: { type: String, required: true, trim: true, maxlength: 120 },
  description: { type: String, trim: true, maxlength: 2000, default: '' },
  category: { type: String, required: true, trim: true, maxlength: 60 },
  price: { type: Number, required: true, min: 0 },
  priceMax: { type: Number, min: 0 },
  images: { type: [{ url: String, publicId: String }], validate: v => v.length <= 5 },
  status: { type: String, enum: ['pending', 'approved', 'rejected'], default: 'pending' },
  rejectionReason: { type: String, maxlength: 300, default: '' }
}, { timestamps: true });
s.index({ status: 1, category: 1, price: 1 });
s.index({ artisan: 1, status: 1 });
s.index({ title: 'text', description: 'text' });
module.exports = model('Product', s);
