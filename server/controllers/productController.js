const Product = require('../models/Product');
const ArtisanProfile = require('../models/ArtisanProfile');
const User = require('../models/User');
const ah = require('../utils/asyncHandler');
const { rx, page: pg } = require('../utils/escape');
const { toCloud, destroy } = require('../middleware/upload');
const approvedIds = () => User.find({ role: 'artisan', status: 'approved' }).distinct('_id');
const bad = (res, m, s = 400) => res.status(s).json({ message: m });
const SORTS = { new: '-createdAt', priceAsc: 'price', priceDesc: '-price' };

exports.list = ah(async (req, res) => {
  const ids = await approvedIds(), { category, district, q, minPrice, maxPrice, sort } = req.query;
  const f = { status: 'approved', artisan: { $in: ids } };
  if (category) f.category = rx(category);
  if (q) f.$or = [{ title: rx(q) }, { description: rx(q) }];
  if (district) f.profile = { $in: await ArtisanProfile.find({ user: { $in: ids }, district: rx(district) }).distinct('_id') };
  if (minPrice || maxPrice) {
    f.price = {};
    if (minPrice && !isNaN(minPrice)) f.price.$gte = Number(minPrice);
    if (maxPrice && !isNaN(maxPrice)) f.price.$lte = Number(maxPrice);
  }
  const { page, limit, skip } = pg(req.query);
  const [products, total] = await Promise.all([
    Product.find(f).sort(SORTS[sort] || SORTS.new).skip(skip).limit(limit).populate('profile', 'name craft district photo'),
    Product.countDocuments(f)]);
  res.json({ products, total, page, pages: Math.ceil(total / limit) });
});

exports.getOne = ah(async (req, res) => {
  const p = await Product.findOne({ _id: req.params.id, status: 'approved' })
    .populate('profile', 'name craft district town village photo location experienceYears whatsapp');
  const owner = p && await User.findOne({ _id: p.artisan, status: 'approved' });
  if (!p || !owner) return bad(res, 'Product not found.', 404);
  res.json({ product: p });
});

exports.mine = ah(async (req, res) => res.json({ products: await Product.find({ artisan: req.user._id }).sort('-createdAt') }));

const fields = b => {
  const o = {};
  for (const k of ['title', 'description', 'category']) if (b[k] !== undefined) o[k] = b[k];
  if (b.price !== undefined) o.price = Number(b.price);
  if (b.priceMax !== undefined) o.priceMax = b.priceMax === '' ? undefined : Number(b.priceMax);
  return o;
};

exports.create = ah(async (req, res) => {
  const profile = await ArtisanProfile.findOne({ user: req.user._id });
  if (!profile) return bad(res, 'Please complete your profile first.');
  const data = fields(req.body);
  if (data.priceMax && data.priceMax < data.price) return bad(res, 'Maximum price must be more than price.');
  const images = [];
  for (const f of req.files || []) images.push(await toCloud(f));
  const product = await Product.create({ ...data, images, artisan: req.user._id, profile: profile._id, status: 'pending' });
  res.status(201).json({ product });
});

exports.update = ah(async (req, res) => {
  const p = await Product.findOne({ _id: req.params.id, artisan: req.user._id });
  if (!p) return bad(res, 'Product not found.', 404);
  Object.assign(p, fields(req.body));
  if (p.priceMax && p.priceMax < p.price) return bad(res, 'Maximum price must be more than price.');
  const remove = [].concat(req.body.removeImages || []);
  const gone = p.images.filter(i => remove.includes(i.publicId));
  const keep = p.images.filter(i => !remove.includes(i.publicId));
  if (keep.length + (req.files || []).length > 5) return bad(res, 'You can keep at most 5 photos.');
  for (const f of req.files || []) keep.push(await toCloud(f));
  p.images = keep; p.status = 'pending'; p.rejectionReason = ''; // edits need approval again
  await p.save(); await destroy(gone.map(i => i.publicId));
  res.json({ product: p });
});

exports.remove = ah(async (req, res) => {
  const p = await Product.findOneAndDelete({ _id: req.params.id, artisan: req.user._id });
  if (!p) return bad(res, 'Product not found.', 404);
  await destroy(p.images.map(i => i.publicId));
  res.json({ message: 'Deleted.' });
});

exports.toggleFavourite = ah(async (req, res) => {
  const p = await Product.exists({ _id: req.params.id, status: 'approved' });
  if (!p) return bad(res, 'Product not found.', 404);
  const has = req.user.favourites.some(id => id.equals(req.params.id));
  await User.updateOne({ _id: req.user._id }, has ? { $pull: { favourites: req.params.id } } : { $addToSet: { favourites: req.params.id } });
  res.json({ saved: !has });
});

exports.favourites = ah(async (req, res) => {
  const u = await User.findById(req.user._id).populate({ path: 'favourites', match: { status: 'approved' }, populate: { path: 'profile', select: 'name craft district' } });
  res.json({ products: u.favourites });
});
