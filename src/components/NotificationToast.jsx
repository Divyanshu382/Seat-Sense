// NotificationToast.jsx — Toast notification system
import { useState, useEffect, useCallback, createContext, useContext } from "react";

const ToastContext = createContext(null);

export function useToast() {
    return useContext(ToastContext);
}

function Toast({ id, message, type = "info", onDismiss }) {
    const [isExiting, setIsExiting] = useState(false);

    useEffect(() => {
        const timer = setTimeout(() => {
            setIsExiting(true);
            setTimeout(() => onDismiss(id), 300);
        }, 4000);
        return () => clearTimeout(timer);
    }, [id, onDismiss]);

    const typeStyles = {
        info: { border: "border-blue-500/30", bg: "bg-blue-500/10", icon: "ℹ️", text: "text-blue-400" },
        success: { border: "border-emerald-500/30", bg: "bg-emerald-500/10", icon: "✅", text: "text-emerald-400" },
        warning: { border: "border-amber-500/30", bg: "bg-amber-500/10", icon: "⚠️", text: "text-amber-400" },
        error: { border: "border-red-500/30", bg: "bg-red-500/10", icon: "❌", text: "text-red-400" },
    };

    const s = typeStyles[type] || typeStyles.info;

    return (
        <div
            className={`
        flex items-start gap-3 p-3.5
        bg-surface-900/95 backdrop-blur-xl
        border ${s.border} rounded-xl
        shadow-2xl shadow-black/40
        max-w-sm w-full
        ${isExiting ? "animate-toast-out" : "animate-toast-in"}
      `}
        >
            <span className="text-base flex-shrink-0 mt-0.5">{s.icon}</span>
            <div className="flex-1 min-w-0">
                <p className={`text-sm font-semibold ${s.text}`}>{message}</p>
            </div>
            <button
                onClick={() => { setIsExiting(true); setTimeout(() => onDismiss(id), 300); }}
                className="text-slate-500 hover:text-white transition-colors flex-shrink-0 mt-0.5"
            >
                <svg className="w-4 h-4" fill="none" stroke="currentColor" strokeWidth={2} viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" d="M6 18L18 6M6 6l12 12" />
                </svg>
            </button>
        </div>
    );
}

export function ToastProvider({ children }) {
    const [toasts, setToasts] = useState([]);

    const addToast = useCallback((message, type = "info") => {
        const id = Date.now() + Math.random();
        setToasts(prev => [...prev, { id, message, type }]);
    }, []);

    const removeToast = useCallback((id) => {
        setToasts(prev => prev.filter(t => t.id !== id));
    }, []);

    return (
        <ToastContext.Provider value={addToast}>
            {children}
            {/* Toast container */}
            <div className="fixed top-20 right-4 z-[9999] flex flex-col gap-2">
                {toasts.map(t => (
                    <Toast key={t.id} {...t} onDismiss={removeToast} />
                ))}
            </div>
        </ToastContext.Provider>
    );
}
