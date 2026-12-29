import axios from 'axios';
import RequestLog from '../models/RequestLog.js';

export const replayRequest = async (req, res) => {
  const start = Date.now();
  try {
    const { logId } = req.params;
    const { targetUrl, method, headers, body } = req.body;

    if (!targetUrl) return res.status(400).json({ error: 'targetUrl is required.' });

    const originalLog = await RequestLog.findById(logId);
    if (!originalLog) return res.status(404).json({ error: 'Original request log not found.' });

    // Strip hop-by-hop headers before replaying
    const cleanHeaders = { ...(headers || {}) };
    delete cleanHeaders.host;
    delete cleanHeaders['content-length'];

    const resolvedMethod = (method || originalLog.method).toUpperCase();

    const response = await axios({
      url: targetUrl,
      method: resolvedMethod,
      headers: cleanHeaders,
      data: ['GET', 'HEAD'].includes(resolvedMethod) ? undefined : body,
      validateStatus: () => true,
      timeout: 10000
    });

    res.json({
      original: {
        status: originalLog.responseStatus,
        body: originalLog.responseBody,
        latencyMs: originalLog.latencyMs
      },
      replayed: {
        status: response.status,
        body: response.data,
        latencyMs: Date.now() - start
      }
    });
  } catch (err) {
    res.status(502).json({ error: `Replay failed: ${err.message}` });
  }
};
