const User = require('../models/User');
const ArtisanProfile = require('../models/ArtisanProfile');
const Product = require('../models/Product');
const ah = require('../utils/asyncHandler');
const { sendEmail, wrap } = require('../utils/brevo');
const { esc, page: pg } = require('../utils/escape');
const notify = (to, subject, body) => sendEmail({ to, subject, html: wrap(body) }).catch(() => {});

exports.stats = ah(async (req, res) => {
  const [artisans, customers, pendingArtisans, products, pendingProducts] = await Promise.all([
    User.countDocuments({ role: 'artisan' }), User.countDocuments({ role: 'customer' }),
    User.countDocuments({ role: 'artisan', status: 'pending' }), Product.countDocuments(), Product.countDocuments({ status: 'pending' })]);
  res.json({ artisans, customers, pendingArtisans, products, pendingProducts, pendingApprovals: pendingArtisans + pendingProducts });
});

exports.artisans = ah(async (req, res) => {
  const status = ['pending', 'approved', 'rejected', 'blocked'].includes(req.query.status) ? req.query.status : 'pending';
  const users = await User.find({ role: 'artisan', status }).sort('-createdAt').limit(100);
  const profiles = await ArtisanProfile.find({ user: { $in: users.map(u => u._id) } });
  const byUser = Object.fromEntries(profiles.map(p => [String(p.user), p]));
  res.json({ artisans: users.map(u => ({ user: u, profile: byUser[String(u._id)] || null })) });
});

exports.products = ah(async (req, res) => {
  const status = ['pending', 'approved', 'rejected'].includes(req.query.status) ? req.query.status : 'pending';
  const products = await Product.find({ status }).sort('-createdAt').limit(100)
    .populate('profile', 'name craft district').populate('artisan', 'email');
  res.json({ products });
});

exports.users = ah(async (req, res) => {
  const role = ['customer', 'artisan'].includes(req.query.role) ? req.query.role : 'customer';
  const { skip, limit } = pg(req.query);
  res.json({ users: await User.find({ role }).sort('-createdAt').skip(skip).limit(limit).select('-favourites') });
});

const decide = (action, reason) => action === 'approve'
  ? { status: 'approved', rejectionReason: '' } : { status: 'rejected', rejectionReason: String(reason || '').slice(0, 300) };

exports.decideArtisan = ah(async (req, res) => {
  const user = await User.findOne({ _id: req.params.id, role: 'artisan' });
  if (!user) return res.status(404).json({ message: 'Artisan not found.' });
  Object.assign(user, decide(req.body.action, req.body.reason)); await user.save();
  const ok = user.status === 'approved';
  await notify(user.email, ok ? 'Your KalaSetu account is approved' : 'Update on your KalaSetu account',
    ok ? '<p>Good news! Your artisan account is approved. You can now add your products.</p>'
       : `<p>We could not approve your account yet.</p><p><b>Reason:</b> ${esc(user.rejectionReason || 'Not given')}</p><p>You can update your profile and write to us again.</p>`);
  res.json({ user });
});

exports.decideProduct = ah(async (req, res) => {
  const p = await Product.findById(req.params.id).populate('artisan', 'email');
  if (!p) return res.status(404).json({ message: 'Product not found.' });
  Object.assign(p, decide(req.body.action, req.body.reason)); await p.save();
  const ok = p.status === 'approved';
  await notify(p.artisan.email, ok ? `Approved: ${p.title}` : `Not approved: ${p.title}`,
    ok ? `<p>Your product <b>${esc(p.title)}</b> is now live for customers.</p>`
       : `<p>Your product <b>${esc(p.title)}</b> was not approved.</p><p><b>Reason:</b> ${esc(p.rejectionReason || 'Not given')}</p>`);
  res.json({ product: p });
});

exports.block = ah(async (req, res) => {
  const user = await User.findById(req.params.id);
  if (!user || user.role === 'admin') return res.status(404).json({ message: 'User not found.' });
  // Unblocked artisans go back to "pending" so admin re-checks them
  user.status = req.body.blocked ? 'blocked' : (user.role === 'artisan' ? 'pending' : 'approved');
  await user.save();
  res.json({ user });
});
