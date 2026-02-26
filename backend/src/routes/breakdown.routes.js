const { Router } = require('express');
const { body, param, query } = require('express-validator');
const verifyToken = require('../middlewares/auth.middleware');
const { requireRole, ROLES } = require('../middlewares/role.middleware');
const validateRequest = require('../middlewares/validate.middleware');
const {
  createBreakdown,
  listBreakdowns,
  resolveBreakdown,
  deleteBreakdown,
} = require('../controllers/breakdown.controller');

const router = Router();

const SEVERITY_VALUES = ['LOW', 'MEDIUM', 'HIGH'];

const createValidators = [
  body('equipmentId').notEmpty().withMessage('equipmentId requis').isString(),
  body('description').notEmpty().withMessage('description requis').isString(),
  body('severity')
    .notEmpty()
    .withMessage('severity requis')
    .isIn(SEVERITY_VALUES)
    .withMessage(`severity doit etre: ${SEVERITY_VALUES.join(', ')}`),
];

const idParamValidator = [
  param('id').notEmpty().withMessage('id requis').isString(),
];

const listValidators = [
  query('equipmentId').optional().isString(),
  query('reportedBy').optional().isString(),
  query('status')
    .optional()
    .isIn(['OPEN', 'RESOLVED'])
    .withMessage('status doit etre: OPEN, RESOLVED'),
  query('severity')
    .optional()
    .isIn(SEVERITY_VALUES)
    .withMessage(`severity doit etre: ${SEVERITY_VALUES.join(', ')}`),
];

router.use(verifyToken);

router.post(
  '/',
  requireRole(ROLES.TECHNICIEN),
  createValidators,
  validateRequest,
  createBreakdown
);
router.get(
  '/',
  requireRole(ROLES.TECHNICIEN, ROLES.ADMIN),
  listValidators,
  validateRequest,
  listBreakdowns
);
router.put(
  '/:id/resolve',
  requireRole(ROLES.TECHNICIEN),
  idParamValidator,
  validateRequest,
  resolveBreakdown
);
router.delete(
  '/:id',
  requireRole(ROLES.ADMIN),
  idParamValidator,
  validateRequest,
  deleteBreakdown
);

module.exports = router;
