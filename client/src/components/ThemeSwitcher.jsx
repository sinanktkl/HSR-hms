import { useEffect, useRef, useState } from 'react';
import { Palette, Check } from 'lucide-react';
import { THEMES } from '../theme/themes.js';
import { useTheme } from '../theme/ThemeContext.jsx';

// Dropdown that lets the user switch between the four themes at runtime.
export default function ThemeSwitcher() {
  const { theme, setTheme } = useTheme();
  const [open, setOpen] = useState(false);
  const ref = useRef(null);

  useEffect(() => {
    function onClick(e) {
      if (ref.current && !ref.current.contains(e.target)) setOpen(false);
    }
    document.addEventListener('mousedown', onClick);
    return () => document.removeEventListener('mousedown', onClick);
  }, []);

  return (
    <div className="relative" ref={ref}>
      <button
        onClick={() => setOpen((o) => !o)}
        className="btn-ghost !p-2"
        title="Change theme"
        aria-label="Change theme"
        aria-haspopup="true"
        aria-expanded={open}
      >
        <Palette size={18} />
      </button>

      {open && (
        <div
          className="absolute right-0 z-50 mt-2 w-64 overflow-hidden rounded-card border p-1.5 shadow-card animate-fade-up"
          style={{ background: 'var(--surface)', borderColor: 'var(--border)' }}
        >
          <p className="px-2 py-1.5 text-xs font-semibold uppercase tracking-wide text-muted">
            Theme
          </p>
          {THEMES.map((t) => (
            <button
              key={t.id}
              onClick={() => {
                setTheme(t.id);
                setOpen(false);
              }}
              className={`flex w-full items-center gap-3 rounded-card px-2 py-2 text-left transition ${
                theme === t.id ? 'bg-subtle' : 'hover:bg-subtle'
              }`}
            >
              <span className="flex shrink-0 overflow-hidden rounded-full border border-line">
                {t.swatch.map((c) => (
                  <span key={c} className="h-5 w-3" style={{ background: c }} />
                ))}
              </span>
              <span className="flex-1">
                <span className="block text-sm font-semibold text-fg">{t.name}</span>
                <span className="block text-xs text-muted">{t.description}</span>
              </span>
              {theme === t.id && <Check size={16} className="text-primary" />}
            </button>
          ))}
        </div>
      )}
    </div>
  );
}
