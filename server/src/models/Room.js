import mongoose from 'mongoose';

const roomSchema = new mongoose.Schema(
  {
    roomNumber: { type: String, required: true, unique: true, trim: true },
    block: { type: String, default: 'A' },
    floor: { type: Number, default: 0 },
    type: { type: String, enum: ['single', 'double', 'triple', 'quad'], default: 'double' },
    capacity: { type: Number, required: true, min: 1 },
    rentPerMonth: { type: Number, default: 0 },
    occupants: [{ type: mongoose.Schema.Types.ObjectId, ref: 'User' }],
    status: { type: String, enum: ['available', 'full', 'maintenance'], default: 'available' },
  },
  { timestamps: true }
);

// Keep status in sync with occupancy before saving.
roomSchema.methods.refreshStatus = function () {
  if (this.status === 'maintenance') return;
  this.status = this.occupants.length >= this.capacity ? 'full' : 'available';
};

export default mongoose.model('Room', roomSchema);
