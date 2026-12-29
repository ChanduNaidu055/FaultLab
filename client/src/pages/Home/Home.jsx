import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import api from '../../services/api';
import './Home.css';

export default function Home() {
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const navigate = useNavigate();

  const handleCreateSandbox = async () => {
    setLoading(true);
    setError('');
    try {
      const { data } = await api.post('/sandboxes', { name: 'Live Chaos Sandbox' });
      navigate(`/sandbox/${data.slug}`);
    } catch {
      setError('Could not reach FaultLab API. Make sure your backend server is running on port 5000.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <main className="home-container">
      <div className="home-hero">
        <span className="home-badge">MERN Developer Infrastructure</span>
        <h1>Inspect Webhooks & Inject Real-Time API Chaos.</h1>
        <p>
          Generate an instant catch-all URL, stream incoming JSON traffic over WebSockets,
          simulate 503 outages or network lag, and time-travel replay payloads with live diffs.
        </p>
        <button className="home-cta" onClick={handleCreateSandbox} disabled={loading}>
          {loading ? 'Provisioning Sandbox...' : 'Create Instant Sandbox'}
        </button>
        {error && <p className="home-error">{error}</p>}
      </div>
    </main>
  );
}
