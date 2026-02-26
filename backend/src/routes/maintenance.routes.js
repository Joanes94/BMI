const { Router } = require('express');
const { body, param, query } = require('express-validator');
const verifyToken = require('../middlewares/auth.middleware');
const { requireRole, ROLES } = require('../middlewares/role.middleware');
const validateRequest = require('../middlewares/validate.middleware');
const {
  createMaintenance,
  listMaintenances,
  listMaintenancesByEquipment,
  updateMaintenance,
  deleteMaintenance,
} = require('../controllers/maintenance.controller');

const router = Router();

const TYPE_VALUES = ['PREVENTIVE', 'CORRECTIVE'];
const STATUS_VALUES = ['PENDING', 'DONE'];

const createValidators = [
  body('equipmentId').notEmpty().withMessage('equipmentId requis').isString(),
  body('type')
    .notEmpty()
    .withMessage('type requis')
    .isIn(TYPE_VALUES)
    .withMessage(`type doit etre: ${TYPE_VALUES.join(', ')}`),
  body('description').notEmpty().withMessage('description requis').isString(),
  body('date')
    .notEmpty()
    .withMessage('date requis')
    .isISO8601()
    .withMessage('date doit etre une date ISO8601')
    .toDate(),
  body('nextMaintenanceDate')
    .notEmpty()
    .withMessage('nextMaintenanceDate requis')
    .isISO8601()
    .withMessage('nextMaintenanceDate doit etre une date ISO8601')
    .toDate(),
  body('status')
    .optional()
    .isIn(STATUS_VALUES)
    .withMessage(`status doit etre: ${STATUS_VALUES.join(', ')}`),
  body('report').optional().isString(),
];

const updateValidators = [
  body('type')
    .optional()
    .isIn(TYPE_VALUES)
    .withMessage(`type doit etre: ${TYPE_VALUES.join(', ')}`),
  body('description').optional().isString(),
  body('date')
    .optional()
    .isISO8601()
    .withMessage('date doit etre une date ISO8601')
    .toDate(),
  body('nextMaintenanceDate')
    .optional()
    .isISO8601()
    .withMessage('nextMaintenanceDate doit etre une date ISO8601')
    .toDate(),
  body('status')
    .optional()
    .isIn(STATUS_VALUES)
    .withMessage(`status doit etre: ${STATUS_VALUES.join(', ')}`),
  body('report').optional().isString(),
];

const idParamValidator = [
  param('id').notEmpty().withMessage('id requis').isString(),
];

const equipmentParamValidator = [
  param('equipmentId').notEmpty().withMessage('equipmentId requis').isString(),
];

const listValidators = [
  query('equipmentId').optional().isString(),
  query('technicianId').optional().isString(),
  query('type')
    .optional()
    .isIn(TYPE_VALUES)
    .withMessage(`type doit etre: ${TYPE_VALUES.join(', ')}`),
];

router.use(verifyToken);

router.post(
  '/',
  requireRole(ROLES.TECHNICIEN),
  createValidators,
  validateRequest,
  createMaintenance
);
router.get(
  '/',
  requireRole(ROLES.TECHNICIEN, ROLES.ADMIN),
  listValidators,
  validateRequest,
  listMaintenances
);
router.get(
  '/:equipmentId',
  requireRole(ROLES.TECHNICIEN, ROLES.ADMIN),
  equipmentParamValidator,
  validateRequest,
  listMaintenancesByEquipment
);
router.put(
  '/:id',
  requireRole(ROLES.TECHNICIEN),
  idParamValidator,
  updateValidators,
  validateRequest,
  updateMaintenance
);
router.delete(
  '/:id',
  requireRole(ROLES.TECHNICIEN, ROLES.ADMIN),
  idParamValidator,
  validateRequest,
  deleteMaintenance
);

module.exports = router;
