import mongoose from 'mongoose';

const requestLogSchema = new mongoose.Schema(
  {
    sandboxSlug: { type: String, required: true, index: true },
    method: { type: String, required: true },
    path: { type: String, required: true },
    headers: { type: mongoose.Schema.Types.Mixed, default: {} },
    query: { type: mongoose.Schema.Types.Mixed, default: {} },
    body: { type: mongoose.Schema.Types.Mixed, default: null },
    ip: { type: String, default: '' },
    responseStatus: { type: Number, required: true },
    responseBody: { type: mongoose.Schema.Types.Mixed, default: null },
    chaosInjected: { type: Boolean, default: false },
    latencyMs: { type: Number, default: 0 },
    expiresAt: {
      type: Date,
      default: () => new Date(Date.now() + 24 * 60 * 60 * 1000),
      index: { expires: 0 }
    }
  },
  { timestamps: true }
);

export default mongoose.model('RequestLog', requestLogSchema);
