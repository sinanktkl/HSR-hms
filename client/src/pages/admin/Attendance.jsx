import { useEffect, useState } from 'react';
import { Save } from 'lucide-react';
import api from '../../api/client.js';
import { Spinner, Empty } from '../../components/ui.jsx';

const today = () => new Date().toISOString().slice(0, 10);
const OPTIONS = ['present', 'absent', 'leave'];

export default function Attendance() {
  const [date, setDate] = useState(today());
  const [roster, setRoster] = useState(null);
  const [saving, setSaving] = useState(false);
  const [msg, setMsg] = useState('');

  async function load() {
    setRoster(null);
    const res = await api.get('/attendance', { params: { date } });
    setRoster(res.data.roster);
  }
  useEffect(() => { load(); }, [date]);

  function setStatus(studentId, status) {
    setRoster((r) => r.map((e) => (e.student._id === studentId ? { ...e, status } : e)));
  }

  function markAll(status) {
    setRoster((r) => r.map((e) => ({ ...e, status })));
  }

  async function save() {
    setSaving(true);
    setMsg('');
    try {
      const entries = roster.map((e) => ({ studentId: e.student._id, status: e.status }));
      await api.post('/attendance', { date, entries });
      setMsg('Attendance saved!');
      setTimeout(() => setMsg(''), 2500);
    } finally {
      setSaving(false);
    }
  }

  return (
    <div className="space-y-5">
      <h1 className="text-2xl font-bold">Attendance</h1>

      <div className="card flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-3">
          <label className="label !mb-0">Date</label>
          <input className="input !w-auto" type="date" value={date} onChange={(e) => setDate(e.target.value)} />
        </div>
        <div className="flex gap-2">
          <button className="btn-ghost" onClick={() => markAll('present')}>Mark all present</button>
          <button className="btn-primary" onClick={save} disabled={saving || !roster?.length}>
            <Save size={16} /> {saving ? 'Saving...' : 'Save'}
          </button>
        </div>
      </div>

      {msg && <div className="rounded-card bg-success-bg px-3 py-2 text-sm text-success">{msg}</div>}

      <div className="card overflow-x-auto p-0">
        {!roster ? <Spinner /> : roster.length === 0 ? <Empty>No active students.</Empty> : (
          <table className="w-full">
            <thead className="bg-subtle">
              <tr>
                <th className="th">Roll No</th>
                <th className="th">Name</th>
                <th className="th">Status</th>
              </tr>
            </thead>
            <tbody>
              {roster.map((e) => (
                <tr key={e.student._id}>
                  <td className="td">{e.student.rollNo || '-'}</td>
                  <td className="td font-medium">{e.student.name}</td>
                  <td className="td">
                    <div className="flex gap-1">
                      {OPTIONS.map((opt) => (
                        <button
                          key={opt}
                          onClick={() => setStatus(e.student._id, opt)}
                          className={`badge cursor-pointer capitalize ${
                            e.status === opt
                              ? opt === 'present' ? 'bg-success text-white'
                                : opt === 'absent' ? 'bg-danger text-white'
                                : 'bg-warning text-white'
                              : 'bg-subtle text-muted'
                          }`}
                        >
                          {opt}
                        </button>
                      ))}
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>
    </div>
  );
}
