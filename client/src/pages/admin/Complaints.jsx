import { useEffect, useState } from 'react';
import api from '../../api/client.js';
import { Spinner, Modal, Badge, Empty } from '../../components/ui.jsx';

const STATUS_TONE = { open: 'red', 'in-progress': 'yellow', resolved: 'green' };
const PRIORITY_TONE = { low: 'gray', medium: 'blue', high: 'red' };

export default function Complaints() {
  const [items, setItems] = useState(null);
  const [filter, setFilter] = useState('all');
  const [active, setActive] = useState(null);
  const [draft, setDraft] = useState({ status: 'open', adminResponse: '' });

  async function load() {
    const res = await api.get('/complaints');
    setItems(res.data);
  }
  useEffect(() => { load(); }, []);

  function open(c) {
    setActive(c);
    setDraft({ status: c.status, adminResponse: c.adminResponse || '' });
  }

  async function save() {
    await api.put(`/complaints/${active._id}`, draft);
    setActive(null);
    load();
  }

  const visible = (items || []).filter((c) => filter === 'all' || c.status === filter);

  return (
    <div className="space-y-5">
      <h1 className="text-2xl font-bold">Complaints</h1>

      <div className="flex gap-2">
        {['all', 'open', 'in-progress', 'resolved'].map((s) => (
          <button
            key={s}
            onClick={() => setFilter(s)}
            className={`badge cursor-pointer capitalize ${filter === s ? 'bg-primary text-primary-fg' : 'bg-subtle text-muted'}`}
          >
            {s}
          </button>
        ))}
      </div>

      {!items ? <Spinner /> : visible.length === 0 ? <Empty>No complaints.</Empty> : (
        <div className="space-y-3">
          {visible.map((c) => (
            <div key={c._id} className="card flex flex-wrap items-start justify-between gap-3">
              <div className="flex-1">
                <div className="flex items-center gap-2">
                  <h3 className="font-semibold">{c.title}</h3>
                  <Badge tone={PRIORITY_TONE[c.priority]}>{c.priority}</Badge>
                  <Badge tone="gray">{c.category}</Badge>
                </div>
                <p className="mt-1 text-sm text-muted">{c.description}</p>
                <p className="mt-1 text-xs text-muted">
                  By {c.student?.name} ({c.student?.rollNo || '-'}) · {new Date(c.createdAt).toLocaleString()}
                </p>
                {c.adminResponse && (
                  <p className="mt-2 rounded-card bg-subtle px-2 py-1 text-sm text-fg">
                    <span className="font-medium">Response:</span> {c.adminResponse}
                  </p>
                )}
              </div>
              <div className="flex flex-col items-end gap-2">
                <Badge tone={STATUS_TONE[c.status]}>{c.status}</Badge>
                <button className="btn-ghost" onClick={() => open(c)}>Manage</button>
              </div>
            </div>
          ))}
        </div>
      )}

      <Modal
        open={!!active}
        onClose={() => setActive(null)}
        title="Manage Complaint"
        footer={
          <>
            <button className="btn-ghost" onClick={() => setActive(null)}>Cancel</button>
            <button className="btn-primary" onClick={save}>Update</button>
          </>
        }
      >
        {active && (
          <div className="space-y-3">
            <div>
              <h3 className="font-semibold">{active.title}</h3>
              <p className="text-sm text-muted">{active.description}</p>
            </div>
            <div>
              <label className="label">Status</label>
              <select className="input" value={draft.status} onChange={(e) => setDraft({ ...draft, status: e.target.value })}>
                <option value="open">Open</option>
                <option value="in-progress">In Progress</option>
                <option value="resolved">Resolved</option>
              </select>
            </div>
            <div>
              <label className="label">Response to student</label>
              <textarea
                className="input"
                rows={3}
                value={draft.adminResponse}
                onChange={(e) => setDraft({ ...draft, adminResponse: e.target.value })}
              />
            </div>
          </div>
        )}
      </Modal>
    </div>
  );
}
