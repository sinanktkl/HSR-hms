import express from 'express';
import Fee from '../models/Fee.js';
import { protect, adminOnly } from '../middleware/auth.js';

const router = express.Router();
router.use(protect);

// Marks any unpaid fee past its due date as overdue (lightweight, on read).
function applyOverdue(fees) {
  const now = Date.now();
  return fees.map((f) => {
    if (f.status === 'pending' && new Date(f.dueDate).getTime() < now) {
      f.status = 'overdue';
    }
    return f;
  });
}

// GET /api/fees  -> admin: all fees; student: own fees
router.get('/', async (req, res) => {
  const query = req.user.role === 'admin' ? {} : { student: req.user._id };
  if (req.query.studentId && req.user.role === 'admin') query.student = req.query.studentId;

  const fees = await Fee.find(query)
    .populate('student', 'name rollNo email')
    .sort({ dueDate: -1 });
  res.json(applyOverdue(fees));
});

// GET /api/fees/summary  -> totals for dashboards
router.get('/summary', async (req, res) => {
  const match = req.user.role === 'admin' ? {} : { student: req.user._id };
  const fees = await Fee.find(match);
  const summary = { total: 0, paid: 0, pending: 0, overdue: 0 };
  const now = Date.now();
  for (const f of fees) {
    summary.total += f.amount;
    if (f.status === 'paid') summary.paid += f.amount;
    else if (new Date(f.dueDate).getTime() < now) summary.overdue += f.amount;
    else summary.pending += f.amount;
  }
  res.json(summary);
});

// POST /api/fees  (admin) -> raise a fee for a student
router.post('/', adminOnly, async (req, res) => {
  try {
    const fee = await Fee.create(req.body);
    res.status(201).json(await fee.populate('student', 'name rollNo email'));
  } catch (err) {
    res.status(400).json({ message: err.message });
  }
});

// POST /api/fees/:id/pay  -> student (or admin) pays a fee (mock gateway)
router.post('/:id/pay', async (req, res) => {
  const fee = await Fee.findById(req.params.id);
  if (!fee) return res.status(404).json({ message: 'Fee not found' });

  // Students can only pay their own fees.
  if (req.user.role !== 'admin' && fee.student.toString() !== req.user._id.toString()) {
    return res.status(403).json({ message: 'Not your fee' });
  }
  if (fee.status === 'paid') return res.status(400).json({ message: 'Already paid' });

  fee.status = 'paid';
  fee.paidDate = new Date();
  fee.paymentMethod = req.body.paymentMethod || 'upi';
  fee.transactionId = 'TXN' + Date.now();
  await fee.save();
  res.json(fee);
});

// DELETE /api/fees/:id (admin)
router.delete('/:id', adminOnly, async (req, res) => {
  const fee = await Fee.findByIdAndDelete(req.params.id);
  if (!fee) return res.status(404).json({ message: 'Fee not found' });
  res.json({ message: 'Fee deleted' });
});

export default router;
