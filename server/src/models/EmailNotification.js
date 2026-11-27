import mongoose from 'mongoose';

const emailNotificationSchema = new mongoose.Schema(
  {
    recipient: {
      type: String,
      required: [true, 'Recipient email is required'],
      lowercase: true,
      trim: true,
      index: true,
    },
    recipientName: {
      type: String,
      trim: true,
      default: '',
    },
    notificationType: {
      type: String,
      required: [true, 'Notification type is required'],
      enum: {
        values: [
          'welcome',
          'admin_registration',
          'membership_purchase',
          'admin_purchase',
          'membership_expiry',
        ],
        message: 'Invalid notification type: {VALUE}',
      },
      index: true,
    },
    subject: {
      type: String,
      required: [true, 'Subject line is required'],
      trim: true,
    },
    relatedUser: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      index: true,
      default: null,
    },
    relatedOrder: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Order',
      index: true,
      default: null,
    },
    relatedMembership: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Membership',
      index: true,
      default: null,
    },
    eventKey: {
      type: String,
      required: [true, 'Event key is required for idempotency'],
      unique: true,
      trim: true,
    },
    status: {
      type: String,
      enum: {
        values: ['queued', 'processing', 'sent', 'failed', 'skipped'],
        message: 'Invalid status: {VALUE}',
      },
      default: 'queued',
      index: true,
    },
    resendEmailId: {
      type: String,
      default: null,
    },
    attempts: {
      type: Number,
      default: 0,
      min: 0,
    },
    maxAttempts: {
      type: Number,
      default: 5,
    },
    lastError: {
      type: String,
      default: null,
    },
    nextRetryAt: {
      type: Date,
      default: Date.now,
      index: true,
    },
    sentAt: {
      type: Date,
      default: null,
    },
    payload: {
      type: mongoose.Schema.Types.Mixed,
      default: {},
    },
  },
  {
    timestamps: true,
  }
);

// Compound indexes for polling and queries
emailNotificationSchema.index({ status: 1, nextRetryAt: 1 });
emailNotificationSchema.index({ relatedUser: 1, notificationType: 1 });
emailNotificationSchema.index({ createdAt: -1 });

const EmailNotification = mongoose.model('EmailNotification', emailNotificationSchema);

export default EmailNotification;
