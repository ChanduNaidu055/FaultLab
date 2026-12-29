import { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { Copy } from 'lucide-react';
import api, { API_BASE } from '../../services/api';
import { socket } from '../../services/socket';
import ChaosControls from '../../components/ChaosControls/ChaosControls';
import RequestFeed from '../../components/RequestFeed/RequestFeed';
import RequestInspector from '../../components/RequestInspector/RequestInspector';
import TestFirer from '../../components/TestFirer/TestFirer';
import './SandboxWorkspace.css';

export default function SandboxWorkspace() {
  const { slug } = useParams();
  const [sandbox, setSandbox] = useState(null);
  const [logs, setLogs] = useState([]);
  const [metrics, setMetrics] = useState({ totalRequests: 0, avgLatencyMs: 0, errorCount: 0 });
  const [selectedLog, setSelectedLog] = useState(null);
  const [error, setError] = useState('');
  const [copied, setCopied] = useState(false);

  const hookUrl = `${API_BASE}/hook/${slug}`;

  useEffect(() => {
    const fetchWorkspace = async () => {
      try {
        const { data } = await api.get(`/sandboxes/${slug}`);
        setSandbox(data.sandbox);
        setLogs(data.logs);
        setMetrics(data.metrics);
        if (data.logs.length) setSelectedLog(data.logs[0]);
      } catch (err) {
        setError(err.response?.data?.error || 'Failed to load sandbox.');
      }
    };
    fetchWorkspace();

    socket.emit('join-sandbox', slug);
    const onNewRequest = (newLog) => {
      setLogs((prev) => [newLog, ...prev]);
      setSelectedLog(newLog);
      setMetrics((prev) => {
        const total = prev.totalRequests + 1;
        const avg = Math.round(((prev.avgLatencyMs * prev.totalRequests) + newLog.latencyMs) / total);
        const errors = prev.errorCount + (newLog.responseStatus >= 400 ? 1 : 0);
        return { totalRequests: total, avgLatencyMs: avg, errorCount: errors };
      });
    };
    socket.on('new-request', onNewRequest);

    return () => {
      socket.emit('leave-sandbox', slug);
      socket.off('new-request', onNewRequest);
    };
  }, [slug]);

  const copyUrl = () => {
    navigator.clipboard.writeText(hookUrl);
    setCopied(true);
    setTimeout(() => setCopied(false), 1500);
  };

  if (error) {
    return (
      <div className="workspace-loading">
        <p>{error}</p>
        <Link to="/" className="workspace-back-link">Create a new sandbox</Link>
      </div>
    );
  }

  if (!sandbox) return <div className="workspace-loading">Loading FaultLab workspace...</div>;

  return (
    <div className="workspace-page">
      <section className="workspace-topbar">
        <div className="hook-box">
          <span className="hook-label">Live Endpoint URL</span>
          <code>{hookUrl}</code>
          <button className="copy-btn" onClick={copyUrl}>
            <Copy size={14} /> {copied ? 'Copied!' : 'Copy'}
          </button>
        </div>

        <div className="metrics-strip">
          <span>Total: <strong>{metrics.totalRequests}</strong></span>
          <span>Avg Latency: <strong>{metrics.avgLatencyMs}ms</strong></span>
          <span>Errors: <strong className="metric-err">{metrics.errorCount}</strong></span>
        </div>

        <TestFirer hookUrl={hookUrl} />
      </section>

      <div className="workspace-grid">
        <aside className="workspace-col">
          <ChaosControls
            slug={slug}
            initialConfig={sandbox.chaosConfig}
            onUpdated={setSandbox}
          />
        </aside>
        <section className="workspace-col">
          <RequestFeed
            logs={logs}
            selectedId={selectedLog?._id}
            onSelect={setSelectedLog}
          />
        </section>
        <section className="workspace-col">
          <RequestInspector log={selectedLog} slug={slug} />
        </section>
      </div>
    </div>
  );
}
