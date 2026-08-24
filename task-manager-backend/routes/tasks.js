const express = require('express');
const router = express.Router();
// Added getTaskAnalytics to the import
const { createTask, getTasks, updateTask, deleteTask, getTaskAnalytics } = require('../controllers/taskController');
const verifyToken = require('../middleware/authMiddleware');

// Standard routes
router.post('/', verifyToken, createTask);
router.get('/', verifyToken, getTasks);

// Analytics route (MUST be before /:id)
router.get('/analytics', verifyToken, getTaskAnalytics);

// Dynamic routes (with :id)
router.put('/:id', verifyToken, updateTask);
router.delete('/:id', verifyToken, deleteTask);

module.exports = router;