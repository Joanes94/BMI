const { Router } = require('express');
const { body, param, query } = require('express-validator');
const multer = require('multer');
const verifyToken = require('../middlewares/auth.middleware');
const { requireRole, ROLES } = require('../middlewares/role.middleware');
const validateRequest = require('../middlewares/validate.middleware');
const {
  createEquipment,
  listEquipments,
  getEquipmentById,
  updateEquipment,
  deleteEquipment,
  uploadEquipmentImage,
  getEquipmentImage,
} = require('../controllers/equipment.controller');

const router = Router();

const STATUS_VALUES = ['ACTIVE', 'MAINTENANCE', 'BREAKDOWN'];

const createValidators = [
  body('name').notEmpty().withMessage('name requis').isString(),
  body('type').notEmpty().withMessage('type requis').isString(),
  body('manufacturer').notEmpty().withMessage('manufacturer requis').isString(),
  body('serialNumber').notEmpty().withMessage('serialNumber requis').isString(),
  body('installationDate')
    .notEmpty()
    .withMessage('installationDate requis')
    .isISO8601()
    .withMessage('installationDate doit etre une date ISO8601')
    .toDate(),
  body('status')
    .optional()
    .isIn(STATUS_VALUES)
    .withMessage(`status doit etre: ${STATUS_VALUES.join(', ')}`),
  body('imageUrl')
    .optional()
    .isURL()
    .withMessage('imageUrl doit etre une URL valide'),
];

const updateValidators = [
  body('name').optional().isString(),
  body('type').optional().isString(),
  body('manufacturer').optional().isString(),
  body('serialNumber').optional().isString(),
  body('installationDate')
    .optional()
    .isISO8601()
    .withMessage('installationDate doit etre une date ISO8601')
    .toDate(),
  body('status')
    .optional()
    .isIn(STATUS_VALUES)
    .withMessage(`status doit etre: ${STATUS_VALUES.join(', ')}`),
  body('imageUrl')
    .optional()
    .isURL()
    .withMessage('imageUrl doit etre une URL valide'),
];

const listValidators = [
  query('status')
    .optional()
    .isIn(STATUS_VALUES)
    .withMessage(`status doit etre: ${STATUS_VALUES.join(', ')}`),
  query('manufacturer').optional().isString(),
];

const idParamValidator = [
  param('id').notEmpty().withMessage('id requis').isString(),
];

const imageIdParamValidator = [
  param('imageId').notEmpty().withMessage('imageId requis').isString(),
];

const upload = multer({
  storage: multer.memoryStorage(),
  limits: { fileSize: 5 * 1024 * 1024 },
  fileFilter: (req, file, cb) => {
    if (['image/jpeg', 'image/png'].includes(file.mimetype)) {
      cb(null, true);
      return;
    }
    cb(new Error('Format invalide. JPG ou PNG uniquement'));
  },
});

const uploadImageMiddleware = (req, res, next) => {
  upload.single('image')(req, res, (err) => {
    if (err) {
      err.status = 400;
      return next(err);
    }
    return next();
  });
};

// Public equipment images (no auth header required for <img> tags)
router.get(
  '/:id/image/:imageId',
  idParamValidator,
  imageIdParamValidator,
  validateRequest,
  getEquipmentImage
);

router.use(verifyToken);

router.get(
  '/',
  requireRole(ROLES.ADMIN, ROLES.GESTIONNAIRE, ROLES.TECHNICIEN),
  listValidators,
  validateRequest,
  listEquipments
);

router.get(
  '/:id',
  requireRole(ROLES.ADMIN, ROLES.GESTIONNAIRE, ROLES.TECHNICIEN),
  idParamValidator,
  validateRequest,
  getEquipmentById
);

router.post(
  '/',
  requireRole(ROLES.GESTIONNAIRE),
  createValidators,
  validateRequest,
  createEquipment
);

router.put(
  '/:id',
  requireRole(ROLES.GESTIONNAIRE),
  idParamValidator,
  updateValidators,
  validateRequest,
  updateEquipment
);

router.delete(
  '/:id',
  requireRole(ROLES.ADMIN, ROLES.GESTIONNAIRE),
  idParamValidator,
  validateRequest,
  deleteEquipment
);

router.post(
  '/:id/image',
  requireRole(ROLES.ADMIN, ROLES.GESTIONNAIRE),
  idParamValidator,
  validateRequest,
  uploadImageMiddleware,
  uploadEquipmentImage
);

// Protected routes continue below

module.exports = router;
