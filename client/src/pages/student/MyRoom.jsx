import { useEffect, useState } from 'react';
import { BedDouble, Users } from 'lucide-react';
import api from '../../api/client.js';
import { Spinner, Badge, Empty, inr } from '../../components/ui.jsx';

export default function MyRoom() {
  const [room, setRoom] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function load() {
      const me = await api.get('/auth/me');
      const roomId = me.data.user.room?._id;
      if (!roomId) return setLoading(false);
      // Find the full room (with occupants) from the rooms list.
      const rooms = await api.get('/rooms');
      setRoom(rooms.data.find((r) => r._id === roomId) || me.data.user.room);
      setLoading(false);
    }
    load();
  }, []);

  if (loading) return <Spinner />;

  return (
    <div className="space-y-5">
      <h1 className="text-2xl font-bold">My Room</h1>
      {!room ? (
        <div className="card"><Empty>No room has been allocated to you yet. Please contact the warden.</Empty></div>
      ) : (
        <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
          <div className="card">
            <div className="flex items-center gap-3">
              <div className="flex h-12 w-12 items-center justify-center rounded-card bg-primary-soft text-primary">
                <BedDouble size={24} />
              </div>
              <div>
                <div className="text-2xl font-bold">{room.roomNumber}</div>
                <Badge tone="blue">{room.type}</Badge>
              </div>
            </div>
            <div className="mt-4 space-y-2 text-sm">
              <Row label="Block" value={room.block} />
              <Row label="Floor" value={room.floor} />
              <Row label="Capacity" value={room.capacity} />
              <Row label="Rent" value={`${inr(room.rentPerMonth)}/month`} />
            </div>
          </div>

          <div className="card">
            <h2 className="mb-3 flex items-center gap-2 font-semibold">
              <Users size={18} /> Roommates
            </h2>
            {room.occupants?.length ? (
              <div className="space-y-2">
                {room.occupants.map((o) => (
                  <div key={o._id} className="rounded-card bg-subtle px-3 py-2 text-sm">
                    <div className="font-medium">{o.name}</div>
                    <div className="text-xs text-muted">{o.rollNo || o.email}</div>
                  </div>
                ))}
              </div>
            ) : (
              <p className="text-sm text-muted">You have the room to yourself.</p>
            )}
          </div>
        </div>
      )}
    </div>
  );
}

function Row({ label, value }) {
  return (
    <div className="flex justify-between border-b border-line py-1.5">
      <span className="text-muted">{label}</span>
      <span className="font-medium capitalize text-fg">{value}</span>
    </div>
  );
}
