import { useEffect, useState } from 'react';
import { CreditCard } from 'lucide-react';
import api from '../../api/client.js';
import { Spinner, Modal, Badge, Empty, inr } from '../../components/ui.jsx';

const TONE = { paid: 'green', pending: 'yellow', overdue: 'red' };

export default function MyFees() {
  const [fees, setFees] = useState(null);
  const [paying, setPaying] = useState(null);
  const [method, setMethod] = useState('upi');
  const [busy, setBusy] = useState(false);

  async function load() {
    const res = await api.get('/fees');
    setFees(res.data);
  }
  useEffect(() => { load(); }, []);

  async function pay() {
    setBusy(true);
    try {
      await api.post(`/fees/${paying._id}/pay`, { paymentMethod: method });
      setPaying(null);
      load();
    } finally {
      setBusy(false);
    }
  }

  const totalDue = (fees || [])
    .filter((f) => f.status !== 'paid')
    .reduce((s, f) => s + f.amount, 0);

  return (
    <div className="space-y-5">
      <h1 className="text-2xl font-bold">My Fees</h1>

      {fees && (
        <div className="card flex items-center justify-between">
          <span className="text-muted">Total amount due</span>
          <span className="text-2xl font-bold text-warning tnum">{inr(totalDue)}</span>
        </div>
      )}

      <div className="card overflow-x-auto p-0">
        {!fees ? <Spinner /> : fees.length === 0 ? <Empty>No fees raised yet.</Empty> : (
          <table className="w-full">
            <thead className="bg-subtle">
              <tr>
                <th className="th">Description</th>
                <th className="th">Amount</th>
                <th className="th">Due Date</th>
                <th className="th">Status</th>
                <th className="th text-right">Action</th>
              </tr>
            </thead>
            <tbody>
              {fees.map((f) => (
                <tr key={f._id}>
                  <td className="td">{f.description}</td>
                  <td className="td font-medium">{inr(f.amount)}</td>
                  <td className="td">{f.dueDate?.slice(0, 10)}</td>
                  <td className="td"><Badge tone={TONE[f.status]}>{f.status}</Badge></td>
                  <td className="td text-right">
                    {f.status === 'paid' ? (
                      <span className="text-xs text-muted">{f.transactionId}</span>
                    ) : (
                      <button className="btn-primary !py-1.5" onClick={() => { setPaying(f); setMethod('upi'); }}>
                        <CreditCard size={15} /> Pay
                      </button>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>

      <Modal
        open={!!paying}
        onClose={() => setPaying(null)}
        title="Pay Fee"
        footer={
          <>
            <button className="btn-ghost" onClick={() => setPaying(null)}>Cancel</button>
            <button className="btn-primary" onClick={pay} disabled={busy}>
              {busy ? 'Processing...' : `Pay ${inr(paying?.amount)}`}
            </button>
          </>
        }
      >
        {paying && (
          <div className="space-y-3">
            <p className="text-sm text-muted">{paying.description}</p>
            <div className="rounded-card bg-warning-bg px-3 py-2 text-sm text-warning">
              This is a mock payment for demo purposes — no real transaction occurs.
            </div>
            <div>
              <label className="label">Payment method</label>
              <select className="input" value={method} onChange={(e) => setMethod(e.target.value)}>
                <option value="upi">UPI</option>
                <option value="card">Card</option>
                <option value="netbanking">Net Banking</option>
              </select>
            </div>
          </div>
        )}
      </Modal>
    </div>
  );
}
