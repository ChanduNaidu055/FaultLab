import { useState } from 'react';
import axios from 'axios';
import { Send } from 'lucide-react';
import './TestFirer.css';

export default function TestFirer({ hookUrl }) {
  const [sending, setSending] = useState(false);

  const fireSampleWebhook = async () => {
    setSending(true);
    try {
      await axios.post(
        `${hookUrl}/stripe-checkout`,
        {
          event: 'payment_intent.succeeded',
          orderId: `ord_${Math.floor(Math.random() * 90000 + 10000)}`,
          amount: 4999,
          currency: 'INR'
        },
        {
          headers: { 'X-FaultLab-Demo': 'true' },
          validateStatus: () => true
        }
      );
    } finally {
      setSending(false);
    }
  };

  return (
    <button className="test-firer-btn" onClick={fireSampleWebhook} disabled={sending}>
      <Send size={15} />
      {sending ? 'Firing...' : 'Fire Test Webhook'}
    </button>
  );
}
