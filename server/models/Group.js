import mongoose from 'mongoose';

// A label admins create to organise employees (e.g. "Outreach", "Analysis").
// Employees reference a group via User.group; deleting a group unsets that ref.
const groupSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: [true, 'Group name is required'],
      trim: true,
      minlength: [2, 'Group name must be at least 2 characters'],
      maxlength: [40, 'Group name must be at most 40 characters'],
    },
    // Tailwind-friendly accent key used to colour the badge in the UI.
    color: {
      type: String,
      enum: ['gold', 'blue', 'green', 'red', 'purple', 'orange', 'gray'],
      default: 'gold',
    },
  },
  { timestamps: true }
);

// Case-insensitive uniqueness so "Outreach" and "outreach" can't both exist.
groupSchema.index({ name: 1 }, { unique: true, collation: { locale: 'en', strength: 2 } });

const Group = mongoose.model('Group', groupSchema);

export default Group;
