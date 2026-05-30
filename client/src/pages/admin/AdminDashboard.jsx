import { useEffect, useState } from 'react';
import {
  PieChart, Pie, Cell, ResponsiveContainer, BarChart, Bar, XAxis, YAxis, Tooltip, Legend,
} from 'recharts';
import { Users, BedDouble, MessageSquareWarning, Receipt } from 'lucide-react';
import api from '../../api/client.js';
import { Spinner, inr } from '../../components/ui.jsx';
import { useTheme, readThemeColors } from '../../theme/ThemeContext.jsx';

function StatCard({ icon: Icon, label, value, tone }) {
  return (
    <div className="card flex items-center gap-4">
      <div
        className="flex h-12 w-12 items-center justify-center rounded-card"
        style={{ background: tone.bg, color: tone.fg }}
      >
        <Icon size={22} />
      </div>
      <div>
        <div className="text-2xl font-bold text-fg tnum">{value}</div>
        <div className="text-sm text-muted">{label}</div>
      </div>
    </div>
  );
}

export default function AdminDashboard() {
  const { theme } = useTheme();
  const [stats, setStats] = useState(null);
  const [c, setC] = useState(() => readThemeColors());

  useEffect(() => {
    api.get('/dashboard/stats').then((res) => setStats(res.data));
  }, []);

  // Re-read chart colors whenever the theme changes.
  useEffect(() => {
    setC(readThemeColors());
  }, [theme]);

  if (!stats) return <Spinner />;

  const roomPie = [
    { name: 'Available', value: stats.roomStatus.available },
    { name: 'Full', value: stats.roomStatus.full },
    { name: 'Maintenance', value: stats.roomStatus.maintenance },
  ];
  const pieColors = [c.success, c.info, c.warning];
  const feeBar = [
    { name: 'Collected', amount: stats.feesCollected },
    { name: 'Outstanding', amount: stats.feesOutstanding },
  ];

  return (
    <div className="space-y-6 animate-fade-up">
      <h1 className="text-2xl font-bold text-fg">Dashboard</h1>

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <StatCard icon={Users} label="Total Students" value={stats.totalStudents} tone={{ bg: c.info + '22', fg: c.info }} />
        <StatCard icon={BedDouble} label={`Beds (${stats.occupiedBeds}/${stats.totalCapacity})`} value={`${stats.occupancyRate}%`} tone={{ bg: c.success + '22', fg: c.success }} />
        <StatCard icon={MessageSquareWarning} label="Open Complaints" value={stats.openComplaints} tone={{ bg: c.warning + '22', fg: c.warning }} />
        <StatCard icon={Receipt} label="Fees Collected" value={inr(stats.feesCollected)} tone={{ bg: c.primary + '22', fg: c.primary }} />
      </div>

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
        <div className="card">
          <h2 className="mb-4 font-semibold text-fg">Room Status</h2>
          <ResponsiveContainer width="100%" height={260}>
            <PieChart>
              <Pie data={roomPie} dataKey="value" nameKey="name" cx="50%" cy="50%" outerRadius={90} label>
                {roomPie.map((_, i) => (
                  <Cell key={i} fill={pieColors[i % pieColors.length]} />
                ))}
              </Pie>
              <Tooltip contentStyle={{ background: c.surface, border: `1px solid ${c.border}`, borderRadius: 12, color: c.text }} />
              <Legend />
            </PieChart>
          </ResponsiveContainer>
        </div>

        <div className="card">
          <h2 className="mb-4 font-semibold text-fg">Fee Collection</h2>
          <ResponsiveContainer width="100%" height={260}>
            <BarChart data={feeBar}>
              <XAxis dataKey="name" stroke={c.muted} />
              <YAxis stroke={c.muted} />
              <Tooltip
                cursor={{ fill: c.primary + '14' }}
                contentStyle={{ background: c.surface, border: `1px solid ${c.border}`, borderRadius: 12, color: c.text }}
                formatter={(v) => inr(v)}
              />
              <Bar dataKey="amount" fill={c.primary} radius={[6, 6, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </div>
      </div>

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
        <div className="card text-center">
          <div className="text-3xl font-bold text-primary tnum">{stats.totalRooms}</div>
          <div className="text-sm text-muted">Total Rooms</div>
        </div>
        <div className="card text-center">
          <div className="text-3xl font-bold text-success tnum">{stats.availableBeds}</div>
          <div className="text-sm text-muted">Available Beds</div>
        </div>
        <div className="card text-center">
          <div className="text-3xl font-bold text-warning tnum">{inr(stats.feesOutstanding)}</div>
          <div className="text-sm text-muted">Fees Outstanding</div>
        </div>
      </div>
    </div>
  );
}
