import { History, Trash2 } from "lucide-react";
import { ScanHistoryItem } from "../types";

interface RecentScansProps {
  scans: ScanHistoryItem[];
  onSelectScan: (password: string) => void;
  onClearHistory: () => void;
}

export default function RecentScans({ scans, onSelectScan, onClearHistory }: RecentScansProps) {
  const getScoreColor = (score: number) => {
    if (score >= 80) return "text-primary-fixed-dim";
    if (score >= 60) return "text-secondary-fixed-dim";
    if (score >= 30) return "text-amber-400";
    return "text-red-400";
  };

  const getScoreBg = (score: number) => {
    if (score >= 80) return "bg-primary-fixed-dim/10 border-primary-fixed-dim/20";
    if (score >= 60) return "bg-secondary-fixed-dim/10 border-secondary-fixed-dim/20";
    if (score >= 30) return "bg-amber-400/10 border-amber-400/20";
    return "bg-red-400/10 border-red-400/20";
  };

  return (
    <div className="glass-panel p-6 rounded-xl border border-white/5 relative flex flex-col h-full min-h-[300px]">
      <div className="flex justify-between items-center mb-4">
        <div className="flex items-center gap-2">
          <div className="flex items-center justify-center w-8 h-8 rounded-lg bg-tertiary-fixed-dim/10 border border-tertiary-fixed-dim/20">
            <History className="w-4 h-4 text-tertiary-fixed-dim" />
          </div>
          <h3 className="font-sans text-lg font-bold text-on-background">
            Recent Scans
          </h3>
        </div>

        {scans.length > 0 && (
          <button
            onClick={onClearHistory}
            className="p-1.5 text-on-surface-variant/60 hover:text-red-400 rounded hover:bg-white/5 transition-all"
            title="Clear scan log"
          >
            <Trash2 className="w-4 h-4" />
          </button>
        )}
      </div>

      {scans.length === 0 ? (
        <div className="flex-grow flex flex-col items-center justify-center text-center p-6 border border-dashed border-white/5 rounded-lg bg-white/[0.01]">
          <History className="w-8 h-8 text-on-surface-variant/25 mb-2" />
          <p className="font-sans text-xs text-on-surface-variant/50">
            No local audits recorded in this session. Passwords entered above will append here.
          </p>
        </div>
      ) : (
        <div className="flex-grow flex flex-col gap-2 overflow-y-auto max-h-[320px] pr-1">
          {scans.map((scan) => (
            <div
              key={scan.id}
              onClick={() => onSelectScan(scan.passwordMasked)}
              onKeyDown={(e) => {
                if (e.key === "Enter" || e.key === " ") {
                  e.preventDefault();
                  onSelectScan(scan.passwordMasked);
                }
              }}
              tabIndex={0}
              role="button"
              aria-label={`Password item with score of ${scan.score}, strength ${scan.strength}`}
              className="flex justify-between items-center p-3 border border-white/5 bg-white/[0.02] backdrop-blur-md rounded-lg hover:bg-white/5 transition-all text-left cursor-pointer group outline-none focus:ring-1 focus:ring-primary-fixed-dim focus:bg-white/5"
            >
              <div>
                <div className="font-mono text-sm text-on-background group-hover:text-primary-fixed-dim transition-colors tracking-widest font-bold">
                  {scan.passwordMasked}
                </div>
                <div className="font-sans text-[11px] text-on-surface-variant/60 mt-0.5">
                  {scan.timestamp}
                </div>
              </div>

              <div className={`flex items-center gap-1.5 px-2 py-1 rounded border font-mono text-xs font-bold ${getScoreBg(scan.score)} ${getScoreColor(scan.score)}`}>
                <span>{scan.score}</span>
              </div>
            </div>
          ))}
          
          {/* Absolute bottom fade indicator for terminal scroll effect */}
          {scans.length > 4 && (
            <div className="absolute bottom-0 left-0 w-full h-10 bg-gradient-to-t from-surface-dim/80 to-transparent pointer-events-none rounded-b-xl"></div>
          )}
        </div>
      )}
    </div>
  );
}
