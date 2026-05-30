import { useEffect, useState } from 'react';
import { Plus, Pencil, Trash2, UserPlus, UserMinus } from 'lucide-react';
import api from '../../api/client.js';
import { Spinner, Modal, Badge, Empty, Alert, inr } from '../../components/ui.jsx';

const BLANK = { roomNumber: '', block: 'A', floor: 1, type: 'double', capacity: 2, rentPerMonth: 4000, status: 'available' };
const TONE = { available: 'green', full: 'blue', maintenance: 'yellow' };

export default function Rooms() {
  const [rooms, setRooms] = useState(null);
  const [unassigned, setUnassigned] = useState([]);
  const [modal, setModal] = useState(false);
  const [allocModal, setAllocModal] = useState(null); // room being allocated
  const [editing, setEditing] = useState(null);
  const [form, setForm] = useState(BLANK);
  const [pick, setPick] = useState('');
  const [error, setError] = useState('');

  async function load() {
    const [r, s] = await Promise.all([api.get('/rooms'), api.get('/students')]);
    setRooms(r.data);
    setUnassigned(s.data.filter((st) => !st.room && st.status === 'active'));
  }
  useEffect(() => { load(); }, []);

  function openAdd() { setEditing(null); setForm(BLANK); setError(''); setModal(true); }
  function openEdit(r) { setEditing(r); setForm({ ...BLANK, ...r }); setError(''); setModal(true); }

  async function save() {
    setError('');
    try {
      const payload = { ...form, capacity: Number(form.capacity), floor: Number(form.floor), rentPerMonth: Number(form.rentPerMonth) };
      if (editing) await api.put(`/rooms/${editing._id}`, payload);
      else await api.post('/rooms', payload);
      setModal(false);
      load();
    } catch (err) {
      setError(err.response?.data?.message || 'Save failed');
    }
  }

  async function remove(r) {
    if (!confirm(`Delete room ${r.roomNumber}?`)) return;
    try {
      await api.delete(`/rooms/${r._id}`);
      load();
    } catch (err) {
      alert(err.response?.data?.message || 'Delete failed');
    }
  }

  async function allocate() {
    setError('');
    try {
      await api.post(`/rooms/${allocModal._id}/allocate`, { studentId: pick });
      setAllocModal(null);
      setPick('');
      load();
    } catch (err) {
      setError(err.response?.data?.message || 'Allocation failed');
    }
  }

  async function deallocate(roomId, studentId) {
    if (!confirm('Remove this student from the room?')) return;
    await api.post(`/rooms/${roomId}/deallocate`, { studentId });
    load();
  }

  const set = (k) => (e) => setForm({ ...form, [k]: e.target.value });

  return (
    <div className="space-y-5">
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-bold">Rooms & Allocation</h1>
        <button className="btn-primary" onClick={openAdd}><Plus size={16} /> Add Room</button>
      </div>

      {!rooms ? (
        <Spinner />
      ) : rooms.length === 0 ? (
        <Empty>No rooms yet. Add one to get started.</Empty>
      ) : (
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {rooms.map((r) => (
            <div key={r._id} className="card space-y-3">
              <div className="flex items-start justify-between">
                <div>
                  <div className="text-lg font-bold">{r.roomNumber}</div>
                  <div className="text-xs text-muted">
                    Block {r.block} · Floor {r.floor} · {r.type}
                  </div>
                </div>
                <Badge tone={TONE[r.status]}>{r.status}</Badge>
              </div>

              <div className="flex items-center justify-between text-sm">
                <span className="text-muted">Occupancy</span>
                <span className="font-medium">{r.occupants.length}/{r.capacity}</span>
              </div>
              <div className="flex items-center justify-between text-sm">
                <span className="text-muted">Rent</span>
                <span className="font-medium">{inr(r.rentPerMonth)}/mo</span>
              </div>

              <div className="space-y-1">
                {r.occupants.map((o) => (
                  <div key={o._id} className="flex items-center justify-between rounded-card bg-subtle px-2 py-1 text-sm">
                    <span className="text-fg">{o.name} <span className="text-xs text-muted">({o.rollNo || '-'})</span></span>
                    <button className="text-danger transition hover:opacity-75" onClick={() => deallocate(r._id, o._id)} title="Remove">
                      <UserMinus size={15} />
                    </button>
                  </div>
                ))}
                {r.occupants.length === 0 && <p className="text-xs text-muted">No occupants</p>}
              </div>

              <div className="flex gap-2 pt-1">
                <button
                  className="btn-ghost flex-1"
                  disabled={r.status === 'full' || r.status === 'maintenance'}
                  onClick={() => { setAllocModal(r); setPick(''); setError(''); }}
                >
                  <UserPlus size={15} /> Allocate
                </button>
                <button className="btn-ghost !p-2" onClick={() => openEdit(r)}><Pencil size={15} /></button>
                <button className="btn-danger !p-2" onClick={() => remove(r)}><Trash2 size={15} /></button>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Add/Edit room */}
      <Modal
        open={modal}
        onClose={() => setModal(false)}
        title={editing ? 'Edit Room' : 'Add Room'}
        footer={
          <>
            <button className="btn-ghost" onClick={() => setModal(false)}>Cancel</button>
            <button className="btn-primary" onClick={save}>Save</button>
          </>
        }
      >
        <div className="grid grid-cols-2 gap-3">
          <div className="col-span-2"><Alert>{error}</Alert></div>
          <div>
            <label className="label">Room Number *</label>
            <input className="input" value={form.roomNumber} onChange={set('roomNumber')} />
          </div>
          <div>
            <label className="label">Block</label>
            <input className="input" value={form.block} onChange={set('block')} />
          </div>
          <div>
            <label className="label">Floor</label>
            <input className="input" type="number" value={form.floor} onChange={set('floor')} />
          </div>
          <div>
            <label className="label">Type</label>
            <select className="input" value={form.type} onChange={set('type')}>
              <option value="single">Single</option>
              <option value="double">Double</option>
              <option value="triple">Triple</option>
              <option value="quad">Quad</option>
            </select>
          </div>
          <div>
            <label className="label">Capacity</label>
            <input className="input" type="number" min={1} value={form.capacity} onChange={set('capacity')} />
          </div>
          <div>
            <label className="label">Rent / month</label>
            <input className="input" type="number" value={form.rentPerMonth} onChange={set('rentPerMonth')} />
          </div>
          <div className="col-span-2">
            <label className="label">Status</label>
            <select className="input" value={form.status} onChange={set('status')}>
              <option value="available">Available</option>
              <option value="full">Full</option>
              <option value="maintenance">Maintenance</option>
            </select>
          </div>
        </div>
      </Modal>

      {/* Allocate student */}
      <Modal
        open={!!allocModal}
        onClose={() => setAllocModal(null)}
        title={`Allocate to ${allocModal?.roomNumber || ''}`}
        footer={
          <>
            <button className="btn-ghost" onClick={() => setAllocModal(null)}>Cancel</button>
            <button className="btn-primary" onClick={allocate} disabled={!pick}>Allocate</button>
          </>
        }
      >
        <Alert>{error}</Alert>
        <label className="label mt-2">Select a student (unassigned)</label>
        <select className="input" value={pick} onChange={(e) => setPick(e.target.value)}>
          <option value="">-- choose --</option>
          {unassigned.map((s) => (
            <option key={s._id} value={s._id}>{s.name} ({s.rollNo || s.email})</option>
          ))}
        </select>
        {unassigned.length === 0 && (
          <p className="mt-2 text-sm text-muted">All active students are already allocated.</p>
        )}
      </Modal>
    </div>
  );
}
