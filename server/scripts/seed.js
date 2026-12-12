// Usage: npm run seed   (adds demo artisans + approved products; safe to run again)
require('dotenv').config({ path: require('path').join(__dirname, '..', '..', '.env') });
const connectDB = require('../config/db');
const User = require('../models/User');
const ArtisanProfile = require('../models/ArtisanProfile');
const Product = require('../models/Product');
const IMG = n => ({ url: `https://res.cloudinary.com/demo/image/upload/${n}.jpg`, publicId: '' });
const DATA = [
  { name: 'Ramesh Gowda', craft: 'Channapatna toys', years: 22, district: 'Ramanagara', town: 'Channapatna', lat: 12.6519, lng: 77.2067, wa: '919800000001',
    story: 'My family has turned wood and lacquer into toys for four generations.',
    items: [['Lacquered wooden toy set', 'Toys', 680, 'sample'], ['Spinning top trio', 'Toys', 320, 'cld-sample']] },
  { name: 'Lakshmi Hiremath', craft: 'Ilkal sarees', years: 18, district: 'Bagalkot', town: 'Ilkal', lat: 15.9667, lng: 76.1167, wa: '919800000002',
    story: 'I weave cotton and silk sarees on a handloom, using the traditional kondi joint.',
    items: [['Ilkal cotton-silk saree', 'Sarees', 2400, 'cld-sample-2'], ['Handwoven stole', 'Textiles', 900, 'cld-sample-3']] },
  { name: 'Imran Qureshi', craft: 'Bidriware', years: 30, district: 'Bidar', town: 'Bidar', lat: 17.9104, lng: 77.5199, wa: '919800000003',
    story: 'Silver inlay on blackened metal, a craft that came to Bidar 600 years ago.',
    items: [['Bidriware vase', 'Metalwork', 3200, 'cld-sample-4'], ['Inlaid jewellery box', 'Metalwork', 2800, 'cld-sample-5']] },
  { name: 'Savitha Naik', craft: 'Terracotta pottery', years: 12, district: 'Mysuru', town: 'Mysuru', lat: 12.2958, lng: 76.6394, wa: '919800000004',
    story: 'I shape every pot on the wheel and fire it in a clay kiln behind my home.',
    items: [['Terracotta water pot', 'Pottery', 450, 'sample'], ['Painted diya set', 'Pottery', 260, 'cld-sample']] }
];
(async () => {
  await connectDB();
  const old = await User.find({ email: /@kalasetu\.demo$/ }).distinct('_id');
  await Product.deleteMany({ artisan: { $in: old } });
  await ArtisanProfile.deleteMany({ user: { $in: old } });
  await User.deleteMany({ _id: { $in: old } });
  for (const a of DATA) {
    const email = a.name.split(' ')[0].toLowerCase() + '@kalasetu.demo';
    const u = await User.create({ role: 'artisan', name: a.name, email, isVerified: true, status: 'approved' });
    const p = await ArtisanProfile.create({ user: u._id, name: a.name, email, craft: a.craft, experienceYears: a.years, story: a.story,
      district: a.district, town: a.town, location: { lat: a.lat, lng: a.lng }, whatsapp: a.wa });
    for (const [title, category, price, img] of a.items)
      await Product.create({ artisan: u._id, profile: p._id, title, category, price, images: [IMG(img)], status: 'approved',
        description: `${title}, handmade by ${a.name} in ${a.town}.` });
  }
  console.log('Seeded', DATA.length, 'artisans and', DATA.length * 2, 'products. Demo accounts cannot sign in (they use @kalasetu.demo).');
  process.exit(0);
})().catch(e => { console.error(e.message); process.exit(1); });
