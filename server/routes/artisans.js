const router = require('express').Router();
const { body, param } = require('express-validator');
const c = require('../controllers/artisanController');
const validate = require('../middleware/validate');
const { protect, requireRole } = require('../middleware/auth');
const { photo } = require('../middleware/upload');
const txt = (k, max) => body(k).optional({ values: 'falsy' }).isString().trim().isLength({ max }).withMessage(`${k} is too long.`);
const rules = [txt('name', 80), txt('craft', 80), txt('story', 1500), txt('village', 80), txt('town', 80), txt('district', 80),
  body('experienceYears').optional({ values: 'falsy' }).isInt({ min: 0, max: 80 }).withMessage('Years must be 0 to 80.'),
  body('whatsapp').optional({ values: 'falsy' }).matches(/^[+\d\s-]{8,20}$/).withMessage('Enter a valid WhatsApp number.'),
  body('lat').optional({ values: 'falsy' }).isFloat({ min: -90, max: 90 }), body('lng').optional({ values: 'falsy' }).isFloat({ min: -180, max: 180 })];
const artisan = [protect, requireRole('artisan')];

router.get('/', c.list);
router.get('/me/profile', artisan, c.myProfile);
router.put('/me/profile', artisan, photo, rules, validate, c.updateProfile);
router.get('/me/stats', artisan, c.stats);
router.get('/:id', param('id').isMongoId(), validate, c.getOne);
module.exports = router;
