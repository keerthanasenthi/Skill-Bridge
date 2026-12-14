const LearningTask = require('../models/LearningTask');
const { getUserTopicPerformance } = require('../services/skillService');
const { getTopicRecommendation } = require('../utils/skillHelpers');
const ApiError = require('../utils/ApiError');

// GET /api/tasks
const getTasks = async (req, res, next) => {
  try {
    const { status, priority, topic } = req.query;
    const filter = { user: req.user._id };

    if (status && ['Pending', 'In Progress', 'Completed'].includes(status)) {
      filter.status = status;
    }
    if (priority && ['High', 'Medium', 'Low'].includes(priority)) {
      filter.priority = priority;
    }
    if (topic) {
      filter.topic = topic;
    }

    const [tasks, allUserTasks] = await Promise.all([
      LearningTask.find(filter).sort({ createdAt: -1 }).lean(),
      LearningTask.find({ user: req.user._id }).select('status priority').lean(),
    ]);

    const summary = {
      total: allUserTasks.length,
      pending: allUserTasks.filter((t) => t.status === 'Pending').length,
      inProgress: allUserTasks.filter((t) => t.status === 'In Progress').length,
      completed: allUserTasks.filter((t) => t.status === 'Completed').length,
      highPriority: allUserTasks.filter((t) => t.priority === 'High' && t.status !== 'Completed').length,
    };

    res.status(200).json({
      success: true,
      count: tasks.length,
      summary,
      tasks,
    });
  } catch (err) {
    next(err);
  }
};

// POST /api/tasks
const createTask = async (req, res, next) => {
  try {
    const { title, description, topic, priority, dueDate, status, source } = req.body;

    const task = await LearningTask.create({
      user: req.user._id,
      title,
      description: description || '',
      topic: topic || 'General',
      priority: priority || 'Medium',
      dueDate: dueDate || null,
      status: status || 'Pending',
      source: source === 'recommended' ? 'recommended' : 'manual',
    });

    res.status(201).json({
      success: true,
      message: 'Learning task created successfully.',
      task,
    });
  } catch (err) {
    next(err);
  }
};

// POST /api/tasks/generate
// Creates personalized roadmap tasks from weak / needs-improvement assessment topics
const generateRecommendedTasks = async (req, res, next) => {
  try {
    const { topicAnalysis } = await getUserTopicPerformance(req.user._id);

    const weakOrImproving = topicAnalysis.filter(
      (item) => item.category === 'Weak' || item.category === 'Needs Improvement'
    );

    if (weakOrImproving.length === 0) {
      return res.status(200).json({
        success: true,
        message: 'No weak or needs-improvement topics detected yet. Take an assessment or keep practicing!',
        createdCount: 0,
        tasks: [],
      });
    }

    const existingActiveTasks = await LearningTask.find({
      user: req.user._id,
      status: { $ne: 'Completed' },
    })
      .select('topic title')
      .lean();

    const existingTopics = new Set(existingActiveTasks.map((t) => t.topic));
    const newTasksPayload = [];

    for (const item of weakOrImproving) {
      if (existingTopics.has(item.topic)) continue;

      const isWeak = item.category === 'Weak';
      const dueDate = new Date();
      dueDate.setDate(dueDate.getDate() + (isWeak ? 5 : 10));

      newTasksPayload.push({
        user: req.user._id,
        title: `Strengthen ${item.topic} (Current: ${item.latestScore}%)`,
        description: getTopicRecommendation(item.topic, item.category),
        topic: item.topic,
        priority: isWeak ? 'High' : 'Medium',
        dueDate,
        status: 'Pending',
        source: 'recommended',
      });
    }

    if (newTasksPayload.length === 0) {
      return res.status(200).json({
        success: true,
        message: 'Active roadmap tasks already exist for your weak topics.',
        createdCount: 0,
        tasks: [],
      });
    }

    const createdTasks = await LearningTask.insertMany(newTasksPayload);

    res.status(201).json({
      success: true,
      message: `Generated ${createdTasks.length} personalized learning task(s) from your skill gaps.`,
      createdCount: createdTasks.length,
      tasks: createdTasks,
    });
  } catch (err) {
    next(err);
  }
};

// PUT /api/tasks/:id
const updateTask = async (req, res, next) => {
  try {
    const task = await LearningTask.findById(req.params.id);

    if (!task) {
      return next(new ApiError(404, 'Learning task not found.'));
    }

    if (task.user.toString() !== req.user._id.toString()) {
      return next(new ApiError(403, 'You are not authorized to modify this task.'));
    }

    const updatableFields = ['title', 'description', 'topic', 'priority', 'dueDate', 'status'];
    for (const field of updatableFields) {
      if (req.body[field] !== undefined) {
        task[field] = req.body[field];
      }
    }

    await task.save();

    res.status(200).json({
      success: true,
      message: 'Learning task updated.',
      task,
    });
  } catch (err) {
    next(err);
  }
};

// DELETE /api/tasks/:id
const deleteTask = async (req, res, next) => {
  try {
    const task = await LearningTask.findById(req.params.id);

    if (!task) {
      return next(new ApiError(404, 'Learning task not found.'));
    }

    if (task.user.toString() !== req.user._id.toString()) {
      return next(new ApiError(403, 'You are not authorized to delete this task.'));
    }

    await task.deleteOne();

    res.status(200).json({
      success: true,
      message: 'Learning task deleted.',
    });
  } catch (err) {
    next(err);
  }
};

module.exports = {
  getTasks,
  createTask,
  generateRecommendedTasks,
  updateTask,
  deleteTask,
};
