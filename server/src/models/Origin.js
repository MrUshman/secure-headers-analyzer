const mongoose = require('mongoose');

const originSchema = new mongoose.Schema(
  {
    url: { type: String, required: true },
    hostname: { type: String, required: true, unique: true, lowercase: true, trim: true },
    category: {
      type: String,
      enum: ['education', 'ecommerce', 'government', 'healthcare', 'corporate'],
      default: 'corporate'
    },
    authorizationBasis: { type: String, default: 'user_confirmed' },
    optOut: { type: Boolean, default: false },
    addedBy: { type: mongoose.Schema.Types.ObjectId, ref: 'User', default: null }
  },
  { timestamps: true }
);

module.exports = mongoose.model('Origin', originSchema);
