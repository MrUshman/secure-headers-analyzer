const mongoose = require('mongoose');

/**
 * Scheduled / manual-run monitor record for tracking header score regressions over time.
 * Scheduler note: Future BullMQ repeatable jobs can use `repeat: { pattern: '0 9 * * *' }`
 * (daily) or `'0 9 * * 1'` (weekly). Only daily/weekly frequencies are permitted to avoid hammering sites.
 */
const monitorSchema = new mongoose.Schema(
  {
    userId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true, index: true },
    url: { type: String, required: true, trim: true },
    label: { type: String, trim: true, maxlength: 120, default: '' },
    frequency: { type: String, enum: ['daily', 'weekly'], default: 'daily' },
    alertEmail: { type: String, trim: true, lowercase: true, default: '' },
    authorized: { type: Boolean, required: true, default: true },
    active: { type: Boolean, default: true },
    lastScanId: { type: mongoose.Schema.Types.ObjectId, ref: 'Scan', default: null },
    lastScore: { type: Number, default: null },
    lastRiskClass: {
      type: String,
      enum: ['low', 'moderate', 'high', 'critical', null],
      default: null
    },
    lastCheckedAt: { type: Date, default: null },
    lastError: { type: String, default: null },
    regression: {
      detected: { type: Boolean, default: false },
      reason: { type: String, default: '' },
      scoreDelta: { type: Number, default: 0 },
      previousScore: { type: Number, default: null },
      previousRiskClass: { type: String, default: null },
      detectedAt: { type: Date, default: null }
    }
  },
  { timestamps: true }
);

module.exports = mongoose.model('Monitor', monitorSchema);
