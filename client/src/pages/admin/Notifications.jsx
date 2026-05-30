import { useEffect, useState } from 'react';
import { Plus, Trash2, Bell } from 'lucide-react';
import api from '../../api/client.js';
import { Spinner, Modal, Badge, Empty, Alert } from '../../components/ui.jsx';

const BLANK = { title: '', message: '', audience: 'all', student: '' };

export default function Notifications() {
  const [items, setItems] = useState(null);
  const [students, setStudents] = useState([]);
  const [modal, setModal] = useState(false);
  const [form, setForm] = useState(BLANK);
  const [error, setError] = useState('');

  async function load() {
    const [n, s] = await Promise.all([api.get('/notifications'), api.get('/students')]);
    setItems(n.data);
    setStudents(s.data);
  }
  useEffect(() => { load(); }, []);

  async function save() {
    setError('');
    try {
      await api.post('/notifications', form);
      setModal(false);
      setForm(BLANK);
      load();
    } catch (err) {
      setError(err.response?.data?.message || 'Failed');
    }
  }

  async function remove(n) {
    if (!confirm('Delete this notification?')) return;
    await api.delete(`/notifications/${n._id}`);
    load();
  }

  const set = (k) => (e) => setForm({ ...form, [k]: e.target.value });

  return (
    <div className="space-y-5">
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-bold">Notifications</h1>
        <button className="btn-primary" onClick={() => { setForm(BLANK); setError(''); setModal(true); }}>
          <Plus size={16} /> Send Notice
        </button>
      </div>

      {!items ? <Spinner /> : items.length === 0 ? <Empty>No notifications sent.</Empty> : (
        <div className="space-y-3">
          {items.map((n) => (
            <div key={n._id} className="card flex items-start justify-between gap-3">
              <div className="flex gap-3">
                <div className="flex h-9 w-9 items-center justify-center rounded-card bg-primary-soft text-primary">
                  <Bell size={18} />
                </div>
                <div>
                  <h3 className="font-semibold text-fg">{n.title}</h3>
                  <p className="text-sm text-muted">{n.message}</p>
                  <p className="mt-1 text-xs text-muted">{new Date(n.createdAt).toLocaleString()}</p>
                </div>
              </div>
              <div className="flex flex-col items-end gap-2">
                <Badge tone={n.audience === 'all' ? 'blue' : 'gray'}>
                  {n.audience === 'all' ? 'All students' : n.student?.name || 'Student'}
                </Badge>
                <button className="btn-danger !p-2" onClick={() => remove(n)}><Trash2 size={15} /></button>
              </div>
            </div>
          ))}
        </div>
      )}

      <Modal
        open={modal}
        onClose={() => setModal(false)}
        title="Send Notification"
        footer={
          <>
            <button className="btn-ghost" onClick={() => setModal(false)}>Cancel</button>
            <button className="btn-primary" onClick={save}>Send</button>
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
            <label className="label">Message *</label>
            <textarea className="input" rows={3} value={form.message} onChange={set('message')} />
          </div>
          <div>
            <label className="label">Audience</label>
            <select className="input" value={form.audience} onChange={set('audience')}>
              <option value="all">All students</option>
              <option value="student">Specific student</option>
            </select>
          </div>
          {form.audience === 'student' && (
            <div>
              <label className="label">Student</label>
              <select className="input" value={form.student} onChange={set('student')}>
                <option value="">-- choose --</option>
                {students.map((s) => (
                  <option key={s._id} value={s._id}>{s.name} ({s.rollNo || s.email})</option>
                ))}
              </select>
            </div>
          )}
        </div>
      </Modal>
    </div>
  );
}
