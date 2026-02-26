const { Router } = require('express');
const { param } = require('express-validator');
const verifyToken = require('../middlewares/auth.middleware');
const { requireRole, ROLES } = require('../middlewares/role.middleware');
const validateRequest = require('../middlewares/validate.middleware');
const { getProductImage } = require('../controllers/ecommerce/products.controller');

const categoriesRoutes = require('./ecommerce/categories.routes');
const productsRoutes = require('./ecommerce/products.routes');
const cartRoutes = require('./ecommerce/cart.routes');
const ordersRoutes = require('./ecommerce/orders.routes');

const router = Router();

const publicImageValidators = [
	param('id').notEmpty().withMessage('id requis').isString(),
	param('imageId').notEmpty().withMessage('imageId requis').isString(),
];

// Public product images (no auth header required for <img> tags)
router.get('/products/:id/image/:imageId', publicImageValidators, validateRequest, getProductImage);

router.use(verifyToken);
router.use(requireRole(ROLES.ADMIN, ROLES.CLIENT));

router.use('/categories', categoriesRoutes);
router.use('/products', productsRoutes);
router.use('/cart', cartRoutes);
router.use('/orders', ordersRoutes);

module.exports = router;
