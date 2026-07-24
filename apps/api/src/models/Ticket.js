const mongoose = require('mongoose');
const { PRIORITIES, STATUSES } = require('../domain/enums');
const { toJsonId } = require('./toJsonId');

const ticketSchema = new mongoose.Schema(
  {
    title: { type: String, required: true, trim: true },
    description: { type: String, required: true, trim: true },
    priority: { type: String, enum: PRIORITIES, required: true },
    status: { type: String, enum: STATUSES, required: true, default: 'Open' },
    assignedTo: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      default: null,
    },
    createdBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
    },
  },
  {
    timestamps: true,
    toJSON: { transform: toJsonId },
    toObject: { transform: toJsonId },
  }
);

ticketSchema.index({ status: 1 });

module.exports = mongoose.model('Ticket', ticketSchema);
