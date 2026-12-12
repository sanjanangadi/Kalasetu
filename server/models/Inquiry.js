const { Schema, model } = require('mongoose');
const s = new Schema({
  product: { type: Schema.Types.ObjectId, ref: 'Product', required: true },
  artisan: { type: Schema.Types.ObjectId, ref: 'User', required: true },
  customer: { type: Schema.Types.ObjectId, ref: 'User', required: true },
  name: { type: String, required: true, trim: true, maxlength: 80 },
  email: { type: String, required: true, lowercase: true, trim: true },
  message: { type: String, required: true, trim: true, maxlength: 1000 }
}, { timestamps: true });
s.index({ artisan: 1, createdAt: -1 });
s.index({ customer: 1, createdAt: -1 });
module.exports = model('Inquiry', s);
