import { X } from 'lucide-react';

// Theme switching now lives in ThemeSwitcher.jsx (4 themes).
export { default as ThemeSwitcher } from './ThemeSwitcher.jsx';

// --- Loading spinner ---
export function Spinner({ label = 'Loading...' }) {
  return (
    <div className="flex items-center justify-center gap-3 py-16 text-muted">
      <span className="h-5 w-5 animate-spin rounded-full border-2 border-primary border-t-transparent" />
      {label}
    </div>
  );
}

// --- Status badge with semantic tones (all theme-aware) ---
const TONES = {
  green: 'bg-success-bg text-success',
  red: 'bg-danger-bg text-danger',
  yellow: 'bg-warning-bg text-warning',
  blue: 'bg-info-bg text-info',
  gray: 'bg-subtle text-muted',
};
export function Badge({ tone = 'gray', children }) {
  return <span className={`badge ${TONES[tone] || TONES.gray}`}>{children}</span>;
}

// --- Modal dialog ---
export function Modal({ open, onClose, title, children, footer }) {
  if (!open) return null;
  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4 animate-fade-up"
      onClick={onClose}
    >
      <div
        className="card w-full max-w-lg max-h-[90vh] overflow-y-auto"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="mb-4 flex items-center justify-between">
          <h3 className="text-lg font-semibold text-fg">{title}</h3>
          <button onClick={onClose} className="text-muted transition hover:text-fg">
            <X size={20} />
          </button>
        </div>
        {children}
        {footer && <div className="mt-5 flex justify-end gap-2">{footer}</div>}
      </div>
    </div>
  );
}

// --- Empty state ---
export function Empty({ children }) {
  return <div className="py-12 text-center text-muted">{children}</div>;
}

// --- Inline message ---
export function Alert({ type = 'error', children }) {
  if (!children) return null;
  const tone =
    type === 'error'
      ? 'bg-danger-bg text-danger'
      : 'bg-success-bg text-success';
  return <div className={`rounded-card px-3 py-2 text-sm ${tone}`}>{children}</div>;
}

export const inr = (n) => '₹' + Number(n || 0).toLocaleString('en-IN');
