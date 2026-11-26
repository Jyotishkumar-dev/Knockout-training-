import mongoose from 'mongoose';

const planSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: [true, 'Plan name is required'],
      trim: true,
      maxlength: [100, 'Plan name cannot exceed 100 characters'],
    },
    slug: {
      type: String,
      required: [true, 'Plan slug is required'],
      unique: true,
      lowercase: true,
      trim: true,
      match: [
        /^[a-z0-9]+(?:-[a-z0-9]+)*$/,
        'Slug can only contain lowercase letters, numbers, and hyphens',
      ],
    },
    description: {
      type: String,
      trim: true,
      default: '',
    },
    price: {
      type: Number,
      required: [true, 'Price is required'],
      min: [0, 'Price cannot be negative'],
      validate: {
        validator: Number.isInteger,
        message: 'Price must be an integer amount in INR',
      },
    },
    durationMonths: {
      type: Number,
      required: [true, 'Duration in calendar months is required'],
      min: [1, 'Duration must be at least 1 month'],
      validate: {
        validator: Number.isInteger,
        message: 'Duration must be an integer number of calendar months',
      },
    },
    currency: {
      type: String,
      default: 'INR',
      uppercase: true,
    },
    features: {
      type: [String],
      default: [],
    },
    isActive: {
      type: Boolean,
      default: true,
    },
  },
  {
    timestamps: true,
  }
);

// Indexes
planSchema.index({ isActive: 1, durationMonths: 1 });

const Plan = mongoose.models.Plan || mongoose.model('Plan', planSchema);

export default Plan;
