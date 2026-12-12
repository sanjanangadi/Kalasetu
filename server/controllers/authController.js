const bcrypt = require('bcryptjs');
const User = require('../models/User');
const ArtisanProfile = require('../models/ArtisanProfile');
const { issueOtp, checkOtp } = require('../utils/otp');
const { sendOtpEmail } = require('../utils/brevo');
const { signIn, signOut } = require('../utils/token');
const ah = require('../utils/asyncHandler');

const isAdminEmail = e => e === (process.env.ADMIN_EMAIL || '').trim().toLowerCase();
const pub = u => ({ id: u._id, role: u.role, name: u.name, email: u.email, status: u.status, rejectionReason: u.rejectionReason });
const sendCode = async (email, purpose) => sendOtpEmail(email, await issueOtp(email, purpose));

// Customer + artisan, step 1
exports.requestOtp = ah(async (req, res) => {
  const { email, role } = req.body;
  if (isAdminEmail(email)) return res.status(400).json({ message: 'Please use a different Gmail address.' });
  const existing = await User.findOne({ email });
  if (existing && existing.status === 'blocked') return res.status(403).json({ message: 'This account is blocked.' });
  if (existing && existing.role !== role) return res.status(400).json({ message: `This email is already used as ${existing.role}.` });
  await sendCode(email, 'login');
  res.json({ message: 'Code sent. Check your Gmail.', isNew: !existing });
});

// Customer + artisan, step 2
exports.verifyOtp = ah(async (req, res) => {
  const { email, role, code, name } = req.body;
  await checkOtp(email, 'login', code);
  let user = await User.findOne({ email });
  if (user && (user.role !== role || user.status === 'blocked')) return res.status(403).json({ message: 'Sign-in not allowed.' });
  if (!user) {
    user = await User.create({ email, role, name: name || '', isVerified: true, status: role === 'artisan' ? 'pending' : 'approved' });
    if (role === 'artisan') await ArtisanProfile.create({ user: user._id, name: user.name, email });
  } else if (!user.isVerified) { user.isVerified = true; await user.save(); }
  signIn(res, user);
  res.json({ user: pub(user) });
});

// Admin: email + PIN + OTP
const checkAdminCreds = async (email, pin) => {
  const hash = process.env.ADMIN_PIN_HASH || '';
  const pinOk = await bcrypt.compare(pin, hash || '$2a$12$abcdefghijklmnopqrstuuabcdefghijklmnopqrstuvwxyz01234');
  return pinOk && !!hash && isAdminEmail(email);
};
exports.adminRequestOtp = ah(async (req, res) => {
  const { email, pin } = req.body;
  if (!(await checkAdminCreds(email, pin))) return res.status(401).json({ message: 'Invalid details.' });
  await sendCode(email, 'admin');
  res.json({ message: 'Code sent to the admin email.' });
});
exports.adminVerifyOtp = ah(async (req, res) => {
  const { email, pin, code } = req.body;
  if (!(await checkAdminCreds(email, pin))) return res.status(401).json({ message: 'Invalid details.' });
  await checkOtp(email, 'admin', code);
  let user = await User.findOne({ email });
  if (!user) user = await User.create({ email, role: 'admin', name: 'Admin', isVerified: true, status: 'approved' });
  if (user.role !== 'admin') return res.status(403).json({ message: 'Not allowed.' });
  signIn(res, user);
  res.json({ user: pub(user) });
});

exports.me = (req, res) => res.json({ user: pub(req.user) });
exports.logout = (req, res) => { signOut(res); res.json({ message: 'Signed out.' }); };
