const express = require('express');
const { getAllUsers, getMe, deleteUser } = require('../controllers/userController');
const authMiddleware = require('../middleware/authMiddleware');
const roleMiddleware = require('../middleware/roleMiddleware');

const router = express.Router();

router.get('/', authMiddleware, roleMiddleware(['admin']), getAllUsers);
router.delete('/:id', authMiddleware, roleMiddleware(['admin']), deleteUser);
router.get('/me', authMiddleware, getMe);

module.exports = router;

