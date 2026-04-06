// StatCard.jsx — Premium animated stat card
import { useEffect, useRef, useState } from "react";

export default function StatCard({ label, value, icon, color = "brand", trend, suffix = "" }) {
    const [displayVal, setDisplayVal] = useState(0);
    const ref = useRef(null);

    // Animated counter
    useEffect(() => {
        const target = typeof value === "number" ? value : parseInt(value) || 0;
        const duration = 600;
        const start = Date.now();
        const startVal = displayVal;

        const animate = () => {
            const elapsed = Date.now() - start;
            const progress = Math.min(elapsed / duration, 1);
            const eased = 1 - Math.pow(1 - progress, 3); // ease-out cubic
            setDisplayVal(Math.round(startVal + (target - startVal) * eased));
            if (progress < 1) requestAnimationFrame(animate);
        };

        requestAnimationFrame(animate);
    }, [value]);

    const colorMap = {
        brand: { bg: "from-brand-500/20 to-brand-600/10", text: "text-brand-400", border: "border-brand-500/15", glow: "shadow-brand-500/10", iconBg: "from-brand-500 to-brand-700" },
        emerald: { bg: "from-emerald-500/20 to-emerald-600/10", text: "text-emerald-400", border: "border-emerald-500/15", glow: "shadow-emerald-500/10", iconBg: "from-emerald-500 to-emerald-700" },
        red: { bg: "from-red-500/20 to-red-600/10", text: "text-red-400", border: "border-red-500/15", glow: "shadow-red-500/10", iconBg: "from-red-500 to-red-700" },
        amber: { bg: "from-amber-500/20 to-amber-600/10", text: "text-amber-400", border: "border-amber-500/15", glow: "shadow-amber-500/10", iconBg: "from-amber-500 to-amber-700" },
        blue: { bg: "from-blue-500/20 to-blue-600/10", text: "text-blue-400", border: "border-blue-500/15", glow: "shadow-blue-500/10", iconBg: "from-blue-500 to-blue-700" },
    };

    const c = colorMap[color] || colorMap.brand;

    return (
        <div
            ref={ref}
            className={`glass-card glass-card-hover p-4 relative overflow-hidden group`}
        >
            {/* Background gradient */}
            <div className={`absolute inset-0 bg-gradient-to-br ${c.bg} opacity-50 group-hover:opacity-80 transition-opacity`} />

            <div className="relative z-10">
                <div className="flex items-start justify-between mb-3">
                    {/* Icon */}
                    <div className={`w-10 h-10 rounded-xl bg-gradient-to-br ${c.iconBg} flex items-center justify-center shadow-lg ${c.glow} text-white text-lg`}>
                        {icon}
                    </div>

                    {/* Trend */}
                    {trend && (
                        <span className={`text-[10px] font-bold ${trend > 0 ? "text-emerald-400" : "text-red-400"} flex items-center gap-0.5`}>
                            {trend > 0 ? "↑" : "↓"} {Math.abs(trend)}%
                        </span>
                    )}
                </div>

                {/* Value */}
                <p className={`text-2xl font-bold ${c.text} tracking-tight`}>
                    {displayVal}{suffix}
                </p>

                {/* Label */}
                <p className="text-xs text-slate-500 font-medium mt-0.5">{label}</p>
            </div>
        </div>
    );
}
