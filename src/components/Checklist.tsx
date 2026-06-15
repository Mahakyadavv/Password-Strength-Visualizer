import { Check, ShieldAlert } from "lucide-react";
import { SecurityChecklist } from "../types";

interface ChecklistProps {
  checklist: SecurityChecklist;
}

export default function Checklist({ checklist }: ChecklistProps) {
  const items = [
    {
      key: "length" as const,
      label: "Length (12+ chars)",
      satisfied: checklist.length,
    },
    {
      key: "mixedCase" as const,
      label: "Mixed Case",
      satisfied: checklist.mixedCase,
    },
    {
      key: "numbers" as const,
      label: "Numbers",
      satisfied: checklist.numbers,
    },
    {
      key: "specialSymbols" as const,
      label: "Special Symbols",
      satisfied: checklist.specialSymbols,
    },
  ];

  return (
    <div className="glass-panel p-6 rounded-xl border border-white/5 shadow-xl relative overflow-hidden">
      {/* Decorative backing light */}
      <div className="absolute right-0 top-0 w-32 h-32 bg-secondary-fixed-dim/5 rounded-full blur-3xl pointer-events-none"></div>

      <div className="flex items-center gap-2 mb-5">
        <div className="flex items-center justify-center w-8 h-8 rounded-lg bg-secondary-fixed-dim/10 border border-secondary-fixed-dim/20">
          <ShieldAlert className="w-4 h-4 text-secondary-fixed-dim" />
        </div>
        <h3 className="font-sans text-lg font-bold text-on-background">
          Security Checklist
        </h3>
      </div>

      <ul className="flex flex-col gap-4">
        {items.map((item) => (
          <li
            key={item.key}
            className={`flex items-center gap-3 transition-all duration-300 ${
              item.satisfied ? "text-on-background" : "text-on-surface-variant/50"
            }`}
          >
            {/* Status Checkbox */}
            <div
              className={`w-6 h-6 rounded-full flex items-center justify-center border transition-all duration-300 ${
                item.satisfied
                  ? "bg-primary-fixed-dim/20 border-primary-fixed-dim/40 text-primary-fixed-dim scale-110 shadow-[0_0_10px_rgba(42,229,0,0.2)]"
                  : "bg-white/5 border-white/10 text-on-surface-variant/30"
              }`}
            >
              {item.satisfied ? (
                <Check className="w-3.5 h-3.5 stroke-[3px]" />
              ) : (
                <div className="w-1.5 h-1.5 rounded-full bg-white/20"></div>
              )}
            </div>

            {/* Label */}
            <span
              className={`font-sans text-sm tracking-wide transition-all ${
                item.satisfied ? "font-medium text-primary-fixed" : "font-normal"
              }`}
            >
              {item.label}
            </span>
          </li>
        ))}
      </ul>
    </div>
  );
}
