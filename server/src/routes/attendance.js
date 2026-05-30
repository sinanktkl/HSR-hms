import express from 'express';
import Attendance from '../models/Attendance.js';
import User from '../models/User.js';
import { protect, adminOnly } from '../middleware/auth.js';

const router = express.Router();
router.use(protect);

// GET /api/attendance?date=YYYY-MM-DD  (admin) -> roster for a date
router.get('/', adminOnly, async (req, res) => {
  const date = req.query.date || new Date().toISOString().slice(0, 10);
  const students = await User.find({ role: 'student', status: 'active' }).sort({ name: 1 });
  const records = await Attendance.find({ date });
  const byStudent = new Map(records.map((r) => [r.student.toString(), r.status]));

  const roster = students.map((s) => ({
    student: { _id: s._id, name: s.name, rollNo: s.rollNo },
    status: byStudent.get(s._id.toString()) || 'unmarked',
  }));
  res.json({ date, roster });
});

// GET /api/attendance/me  -> student's own history + percentage
router.get('/me', async (req, res) => {
  const records = await Attendance.find({ student: req.user._id }).sort({ date: -1 });
  const present = records.filter((r) => r.status === 'present').length;
  const percentage = records.length ? Math.round((present / records.length) * 100) : 0;
  res.json({ records, present, total: records.length, percentage });
});

// POST /api/attendance  (admin) { date, entries: [{studentId, status}] }
router.post('/', adminOnly, async (req, res) => {
  const { date, entries = [] } = req.body;
  if (!date) return res.status(400).json({ message: 'date is required' });

  for (const e of entries) {
    if (e.status === 'unmarked') continue;
    await Attendance.findOneAndUpdate(
      { student: e.studentId, date },
      { student: e.studentId, date, status: e.status, markedBy: req.user._id },
      { upsert: true, new: true }
    );
  }
  res.json({ message: 'Attendance saved', count: entries.length });
});

export default router;
