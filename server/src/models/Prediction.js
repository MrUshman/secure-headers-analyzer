const mongoose = require('mongoose');

const predictionSchema = new mongoose.Schema(
  {
    scanId: { type: mongoose.Schema.Types.ObjectId, ref: 'Scan', required: true, index: true },
    modelName: { type: String, enum: ['rbsa', 'rf', 'xgb', 'abnn', 'hybrid'], required: true },
    modelVersion: { type: String, required: true },
    classProbs: {
      low: { type: Number, default: 0 },
      moderate: { type: Number, default: 0 },
      high: { type: Number, default: 0 },
      critical: { type: Number, default: 0 }
    },
    predictedClass: { type: String, enum: ['low', 'moderate', 'high', 'critical'], required: true },
    explanation: { type: mongoose.Schema.Types.Mixed, default: null }
  },
  { timestamps: true }
);

predictionSchema.index({ scanId: 1, modelName: 1 });

module.exports = mongoose.model('Prediction', predictionSchema);
