const Task = require('../models/Task');

// @desc    Create a task
// @route   POST /api/tasks
// @access  Private (Admin: Assign any, User: Assign self)
const createTask = async (req, res) => {
    try {
        let { title, description, dueDate, status, priority, assignedTo } = req.body;

        // If not admin, force assignment to self
        if (req.user.role !== 'admin') {
            assignedTo = [req.user._id];
        } else {
            // Ensure assignedTo is array if passed as single value (though frontend sends array)
            if (assignedTo && !Array.isArray(assignedTo)) {
                assignedTo = [assignedTo];
            }
        }

        const task = await Task.create({
            title,
            description,
            dueDate,
            status,
            priority,
            assignedTo,
            createdBy: req.user._id
        });

        res.status(201).json(task);
    } catch (error) {
        res.status(400).json({ message: error.message });
    }
};

// @desc    Get all tasks with pagination
// @route   GET /api/tasks
// @access  Private (Admin sees all, User sees assigned)
const getTasks = async (req, res) => {
    try {
        const page = parseInt(req.query.page) || 1;
        const limit = parseInt(req.query.limit) || 10;
        const skip = (page - 1) * limit;

        let query = {};

        // If not admin, only show assigned tasks
        if (req.user.role !== 'admin') {
            // Mongoose handles searching in array for a single value automatically
            query.assignedTo = req.user._id;
        }

        // Count total documents for pagination
        const totalTasks = await Task.countDocuments(query);
        const totalPages = Math.ceil(totalTasks / limit);

        const tasks = await Task.find(query)
            .populate('assignedTo', 'username email')
            .populate('createdBy', 'username')
            .limit(limit)
            .skip(skip)
            .sort({ createdAt: -1 });

        res.json({
            currentPage: page,
            totalPages,
            totalTasks,
            tasks
        });
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

// @desc    Get single task
// @route   GET /api/tasks/:id
// @access  Private (Owner/Admin)
const getTaskById = async (req, res) => {
    try {
        const task = await Task.findById(req.params.id)
            .populate('assignedTo', 'username email')
            .populate('createdBy', 'username')
            .populate('comments.user', 'username');

        if (!task) {
            return res.status(404).json({ message: 'Task not found' });
        }

        // Check permission: Admin or Assigned User (check if user ID exists in assignedTo array)
        // We use .some() for array check or check if user is admin
        const isAssigned = task.assignedTo.some(u => u._id.toString() === req.user._id.toString());

        if (req.user.role !== 'admin' && !isAssigned) {
            return res.status(401).json({ message: 'Not authorized to view this task' });
        }

        res.json(task);
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

// @desc    Update task details
// @route   PUT /api/tasks/:id
// @access  Private (Admin or Assigned/Creator)
const updateTask = async (req, res) => {
    try {
        let task = await Task.findById(req.params.id);

        if (!task) {
            return res.status(404).json({ message: 'Task not found' });
        }

        // Check permission: Admin, Creator, or Assigned
        const isCreator = task.createdBy.toString() === req.user._id.toString();
        const isAssigned = task.assignedTo.some(id => id.toString() === req.user._id.toString());

        if (req.user.role !== 'admin' && !isCreator && !isAssigned) {
            return res.status(401).json({ message: 'Not authorized to edit this task' });
        }

        // Prevent non-admins from changing assignment if restricted (optional, but good practice)
        if (req.user.role !== 'admin' && req.body.assignedTo) {
            delete req.body.assignedTo; // User can't reassign
        }

        const updatedTask = await Task.findByIdAndUpdate(
            req.params.id,
            req.body,
            { new: true, runValidators: true }
        );

        res.json(updatedTask);
    } catch (error) {
        res.status(400).json({ message: error.message });
    }
};

// @desc    Delete task
// @route   DELETE /api/tasks/:id
// @access  Private/Admin
const deleteTask = async (req, res) => {
    try {
        const task = await Task.findById(req.params.id);

        if (!task) {
            return res.status(404).json({ message: 'Task not found' });
        }

        await task.deleteOne();
        res.json({ message: 'Task removed' });
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

// @desc    Update task status
// @route   PATCH /api/tasks/:id/status
// @access  Private (User/Admin)
const updateTaskStatus = async (req, res) => {
    try {
        const { status } = req.body;
        const task = await Task.findById(req.params.id);

        if (!task) {
            return res.status(404).json({ message: 'Task not found' });
        }

        // Check permission: Admin or Assigned User
        // Need to check array for assignedTo
        // Note: assignedTo might be populated objects or just IDs depending on how it was fetched/cached, 
        // but findById returns IDs by default unless populated. 
        // Safer to check stringified IDs.
        const isAssigned = task.assignedTo.some(id => id.toString() === req.user._id.toString());

        if (req.user.role !== 'admin' && !isAssigned) {
            return res.status(401).json({ message: 'Not authorized to update this task' });
        }

        task.status = status;
        await task.save();

        res.json(task);
    } catch (error) {
        res.status(400).json({ message: error.message });
    }
};

// @desc    Update task priority
// @route   PATCH /api/tasks/:id/priority
// @access  Private/Admin
const updateTaskPriority = async (req, res) => {
    try {
        const { priority } = req.body; // 'low', 'medium', 'high'
        const task = await Task.findById(req.params.id);

        if (!task) {
            return res.status(404).json({ message: 'Task not found' });
        }

        task.priority = priority;
        await task.save();

        res.json(task);
    } catch (error) {
        res.status(400).json({ message: error.message });
    }
};

// @desc    Add comment to task
// @route   POST /api/tasks/:id/comments
// @access  Private
const addComment = async (req, res) => {
    try {
        const { text } = req.body;
        const task = await Task.findById(req.params.id);

        if (!task) {
            return res.status(404).json({ message: 'Task not found' });
        }

        // Allow any authenticated user to comment? Or only assigned/admin?
        // Let's restrict to assigned/admin for now to match other logic
        const isAssigned = task.assignedTo.some(id => id.toString() === req.user._id.toString());
        if (req.user.role !== 'admin' && !isAssigned) {
            return res.status(401).json({ message: 'Not authorized to comment on this task' });
        }

        const newComment = {
            text,
            user: req.user._id,
        };

        task.comments.push(newComment);
        await task.save();

        // Return the task with populated comments
        const populatedTask = await Task.findById(req.params.id)
            .populate('assignedTo', 'username email')
            .populate('comments.user', 'username');

        res.json(populatedTask);
    } catch (error) {
        res.status(400).json({ message: error.message });
    }
};

module.exports = {
    createTask,
    getTasks,
    getTaskById,
    updateTask,
    deleteTask,
    updateTaskStatus,
    updateTaskPriority,
    addComment
};
