import mongoose from 'mongoose';

const goalSchema = new mongoose.Schema(
  {
    user: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: [true, 'Goal owner is required'],
      index: true,
    },
    title: {
      type: String,
      required: [true, 'Goal title is required'],
      trim: true,
      minlength: [2, 'Goal title must be at least 2 characters'],
      maxlength: [100, 'Goal title cannot exceed 100 characters'],
    },
    description: {
      type: String,
      trim: true,
      maxlength: [500, 'Description cannot exceed 500 characters'],
      default: '',
    },
    targetAmount: {
      type: Number,
      required: [true, 'Target amount is required'],
      min: [1, 'Target amount must be at least 1'],
    },
    currentAmount: {
      type: Number,
      default: 0,
      min: [0, 'Current amount cannot be negative'],
    },
    unlockDate: {
      type: Date,
      required: [true, 'Unlock date is required'],
      immutable: true, // Server-enforced immutable unlock date
    },
    category: {
      type: String,
      trim: true,
      maxlength: [40, 'Category cannot exceed 40 characters'],
      default: 'general',
    },
    status: {
      type: String,
      enum: ['active', 'completed'],
      default: 'active',
    },
  },
  {
    timestamps: true,
    toJSON: { virtuals: true },
    toObject: { virtuals: true },
  }
);

goalSchema.virtual('isUnlocked').get(function () {
  if (!this.unlockDate) return false;
  return Date.now() >= new Date(this.unlockDate).getTime();
});

goalSchema.virtual('progressPercentage').get(function () {
  if (!this.targetAmount || this.targetAmount <= 0) return 0;
  return Math.min(100, Math.round((this.currentAmount / this.targetAmount) * 10000) / 100);
});

const Goal = mongoose.model('Goal', goalSchema);

export default Goal;
