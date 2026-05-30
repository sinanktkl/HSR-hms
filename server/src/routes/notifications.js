import express from 'express';
import Notification from '../models/Notification.js';
import { protect, adminOnly } from '../middleware/auth.js';

const router = express.Router();
router.use(protect);

// GET /api/notifications  -> admin: all sent; student: broadcasts + own
router.get('/', async (req, res) => {
  let query;
  if (req.user.role === 'admin') {
    query = {};
  } else {
    query = { $or: [{ audience: 'all' }, { student: req.user._id }] };
  }
  const items = await Notification.find(query)
    .populate('student', 'name rollNo')
    .sort({ createdAt: -1 });
  res.json(items);
});

// POST /api/notifications  (admin) -> send a notice
router.post('/', adminOnly, async (req, res) => {
  try {
    const { title, message, audience = 'all', student = null } = req.body;
    if (!title || !message) {
      return res.status(400).json({ message: 'Title and message are required' });
    }
    const note = await Notification.create({
      title,
      message,
      audience,
      student: audience === 'student' ? student : null,
      createdBy: req.user._id,
    });
    res.status(201).json(note);
  } catch (err) {
    res.status(400).json({ message: err.message });
  }
});

// POST /api/notifications/:id/read  -> student marks as read
router.post('/:id/read', async (req, res) => {
  const note = await Notification.findById(req.params.id);
  if (!note) return res.status(404).json({ message: 'Notification not found' });
  if (!note.readBy.some((id) => id.toString() === req.user._id.toString())) {
    note.readBy.push(req.user._id);
    await note.save();
  }
  res.json({ message: 'Marked as read' });
});

// DELETE /api/notifications/:id  (admin)
router.delete('/:id', adminOnly, async (req, res) => {
  await Notification.findByIdAndDelete(req.params.id);
  res.json({ message: 'Notification deleted' });
});

export default router;
