const { Router } = require('express');
const { body, param, query } = require('express-validator');
const multer = require('multer');
const { requireRole, ROLES } = require('../../middlewares/role.middleware');
const validateRequest = require('../../middlewares/validate.middleware');
const {
  listProducts,
  createProduct,
  updateProduct,
  deleteProduct,
  uploadProductImage,
  getProductImage,
} = require('../../controllers/ecommerce/products.controller');

const router = Router();

const idParamValidator = [param('id').notEmpty().withMessage('id requis').isString()];
const imageIdParamValidator = [param('imageId').notEmpty().withMessage('imageId requis').isString()];

const listValidators = [query('categoryId').optional().isString()];

const createValidators = [
  body('name').notEmpty().withMessage('name requis').isString(),
  body('price').notEmpty().withMessage('price requis').isNumeric(),
  body('categoryId').optional().isString(),
  body('description').optional().isString(),
  body('imageUrl').optional().isString(),
  body('stock').optional().isInt({ min: 0 }),
  body('status').optional().isIn(['ACTIVE', 'INACTIVE']),
];

const updateValidators = [
  body('name').optional().isString(),
  body('price').optional().isNumeric(),
  body('categoryId').optional().isString(),
  body('description').optional().isString(),
  body('imageUrl').optional().isString(),
  body('stock').optional().isInt({ min: 0 }),
  body('status').optional().isIn(['ACTIVE', 'INACTIVE']),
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

router.get('/', listValidators, validateRequest, listProducts);

router.post(
  '/',
  requireRole(ROLES.ADMIN),
  createValidators,
  validateRequest,
  createProduct
);

router.put(
  '/:id',
  requireRole(ROLES.ADMIN),
  idParamValidator,
  updateValidators,
  validateRequest,
  updateProduct
);

router.delete(
  '/:id',
  requireRole(ROLES.ADMIN),
  idParamValidator,
  validateRequest,
  deleteProduct
);

router.post(
  '/:id/image',
  requireRole(ROLES.ADMIN),
  idParamValidator,
  validateRequest,
  uploadImageMiddleware,
  uploadProductImage
);

router.get(
  '/:id/image/:imageId',
  requireRole(ROLES.ADMIN, ROLES.CLIENT),
  idParamValidator,
  imageIdParamValidator,
  validateRequest,
  getProductImage
);

module.exports = router;
