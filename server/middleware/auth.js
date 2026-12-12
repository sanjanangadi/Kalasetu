const jwt = require('jsonwebtoken');
const User = require('../models/User');
const { COOKIE } = require('../utils/token');
exports.protect = async (req, res, next) => {
  try {
    const token = req.cookies && req.cookies[COOKIE];
    if (!token) return res.status(401).json({ message: 'Please sign in.' });
    const { id } = jwt.verify(token, process.env.JWT_SECRET);
    const user = await User.findById(id);
    if (!user || user.status === 'blocked') return res.status(401).json({ message: 'Please sign in.' });
    req.user = user;
    next();
  } catch { res.status(401).json({ message: 'Please sign in.' }); }
};
exports.requireRole = (...roles) => (req, res, next) =>
  roles.includes(req.user.role) ? next() : res.status(403).json({ message: 'You cannot do this.' });
// Artisans can publish only after admin approval
exports.requireApproved = (req, res, next) =>
  req.user.status === 'approved' ? next() : res.status(403).json({ message: 'Your account is waiting for approval.' });
