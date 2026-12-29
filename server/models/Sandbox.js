import mongoose from 'mongoose';

const sandboxSchema = new mongoose.Schema(
  {
    slug: { type: String, required: true, unique: true, index: true },
    name: { type: String, default: 'Untitled Sandbox' },
    ownerId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', default: null },
    chaosConfig: {
      delayMs: { type: Number, default: 0, min: 0, max: 10000 },
      failureRate: { type: Number, default: 0, min: 0, max: 100 },
      errorStatus: { type: Number, default: 503 },
      successStatus: { type: Number, default: 200 },
      customResponseBody: {
        type: mongoose.Schema.Types.Mixed,
        default: { ok: true, message: 'Captured by FaultLab' }
      }
    },
    // MongoDB native TTL index: anonymous sandboxes expire after 24h; null = never expires
    expiresAt: {
      type: Date,
      default: () => new Date(Date.now() + 24 * 60 * 60 * 1000),
      index: { expires: 0 }
    }
  },
  { timestamps: true }
);

export default mongoose.model('Sandbox', sandboxSchema);
