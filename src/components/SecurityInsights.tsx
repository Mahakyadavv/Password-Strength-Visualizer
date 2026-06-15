import { Lightbulb, CheckCircle, Info, AlertCircle } from "lucide-react";

interface SecurityInsightsProps {
  suggestions: string[];
  score: number;
}

export default function SecurityInsights({ suggestions, score }: SecurityInsightsProps) {
  // Determine security status banner based on raw score
  const getBannerDetails = () => {
    if (score === 0) {
      return {
        title: "No Data",
        desc: "Input a password above to begin zero-trust mathematical verification.",
        color: "text-on-surface-variant/70 border-white/5 bg-white/[0.01]",
        icon: <Info className="w-5 h-5 text-on-surface-variant/60" />,
      };
    }
    if (score >= 80) {
      return {
        title: "Robust Security Clearance",
        desc: "Your key satisfies zero-trust standards. Great protection against modern dictionary or distributed CPU brute-force rigs.",
        color: "text-primary-fixed-dim border-primary-fixed-dim/20 bg-primary-fixed-dim/[0.02]",
        icon: <CheckCircle className="w-5 h-5 text-primary-fixed-dim" />,
      };
    }
    if (score >= 60) {
      return {
        title: "Acceptable Key Complexity",
        desc: "Safe for standard platforms, but security-critical parameters could be hardened to block active brute-force frameworks.",
        color: "text-secondary-fixed-dim border-secondary-fixed-dim/20 bg-secondary-fixed-dim/[0.02]",
        icon: <CheckCircle className="w-5 h-5 text-secondary-fixed-dim" />,
      };
    }
    if (score >= 30) {
      return {
        title: "Elevated Risk Warning",
        desc: "Vulnerable to distributed hashcracking rig structures. Standard automated tools can predictive-extract this in hours.",
        color: "text-amber-400 border-amber-400/20 bg-amber-400/[0.02]",
        icon: <AlertCircle className="w-5 h-5 text-amber-400" />,
      };
    }
    return {
      title: "Critical Security Breach Risk",
      desc: "Immediate replacement required. Standard GPU rigs can break this cryptosystem instantly or under a fraction of a second.",
      color: "text-red-400 border-red-400/20 bg-red-400/[0.02]",
      icon: <AlertCircle className="w-5 h-5 text-red-400 animate-pulse" />,
    };
  };

  const banner = getBannerDetails();

  return (
    <div id="security-tips" className="flex flex-col gap-5">
      {/* Dynamic Security Assessment Alert banner */}
      <div className={`p-4 rounded-xl border flex items-start gap-3.5 transition-all duration-300 ${banner.color}`}>
        <div className="mt-0.5">{banner.icon}</div>
        <div>
          <h4 className="font-sans text-sm font-bold tracking-wide mb-1 leading-snug">
            {banner.title}
          </h4>
          <p className="font-sans text-xs opacity-80 leading-relaxed">
            {banner.desc}
          </p>
        </div>
      </div>

      {/* Suggested Actionable Recommendations */}
      <div>
        <h3 className="font-sans text-md font-bold text-on-background mb-3 flex items-center gap-2">
          <Lightbulb className="w-4 h-4 text-primary-fixed-dim" />
          <span>Structural Mitigations</span>
        </h3>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
          {suggestions.map((suggestion, index) => (
            <div
              key={index}
              className="glass-panel p-3.5 rounded-lg border border-white/5 flex items-start gap-3 hover-scale-glow border-l-2 border-l-primary-fixed-dim/60"
            >
              <div className="w-1.5 h-1.5 rounded-full bg-primary-fixed-dim mt-1.5 flex-shrink-0 animate-pulse"></div>
              <p className="font-sans text-xs leading-relaxed text-on-surface-variant">
                {suggestion}
              </p>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
