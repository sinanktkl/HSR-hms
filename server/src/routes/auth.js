import express from 'express';
import User from '../models/User.js';
import { protect } from '../middleware/auth.js';
import { signToken, publicUser } from '../utils/token.js';

const router = express.Router();

// POST /api/auth/register  -> self-registration for students
router.post('/register', async (req, res) => {
  try {
    const { name, email, password, phone, rollNo, course, year, gender } = req.body;

    if (!name || !email || !password) {
      return res.status(400).json({ message: 'Name, email and password are required' });
    }
    if (password.length < 6) {
      return res.status(400).json({ message: 'Password must be at least 6 characters' });
    }

    const exists = await User.findOne({ email: email.toLowerCase() });
    if (exists) return res.status(409).json({ message: 'Email already registered' });

    const user = await User.create({
      name,
      email,
      password,
      phone,
      rollNo,
      course,
      year,
      gender,
      role: 'student',
    });

    const token = signToken(user._id);
    res.status(201).json({ token, user: publicUser(user) });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// POST /api/auth/login
router.post('/login', async (req, res) => {
  try {
    const { email, password } = req.body;
    const user = await User.findOne({ email: (email || '').toLowerCase() }).select('+password');

    if (!user || !(await user.matchPassword(password))) {
      return res.status(401).json({ message: 'Invalid email or password' });
    }

    const token = signToken(user._id);
    res.json({ token, user: publicUser(user) });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// GET /api/auth/me  -> current logged-in user
router.get('/me', protect, async (req, res) => {
  const user = await User.findById(req.user._id).populate('room');
  res.json({ user: publicUser(user) });
});

// PUT /api/auth/me  -> update own profile
router.put('/me', protect, async (req, res) => {
  const fields = ['name', 'phone', 'address', 'guardianName', 'guardianPhone', 'course', 'year', 'gender'];
  fields.forEach((f) => {
    if (req.body[f] !== undefined) req.user[f] = req.body[f];
  });
  await req.user.save();
  res.json({ user: publicUser(req.user) });
});

export default router;
