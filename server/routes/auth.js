const router = require('express').Router();
const { body } = require('express-validator');
const c = require('../controllers/authController');
const validate = require('../middleware/validate');
const { otpLimiter } = require('../middleware/rateLimit');
const { protect } = require('../middleware/auth');

const gmail = body('email').isString().trim().toLowerCase().isEmail().bail()
  .custom(v => v.endsWith('@gmail.com')).withMessage('Please use a Gmail address (name@gmail.com).');
const role = body('role').isIn(['customer', 'artisan']).withMessage('Choose customer or artisan.');
const code = body('code').isString().matches(/^\d{6}$/).withMessage('Enter the 6-digit code.');
const name = body('name').optional().isString().trim().isLength({ max: 80 });
const adminEmail = body('email').isString().trim().toLowerCase().isEmail().withMessage('Enter a valid email.');
const pin = body('pin').isString().isLength({ min: 4, max: 64 }).withMessage('Enter your PIN.');

router.post('/request-otp', otpLimiter, [gmail, role], validate, c.requestOtp);
router.post('/verify-otp', otpLimiter, [gmail, role, code, name], validate, c.verifyOtp);
router.post('/admin/request-otp', otpLimiter, [adminEmail, pin], validate, c.adminRequestOtp);
router.post('/admin/verify-otp', otpLimiter, [adminEmail, pin, code], validate, c.adminVerifyOtp);
router.get('/me', protect, c.me);
router.post('/logout', c.logout);
module.exports = router;
