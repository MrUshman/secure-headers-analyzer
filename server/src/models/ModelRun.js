const mongoose = require('mongoose');

const modelRunSchema = new mongoose.Schema(
  {
    name: { type: String, required: true },
    version: { type: String, required: true },
    params: { type: mongoose.Schema.Types.Mixed, default: {} },
    metrics: {
      accuracy: Number,
      precision: Number,
      recall: Number,
      f1: Number,
      fpr: Number,
      fnr: Number,
      confusion: [[Number]],
      calibration: mongoose.Schema.Types.Mixed,
      roc: mongoose.Schema.Types.Mixed,
      latencyMs: Number,
      ci95: mongoose.Schema.Types.Mixed
    },
    splitHash: { type: String, default: '' },
    trainedAt: { type: Date, default: Date.now }
  },
  { timestamps: true }
);

module.exports = mongoose.model('ModelRun', modelRunSchema);
