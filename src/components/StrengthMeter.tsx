import { Percent, ShieldCheck, Milestone, Flame } from "lucide-react";

interface StrengthMeterProps {
  score: number;
  strength: "Weak" | "Medium" | "Strong" | "Very Strong";
  entropy: number;
  crackTime: string;
}

export default function StrengthMeter({ score, strength, entropy, crackTime }: StrengthMeterProps) {
  // SVG dash calculation
  const radius = 45;
  const circumference = 2 * Math.PI * radius; // ~282.74
  const dashoffset = circumference - (score / 100) * circumference;

  // Determine active visual colors
  const getThemeColors = () => {
    switch (strength) {
      case "Very Strong":
        return {
          stroke: "#2ae500", // neon green
          glow: "rgba(42, 229, 0, 0.4)",
          text: "text-primary-fixed-dim",
          count: 4,
        };
      case "Strong":
        return {
          stroke: "#00dce6", // cyan
          glow: "rgba(0, 220, 230, 0.4)",
          text: "text-secondary-fixed-dim",
          count: 3,
        };
      case "Medium":
        return {
          stroke: "#fbbf24", // amber
          glow: "rgba(251, 191, 36, 0.4)",
          text: "text-amber-400",
          count: 2,
        };
      case "Weak":
      default:
        return {
          stroke: "#f87171", // red
          glow: "rgba(248, 113, 113, 0.4)",
          text: "text-red-400",
          count: score > 0 ? 1 : 0,
        };
    }
  };

  const theme = getThemeColors();

  return (
    <div className="gradient-border-card p-6 rounded-xl hover-scale-glow shadow-xl border border-white/5 relative overflow-hidden">
      {/* Decorative cyber grid highlight */}
      <div className="absolute right-0 top-0 w-32 h-32 bg-primary-fixed-dim/5 rounded-full blur-3xl pointer-events-none"></div>

      <div className="flex flex-col md:flex-row gap-8 items-center justify-between">
        {/* Horizontal Segmented Bar info */}
        <div className="flex-grow w-full">
          <div className="flex justify-between items-end mb-2">
            <span className="font-sans text-xs font-semibold uppercase tracking-wider text-on-surface-variant/70">
              Cypher Cryptic Strength
            </span>
            <span className={`font-sans text-xl font-bold tracking-tight transition-colors duration-300 ${theme.text}`}>
              {strength}
            </span>
          </div>

          {/* Segmented Bar */}
          <div className="flex gap-2.5 h-3 rounded-full overflow-hidden bg-white/5 p-0.5 border border-white/10">
            {[1, 2, 3, 4].map((seg) => {
              const active = theme.count >= seg;
              let bgClass = "bg-white/10";
              if (active) {
                if (strength === "Very Strong") bgClass = "bg-primary-fixed-dim shadow-[0_0_8px_rgba(42,229,0,0.5)]";
                else if (strength === "Strong") bgClass = "bg-secondary-fixed-dim shadow-[0_0_8px_rgba(0,220,230,0.5)]";
                else if (strength === "Medium") bgClass = "bg-amber-400 shadow-[0_0_8px_rgba(251,191,36,0.5)]";
                else bgClass = "bg-red-400 shadow-[0_0_8px_rgba(248,113,113,0.5)]";
              }
              return (
                <div
                  key={seg}
                  className={`h-full w-1/4 rounded-sm transition-all duration-700 ease-out ${bgClass}`}
                ></div>
              );
            })}
          </div>
        </div>

        {/* Circular Dial Indicator with glass central dashboard */}
        <div className="relative w-28 h-28 flex items-center justify-center flex-shrink-0 bg-white/[0.01] rounded-full border border-white/5 shadow-2xl p-1">
          <svg className="w-full h-full transform -rotate-90" viewBox="0 0 100 100">
            {/* Background tracking circle */}
            <circle
              cx="50"
              cy="50"
              r={radius}
              fill="none"
              stroke="rgba(255,255,255,0.03)"
              strokeWidth="6"
            />
            {/* Foreground animated score bar */}
            <circle
              cx="50"
              cy="50"
              r={radius}
              fill="none"
              stroke={theme.stroke}
              strokeWidth="6"
              strokeDasharray={circumference}
              strokeDashoffset={dashoffset}
              strokeLinecap="round"
              className="transition-all duration-1000 ease-out"
              style={{
                filter: `drop-shadow(0 0 3px ${theme.stroke})`,
              }}
            />
          </svg>

          {/* Core Metric readouts inside standard circular dial space */}
          <div className="absolute text-center flex flex-col items-center justify-center">
            <span className="font-mono text-2xl font-black text-on-background tracking-tighter leading-none">
              {score}
            </span>
            <span className="font-sans text-[9px] uppercase font-bold text-on-surface-variant/60 tracking-wider mt-0.5">
              Rating
            </span>
          </div>
        </div>
      </div>

      {/* Extra Technical Metrics details */}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 mt-6">
        <div className="glass-panel p-3.5 rounded-lg border border-white/5 hover-scale-glow flex flex-col gap-1 text-left outline-none focus:ring-1 focus:ring-secondary-fixed-dim">
          <span className="font-sans text-xs text-on-surface-variant/70 flex items-center gap-1.5 font-medium">
            <Milestone className="w-3.5 h-3.5 text-secondary-fixed-dim" />
            <span>Cryptographic Entropy</span>
          </span>
          <span className="font-mono text-sm text-secondary-fixed-dim font-bold mt-1 break-all">
            {entropy} bits
          </span>
        </div>

        <div className="glass-panel p-3.5 rounded-lg border border-white/5 hover-scale-glow flex flex-col gap-1 text-left outline-none focus:ring-1 focus:ring-primary-fixed-dim">
          <span className="font-sans text-xs text-on-surface-variant/70 flex items-center gap-1.5 font-medium">
            <Flame className="w-3.5 h-3.5 text-primary-fixed-dim" />
            <span>Crack Resistance</span>
          </span>
          <span className="font-mono text-sm text-primary-fixed-dim font-bold mt-1 break-all" title={crackTime}>
            {crackTime}
          </span>
        </div>
      </div>
    </div>
  );
}
