const Inquiry = require('../models/Inquiry');
const Product = require('../models/Product');
const User = require('../models/User');
const ah = require('../utils/asyncHandler');
const { sendEmail, wrap } = require('../utils/brevo');
const { esc } = require('../utils/escape');

exports.create = ah(async (req, res) => {
  const { productId, message, name } = req.body;
  const product = await Product.findOne({ _id: productId, status: 'approved' }).populate('profile', 'email');
  const artisan = product && await User.findOne({ _id: product.artisan, status: 'approved' });
  if (!artisan) return res.status(404).json({ message: 'Product not found.' });
  const who = name || req.user.name || 'A customer';
  const inq = await Inquiry.create({ product: product._id, artisan: artisan._id, customer: req.user._id, name: who, email: req.user.email, message });
  let emailed = true;
  try {
    await sendEmail({
      to: (product.profile && product.profile.email) || artisan.email, replyTo: req.user.email,
      subject: `New inquiry about ${product.title}`,
      html: wrap(`<p><b>${esc(who)}</b> (${esc(req.user.email)}) asked about <b>${esc(product.title)}</b>:</p><p style="border-left:3px solid #D4AF37;padding-left:12px">${esc(message)}</p><p>Reply to this email to answer directly.</p>`)
    });
  } catch { emailed = false; }
  res.status(201).json({ inquiry: inq, emailed });
});

exports.received = ah(async (req, res) => {
  const items = await Inquiry.find({ artisan: req.user._id }).sort('-createdAt').limit(100).populate('product', 'title images');
  res.json({ inquiries: items });
});
