import Sandbox from '../models/Sandbox.js';
import RequestLog from '../models/RequestLog.js';

const sleep = (ms) => new Promise((resolve) => setTimeout(resolve, ms));

export const handleIncomingHook = async (req, res) => {
  const start = Date.now();
  try {
    const { slug } = req.params;
    const sandbox = await Sandbox.findOne({ slug });
    if (!sandbox) {
      return res.status(404).json({ error: 'FaultLab sandbox not found or expired.' });
    }

    const { delayMs, failureRate, errorStatus, successStatus, customResponseBody } =
      sandbox.chaosConfig;

    // 1. Artificial latency injection
    if (delayMs > 0) {
      await sleep(delayMs);
    }

    // 2. Probabilistic chaos failure injection
    const shouldFail = failureRate > 0 && Math.random() * 100 < failureRate;
    const finalStatus = shouldFail ? errorStatus : successStatus;
    const finalBody = shouldFail
      ? {
          error: 'FaultLab Chaos Fault Injected',
          injectedStatus: errorStatus,
          timestamp: new Date().toISOString()
        }
      : customResponseBody;

    const latencyMs = Date.now() - start;

    // 3. Persist arbitrary payload in MongoDB
    const log = await RequestLog.create({
      sandboxSlug: slug,
      method: req.method,
      path: req.originalUrl,
      headers: req.headers,
      query: req.query,
      body: req.body,
      ip: req.ip,
      responseStatus: finalStatus,
      responseBody: finalBody,
      chaosInjected: shouldFail || delayMs > 0,
      latencyMs,
      expiresAt: sandbox.expiresAt
    });

    // 4. Broadcast live request to connected React clients
    const io = req.app.get('io');
    io.to(`sandbox:${slug}`).emit('new-request', log);

    return res.status(finalStatus).json(finalBody);
  } catch (err) {
    return res.status(500).json({ error: 'Hook capture failed', details: err.message });
  }
};
