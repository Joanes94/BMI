const { Router } = require('express');
const { body } = require('express-validator');
const { requireRole, ROLES } = require('../../middlewares/role.middleware');
const validateRequest = require('../../middlewares/validate.middleware');
const {
  getCart,
  updateCart,
  clearCart,
} = require('../../controllers/ecommerce/cart.controller');

const router = Router();

const updateValidators = [
  body('items').isArray().withMessage('items doit etre un tableau'),
  body('items.*.productId').notEmpty().withMessage('productId requis').isString(),
  body('items.*.quantity').notEmpty().withMessage('quantity requis').isInt({ min: 1 }),
];

router.get('/', requireRole(ROLES.CLIENT, ROLES.ADMIN), getCart);

router.put(
  '/',
  requireRole(ROLES.CLIENT, ROLES.ADMIN),
  updateValidators,
  validateRequest,
  updateCart
);

router.delete('/', requireRole(ROLES.CLIENT, ROLES.ADMIN), clearCart);

module.exports = router;
