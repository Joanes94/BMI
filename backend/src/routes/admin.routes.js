const { Router } = require('express');
const verifyToken = require('../middlewares/auth.middleware');
const { requireRole, ROLES } = require('../middlewares/role.middleware');
const { changeRole, toggleAccount, deleteUser, listUsers } = require('../controllers/admin.controller');

const router = Router();

router.use(verifyToken);
router.use(requireRole(ROLES.ADMIN));

router.get('/users', listUsers);
router.patch('/users/:uid/role', changeRole);
router.patch('/users/:uid/status', toggleAccount);
router.delete('/users/:uid', deleteUser);

module.exports = router;
