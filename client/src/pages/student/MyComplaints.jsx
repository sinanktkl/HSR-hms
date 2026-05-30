import { useEffect, useState } from 'react';
import { Plus, Trash2 } from 'lucide-react';
import api from '../../api/client.js';
import { Spinner, Modal, Badge, Empty, Alert } from '../../components/ui.jsx';

const STATUS_TONE = { open: 'red', 'in-progress': 'yellow', resolved: 'green' };
const BLANK = { title: '', description: '', category: 'other', priority: 'medium' };

export default function MyComplaints() {
  const [items, setItems] = useState(null);
  const [modal, setModal] = useState(false);
  const [form, setForm] = useState(BLANK);
  const [error, setError] = useState('');

  async function load() {
    const res = await api.get('/complaints');
    setItems(res.data);
  }
  useEffect(() => { load(); }, []);

  async function save() {
    setError('');
    try {
      await api.post('/complaints', form);
      setModal(false);
      setForm(BLANK);
      load();
    } catch (err) {
      setError(err.response?.data?.message || 'Failed');
    }
  }

  async function remove(c) {
    if (!confirm('Withdraw this complaint?')) return;
    await api.delete(`/complaints/${c._id}`);
    load();
  }

  const set = (k) => (e) => setForm({ ...form, [k]: e.target.value });

  return (
    <div className="space-y-5">
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-bold">My Complaints</h1>
        <button className="btn-primary" onClick={() => { setForm(BLANK); setError(''); setModal(true); }}>
          <Plus size={16} /> New Complaint
        </button>
      </div>

      {!items ? <Spinner /> : items.length === 0 ? <Empty>You haven't raised any complaints.</Empty> : (
        <div className="space-y-3">
          {items.map((c) => (
            <div key={c._id} className="card">
              <div className="flex items-start justify-between gap-3">
                <div className="flex-1">
                  <div className="flex items-center gap-2">
                    <h3 className="font-semibold">{c.title}</h3>
                    <Badge tone="gray">{c.category}</Badge>
                  </div>
                  <p className="mt-1 text-sm text-muted">{c.description}</p>
                  <p className="mt-1 text-xs text-muted">{new Date(c.createdAt).toLocaleString()}</p>
                  {c.adminResponse && (
                    <p className="mt-2 rounded-card bg-subtle px-2 py-1 text-sm text-fg">
                      <span className="font-medium">Warden:</span> {c.adminResponse}
                    </p>
                  )}
                </div>
                <div className="flex flex-col items-end gap-2">
                  <Badge tone={STATUS_TONE[c.status]}>{c.status}</Badge>
                  {c.status === 'open' && (
                    <button className="btn-danger !p-2" onClick={() => remove(c)}><Trash2 size={15} /></button>
                  )}
                </div>
              </div>
            </div>
          ))}
        </div>
      )}

      <Modal
        open={modal}
        onClose={() => setModal(false)}
        title="Raise a Complaint"
        footer={
          <>
            <button className="btn-ghost" onClick={() => setModal(false)}>Cancel</button>
            <button className="btn-primary" onClick={save}>Submit</button>
          </>
        }
      >
        <div className="space-y-3">
          <Alert>{error}</Alert>
          <div>
            <label className="label">Title *</label>
            <input className="input" value={form.title} onChange={set('title')} />
          </div>
          <div>
            <label className="label">Description *</label>
            <textarea className="input" rows={3} value={form.description} onChange={set('description')} />
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="label">Category</label>
              <select className="input" value={form.category} onChange={set('category')}>
                {['electrical', 'plumbing', 'cleanliness', 'food', 'internet', 'other'].map((c) => (
                  <option key={c} value={c}>{c}</option>
                ))}
              </select>
            </div>
            <div>
              <label className="label">Priority</label>
              <select className="input" value={form.priority} onChange={set('priority')}>
                <option value="low">Low</option>
                <option value="medium">Medium</option>
                <option value="high">High</option>
              </select>
            </div>
          </div>
        </div>
      </Modal>
    </div>
  );
}
