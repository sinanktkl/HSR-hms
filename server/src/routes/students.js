import express from 'express';
import User from '../models/User.js';
import Room from '../models/Room.js';
import { protect, adminOnly } from '../middleware/auth.js';
import { publicUser } from '../utils/token.js';

const router = express.Router();

// All routes here are admin-only.
router.use(protect, adminOnly);

// GET /api/students?search=&status=
router.get('/', async (req, res) => {
  const { search = '', status } = req.query;
  const query = { role: 'student' };
  if (status) query.status = status;
  if (search) {
    query.$or = [
      { name: new RegExp(search, 'i') },
      { email: new RegExp(search, 'i') },
      { rollNo: new RegExp(search, 'i') },
    ];
  }
  const students = await User.find(query).populate('room').sort({ createdAt: -1 });
  res.json(students.map(publicUser));
});

// GET /api/students/:id
router.get('/:id', async (req, res) => {
  const student = await User.findById(req.params.id).populate('room');
  if (!student) return res.status(404).json({ message: 'Student not found' });
  res.json(publicUser(student));
});

// POST /api/students  -> admin creates a student
router.post('/', async (req, res) => {
  try {
    const { email, password = 'student123' } = req.body;
    const exists = await User.findOne({ email: (email || '').toLowerCase() });
    if (exists) return res.status(409).json({ message: 'Email already registered' });

    const student = await User.create({ ...req.body, password, role: 'student' });
    res.status(201).json(publicUser(student));
  } catch (err) {
    res.status(400).json({ message: err.message });
  }
});

// PUT /api/students/:id
router.put('/:id', async (req, res) => {
  const student = await User.findById(req.params.id);
  if (!student || student.role !== 'student') {
    return res.status(404).json({ message: 'Student not found' });
  }
  const fields = [
    'name', 'phone', 'rollNo', 'course', 'year', 'gender',
    'address', 'guardianName', 'guardianPhone', 'status',
  ];
  fields.forEach((f) => {
    if (req.body[f] !== undefined) student[f] = req.body[f];
  });
  await student.save();
  res.json(publicUser(await student.populate('room')));
});

// DELETE /api/students/:id  -> also frees their room slot
router.delete('/:id', async (req, res) => {
  const student = await User.findById(req.params.id);
  if (!student) return res.status(404).json({ message: 'Student not found' });

  if (student.room) {
    const room = await Room.findById(student.room);
    if (room) {
      room.occupants = room.occupants.filter((id) => id.toString() !== student._id.toString());
      room.refreshStatus();
      await room.save();
    }
  }
  await student.deleteOne();
  res.json({ message: 'Student deleted' });
});

export default router;
