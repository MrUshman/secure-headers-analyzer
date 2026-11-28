const mongoose = require('mongoose');

const batchSchema = new mongoose.Schema(
  {
    name: { type: String, default: 'Batch Scan' },
    category: {
      type: String,
      enum: ['education', 'ecommerce', 'government', 'healthcare', 'corporate'],
      default: 'corporate'
    },
    createdBy: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
    totalCount: { type: Number, default: 0 },
    status: { type: String, enum: ['queued', 'running', 'done'], default: 'queued' }
  },
  { timestamps: true }
);

module.exports = mongoose.model('Batch', batchSchema);
