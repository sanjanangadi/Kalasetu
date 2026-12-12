const router = require('express').Router();
const { body, param } = require('express-validator');
const c = require('../controllers/productController');
const validate = require('../middleware/validate');
const { protect, requireRole, requireApproved } = require('../middleware/auth');
const { photos } = require('../middleware/upload');
const id = param('id').isMongoId().withMessage('Bad id.');
const rules = (req) => [
  body('title').if(() => req.method === 'POST').trim().isLength({ min: 2, max: 120 }).withMessage('Enter a title.'),
  body('category').if(() => req.method === 'POST').trim().isLength({ min: 2, max: 60 }).withMessage('Choose a category.'),
  body('description').optional().isString().trim().isLength({ max: 2000 }),
  body('price').if(() => req.method === 'POST').isFloat({ min: 0, max: 10000000 }).withMessage('Enter a price.'),
  body('priceMax').optional({ values: 'falsy' }).isFloat({ min: 0, max: 10000000 })
];
const lazy = (req, res, next) => Promise.all(rules(req).map(r => r.run(req))).then(() => next());
const artisan = [protect, requireRole('artisan'), requireApproved];

router.get('/', c.list);
router.get('/mine', protect, requireRole('artisan'), c.mine);
router.get('/favourites/mine', protect, requireRole('customer'), c.favourites);
router.get('/:id', id, validate, c.getOne);
router.post('/', artisan, photos, lazy, validate, c.create);
router.put('/:id', artisan, id, photos, lazy, validate, c.update);
router.delete('/:id', artisan, id, validate, c.remove);
router.post('/:id/favourite', protect, requireRole('customer'), id, validate, c.toggleFavourite);
module.exports = router;
