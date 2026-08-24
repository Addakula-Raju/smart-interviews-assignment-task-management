const Task = require('../models/Task');

// --- CREATE A TASK ---
const createTask = async (req, res) => {
    try {
        const { title, description, status, priority, dueDate } = req.body;

        const task = new Task({
            title,
            description,
            status,
            priority,
            dueDate,
            user: req.user.id // We get this ID from the authMiddleware!
        });

        const savedTask = await task.save();
        res.status(201).json(savedTask);
    } catch (error) {
        res.status(500).json({ message: 'Error creating task', error: error.message });
    }
};

// --- GET ALL TASKS (With Search, Filter, Sort, AND Pagination) ---
const getTasks = async (req, res) => {
    try {
        // Grab pagination and sorting variables from the URL
        const { status, priority, search, sortBy, sortOrder, page = 1, limit = 5 } = req.query;

        // 1. Start with a query that only finds the logged-in user's tasks
        let query = { user: req.user.id };

        // 2. Add filters if they exist in the URL
        if (status) query.status = status;
        if (priority) query.priority = priority;

        // 3. Add search by title (using Regex for partial, case-insensitive matching)
        if (search) {
            query.title = { $regex: search, $options: 'i' };
        }

        // 4. Handle Sorting
        let sortConfig = { createdAt: -1 }; // Default to newest first
        if (sortBy) {
            sortConfig = { [sortBy]: sortOrder === 'desc' ? -1 : 1 };
        }

        // 5. Pagination Math (Calculate how many items to skip)
        const skip = (parseInt(page) - 1) * parseInt(limit);

        // 6. Execute the query with filters, sorting, skip, and limit applied
        const tasks = await Task.find(query)
            .sort(sortConfig)
            .skip(skip)
            .limit(parseInt(limit));

        // 7. Get the total count of tasks to calculate total pages
        const totalTasks = await Task.countDocuments(query);

        // 8. Send back the tasks PLUS the pagination data
        res.status(200).json({
            tasks,
            totalPages: Math.ceil(totalTasks / limit),
            currentPage: parseInt(page)
        });
    } catch (error) {
        res.status(500).json({ message: 'Error fetching tasks', error: error.message });
    }
};

// --- UPDATE A TASK ---
const updateTask = async (req, res) => {
    try {
        let task = await Task.findById(req.params.id);
        if (!task) {
            return res.status(404).json({ message: 'Task not found' });
        }

        if (task.user.toString() !== req.user.id) {
            return res.status(401).json({ message: 'Not authorized to update this task' });
        }

        task = await Task.findByIdAndUpdate(
            req.params.id,
            { $set: req.body },
            { new: true }
        );

        res.status(200).json(task);
    } catch (error) {
        res.status(500).json({ message: 'Error updating task', error: error.message });
    }
};

// --- DELETE A TASK ---
const deleteTask = async (req, res) => {
    try {
        const task = await Task.findById(req.params.id);
        if (!task) {
            return res.status(404).json({ message: 'Task not found' });
        }

        if (task.user.toString() !== req.user.id) {
            return res.status(401).json({ message: 'Not authorized to delete this task' });
        }

        await Task.findByIdAndDelete(req.params.id);
        res.status(200).json({ message: 'Task removed successfully' });
    } catch (error) {
        res.status(500).json({ message: 'Error deleting task', error: error.message });
    }
};

// --- GET TASK ANALYTICS ---
const getTaskAnalytics = async (req, res) => {
    try {
        const tasks = await Task.find({ user: req.user.id });

        const totalTasks = tasks.length;
        const completedTasks = tasks.filter(task => task.status === 'Done').length;
        const pendingTasks = totalTasks - completedTasks;

        let completionPercentage = 0;
        if (totalTasks > 0) {
            completionPercentage = Math.round((completedTasks / totalTasks) * 100);
        }

        res.status(200).json({
            totalTasks,
            completedTasks,
            pendingTasks,
            completionPercentage: `${completionPercentage}%`
        });
    } catch (error) {
        res.status(500).json({ message: 'Error fetching analytics', error: error.message });
    }
};

module.exports = { createTask, getTasks, updateTask, deleteTask, getTaskAnalytics };