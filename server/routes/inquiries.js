const router = require('express').Router();
const { body } = require('express-validator');
const c = require('../controllers/inquiryController');
const validate = require('../middleware/validate');
const { protect, requireRole } = require('../middleware/auth');
const { inquiryLimiter } = require('../middleware/rateLimit');
router.post('/', protect, requireRole('customer'), inquiryLimiter, [
  body('productId').isMongoId().withMessage('Bad product.'),
  body('message').isString().trim().isLength({ min: 3, max: 1000 }).withMessage('Write a short message (3 to 1000 letters).'),
  body('name').optional({ values: 'falsy' }).isString().trim().isLength({ max: 80 })], validate, c.create);
router.get('/received', protect, requireRole('artisan'), c.received);
module.exports = router;
