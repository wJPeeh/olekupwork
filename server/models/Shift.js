import mongoose from 'mongoose';

const shiftSchema = new mongoose.Schema(
  {
    user: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
      index: true,
    },
    startTime: {
      type: Date,
      required: true,
      default: Date.now,
    },
    endTime: {
      type: Date,
      default: null,
      validate: {
        validator: function validateEnd(value) {
          // endTime, when present, must be after startTime
          return value === null || value > this.startTime;
        },
        message: 'End time must be after start time',
      },
    },
    // Duration in seconds, computed on shift end.
    durationSeconds: {
      type: Number,
      default: 0,
      min: [0, 'Duration cannot be negative'],
    },
    revenue: {
      type: Number,
      default: 0,
      min: [0, 'Revenue cannot be negative'],
    },
    status: {
      type: String,
      enum: ['active', 'completed'],
      default: 'active',
      index: true,
    },
  },
  { timestamps: true }
);

const Shift = mongoose.model('Shift', shiftSchema);

export default Shift;
