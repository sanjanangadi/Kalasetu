const jwt = require('jsonwebtoken');
const COOKIE = 'ks_token';
const opts = () => ({
  httpOnly: true,
  secure: process.env.NODE_ENV === 'production',
  sameSite: 'strict',
  maxAge: 7 * 24 * 60 * 60 * 1000,
  path: '/'
});
exports.COOKIE = COOKIE;
exports.signIn = (res, user) => {
  const token = jwt.sign({ id: user._id, role: user.role }, process.env.JWT_SECRET, { expiresIn: '7d' });
  res.cookie(COOKIE, token, opts());
};
exports.signOut = res => res.clearCookie(COOKIE, { ...opts(), maxAge: undefined });
