import mongoose from 'mongoose';

const membershipSchema = new mongoose.Schema(
  {
    user: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: [true, 'User reference is required for a membership'],
      index: true,
    },
    plan: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Plan',
      required: [true, 'Plan reference is required for a membership'],
    },
    order: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Order',
      required: [true, 'Order reference is required for a membership'],
      unique: true, // Prevent duplicate membership activation for the same successful order
    },
    startDate: {
      type: Date,
      required: [true, 'Membership start date is required'],
      default: Date.now,
    },
    endDate: {
      type: Date,
      required: [true, 'Membership expiry date is required'],
      index: true,
      validate: {
        validator: function (val) {
          return !this.startDate || val > this.startDate;
        },
        message: 'Membership expiry date must be strictly after the start date',
      },
    },
    status: {
      type: String,
      enum: {
        values: ['pending', 'active', 'expired', 'cancelled'],
        message: 'Membership status must be pending, active, expired, or cancelled',
      },
      default: 'active',
      index: true,
    },
  },
  {
    timestamps: true,
  }
);

// Compound indexes for frequent queries
membershipSchema.index({ user: 1, status: 1 });
membershipSchema.index({ user: 1, startDate: 1, endDate: 1 });
membershipSchema.index({ status: 1, endDate: 1 });
membershipSchema.index({ user: 1, createdAt: -1 });

const Membership = mongoose.models.Membership || mongoose.model('Membership', membershipSchema);

export default Membership;
