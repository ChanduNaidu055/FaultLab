import { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import api, { API_BASE } from '../../services/api';
import './ReplayLab.css';

export default function ReplayLab() {
  const { slug, logId } = useParams();
  const [targetUrl, setTargetUrl] = useState(`${API_BASE}/hook/${slug}/replayed`);
  const [method, setMethod] = useState('POST');
  const [bodyText, setBodyText] = useState('{}');
  const [result, setResult] = useState(null);
  const [error, setError] = useState('');

  useEffect(() => {
    api
      .get(`/sandboxes/logs/${logId}`)
      .then(({ data }) => {
        setMethod(data.method);
        setBodyText(JSON.stringify(data.body || {}, null, 2));
      })
      .catch(() => setError('Could not load original request log.'));
  }, [logId]);

  const handleReplay = async () => {
    setError('');
    try {
      const parsedBody = JSON.parse(bodyText);
      const { data } = await api.post(`/replay/${logId}`, {
        targetUrl,
        method,
        body: parsedBody
      });
      setResult(data);
    } catch (err) {
      setError(err.response?.data?.error || 'Invalid JSON body or replay error.');
    }
  };

  return (
    <div className="replay-page">
      <div className="replay-top">
        <h2>Time-Travel Replay Lab</h2>
        <Link to={`/sandbox/${slug}`} className="back-link">← Back to Sandbox</Link>
      </div>

      <div className="replay-form">
        <div className="replay-row">
          <select value={method} onChange={(e) => setMethod(e.target.value)}>
            <option>POST</option>
            <option>GET</option>
            <option>PUT</option>
            <option>PATCH</option>
            <option>DELETE</option>
          </select>
          <input
            value={targetUrl}
            onChange={(e) => setTargetUrl(e.target.value)}
            placeholder="Target URL to replay against"
          />
          <button onClick={handleReplay}>Replay Now</button>
        </div>

        <textarea
          rows="8"
          value={bodyText}
          onChange={(e) => setBodyText(e.target.value)}
        />
        {error && <p className="replay-error">{error}</p>}
      </div>

      {result && (
        <div className="diff-grid">
          <div className="diff-panel">
            <h3>Original Response ({result.original.status} • {result.original.latencyMs}ms)</h3>
            <pre>{JSON.stringify(result.original.body, null, 2)}</pre>
          </div>
          <div className="diff-panel">
            <h3>Replayed Response ({result.replayed.status} • {result.replayed.latencyMs}ms)</h3>
            <pre>{JSON.stringify(result.replayed.body, null, 2)}</pre>
          </div>
        </div>
      )}
    </div>
  );
}
