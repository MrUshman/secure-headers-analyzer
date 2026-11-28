const mongoose = require('mongoose');

const labelSchema = new mongoose.Schema(
  {
    scanId: { type: mongoose.Schema.Types.ObjectId, ref: 'Scan', required: true, index: true },
    riskClass: { type: String, enum: ['low', 'moderate', 'high', 'critical'], required: true },
    labelerId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
    confidence: { type: Number, min: 1, max: 5, default: 4 },
    notes: { type: String, default: '', maxlength: 1000 },
    adjudicated: { type: Boolean, default: false }
  },
  { timestamps: true }
);

labelSchema.index({ scanId: 1, labelerId: 1 }, { unique: true });

module.exports = mongoose.model('Label', labelSchema);
