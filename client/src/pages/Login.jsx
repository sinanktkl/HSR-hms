import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Building2 } from 'lucide-react';
import { useAuth } from '../context/AuthContext.jsx';
import { Alert, ThemeSwitcher } from '../components/ui.jsx';

export default function Login() {
  const { login } = useAuth();
  const navigate = useNavigate();
  const [form, setForm] = useState({ email: '', password: '' });
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);

  async function submit(e) {
    e.preventDefault();
    setError('');
    setBusy(true);
    try {
      const user = await login(form.email, form.password);
      navigate(user.role === 'admin' ? '/admin' : '/app');
    } catch (err) {
      setError(err.response?.data?.message || 'Login failed');
    } finally {
      setBusy(false);
    }
  }

  function fill(email) {
    setForm({ email, password: email.startsWith('admin') ? 'admin123' : 'student123' });
  }

  return (
    <div className="hero flex min-h-full items-center justify-center p-4">
      <div className="absolute right-4 top-4">
        <ThemeSwitcher />
      </div>
      <div className="card w-full max-w-md animate-fade-up">
        <div className="mb-6 text-center">
          <div className="mx-auto mb-3 flex h-12 w-12 items-center justify-center rounded-card bg-primary text-primary-fg">
            <Building2 />
          </div>
          <h1 className="font-display text-2xl font-bold text-fg">Hostel Management System</h1>
          <p className="text-sm text-muted">Sign in to your account</p>
        </div>

        <form onSubmit={submit} className="space-y-4">
          <Alert>{error}</Alert>
          <div>
            <label className="label">Email</label>
            <input
              className="input"
              type="email"
              value={form.email}
              onChange={(e) => setForm({ ...form, email: e.target.value })}
              placeholder="you@example.com"
              required
            />
          </div>
          <div>
            <label className="label">Password</label>
            <input
              className="input"
              type="password"
              value={form.password}
              onChange={(e) => setForm({ ...form, password: e.target.value })}
              placeholder="••••••••"
              required
            />
          </div>
          <button className="btn-primary w-full" disabled={busy}>
            {busy ? 'Signing in...' : 'Sign In'}
          </button>
        </form>

        <div className="mt-4 rounded-card bg-subtle p-3 text-xs text-muted">
          <p className="mb-1 font-semibold">Demo accounts (click to fill):</p>
          <button onClick={() => fill('admin@hostel.com')} className="block transition hover:text-primary">
            • admin@hostel.com / admin123
          </button>
          <button onClick={() => fill('arjun@student.com')} className="block transition hover:text-primary">
            • arjun@student.com / student123
          </button>
        </div>

        <p className="mt-4 text-center text-sm text-muted">
          New student?{' '}
          <Link to="/register" className="font-semibold text-primary hover:underline">
            Create an account
          </Link>
        </p>
      </div>
    </div>
  );
}
