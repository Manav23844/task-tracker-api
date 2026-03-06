const prisma = require('../config/prisma');

function validateTaskPayload(body) {
  const { title, status } = body;
  if (!title || typeof title !== 'string' || !title.trim()) {
    return 'Title is required';
  }
  if (status && !['pending', 'completed'].includes(status)) {
    return 'Status must be either pending or completed';
  }
  return null;
}

async function createTask(req, res) {
  try {
    const error = validateTaskPayload(req.body);
    if (error) {
      return res.status(400).json({ message: error });
    }

    const { title, description, status } = req.body;

    const task = await prisma.task.create({
      data: {
        title,
        description: description || null,
        status: status || 'pending',
        userId: req.user.id,
      },
    });

    return res.status(201).json(task);
  } catch (e) {
    return res.status(500).json({ message: 'Failed to create task' });
  }
}

async function getTasks(req, res) {
  try {
    const where =
      req.user.role === 'admin'
        ? {}
        : { userId: req.user.id };

    const tasks = await prisma.task.findMany({
      where,
      orderBy: { created_at: 'desc' },
    });

    return res.status(200).json(tasks);
  } catch (e) {
    return res.status(500).json({ message: 'Failed to fetch tasks' });
  }
}

async function updateTask(req, res) {
  try {
    const { id } = req.params;
    const taskId = parseInt(id, 10);

    if (Number.isNaN(taskId)) {
      return res.status(400).json({ message: 'Invalid task id' });
    }

    const { title, description, status } = req.body;
    if (!title && !description && !status) {
      return res.status(400).json({ message: 'At least one field must be provided' });
    }
    if (status && !['pending', 'completed'].includes(status)) {
      return res.status(400).json({ message: 'Status must be either pending or completed' });
    }

    const existing = await prisma.task.findUnique({ where: { id: taskId } });
    if (!existing) {
      return res.status(404).json({ message: 'Task not found' });
    }

    if (req.user.role !== 'admin' && existing.userId !== req.user.id) {
      return res.status(403).json({ message: 'Forbidden: cannot modify this task' });
    }

    const updated = await prisma.task.update({
      where: { id: taskId },
      data: {
        title: title !== undefined ? title : existing.title,
        description: description !== undefined ? description : existing.description,
        status: status !== undefined ? status : existing.status,
      },
    });

    return res.status(200).json(updated);
  } catch (e) {
    return res.status(500).json({ message: 'Failed to update task' });
  }
}

async function deleteTask(req, res) {
  try {
    const { id } = req.params;
    const taskId = parseInt(id, 10);

    if (Number.isNaN(taskId)) {
      return res.status(400).json({ message: 'Invalid task id' });
    }

    const existing = await prisma.task.findUnique({ where: { id: taskId } });
    if (!existing) {
      return res.status(404).json({ message: 'Task not found' });
    }

    if (req.user.role !== 'admin' && existing.userId !== req.user.id) {
      return res.status(403).json({ message: 'Forbidden: cannot delete this task' });
    }

    await prisma.task.delete({ where: { id: taskId } });

    return res.status(204).send();
  } catch (e) {
    return res.status(500).json({ message: 'Failed to delete task' });
  }
}

module.exports = {
  createTask,
  getTasks,
  updateTask,
  deleteTask,
};

