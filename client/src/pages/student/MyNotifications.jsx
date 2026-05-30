import { useEffect, useState } from 'react';
import { Bell } from 'lucide-react';
import api from '../../api/client.js';
import { Spinner, Badge, Empty } from '../../components/ui.jsx';

export default function MyNotifications() {
  const [items, setItems] = useState(null);

  useEffect(() => {
    api.get('/notifications').then((res) => setItems(res.data));
  }, []);

  if (!items) return <Spinner />;

  return (
    <div className="space-y-5">
      <h1 className="text-2xl font-bold">Notices</h1>
      {items.length === 0 ? (
        <div className="card"><Empty>No notices yet.</Empty></div>
      ) : (
        <div className="space-y-3">
          {items.map((n) => (
            <div key={n._id} className="card flex gap-3">
              <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-card bg-primary-soft text-primary">
                <Bell size={18} />
              </div>
              <div className="flex-1">
                <div className="flex items-center gap-2">
                  <h3 className="font-semibold text-fg">{n.title}</h3>
                  {n.audience === 'all' && <Badge tone="blue">Broadcast</Badge>}
                </div>
                <p className="text-sm text-muted">{n.message}</p>
                <p className="mt-1 text-xs text-muted">{new Date(n.createdAt).toLocaleString()}</p>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
