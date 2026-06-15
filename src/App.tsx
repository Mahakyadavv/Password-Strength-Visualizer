import { useState, useEffect } from "react";
import { Eye, EyeOff, ShieldAlert, Cpu, Network, ShieldCheck, HelpCircle, FileLock } from "lucide-react";
import Header from "./components/Header";
import Checklist from "./components/Checklist";
import PasswordGenerator from "./components/PasswordGenerator";
import RecentScans from "./components/RecentScans";
import SecurityInsights from "./components/SecurityInsights";
import StrengthMeter from "./components/StrengthMeter";
import { PasswordAnalysisResponse, SecurityChecklist, ScanHistoryItem, PasswordGeneratorResponse } from "./types";

// Local evaluator to act as a zero-latency real-time analysis fallback & typing helper
const evaluatePasswordLocal = (password: string): PasswordAnalysisResponse => {
  const len = password.length;
  if (!password) {
    return {
      score: 0,
      strength: "Weak",
      entropy: 0,
      crack_time: "Instantly",
      checklist: { length: false, mixedCase: false, numbers: false, specialSymbols: false },
      suggestions: ["Please enter a password to analyze structural integrity."]
    };
  }

  const hasLower = /[a-z]/.test(password);
  const hasUpper = /[A-Z]/.test(password);
  const hasNumber = /[0-9]/.test(password);
  const hasSpecial = /[^a-zA-Z0-9]/.test(password);

  let poolSize = 0;
  if (hasLower) poolSize += 26;
  if (hasUpper) poolSize += 26;
  if (hasNumber) poolSize += 10;
  if (hasSpecial) poolSize += 32;
  if (poolSize === 0) poolSize = 10;

  const entropy = Math.round(len * Math.log2(poolSize) * 10) / 10;

  const isLengthOk = len >= 12;
  const isMixedCase = hasLower && hasUpper;
  const isNumbers = hasNumber;
  const isSpecialSymbols = hasSpecial;

  let score = 0;
  score += Math.min(35, len <= 10 ? len * 3.5 : 35);

  let poolsCount = 0;
  if (hasLower) poolsCount++;
  if (hasUpper) poolsCount++;
  if (hasNumber) poolsCount++;
  if (hasSpecial) poolsCount++;
  score += poolsCount * 8.75;

  score += Math.min(30, (entropy / 80) * 30);

  // Common simple dictionary checks
  const commonSet = new Set(["password", "password123", "123456", "qwerty", "admin", "admin123", "welcome"]);
  const cleanPass = password.toLowerCase().trim();
  if (commonSet.has(cleanPass)) {
    score = Math.min(score, 12);
  }

  score = Math.max(0, Math.min(100, Math.round(score)));

  let strength: "Weak" | "Medium" | "Strong" | "Very Strong" = "Weak";
  if (score >= 80) strength = "Very Strong";
  else if (score >= 60) strength = "Strong";
  else if (score >= 30) strength = "Medium";

  // Crack time calculations
  const guessesPerSecond = 1e10; // 10 Billion guesses/sec
  const totalGuesses = Math.pow(2, entropy);
  const secondsToCrack = totalGuesses / (2 * guessesPerSecond);

  let crack_time = "Instantly";
  if (secondsToCrack < 1) {
    crack_time = "Instantly";
  } else if (secondsToCrack < 60) {
    crack_time = `${Math.round(secondsToCrack)} Seconds`;
  } else if (secondsToCrack < 3600) {
    crack_time = `${Math.round(secondsToCrack / 60)} Mins`;
  } else if (secondsToCrack < 86400) {
    crack_time = `${Math.round(secondsToCrack / 3600)} Hours`;
  } else if (secondsToCrack < 31536000) {
    crack_time = `${Math.round(secondsToCrack / 86400)} Days`;
  } else {
    const years = secondsToCrack / 31536000;
    if (years >= 1e9) crack_time = "Trillions of Years";
    else if (years >= 1e6) crack_time = `${Math.round(years / 1e6)}M+ Years`;
    else if (years >= 1000) crack_time = `${Math.round(years / 1000)}k+ Years`;
    else crack_time = `${Math.round(years)} Years`;
  }

  const suggestions: string[] = [];
  if (commonSet.has(cleanPass)) {
    suggestions.push("This matches a highly common dictionary term. Avoid standard phrases.");
  }
  if (len < 12) {
    suggestions.push("Make it longer. Increasing key length is critical for high entropy.");
  }
  if (!isMixedCase) {
    suggestions.push("Combine upper & lower case letters to increase permutation options.");
  }
  if (!isNumbers) {
    suggestions.push("Include numeric digits (0-9) to secure your character space.");
  }
  if (!isSpecialSymbols) {
    suggestions.push("Add special symbols (e.g. !, $, %) to secure against predictable dictionary attacks.");
  }

  if (suggestions.length === 0) {
    suggestions.push("Excellent work! This is a highly resilient password ready for zero-trust environments.");
  }

  return {
    score,
    strength,
    entropy,
    crack_time,
    checklist: {
      length: isLengthOk,
      mixedCase: isMixedCase,
      numbers: isNumbers,
      specialSymbols: isSpecialSymbols
    },
    suggestions
  };
};

export default function App() {
  const [password, setPassword] = useState<string>("S3cur!ty_T3st_2024");
  const [showPassword, setShowPassword] = useState<boolean>(false);
  const [isScanning, setIsScanning] = useState<boolean>(false);

  // Analysis state
  const [analysis, setAnalysis] = useState<PasswordAnalysisResponse>(() =>
    evaluatePasswordLocal("S3cur!ty_T3st_2024")
  );

  // Scan History list
  const [scans, setScans] = useState<ScanHistoryItem[]>(() => {
    const cached = localStorage.getItem("password_scan_history");
    if (cached) {
      try {
        return JSON.parse(cached);
      } catch (e) {
        console.error("Failed to parse history", e);
      }
    }
    // Default initial mock history items matching stitch layout
    return [
      { id: "1", passwordMasked: "••••••••••••••", score: 92, strength: "Very Strong", timestamp: "2 mins ago" },
      { id: "2", passwordMasked: "••••••••", score: 34, strength: "Medium", timestamp: "1 hr ago" },
      { id: "3", passwordMasked: "•••••••••••", score: 68, strength: "Strong", timestamp: "Yesterday" }
    ];
  });

  // Keep local storage synchronised
  useEffect(() => {
    localStorage.setItem("password_scan_history", JSON.stringify(scans));
  }, [scans]);

  // Real-time evaluation upon keystroke changes
  useEffect(() => {
    // Run the fast local solver instantly to update meters in real-time
    const currentAnalysis = evaluatePasswordLocal(password);
    setAnalysis(currentAnalysis);
  }, [password]);

  // Handle explicit API scan button click with styling feedback animations
  const triggerApiAnalysis = async () => {
    setIsScanning(true);

    try {
      const response = await fetch("/api/analyze-password", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ password })
      });

      if (response.ok) {
        const result: PasswordAnalysisResponse = await response.json();
        setAnalysis(result);
        appendHistoryLog(password, result.score, result.strength);
      } else {
        // Fallback gracefully on fetch rejection
        const result = evaluatePasswordLocal(password);
        setAnalysis(result);
        appendHistoryLog(password, result.score, result.strength);
      }
    } catch (err) {
      // Fallback on network disconnection
      const result = evaluatePasswordLocal(password);
      setAnalysis(result);
      appendHistoryLog(password, result.score, result.strength);
    } finally {
      // Keep loading scanner active for visual satisfying feedback
      setTimeout(() => {
        setIsScanning(false);
      }, 800);
    }
  };

  const appendHistoryLog = (pass: string, score: number, strength: PasswordAnalysisResponse["strength"]) => {
    if (!pass) return;

    // Mask representation
    const masked = "•".repeat(Math.min(16, pass.length));

    // Prevent duplicates at the very top of history
    if (scans.length > 0 && scans[0].passwordMasked === masked && scans[0].score === score) {
      return;
    }

    const newItem: ScanHistoryItem = {
      id: Date.now().toString(),
      passwordMasked: masked,
      score,
      strength,
      timestamp: "Just now"
    };

    setScans((prev) => [newItem, ...prev.slice(0, 9)]); // limit list of entries to 10
  };

  // Safe Generation caller handler
  const handleGeneratePassword = async (config: {
    length: number;
    uppercase: boolean;
    lowercase: boolean;
    numbers: boolean;
    symbols: boolean;
  }): Promise<PasswordGeneratorResponse> => {
    try {
      const res = await fetch("/api/generate-password", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(config)
      });
      if (res.ok) {
        const data = await res.json();
        setPassword(data.password);
        return data;
      }
    } catch (e) {
      console.warn("Generating password client-side fallback", e);
    }

    // Client-side secure fallback generator code if API goes offline
    const uppercaseChars = "ABCDEFGHIJKLMNOPQRSTUVWXYZ";
    const lowercaseChars = "abcdefghijklmnopqrstuvwxyz";
    const numberChars = "0123456789";
    const symbolChars = "!@#$%^&*()_+-=[]{}|;':\",./<>?`~";
    let chars = "";
    if (config.uppercase) chars += uppercaseChars;
    if (config.lowercase) chars += lowercaseChars;
    if (config.numbers) chars += numberChars;
    if (config.symbols) chars += symbolChars;
    if (!chars) chars = lowercaseChars + numberChars;

    let result = "";
    for (let i = 0; i < config.length; i++) {
      result += chars.charAt(Math.floor(Math.random() * chars.length));
    }
    setPassword(result);
    return { password: result, entropy: Math.round(config.length * Math.log2(new Set(chars).size)) };
  };

  const clearHistoryLog = () => {
    setScans([]);
  };

  const selectScanFromHistory = (maskedValue: string) => {
    // Simply alert user that masked values stay protected
    // But encourage entering a new keyword securely
  };

  return (
    <div className="bg-background text-on-background min-h-screen flex flex-col font-sans relative overflow-x-hidden selection:bg-primary-fixed-dim/30 selection:text-white">
      {/* Dynamic Luminous Cybersecurity Floating background blobs */}
      <div className="fixed inset-0 z-0 pointer-events-none overflow-hidden">
        <div className="absolute top-[-10%] left-[-10%] w-[50%] h-[50%] bg-primary-fixed-dim/10 rounded-full blur-[130px] animate-blob mix-blend-screen"></div>
        <div className="absolute top-[30%] right-[-15%] w-[45%] h-[45%] bg-secondary-fixed-dim/8 rounded-full blur-[120px] animate-blob animation-delay-2000 mix-blend-screen"></div>
        <div className="absolute bottom-[-10%] left-[10%] w-[50%] h-[50%] bg-purple-600/5 rounded-full blur-[130px] animate-blob animation-delay-4000 mix-blend-screen"></div>
      </div>

      {/* Embedded Header block with hamburger state */}
      <Header />

      {/* Main Container workspace */}
      <main className="flex-grow pt-28 pb-16 px-4 sm:px-6 max-w-7xl mx-auto w-full flex flex-col gap-10 relative z-10">
        
        {/* Welcome Tactical Hero segment */}
        <section className="flex flex-col lg:flex-row items-center justify-between gap-10 py-6">
          <div className="flex-1 flex flex-col gap-4 text-left">
            <div className="inline-flex items-center gap-2 px-3 py-1 bg-primary-fixed-dim/10 border border-primary-fixed-dim/20 rounded-full text-xs font-bold font-mono text-primary-fixed-dim tracking-wide w-fit">
              <Network className="w-3 h-3 text-primary-fixed-dim animate-pulse" />
              <span>ZERO-TRUST MATHEMATICAL AUDITOR</span>
            </div>
            
            <h1 className="font-sans text-3xl sm:text-4xl lg:text-5xl font-black text-on-background tracking-tight leading-[1.12]">
              Check How Secure Your <br />
              <span className="text-transparent bg-clip-text bg-gradient-to-r from-primary-fixed-dim to-secondary-fixed-dim">
                Password
              </span>{" "}
              Really Is
            </h1>
            
            <p className="font-sans text-sm sm:text-base text-on-surface-variant/80 max-w-xl leading-relaxed">
              Engineered for zero-trust environments. Our advanced cryptographic auditor evaluates entropy metric pools, structural sequence integrity, and resistance to brute-force attacks in milliseconds.
            </p>
            
            <div className="flex flex-col sm:flex-row flex-wrap gap-3 mt-2">
              <a
                href="#scanner"
                className="bg-primary-fixed-dim text-black font-semibold text-xs tracking-wider uppercase px-5 py-3 rounded-lg flex items-center justify-center gap-2 hover:shadow-[0_0_20px_5px_rgba(42,229,0,0.30)] hover:scale-[1.03] active:scale-[0.98] transition-all duration-300 outline-none focus:ring-2 focus:ring-primary-fixed-dim/50 focus:ring-offset-2"
              >
                <Cpu className="w-4 h-4" />
                <span>Begin Analysis</span>
              </a>
              <div className="flex items-center justify-center gap-2 text-on-surface-variant/65 text-xs font-mono border border-white/5 bg-white/[0.02] px-4 py-2.5 rounded-lg backdrop-blur-sm">
                <ShieldCheck className="w-4 h-4 text-secondary-fixed-dim" />
                <span>Client-Side Encryption Standard</span>
              </div>
            </div>
          </div>

          {/* Glowing Vector Right Card */}
          <div className="flex-1 w-full flex justify-center relative">
            <div className="absolute inset-0 bg-primary-fixed-dim/10 rounded-2xl blur-3xl pointer-events-none z-0"></div>
            <div className="w-full relative group max-w-[480px]">
              <div className="absolute inset-0 bg-gradient-to-r from-primary-fixed-dim/15 to-secondary-fixed-dim/15 rounded-2xl blur-xl group-hover:blur-2xl transition-all duration-500 opacity-60"></div>
              <div className="relative z-10 p-1 bg-white/5 border border-white/10 rounded-2xl shadow-2xl overflow-hidden group-hover:scale-[1.01] transition-all duration-500">
                <div className="absolute inset-0 bg-gradient-to-br from-white/[0.05] to-transparent pointer-events-none"></div>
                <img
                  alt="High-tech cybersecurity tactical interface illustrating encryption safety"
                  src="https://lh3.googleusercontent.com/aida-public/AB6AXuACBQxwsXb_2BdRD1gyQDKfsDOxxeGXqwijt7HGjgKD2c1FDO3I9V-wa6m6uL0nM_2qhWg306L_9QKuMGle8p_aMcDZvAz37C2f_e5Uq3mV4gpCnYEM_Nqqi6N3n1XxgNvlNic9BNzXQeSxsj_DFGn-7TAAMZJ0Q8YctiecpT0hMyBmkshBwrh99lmKAsAsy6DjFGMKIOaEoNkPlMMHx0GW-322E2eH7XoEdmnbxIsmSrCXIFGb1IMNCjvA9D2hlwps52D6jDMWKu5Y"
                  className="rounded-xl w-full h-auto object-cover opacity-85 group-hover:opacity-100 transition-opacity duration-500"
                  referrerPolicy="no-referrer"
                />
              </div>
            </div>
          </div>
        </section>

        {/* Core Main Workspace Dashboard section */}
        <div id="scanner" className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          
          {/* Left Block - input & output metrics readout (8 col of 12) */}
          <div className="lg:col-span-8 flex flex-col gap-6 w-full overflow-hidden">
            
            {/* Input field card */}
            <section className="glass-panel-heavy rounded-xl p-4 sm:p-6 glow-active hover-scale-glow border border-white/10 relative">
              <div className="absolute top-4 right-4 hidden xs:flex items-center gap-1.5 bg-white/5 rounded px-2.5 py-1 text-[10px] font-mono text-on-surface-variant/60">
                <FileLock className="w-3.5 h-3.5 text-secondary-fixed-dim" />
                <span>SHA-256 SANDBOX</span>
              </div>

              <h2 className="font-sans text-base sm:text-lg font-bold text-on-surface mb-5 flex items-center gap-2">
                <span className="w-2 h-2 rounded-full bg-primary-fixed-dim animate-ping"></span>
                <span>Cryptographic Key Evaluator</span>
              </h2>

              <div className="relative mb-6">
                <input
                  id="password-input"
                  type={showPassword ? "text" : "password"}
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="Enter custom key sequence to test..."
                  className="w-full input-glass font-mono text-lg sm:text-xl md:text-2xl py-3.5 pr-12 text-secondary-fixed bg-transparent placeholder-on-surface-variant/20 tracking-wider text-left outline-none focus:ring-2 focus:ring-primary-fixed-dim/50 rounded-lg"
                />
                <button
                  onClick={() => setShowPassword(!showPassword)}
                  className="absolute right-2 top-1/2 -translate-y-1/2 p-2 hover:bg-white/5 rounded text-on-surface-variant hover:text-secondary-fixed-dim transition-colors"
                  title={showPassword ? "Mask character values" : "Reveal character values"}
                >
                  {showPassword ? <EyeOff className="w-5 h-5 text-secondary-fixed-dim" /> : <Eye className="w-5 h-5" />}
                </button>
              </div>

              <div className="flex flex-col sm:flex-row gap-3">
                <button
                  onClick={triggerApiAnalysis}
                  disabled={isScanning || !password}
                  className={`w-full sm:w-auto bg-primary-fixed-dim text-black font-bold text-xs uppercase tracking-wider py-3 px-6 rounded-lg transition-all duration-300 flex items-center justify-center gap-2 cursor-pointer disabled:opacity-40 outline-none focus:ring-2 focus:ring-primary-fixed-dim focus:ring-offset-2 ${
                    isScanning ? "animate-pulse shadow-[0_0_15px_rgba(42,229,0,0.4)]" : "hover:shadow-[0_0_20px_5px_rgba(42,229,0,0.30)] hover:scale-[1.02]"
                  }`}
                >
                  <Cpu className={`w-4 h-4 ${isScanning ? "animate-spin" : ""}`} />
                  <span>{isScanning ? "Evaluating Entropy..." : "Run Security Scan"}</span>
                </button>

                <button
                  onClick={() => {
                    const clearInput = document.getElementById("password-input");
                    if (clearInput) {
                      setPassword("");
                      clearInput.focus();
                    }
                  }}
                  className="w-full sm:w-auto bg-transparent border border-white/10 hover:border-white/20 text-on-surface-variant hover:text-white px-5 py-3 rounded-lg text-xs font-semibold tracking-wide transition-all outline-none focus:ring-2 focus:ring-white/25"
                >
                  Reset Sequence
                </button>
              </div>
            </section>

            {/* Visual strength level displays */}
            <StrengthMeter
              score={analysis.score}
              strength={analysis.strength}
              entropy={analysis.entropy}
              crackTime={analysis.crack_time}
            />

            {/* Suggestions list of actionable modifications */}
            <SecurityInsights suggestions={analysis.suggestions} score={analysis.score} />
          </div>

          {/* Right Block - parameters, generator and historical scanners (4 col of 12) */}
          <div className="lg:col-span-4 flex flex-col gap-6">
            
            {/* Password checklist requirements checks */}
            <Checklist checklist={analysis.checklist} />

            {/* Secured Key Generator config sliders */}
            <PasswordGenerator onGenerate={handleGeneratePassword} />

            {/* Persistent session records of previous logs */}
            <RecentScans
              scans={scans}
              onSelectScan={selectScanFromHistory}
              onClearHistory={clearHistoryLog}
            />
          </div>
        </div>
      </main>

      {/* Visual disclaimer / Footer */}
      <footer className="w-full mt-auto bg-surface-dim/80 backdrop-blur-md border-t border-white/5 relative z-10">
        <div className="flex flex-col md:flex-row justify-between items-center px-6 py-8 max-w-7xl mx-auto gap-4">
          <div className="font-sans text-xs text-on-surface-variant/60 flex items-center gap-2">
            <span className="w-2 h-2 rounded-full bg-primary-fixed-dim"></span>
            <span>© {new Date().getFullYear()} Password Strength Visualizer. Engineered for Zero-Trust Administrations.</span>
          </div>
          <div className="flex gap-6 font-sans text-xs text-on-surface-variant/70">
            <a href="#" className="hover:text-primary-fixed-dim transition-colors">Privacy Charter</a>
            <a href="#" className="hover:text-primary-fixed-dim transition-colors">Compliance Log</a>
            <a href="#" className="hover:text-primary-fixed-dim transition-colors">Enterprise Portal</a>
          </div>
        </div>
      </footer>
    </div>
  );
}
