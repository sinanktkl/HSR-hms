import { useEffect, useState } from 'react';
import { Plus, Search, Pencil, Trash2, Download } from 'lucide-react';
import api from '../../api/client.js';
import { Spinner, Modal, Badge, Empty, Alert } from '../../components/ui.jsx';

const BLANK = { name: '', email: '', phone: '', rollNo: '', course: '', year: '', gender: '', status: 'active' };

export default function Students() {
  const [students, setStudents] = useState(null);
  const [search, setSearch] = useState('');
  const [modal, setModal] = useState(false);
  const [editing, setEditing] = useState(null);
  const [form, setForm] = useState(BLANK);
  const [error, setError] = useState('');

  async function load() {
    const res = await api.get('/students', { params: { search } });
    setStudents(res.data);
  }

  useEffect(() => {
    const t = setTimeout(load, 250); // debounce search
    return () => clearTimeout(t);
  }, [search]);

  function openAdd() {
    setEditing(null);
    setForm(BLANK);
    setError('');
    setModal(true);
  }
  function openEdit(s) {
    setEditing(s);
    setForm({ ...BLANK, ...s });
    setError('');
    setModal(true);
  }

  async function save() {
    setError('');
    try {
      if (editing) await api.put(`/students/${editing._id}`, form);
      else await api.post('/students', form);
      setModal(false);
      load();
    } catch (err) {
      setError(err.response?.data?.message || 'Save failed');
    }
  }

  async function remove(s) {
    if (!confirm(`Delete student "${s.name}"? This frees their room.`)) return;
    await api.delete(`/students/${s._id}`);
    load();
  }

  function exportCSV() {
    const rows = [['Name', 'Email', 'Roll No', 'Course', 'Year', 'Room', 'Status']];
    students.forEach((s) =>
      rows.push([s.name, s.email, s.rollNo, s.course, s.year, s.room?.roomNumber || '-', s.status])
    );
    const csv = rows.map((r) => r.map((c) => `"${c ?? ''}"`).join(',')).join('\n');
    const url = URL.createObjectURL(new Blob([csv], { type: 'text/csv' }));
    const a = document.createElement('a');
    a.href = url;
    a.download = 'students.csv';
    a.click();
    URL.revokeObjectURL(url);
  }

  const set = (k) => (e) => setForm({ ...form, [k]: e.target.value });

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h1 className="text-2xl font-bold">Students</h1>
        <div className="flex gap-2">
          <button className="btn-ghost" onClick={exportCSV} disabled={!students?.length}>
            <Download size={16} /> CSV
          </button>
          <button className="btn-primary" onClick={openAdd}>
            <Plus size={16} /> Add Student
          </button>
        </div>
      </div>

      <div className="relative max-w-sm">
        <Search size={16} className="absolute left-3 top-2.5 text-muted" />
        <input
          className="input pl-9"
          placeholder="Search by name, email or roll no"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
        />
      </div>

      <div className="card overflow-x-auto p-0">
        {!students ? (
          <Spinner />
        ) : students.length === 0 ? (
          <Empty>No students found.</Empty>
        ) : (
          <table className="w-full">
            <thead className="bg-subtle">
              <tr>
                <th className="th">Name</th>
                <th className="th">Roll No</th>
                <th className="th">Course</th>
                <th className="th">Room</th>
                <th className="th">Status</th>
                <th className="th text-right">Actions</th>
              </tr>
            </thead>
            <tbody>
              {students.map((s) => (
                <tr key={s._id}>
                  <td className="td">
                    <div className="font-medium">{s.name}</div>
                    <div className="text-xs text-muted">{s.email}</div>
                  </td>
                  <td className="td">{s.rollNo || '-'}</td>
                  <td className="td">{s.course || '-'} {s.year && `(Yr ${s.year})`}</td>
                  <td className="td">{s.room?.roomNumber || <span className="text-muted">Unassigned</span>}</td>
                  <td className="td">
                    <Badge tone={s.status === 'active' ? 'green' : 'gray'}>{s.status}</Badge>
                  </td>
                  <td className="td">
                    <div className="flex justify-end gap-2">
                      <button className="btn-ghost !p-2" onClick={() => openEdit(s)}><Pencil size={15} /></button>
                      <button className="btn-danger !p-2" onClick={() => remove(s)}><Trash2 size={15} /></button>
                    </div>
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
        title={editing ? 'Edit Student' : 'Add Student'}
        footer={
          <>
            <button className="btn-ghost" onClick={() => setModal(false)}>Cancel</button>
            <button className="btn-primary" onClick={save}>Save</button>
          </>
        }
      >
        <div className="grid grid-cols-2 gap-3">
          <div className="col-span-2"><Alert>{error}</Alert></div>
          <div className="col-span-2">
            <label className="label">Name *</label>
            <input className="input" value={form.name} onChange={set('name')} />
          </div>
          <div className="col-span-2">
            <label className="label">Email *</label>
            <input className="input" type="email" value={form.email} onChange={set('email')} disabled={!!editing} />
            {!editing && <p className="mt-1 text-xs text-muted">Default password: student123</p>}
          </div>
          <div>
            <label className="label">Roll No</label>
            <input className="input" value={form.rollNo} onChange={set('rollNo')} />
          </div>
          <div>
            <label className="label">Phone</label>
            <input className="input" value={form.phone} onChange={set('phone')} />
          </div>
          <div>
            <label className="label">Course</label>
            <input className="input" value={form.course} onChange={set('course')} />
          </div>
          <div>
            <label className="label">Year</label>
            <input className="input" value={form.year} onChange={set('year')} />
          </div>
          <div>
            <label className="label">Gender</label>
            <select className="input" value={form.gender} onChange={set('gender')}>
              <option value="">Select</option>
              <option value="male">Male</option>
              <option value="female">Female</option>
              <option value="other">Other</option>
            </select>
          </div>
          {editing && (
            <div>
              <label className="label">Status</label>
              <select className="input" value={form.status} onChange={set('status')}>
                <option value="active">Active</option>
                <option value="inactive">Inactive</option>
              </select>
            </div>
          )}
        </div>
      </Modal>
    </div>
  );
}
