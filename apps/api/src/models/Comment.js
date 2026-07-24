const mongoose = require('mongoose');
const { toJsonId } = require('./toJsonId');

const commentSchema = new mongoose.Schema(
  {
    ticketId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Ticket',
      required: true,
    },
    message: { type: String, required: true, trim: true },
    createdBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
    },
  },
  {
    timestamps: { createdAt: true, updatedAt: false },
    toJSON: { transform: toJsonId },
    toObject: { transform: toJsonId },
  }
);

commentSchema.index({ ticketId: 1 });

module.exports = mongoose.model('Comment', commentSchema);
