const mongoose = require('mongoose');

const findingSchema = new mongoose.Schema(
  {
    id: String,
    header: String,
    severity: { type: String, enum: ['critical', 'high', 'medium', 'low'] },
    title: String,
    evidence: String,
    why: String,
    fix: String,
    snippets: {
      nginx: String,
      apache: String,
      iis: String,
      express: String,
      cloudflare: String
    }
  },
  { _id: false }
);

const scanSchema = new mongoose.Schema(
  {
    originId: { type: mongoose.Schema.Types.ObjectId, ref: 'Origin', required: true },
    url: { type: String, required: true },
    requestedBy: { type: mongoose.Schema.Types.ObjectId, ref: 'User', default: null },
    guestSessionId: { type: String, default: null },
    batchId: { type: mongoose.Schema.Types.ObjectId, ref: 'Batch', default: null },
    monitorId: { type: mongoose.Schema.Types.ObjectId, ref: 'Monitor', default: null },
    status: {
      type: String,
      enum: ['queued', 'running', 'done', 'failed'],
      default: 'queued'
    },
    progressStep: {
      type: String,
      enum: ['queued', 'connecting', 'fetching', 'analyzing', 'scoring', 'done', 'failed'],
      default: 'queued'
    },
    error: { type: String, default: null },
    authorized: { type: Boolean, required: true },
    requestedPaths: { type: [String], default: ['/'] },
    applicability: {
      coop: { type: Boolean, default: true },
      corp: { type: Boolean, default: true }
    },
    hasLoginForm: { type: Boolean, default: false },
    endpoints: { type: [mongoose.Schema.Types.Mixed], default: [] },
    redirectChain: { type: [mongoose.Schema.Types.Mixed], default: [] },
    httpsRedirect: { type: mongoose.Schema.Types.Mixed, default: null },
    headersRaw: { type: mongoose.Schema.Types.Mixed, default: {} },
    parsed: { type: mongoose.Schema.Types.Mixed, default: {} },
    headerScores: { type: mongoose.Schema.Types.Mixed, default: {} },
    score: { type: Number, default: null },
    riskIndex: { type: Number, default: null },
    riskClass: { type: String, enum: ['low', 'moderate', 'high', 'critical', null], default: null },
    overrideReasons: { type: [String], default: [] },
    findings: { type: [findingSchema], default: [] },
    consistency: { type: Number, default: null },
    features: { type: mongoose.Schema.Types.Mixed, default: {} },
    scannerVersion: { type: String, default: null },
    rulesVersion: { type: String, default: null }
  },
  { timestamps: { createdAt: true, updatedAt: true } }
);

scanSchema.index({ originId: 1, createdAt: -1 });
scanSchema.index({ requestedBy: 1, createdAt: -1 });
scanSchema.index({ batchId: 1 });

module.exports = mongoose.model('Scan', scanSchema);
