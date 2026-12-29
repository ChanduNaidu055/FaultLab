import { nanoid } from 'nanoid';
import Sandbox from '../models/Sandbox.js';
import RequestLog from '../models/RequestLog.js';

export const createSandbox = async (req, res) => {
  try {
    const slug = nanoid(8).toLowerCase();
    const isLoggedIn = Boolean(req.user?.id);
    const sandbox = await Sandbox.create({
      slug,
      name: req.body?.name || `Sandbox ${slug}`,
      ownerId: isLoggedIn ? req.user.id : null,
      expiresAt: isLoggedIn ? null : new Date(Date.now() + 24 * 60 * 60 * 1000)
    });
    res.status(201).json(sandbox);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};

export const getSandbox = async (req, res) => {
  try {
    const { slug } = req.params;
    const sandbox = await Sandbox.findOne({ slug });
    if (!sandbox) return res.status(404).json({ error: 'Sandbox not found or expired.' });

    const logs = await RequestLog.find({ sandboxSlug: slug })
      .sort({ createdAt: -1 })
      .limit(100);

    const [stats] = await RequestLog.aggregate([
      { $match: { sandboxSlug: slug } },
      {
        $group: {
          _id: null,
          totalRequests: { $sum: 1 },
          avgLatencyMs: { $avg: '$latencyMs' },
          errorCount: {
            $sum: { $cond: [{ $gte: ['$responseStatus', 400] }, 1, 0] }
          }
        }
      }
    ]);

    res.json({
      sandbox,
      logs,
      metrics: stats
        ? {
            totalRequests: stats.totalRequests,
            avgLatencyMs: Math.round(stats.avgLatencyMs || 0),
            errorCount: stats.errorCount
          }
        : { totalRequests: 0, avgLatencyMs: 0, errorCount: 0 }
    });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};

export const updateChaosConfig = async (req, res) => {
  try {
    const { slug } = req.params;
    const { delayMs, failureRate, errorStatus, successStatus, customResponseBody } = req.body;

    const sandbox = await Sandbox.findOneAndUpdate(
      { slug },
      {
        $set: {
          'chaosConfig.delayMs': Math.min(Math.max(Number(delayMs) || 0, 0), 10000),
          'chaosConfig.failureRate': Math.min(Math.max(Number(failureRate) || 0, 0), 100),
          'chaosConfig.errorStatus': Number(errorStatus) || 503,
          'chaosConfig.successStatus': Number(successStatus) || 200,
          'chaosConfig.customResponseBody': customResponseBody ?? { ok: true }
        }
      },
      { new: true }
    );

    if (!sandbox) return res.status(404).json({ error: 'Sandbox not found.' });
    res.json(sandbox);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};

export const getLogById = async (req, res) => {
  try {
    const log = await RequestLog.findById(req.params.logId);
    if (!log) return res.status(404).json({ error: 'Request log not found.' });
    res.json(log);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};
