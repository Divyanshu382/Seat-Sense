// Header.jsx — Premium glassmorphic navigation header
import { useNavigate } from "react-router-dom";
import { useState, useEffect } from "react";

export default function Header({ title, subtitle, showBack = false, onMenuToggle }) {
  const navigate = useNavigate();
  const [time, setTime] = useState(new Date());

  useEffect(() => {
    const t = setInterval(() => setTime(new Date()), 1000);
    return () => clearInterval(t);
  }, []);

  return (
    <header className="sticky top-0 z-50 bg-surface-950/80 backdrop-blur-xl border-b border-brand-500/10">
      <div className="px-4 py-3 flex items-center gap-3">

        {/* Mobile menu button */}
        <button
          onClick={onMenuToggle}
          className="lg:hidden flex items-center justify-center w-9 h-9 rounded-xl bg-surface-900/80 hover:bg-surface-800 border border-brand-500/10 transition-all"
          aria-label="Toggle menu"
        >
          <svg className="w-5 h-5 text-slate-400" fill="none" stroke="currentColor" strokeWidth={2} viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" d="M3.75 6.75h16.5M3.75 12h16.5m-16.5 5.25h16.5" />
          </svg>
        </button>

        {/* Back button */}
        {showBack && (
          <button
            onClick={() => navigate("/")}
            className="flex items-center justify-center w-9 h-9 rounded-xl bg-surface-900/80 hover:bg-brand-600/20 border border-brand-500/10 transition-all duration-200 group"
            aria-label="Go back"
          >
            <svg className="w-4 h-4 text-slate-400 group-hover:text-brand-400 transition-colors" fill="none" stroke="currentColor" strokeWidth={2.5} viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" d="M10.5 19.5L3 12m0 0l7.5-7.5M3 12h18" />
            </svg>
          </button>
        )}

        {/* Logo + Title */}
        <div className="flex items-center gap-3 flex-1 min-w-0">
          <div className="flex-shrink-0 w-10 h-10 rounded-xl bg-gradient-to-br from-brand-500 to-brand-700 flex items-center justify-center shadow-lg shadow-brand-500/30 animate-bounce-soft">
            <span className="text-lg">🚌</span>
          </div>
          <div className="min-w-0">
            <h1 className="text-base font-bold text-white truncate leading-tight tracking-tight">{title}</h1>
            {subtitle && (
              <p className="text-[11px] text-slate-500 truncate leading-tight mt-0.5 font-medium">{subtitle}</p>
            )}
          </div>
        </div>

        {/* Right side — clock + status */}
        <div className="hidden sm:flex items-center gap-4">
          <div className="flex items-center gap-2 px-3 py-1.5 rounded-full bg-surface-900/60 border border-brand-500/10">
            <div className="status-dot status-dot-green" />
            <span className="text-[11px] font-semibold text-emerald-400">LIVE</span>
          </div>

          <div className="text-xs font-mono text-slate-500 bg-surface-900/60 px-3 py-1.5 rounded-full border border-brand-500/10">
            {time.toLocaleTimeString('en-US', { hour12: true, hour: '2-digit', minute: '2-digit', second: '2-digit' })}
          </div>
        </div>
      </div>
    </header>
  );
}
