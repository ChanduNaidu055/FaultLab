import { useState } from 'react';
import { Sliders } from 'lucide-react';
import api from '../../services/api';
import './ChaosControls.css';

export default function ChaosControls({ slug, initialConfig, onUpdated }) {
  const [delayMs, setDelayMs] = useState(initialConfig?.delayMs || 0);
  const [failureRate, setFailureRate] = useState(initialConfig?.failureRate || 0);
  const [errorStatus, setErrorStatus] = useState(initialConfig?.errorStatus || 503);
  const [customJson, setCustomJson] = useState(
    JSON.stringify(initialConfig?.customResponseBody || { ok: true }, null, 2)
  );
  const [statusMsg, setStatusMsg] = useState('');
  const [isError, setIsError] = useState(false);

  const handleSave = async () => {
    try {
      const parsedBody = JSON.parse(customJson);
      const { data } = await api.patch(`/sandboxes/${slug}/chaos`, {
        delayMs,
        failureRate,
        errorStatus,
        customResponseBody: parsedBody
      });
      onUpdated(data);
      setIsError(false);
      setStatusMsg('Chaos rules active!');
      setTimeout(() => setStatusMsg(''), 2000);
    } catch {
      setIsError(true);
      setStatusMsg('Invalid JSON in custom response body.');
    }
  };

  return (
    <div className="chaos-card">
      <div className="chaos-header">
        <Sliders size={18} color="#f59e0b" />
        <h3>Chaos Controls</h3>
      </div>

      <label className="chaos-label">
        Artificial Latency: <strong>{delayMs} ms</strong>
        <input
          type="range"
          min="0"
          max="5000"
          step="100"
          value={delayMs}
          onChange={(e) => setDelayMs(Number(e.target.value))}
        />
      </label>

      <label className="chaos-label">
        Failure Probability: <strong>{failureRate}%</strong>
        <input
          type="range"
          min="0"
          max="100"
          step="5"
          value={failureRate}
          onChange={(e) => setFailureRate(Number(e.target.value))}
        />
      </label>

      <label className="chaos-label">
        Injected Error Code
        <select value={errorStatus} onChange={(e) => setErrorStatus(Number(e.target.value))}>
          <option value={429}>429 Too Many Requests</option>
          <option value={500}>500 Internal Server Error</option>
          <option value={502}>502 Bad Gateway</option>
          <option value={503}>503 Service Unavailable</option>
        </select>
      </label>

      <label className="chaos-label">
        Custom Success JSON
        <textarea
          rows="4"
          value={customJson}
          onChange={(e) => setCustomJson(e.target.value)}
        />
      </label>

      <button className="chaos-save-btn" onClick={handleSave}>Apply Chaos Rules</button>
      {statusMsg && (
        <p className={`chaos-status ${isError ? 'err' : ''}`}>{statusMsg}</p>
      )}
    </div>
  );
}
