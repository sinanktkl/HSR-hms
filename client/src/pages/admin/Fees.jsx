import { useEffect, useState } from 'react';
import { Plus, Trash2, Download } from 'lucide-react';
import api from '../../api/client.js';
import { Spinner, Modal, Badge, Empty, Alert, inr } from '../../components/ui.jsx';

const TONE = { paid: 'green', pending: 'yellow', overdue: 'red' };
const today = () => new Date().toISOString().slice(0, 10);
const BLANK = { student: '', description: 'Hostel Fee - Current Month', amount: 4000, dueDate: today() };

export default function Fees() {
  const [fees, setFees] = useState(null);
  const [students, setStudents] = useState([]);
  const [modal, setModal] = useState(false);
  const [form, setForm] = useState(BLANK);
  const [error, setError] = useState('');
  const [filter, setFilter] = useState('all');

  async function load() {
    const [f, s] = await Promise.all([api.get('/fees'), api.get('/students')]);
    setFees(f.data);
    setStudents(s.data);
  }
  useEffect(() => { load(); }, []);

  async function save() {
    setError('');
    try {
      await api.post('/fees', { ...form, amount: Number(form.amount) });
      setModal(false);
      setForm(BLANK);
      load();
    } catch (err) {
      setError(err.response?.data?.message || 'Failed');
    }
  }

  async function remove(f) {
    if (!confirm('Delete this fee record?')) return;
    await api.delete(`/fees/${f._id}`);
    load();
  }

  function exportCSV() {
    const rows = [['Student', 'Description', 'Amount', 'Due Date', 'Status', 'Paid Date', 'Txn']];
    visible.forEach((f) =>
      rows.push([
        f.student?.name, f.description, f.amount,
        f.dueDate?.slice(0, 10), f.status,
        f.paidDate?.slice(0, 10) || '', f.transactionId || '',
      ])
    );
    const csv = rows.map((r) => r.map((c) => `"${c ?? ''}"`).join(',')).join('\n');
    const url = URL.createObjectURL(new Blob([csv], { type: 'text/csv' }));
    const a = document.createElement('a');
    a.href = url; a.download = 'fees.csv'; a.click();
    URL.revokeObjectURL(url);
  }

  const set = (k) => (e) => setForm({ ...form, [k]: e.target.value });
  const visible = (fees || []).filter((f) => filter === 'all' || f.status === filter);

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h1 className="text-2xl font-bold">Fee Management</h1>
        <div className="flex gap-2">
          <button className="btn-ghost" onClick={exportCSV} disabled={!visible.length}><Download size={16} /> CSV</button>
          <button className="btn-primary" onClick={() => { setForm(BLANK); setError(''); setModal(true); }}>
            <Plus size={16} /> Raise Fee
          </button>
        </div>
      </div>

      <div className="flex gap-2">
        {['all', 'pending', 'paid', 'overdue'].map((s) => (
          <button
            key={s}
            onClick={() => setFilter(s)}
            className={`badge cursor-pointer capitalize ${filter === s ? 'bg-primary text-primary-fg' : 'bg-subtle text-muted'}`}
          >
            {s}
          </button>
        ))}
      </div>

      <div className="card overflow-x-auto p-0">
        {!fees ? <Spinner /> : visible.length === 0 ? <Empty>No fee records.</Empty> : (
          <table className="w-full">
            <thead className="bg-subtle">
              <tr>
                <th className="th">Student</th>
                <th className="th">Description</th>
                <th className="th">Amount</th>
                <th className="th">Due</th>
                <th className="th">Status</th>
                <th className="th text-right">Action</th>
              </tr>
            </thead>
            <tbody>
              {visible.map((f) => (
                <tr key={f._id}>
                  <td className="td">{f.student?.name || '-'}</td>
                  <td className="td">{f.description}</td>
                  <td className="td font-medium">{inr(f.amount)}</td>
                  <td className="td">{f.dueDate?.slice(0, 10)}</td>
                  <td className="td"><Badge tone={TONE[f.status]}>{f.status}</Badge></td>
                  <td className="td text-right">
                    <button className="btn-danger !p-2" onClick={() => remove(f)}><Trash2 size={15} /></button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>

      <Modal
        open={modal}
        onClose={() => setModal(false)}
        title="Raise Fee"
        footer={
          <>
            <button className="btn-ghost" onClick={() => setModal(false)}>Cancel</button>
            <button className="btn-primary" onClick={save} disabled={!form.student}>Save</button>
          </>
        }
      >
        <div className="space-y-3">
          <Alert>{error}</Alert>
          <div>
            <label className="label">Student *</label>
            <select className="input" value={form.student} onChange={set('student')}>
              <option value="">-- choose --</option>
              {students.map((s) => (
                <option key={s._id} value={s._id}>{s.name} ({s.rollNo || s.email})</option>
              ))}
            </select>
          </div>
          <div>
            <label className="label">Description</label>
            <input className="input" value={form.description} onChange={set('description')} />
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="label">Amount</label>
              <input className="input" type="number" value={form.amount} onChange={set('amount')} />
            </div>
            <div>
              <label className="label">Due Date</label>
              <input className="input" type="date" value={form.dueDate} onChange={set('dueDate')} />
            </div>
          </div>
        </div>
      </Modal>
    </div>
  );
}
