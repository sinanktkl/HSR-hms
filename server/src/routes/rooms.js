import express from 'express';
import Room from '../models/Room.js';
import User from '../models/User.js';
import { protect, adminOnly } from '../middleware/auth.js';

const router = express.Router();
router.use(protect);

// GET /api/rooms  -> list rooms (any logged-in user can view availability)
router.get('/', async (req, res) => {
  const rooms = await Room.find()
    .populate('occupants', 'name rollNo email')
    .sort({ block: 1, roomNumber: 1 });
  res.json(rooms);
});

// Everything below is admin-only.
router.use(adminOnly);

// POST /api/rooms
router.post('/', async (req, res) => {
  try {
    const room = await Room.create(req.body);
    room.refreshStatus();
    await room.save();
    res.status(201).json(room);
  } catch (err) {
    res.status(400).json({ message: err.message });
  }
});

// PUT /api/rooms/:id
router.put('/:id', async (req, res) => {
  const room = await Room.findById(req.params.id);
  if (!room) return res.status(404).json({ message: 'Room not found' });

  ['roomNumber', 'block', 'floor', 'type', 'capacity', 'rentPerMonth', 'status'].forEach((f) => {
    if (req.body[f] !== undefined) room[f] = req.body[f];
  });
  if (room.status !== 'maintenance') room.refreshStatus();
  await room.save();
  res.json(await room.populate('occupants', 'name rollNo email'));
});

// DELETE /api/rooms/:id  -> only if empty
router.delete('/:id', async (req, res) => {
  const room = await Room.findById(req.params.id);
  if (!room) return res.status(404).json({ message: 'Room not found' });
  if (room.occupants.length > 0) {
    return res.status(400).json({ message: 'Cannot delete a room that has occupants' });
  }
  await room.deleteOne();
  res.json({ message: 'Room deleted' });
});

// POST /api/rooms/:id/allocate  { studentId }
router.post('/:id/allocate', async (req, res) => {
  const { studentId } = req.body;
  const room = await Room.findById(req.params.id);
  const student = await User.findById(studentId);

  if (!room) return res.status(404).json({ message: 'Room not found' });
  if (!student || student.role !== 'student') {
    return res.status(404).json({ message: 'Student not found' });
  }
  if (room.status === 'maintenance') {
    return res.status(400).json({ message: 'Room is under maintenance' });
  }
  if (room.occupants.length >= room.capacity) {
    return res.status(400).json({ message: 'Room is already full' });
  }
  if (student.room && student.room.toString() === room._id.toString()) {
    return res.status(400).json({ message: 'Student is already in this room' });
  }

  // Remove from previous room if any.
  if (student.room) {
    const prev = await Room.findById(student.room);
    if (prev) {
      prev.occupants = prev.occupants.filter((id) => id.toString() !== student._id.toString());
      prev.refreshStatus();
      await prev.save();
    }
  }

  room.occupants.push(student._id);
  room.refreshStatus();
  await room.save();

  student.room = room._id;
  await student.save();

  res.json(await room.populate('occupants', 'name rollNo email'));
});

// POST /api/rooms/:id/deallocate  { studentId }
router.post('/:id/deallocate', async (req, res) => {
  const { studentId } = req.body;
  const room = await Room.findById(req.params.id);
  if (!room) return res.status(404).json({ message: 'Room not found' });

  room.occupants = room.occupants.filter((id) => id.toString() !== studentId);
  room.refreshStatus();
  await room.save();

  const student = await User.findById(studentId);
  if (student) {
    student.room = null;
    await student.save();
  }
  res.json(await room.populate('occupants', 'name rollNo email'));
});

export default router;
