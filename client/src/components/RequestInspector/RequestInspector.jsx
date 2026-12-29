import { Link } from 'react-router-dom';
import { RotateCcw } from 'lucide-react';
import './RequestInspector.css';

export default function RequestInspector({ log, slug }) {
  if (!log) {
    return <div className="inspector-empty">Select a captured request to inspect its payload.</div>;
  }

  return (
    <div className="inspector-card">
      <div className="inspector-header">
        <div>
          <h3>{log.method} {log.path}</h3>
          <span className="inspector-meta">
            Status: {log.responseStatus} • Latency: {log.latencyMs}ms • Chaos: {log.chaosInjected ? 'Yes' : 'No'}
          </span>
        </div>
        <Link to={`/sandbox/${slug}/replay/${log._id}`} className="replay-link-btn">
          <RotateCcw size={14} /> Replay & Diff
        </Link>
      </div>

      <div className="inspector-section">
        <h4>Request Body</h4>
        <pre>{JSON.stringify(log.body, null, 2)}</pre>
      </div>

      <div className="inspector-section">
        <h4>Response Returned</h4>
        <pre>{JSON.stringify(log.responseBody, null, 2)}</pre>
      </div>

      <div className="inspector-section">
        <h4>Headers</h4>
        <pre>{JSON.stringify(log.headers, null, 2)}</pre>
      </div>
    </div>
  );
}
