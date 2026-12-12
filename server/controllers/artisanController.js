const ArtisanProfile = require('../models/ArtisanProfile');
const User = require('../models/User');
const Product = require('../models/Product');
const Inquiry = require('../models/Inquiry');
const ah = require('../utils/asyncHandler');
const { rx, page: pg } = require('../utils/escape');
const { toCloud, destroy } = require('../middleware/upload');
const approvedIds = () => User.find({ role: 'artisan', status: 'approved' }).distinct('_id');

exports.myProfile = ah(async (req, res) => {
  let p = await ArtisanProfile.findOne({ user: req.user._id });
  if (!p) p = await ArtisanProfile.create({ user: req.user._id, name: req.user.name, email: req.user.email });
  res.json({ profile: p, status: req.user.status, rejectionReason: req.user.rejectionReason });
});

exports.updateProfile = ah(async (req, res) => {
  const p = await ArtisanProfile.findOne({ user: req.user._id });
  if (!p) return res.status(404).json({ message: 'Profile not found.' });
  for (const k of ['name', 'craft', 'story', 'village', 'town', 'district']) if (req.body[k] !== undefined) p[k] = req.body[k];
  if (req.body.experienceYears !== undefined) p.experienceYears = Number(req.body.experienceYears) || 0;
  if (req.body.whatsapp !== undefined) p.whatsapp = String(req.body.whatsapp).replace(/\D/g, '');
  if (req.body.lat && req.body.lng) p.location = { lat: Number(req.body.lat), lng: Number(req.body.lng) };
  if (req.file) { const old = p.photo && p.photo.publicId; p.photo = await toCloud(req.file, 'kalasetu/artisans'); await destroy([old]); }
  await p.save();
  if (p.name && p.name !== req.user.name) { req.user.name = p.name; await req.user.save(); }
  res.json({ profile: p });
});

exports.list = ah(async (req, res) => {
  const q = { user: { $in: await approvedIds() } };
  if (req.query.craft) q.craft = rx(req.query.craft);
  if (req.query.district) q.district = rx(req.query.district);
  if (req.query.q) q.$or = [{ name: rx(req.query.q) }, { craft: rx(req.query.q) }];
  const { page, limit, skip } = pg(req.query);
  const [items, total] = await Promise.all([
    ArtisanProfile.find(q).select('-email -whatsapp').sort('-createdAt').skip(skip).limit(limit), ArtisanProfile.countDocuments(q)]);
  res.json({ artisans: items, total, page, pages: Math.ceil(total / limit) });
});

exports.getOne = ah(async (req, res) => {
  const p = await ArtisanProfile.findById(req.params.id).populate('user', 'status');
  if (!p || p.user.status !== 'approved') return res.status(404).json({ message: 'Artisan not found.' });
  const products = await Product.find({ profile: p._id, status: 'approved' }).sort('-createdAt');
  const obj = p.toObject(); obj.user = p.user._id;
  res.json({ profile: obj, products });
});

exports.stats = ah(async (req, res) => {
  const rows = await Product.aggregate([{ $match: { artisan: req.user._id } }, { $group: { _id: '$status', n: { $sum: 1 } } }]);
  const stats = { pending: 0, approved: 0, rejected: 0 };
  rows.forEach(r => { stats[r._id] = r.n; });
  stats.inquiries = await Inquiry.countDocuments({ artisan: req.user._id });
  res.json({ stats });
});
