import './RequestFeed.css';

export default function RequestFeed({ logs, selectedId, onSelect }) {
  if (!logs.length) {
    return (
      <div className="feed-empty">
        Waiting for live traffic... Click <strong>Fire Test Webhook</strong> or send a request via Postman.
      </div>
    );
  }

  return (
    <div className="feed-list">
      {logs.map((log) => (
        <div
          key={log._id}
          className={`feed-item ${selectedId === log._id ? 'active' : ''}`}
          onClick={() => onSelect(log)}
        >
          <div className="feed-top">
            <span className={`method-badge method-${log.method}`}>{log.method}</span>
            <span className={`status-pill ${log.responseStatus >= 400 ? 'err' : 'ok'}`}>
              {log.responseStatus}
            </span>
            <span className="feed-latency">{log.latencyMs}ms</span>
          </div>
          <div className="feed-path">{log.path}</div>
          <div className="feed-time">{new Date(log.createdAt).toLocaleTimeString()}</div>
        </div>
      ))}
    </div>
  );
}
