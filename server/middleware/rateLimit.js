const rateLimit = require('express-rate-limit');
const make = (windowMin, max, message) => rateLimit({
  windowMs: windowMin * 60 * 1000, max, standardHeaders: true, legacyHeaders: false, message: { message }
});
exports.apiLimiter = make(15, 400, 'Too many requests. Try again later.');
exports.otpLimiter = make(15, 10, 'Too many attempts. Try again in 15 minutes.');
exports.inquiryLimiter = make(60, 10, 'Too many messages. Try again in an hour.');
