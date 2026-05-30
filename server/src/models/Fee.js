import mongoose from 'mongoose';

const feeSchema = new mongoose.Schema(
  {
    student: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
    description: { type: String, required: true }, // e.g. "Hostel Fee - June 2026"
    amount: { type: Number, required: true, min: 0 },
    dueDate: { type: Date, required: true },
    status: { type: String, enum: ['pending', 'paid', 'overdue'], default: 'pending' },
    paidDate: { type: Date, default: null },
    paymentMethod: { type: String, default: '' }, // card / upi / netbanking (mock)
    transactionId: { type: String, default: '' },
  },
  { timestamps: true }
);

export default mongoose.model('Fee', feeSchema);
