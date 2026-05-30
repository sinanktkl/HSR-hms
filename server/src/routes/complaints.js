import express from 'express';
import Complaint from '../models/Complaint.js';
import { protect, adminOnly } from '../middleware/auth.js';

const router = express.Router();
router.use(protect);

// GET /api/complaints  -> admin: all; student: own
router.get('/', async (req, res) => {
  const query = req.user.role === 'admin' ? {} : { student: req.user._id };
  if (req.query.status) query.status = req.query.status;

  const complaints = await Complaint.find(query)
    .populate('student', 'name rollNo email')
    .sort({ createdAt: -1 });
  res.json(complaints);
});

// POST /api/complaints  -> student raises a complaint
router.post('/', async (req, res) => {
  try {
    const { title, description, category, priority } = req.body;
    if (!title || !description) {
      return res.status(400).json({ message: 'Title and description are required' });
    }
    const complaint = await Complaint.create({
      student: req.user._id,
      title,
      description,
      category,
      priority,
    });
    res.status(201).json(await complaint.populate('student', 'name rollNo email'));
  } catch (err) {
    res.status(400).json({ message: err.message });
  }
});

// PUT /api/complaints/:id  (admin) -> update status / respond
router.put('/:id', adminOnly, async (req, res) => {
  const complaint = await Complaint.findById(req.params.id);
  if (!complaint) return res.status(404).json({ message: 'Complaint not found' });

  if (req.body.status !== undefined) {
    complaint.status = req.body.status;
    complaint.resolvedAt = req.body.status === 'resolved' ? new Date() : null;
  }
  if (req.body.adminResponse !== undefined) complaint.adminResponse = req.body.adminResponse;
  await complaint.save();
  res.json(await complaint.populate('student', 'name rollNo email'));
});

// DELETE /api/complaints/:id  -> admin, or owner if still open
router.delete('/:id', async (req, res) => {
  const complaint = await Complaint.findById(req.params.id);
  if (!complaint) return res.status(404).json({ message: 'Complaint not found' });

  const isOwner = complaint.student.toString() === req.user._id.toString();
  if (req.user.role !== 'admin' && !(isOwner && complaint.status === 'open')) {
    return res.status(403).json({ message: 'Not allowed' });
  }
  await complaint.deleteOne();
  res.json({ message: 'Complaint deleted' });
});

export default router;
