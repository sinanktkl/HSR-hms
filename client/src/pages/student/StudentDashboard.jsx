import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { BedDouble, Receipt, CalendarCheck, MessageSquareWarning } from 'lucide-react';
import api from '../../api/client.js';
import { useAuth } from '../../context/AuthContext.jsx';
import { Spinner, Badge, inr } from '../../components/ui.jsx';

export default function StudentDashboard() {
  const { user } = useAuth();
  const [data, setData] = useState(null);

  useEffect(() => {
    Promise.all([
      api.get('/auth/me'),
      api.get('/fees/summary'),
      api.get('/attendance/me'),
      api.get('/complaints'),
    ]).then(([me, fees, att, comp]) => {
      setData({
        room: me.data.user.room,
        fees: fees.data,
        attendance: att.data,
        openComplaints: comp.data.filter((c) => c.status !== 'resolved').length,
      });
    });
  }, []);

  if (!data) return <Spinner />;

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-fg">Welcome, {user.name.split(' ')[0]} 👋</h1>
        <p className="text-sm text-muted">Here's your hostel overview</p>
      </div>

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <Link to="/app/room" className="card transition hover:-translate-y-0.5">
          <BedDouble className="text-primary" />
          <div className="mt-2 text-xl font-bold text-fg">{data.room?.roomNumber || 'Not assigned'}</div>
          <div className="text-sm text-muted">My Room</div>
        </Link>
        <Link to="/app/fees" className="card transition hover:-translate-y-0.5">
          <Receipt className="text-warning" />
          <div className="mt-2 text-xl font-bold text-fg tnum">{inr(data.fees.pending + data.fees.overdue)}</div>
          <div className="text-sm text-muted">Pending Fees</div>
        </Link>
        <Link to="/app/attendance" className="card transition hover:-translate-y-0.5">
          <CalendarCheck className="text-success" />
          <div className="mt-2 text-xl font-bold text-fg tnum">{data.attendance.percentage}%</div>
          <div className="text-sm text-muted">Attendance</div>
        </Link>
        <Link to="/app/complaints" className="card transition hover:-translate-y-0.5">
          <MessageSquareWarning className="text-danger" />
          <div className="mt-2 text-xl font-bold text-fg tnum">{data.openComplaints}</div>
          <div className="text-sm text-muted">Open Complaints</div>
        </Link>
      </div>

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
        <div className="card">
          <h2 className="mb-3 font-semibold text-fg">Room Details</h2>
          {data.room ? (
            <div className="space-y-2 text-sm">
              <Row label="Room Number" value={data.room.roomNumber} />
              <Row label="Block / Floor" value={`${data.room.block} / ${data.room.floor}`} />
              <Row label="Type" value={data.room.type} />
              <Row label="Rent" value={`${inr(data.room.rentPerMonth)}/month`} />
            </div>
          ) : (
            <p className="text-sm text-muted">No room allocated yet. Please contact the warden.</p>
          )}
        </div>

        <div className="card">
          <h2 className="mb-3 font-semibold text-fg">Fee Summary</h2>
          <div className="space-y-2 text-sm">
            <Row label="Total billed" value={inr(data.fees.total)} />
            <Row label="Paid" value={<span className="text-success">{inr(data.fees.paid)}</span>} />
            <Row label="Pending" value={<span className="text-warning">{inr(data.fees.pending)}</span>} />
            <Row label="Overdue" value={<span className="text-danger">{inr(data.fees.overdue)}</span>} />
          </div>
          <Link to="/app/fees" className="btn-primary mt-4 w-full">Pay / View Fees</Link>
        </div>
      </div>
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
