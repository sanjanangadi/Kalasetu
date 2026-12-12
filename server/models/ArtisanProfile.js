const { Schema, model } = require('mongoose');
const s = new Schema({
  user: { type: Schema.Types.ObjectId, ref: 'User', required: true, unique: true },
  name: { type: String, trim: true, maxlength: 80, default: '' },
  photo: { url: String, publicId: String },
  craft: { type: String, trim: true, maxlength: 80, default: '' },
  experienceYears: { type: Number, min: 0, max: 80, default: 0 },
  story: { type: String, maxlength: 1500, default: '' },
  village: { type: String, trim: true, maxlength: 80, default: '' },
  town: { type: String, trim: true, maxlength: 80, default: '' },
  district: { type: String, trim: true, maxlength: 80, default: '' },
  location: { lat: { type: Number, min: -90, max: 90 }, lng: { type: Number, min: -180, max: 180 } },
  whatsapp: { type: String, match: /^\d{10,15}$/ },
  email: { type: String, lowercase: true, trim: true }
}, { timestamps: true });
s.index({ craft: 1 });
s.index({ district: 1 });
s.index({ name: 'text', craft: 'text', story: 'text' });
module.exports = model('ArtisanProfile', s);
