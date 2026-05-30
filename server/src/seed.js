// Seeds the database with demo data: 1 admin, several students, rooms,
// allocations, fees, complaints and a notification.
// Run with:  npm run seed
import 'dotenv/config';
import mongoose from 'mongoose';
import { connectDB } from './config/db.js';
import User from './models/User.js';
import Room from './models/Room.js';
import Fee from './models/Fee.js';
import Complaint from './models/Complaint.js';
import Notification from './models/Notification.js';

function daysFromNow(n) {
  const d = new Date();
  d.setDate(d.getDate() + n);
  return d;
}

async function run() {
  await connectDB(process.env.MONGODB_URI);

  console.log('[seed] Clearing existing data...');
  await Promise.all([
    User.deleteMany({}),
    Room.deleteMany({}),
    Fee.deleteMany({}),
    Complaint.deleteMany({}),
    Notification.deleteMany({}),
  ]);

  console.log('[seed] Creating admin...');
  const admin = await User.create({
    name: 'Hostel Warden',
    email: 'admin@hostel.com',
    password: 'admin123',
    role: 'admin',
    phone: '9000000000',
  });

  console.log('[seed] Creating students...');
  const studentData = [
    { name: 'Arjun Kumar', email: 'arjun@student.com', rollNo: 'CS101', course: 'B.Tech CSE', year: '2', gender: 'male' },
    { name: 'Priya Sharma', email: 'priya@student.com', rollNo: 'EC102', course: 'B.Tech ECE', year: '3', gender: 'female' },
    { name: 'Ravi Verma', email: 'ravi@student.com', rollNo: 'ME103', course: 'B.Tech MECH', year: '1', gender: 'male' },
    { name: 'Sneha Patel', email: 'sneha@student.com', rollNo: 'CS104', course: 'B.Tech CSE', year: '2', gender: 'female' },
    { name: 'Karan Singh', email: 'karan@student.com', rollNo: 'CV105', course: 'B.Tech CIVIL', year: '4', gender: 'male' },
  ];
  const students = [];
  for (const s of studentData) {
    students.push(await User.create({ ...s, password: 'student123', role: 'student', phone: '98' + Math.floor(10000000 + Math.random() * 89999999) }));
  }

  console.log('[seed] Creating rooms...');
  const roomData = [
    { roomNumber: 'A-101', block: 'A', floor: 1, type: 'double', capacity: 2, rentPerMonth: 4000 },
    { roomNumber: 'A-102', block: 'A', floor: 1, type: 'double', capacity: 2, rentPerMonth: 4000 },
    { roomNumber: 'A-201', block: 'A', floor: 2, type: 'triple', capacity: 3, rentPerMonth: 3000 },
    { roomNumber: 'B-101', block: 'B', floor: 1, type: 'single', capacity: 1, rentPerMonth: 6000 },
    { roomNumber: 'B-102', block: 'B', floor: 1, type: 'double', capacity: 2, rentPerMonth: 4000, status: 'maintenance' },
  ];
  const rooms = [];
  for (const r of roomData) rooms.push(await Room.create(r));

  console.log('[seed] Allocating rooms...');
  // Put first two students in A-101, third in A-201.
  rooms[0].occupants = [students[0]._id, students[1]._id];
  rooms[0].refreshStatus();
  await rooms[0].save();
  students[0].room = rooms[0]._id;
  students[1].room = rooms[0]._id;
  await students[0].save();
  await students[1].save();

  rooms[2].occupants = [students[2]._id];
  rooms[2].refreshStatus();
  await rooms[2].save();
  students[2].room = rooms[2]._id;
  await students[2].save();

  console.log('[seed] Creating fees...');
  for (const s of students) {
    await Fee.create({
      student: s._id,
      description: 'Hostel Fee - Current Month',
      amount: 4000,
      dueDate: daysFromNow(10),
      status: 'pending',
    });
  }
  // One already-paid and one overdue example for the first student.
  await Fee.create({
    student: students[0]._id,
    description: 'Hostel Fee - Last Month',
    amount: 4000,
    dueDate: daysFromNow(-20),
    status: 'paid',
    paidDate: daysFromNow(-18),
    paymentMethod: 'upi',
    transactionId: 'TXN' + Date.now(),
  });
  await Fee.create({
    student: students[1]._id,
    description: 'Mess Fee - Last Month',
    amount: 2500,
    dueDate: daysFromNow(-5),
    status: 'overdue',
  });

  console.log('[seed] Creating complaints...');
  await Complaint.create({
    student: students[0]._id,
    title: 'Fan not working',
    description: 'The ceiling fan in room A-101 has stopped working since yesterday.',
    category: 'electrical',
    priority: 'high',
    status: 'open',
  });
  await Complaint.create({
    student: students[2]._id,
    title: 'Water leakage in bathroom',
    description: 'There is continuous water leakage from the bathroom tap.',
    category: 'plumbing',
    priority: 'medium',
    status: 'in-progress',
    adminResponse: 'Plumber has been informed, will visit tomorrow.',
  });

  console.log('[seed] Creating notification...');
  await Notification.create({
    title: 'Hostel Day Celebration',
    message: 'Hostel Day will be celebrated this Saturday at 6 PM in the common hall. All students are invited!',
    audience: 'all',
    createdBy: admin._id,
  });

  console.log('\n  Seed complete!');
  console.log('  ----------------------------------------');
  console.log('  Admin login:   admin@hostel.com / admin123');
  console.log('  Student login: arjun@student.com / student123');
  console.log('  (all students use password: student123)');
  console.log('  ----------------------------------------\n');

  await mongoose.disconnect();
  process.exit(0);
}

run().catch((err) => {
  console.error('[seed] Failed:', err);
  process.exit(1);
});
