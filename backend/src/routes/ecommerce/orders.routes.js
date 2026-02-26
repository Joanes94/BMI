const { Router } = require('express');
const { body, param, query } = require('express-validator');
const { requireRole, ROLES } = require('../../middlewares/role.middleware');
const validateRequest = require('../../middlewares/validate.middleware');
const {
  listOrders,
  createOrder,
  getOrderById,
  payOrder,
} = require('../../controllers/ecommerce/orders.controller');

const router = Router();

const idParamValidator = [param('id').notEmpty().withMessage('id requis').isString()];

const listValidators = [
  query('status').optional().isIn(['PENDING', 'PAID', 'CANCELLED']),
  query('all').optional().isBoolean().toBoolean(),
];

const createValidators = [
  body('items').isArray().withMessage('items doit etre un tableau'),
  body('items.*.productId').notEmpty().withMessage('productId requis').isString(),
  body('items.*.quantity').notEmpty().withMessage('quantity requis').isInt({ min: 1 }),
  body('total').notEmpty().withMessage('total requis').isNumeric(),
  body('shippingAddress').notEmpty().withMessage('shippingAddress requis').isString(),
];

const payValidators = [
  body('paymentMethod')
    .notEmpty()
    .withMessage('paymentMethod requis')
    .isIn(['CARD', 'MOBILE_MONEY', 'TRANSFER', 'CASH'])
    .withMessage('paymentMethod invalide'),
];

router.get('/', listValidators, validateRequest, listOrders);

router.get('/:id', idParamValidator, validateRequest, getOrderById);

router.post(
  '/',
  requireRole(ROLES.CLIENT, ROLES.ADMIN),
  createValidators,
  validateRequest,
  createOrder
);

router.put(
  '/:id/pay',
  requireRole(ROLES.CLIENT, ROLES.ADMIN),
  idParamValidator,
  payValidators,
  validateRequest,
  payOrder
);

module.exports = router;
