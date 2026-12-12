const multer = require('multer');
const cloudinary = require('../config/cloudinary');
const OK = ['image/jpeg', 'image/png', 'image/webp'];
const bad = m => Object.assign(new Error(m), { status: 400 });
const upload = multer({
  storage: multer.memoryStorage(),
  limits: { fileSize: 5 * 1024 * 1024, files: 5 },
  fileFilter: (req, f, cb) => OK.includes(f.mimetype) ? cb(null, true) : cb(bad('Only JPG, PNG or WebP images up to 5 MB are allowed.'))
});
// Check real file bytes, not just the claimed type
const isImage = b => (b[0] === 0xff && b[1] === 0xd8) || (b[0] === 0x89 && b.slice(1, 4).toString() === 'PNG') ||
  (b.slice(0, 4).toString() === 'RIFF' && b.slice(8, 12).toString() === 'WEBP');
exports.photos = upload.array('images', 5);
exports.photo = upload.single('photo');
exports.toCloud = (file, folder = 'kalasetu/products') => new Promise((resolve, reject) => {
  if (!isImage(file.buffer)) return reject(bad('That file is not a valid image.'));
  cloudinary.uploader.upload_stream({ folder, resource_type: 'image', transformation: [{ width: 1400, crop: 'limit', quality: 'auto' }] },
    (e, r) => e ? reject(e) : resolve({ url: r.secure_url, publicId: r.public_id })).end(file.buffer);
});
exports.destroy = ids => Promise.all((ids || []).filter(Boolean).map(id => cloudinary.uploader.destroy(id).catch(() => {})));
