const { Router } = require('express');
const verifyToken = require('../middlewares/auth.middleware');
const { requireRole, ROLES } = require('../middlewares/role.middleware');
const { getSummary } = require('../controllers/dashboard.controller');

const router = Router();

router.use(verifyToken);
router.use(requireRole(ROLES.ADMIN));

router.get('/summary', getSummary);

module.exports = router;
