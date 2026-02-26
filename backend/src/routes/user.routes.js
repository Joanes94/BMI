const { Router } = require('express');
const verifyToken = require('../middlewares/auth.middleware');
const { requireRole, ROLES } = require('../middlewares/role.middleware');
const { getProfile, updateProfile, deleteAccount, listTechnicians } = require('../controllers/user.controller');

const router = Router();

router.use(verifyToken);

router.get('/profile', getProfile);
router.put('/profile', updateProfile);
router.delete('/profile', deleteAccount);

router.get(
	'/technicians',
	requireRole(ROLES.GESTIONNAIRE, ROLES.ADMIN),
	listTechnicians
);

module.exports = router;
