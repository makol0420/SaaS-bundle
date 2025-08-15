const express = require('express');
const { authenticate, requireAdmin } = require('../middleware/auth');
const { getMe } = require('../controllers/user.controller');
const { listUsers } = require('../controllers/admin.controller');

const router = express.Router();

router.get('/me', authenticate, getMe);
router.get('/admin/users', authenticate, requireAdmin, listUsers);

module.exports = router;