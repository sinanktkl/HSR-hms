import express from 'express';
import User from '../models/User.js';
import Room from '../models/Room.js';
import Fee from '../models/Fee.js';
import Complaint from '../models/Complaint.js';
import { protect, adminOnly } from '../middleware/auth.js';

const router = express.Router();
router.use(protect, adminOnly);

// GET /api/dashboard/stats  -> headline numbers for the admin dashboard
router.get('/stats', async (req, res) => {
  const [totalStudents, rooms, complaints, fees] = await Promise.all([
    User.countDocuments({ role: 'student' }),
    Room.find(),
    Complaint.find(),
    Fee.find(),
  ]);

  const totalCapacity = rooms.reduce((s, r) => s + r.capacity, 0);
  const occupied = rooms.reduce((s, r) => s + r.occupants.length, 0);

  const now = Date.now();
  let collected = 0;
  let outstanding = 0;
  for (const f of fees) {
    if (f.status === 'paid') collected += f.amount;
    else outstanding += f.amount;
  }

  res.json({
    totalStudents,
    totalRooms: rooms.length,
    totalCapacity,
    occupiedBeds: occupied,
    availableBeds: totalCapacity - occupied,
    occupancyRate: totalCapacity ? Math.round((occupied / totalCapacity) * 100) : 0,
    openComplaints: complaints.filter((c) => c.status !== 'resolved').length,
    resolvedComplaints: complaints.filter((c) => c.status === 'resolved').length,
    feesCollected: collected,
    feesOutstanding: outstanding,
    roomStatus: {
      available: rooms.filter((r) => r.status === 'available').length,
      full: rooms.filter((r) => r.status === 'full').length,
      maintenance: rooms.filter((r) => r.status === 'maintenance').length,
    },
  });
});

export default router;
