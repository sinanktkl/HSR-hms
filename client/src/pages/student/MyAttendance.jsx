import { useEffect, useState } from 'react';
import api from '../../api/client.js';
import { Spinner, Badge, Empty } from '../../components/ui.jsx';

const TONE = { present: 'green', absent: 'red', leave: 'yellow' };

export default function MyAttendance() {
  const [data, setData] = useState(null);

  useEffect(() => {
    api.get('/attendance/me').then((res) => setData(res.data));
  }, []);

  if (!data) return <Spinner />;

  return (
    <div className="space-y-5">
      <h1 className="text-2xl font-bold">My Attendance</h1>

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
        <div className="card text-center">
          <div className="text-3xl font-bold text-primary tnum">{data.percentage}%</div>
          <div className="text-sm text-muted">Attendance</div>
        </div>
        <div className="card text-center">
          <div className="text-3xl font-bold text-success tnum">{data.present}</div>
          <div className="text-sm text-muted">Days Present</div>
        </div>
        <div className="card text-center">
          <div className="text-3xl font-bold text-fg tnum">{data.total}</div>
          <div className="text-sm text-muted">Days Recorded</div>
        </div>
      </div>

      <div className="card overflow-x-auto p-0">
        {data.records.length === 0 ? <Empty>No attendance records yet.</Empty> : (
          <table className="w-full">
            <thead className="bg-subtle">
              <tr>
                <th className="th">Date</th>
                <th className="th">Status</th>
              </tr>
            </thead>
            <tbody>
              {data.records.map((r) => (
                <tr key={r._id}>
                  <td className="td">{r.date}</td>
                  <td className="td"><Badge tone={TONE[r.status]}>{r.status}</Badge></td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>
    </div>
  );
}
