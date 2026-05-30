import { useState } from 'react';
import api from '../../api/client.js';
import { useAuth } from '../../context/AuthContext.jsx';
import { Alert } from '../../components/ui.jsx';

export default function Profile() {
  const { user, setUser } = useAuth();
  const [form, setForm] = useState({
    name: user.name || '', phone: user.phone || '', course: user.course || '',
    year: user.year || '', gender: user.gender || '', address: user.address || '',
    guardianName: user.guardianName || '', guardianPhone: user.guardianPhone || '',
  });
  const [msg, setMsg] = useState('');
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);

  const set = (k) => (e) => setForm({ ...form, [k]: e.target.value });

  async function save(e) {
    e.preventDefault();
    setMsg(''); setError(''); setBusy(true);
    try {
      const res = await api.put('/auth/me', form);
      setUser(res.data.user);
      setMsg('Profile updated successfully!');
    } catch (err) {
      setError(err.response?.data?.message || 'Update failed');
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="space-y-5">
      <h1 className="text-2xl font-bold">My Profile</h1>

      <form onSubmit={save} className="card grid max-w-2xl grid-cols-1 gap-4 sm:grid-cols-2">
        <div className="sm:col-span-2"><Alert>{error}</Alert></div>
        {msg && <div className="sm:col-span-2 rounded-card bg-success-bg px-3 py-2 text-sm text-success">{msg}</div>}

        <div>
          <label className="label">Name</label>
          <input className="input" value={form.name} onChange={set('name')} />
        </div>
        <div>
          <label className="label">Email</label>
          <input className="input" value={user.email} disabled />
        </div>
        <div>
          <label className="label">Roll No</label>
          <input className="input" value={user.rollNo || ''} disabled />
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
        <div>
          <label className="label">Guardian Name</label>
          <input className="input" value={form.guardianName} onChange={set('guardianName')} />
        </div>
        <div>
          <label className="label">Guardian Phone</label>
          <input className="input" value={form.guardianPhone} onChange={set('guardianPhone')} />
        </div>
        <div className="sm:col-span-2">
          <label className="label">Address</label>
          <textarea className="input" rows={2} value={form.address} onChange={set('address')} />
        </div>
        <div className="sm:col-span-2">
          <button className="btn-primary" disabled={busy}>{busy ? 'Saving...' : 'Save Changes'}</button>
        </div>
      </form>
    </div>
  );
}
