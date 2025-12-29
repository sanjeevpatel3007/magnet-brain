const express = require('express');
const router = express.Router();
const {
    createTask,
    getTasks,
    getTaskById,
    updateTask,
    deleteTask,
    updateTaskStatus,
    updateTaskPriority,
    addComment
} = require('../controllers/taskController');
const { protect } = require('../middleware/authMiddleware');
const { admin } = require('../middleware/roleMiddleware');

// All routes require authentication
router.use(protect);

router.route('/')
    .get(getTasks)
    .post(createTask); // Removed admin middleware, handled in controller

router.route('/:id')
    .get(getTaskById)
    .put(updateTask) // Removed admin middleware, handled in controller
    .delete(admin, deleteTask);

router.patch('/:id/status', updateTaskStatus);
router.patch('/:id/priority', admin, updateTaskPriority);
router.post('/:id/comments', addComment);

module.exports = router;
