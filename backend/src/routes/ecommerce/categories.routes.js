const { Router } = require('express');
const { body, param } = require('express-validator');
const { requireRole, ROLES } = require('../../middlewares/role.middleware');
const validateRequest = require('../../middlewares/validate.middleware');
const {
  listCategories,
  createCategory,
  updateCategory,
  deleteCategory,
} = require('../../controllers/ecommerce/categories.controller');

const router = Router();

const idParamValidator = [param('id').notEmpty().withMessage('id requis').isString()];

const createValidators = [
  body('name').notEmpty().withMessage('name requis').isString(),
  body('description').optional().isString(),
];

const updateValidators = [
  body('name').optional().isString(),
  body('description').optional().isString(),
];

router.get('/', listCategories);

router.post(
  '/',
  requireRole(ROLES.ADMIN),
  createValidators,
  validateRequest,
  createCategory
);

router.put(
  '/:id',
  requireRole(ROLES.ADMIN),
  idParamValidator,
  updateValidators,
  validateRequest,
  updateCategory
);

router.delete(
  '/:id',
  requireRole(ROLES.ADMIN),
  idParamValidator,
  validateRequest,
  deleteCategory
);

module.exports = router;
