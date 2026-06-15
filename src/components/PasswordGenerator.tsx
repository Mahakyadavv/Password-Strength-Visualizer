import { useState } from "react";
import { KeyRound, Copy, RotateCw, Check } from "lucide-react";
import { PasswordGeneratorResponse } from "../types";

interface PasswordGeneratorProps {
  onGenerate: (config: {
    length: number;
    uppercase: boolean;
    lowercase: boolean;
    numbers: boolean;
    symbols: boolean;
  }) => Promise<PasswordGeneratorResponse>;
}

export default function PasswordGenerator({ onGenerate }: PasswordGeneratorProps) {
  const [length, setLength] = useState<number>(16);
  const [uppercase, setUppercase] = useState<boolean>(true);
  const [lowercase, setLowercase] = useState<boolean>(true);
  const [numbers, setNumbers] = useState<boolean>(true);
  const [symbols, setSymbols] = useState<boolean>(true);

  const [generatedPassword, setGeneratedPassword] = useState<string>("");
  const [generatedEntropy, setGeneratedEntropy] = useState<number | null>(null);
  const [isLoading, setIsLoading] = useState<boolean>(false);
  const [copied, setCopied] = useState<boolean>(false);

  const handleCreate = async () => {
    setIsLoading(true);
    try {
      const res = await onGenerate({
        length,
        uppercase,
        lowercase,
        numbers,
        symbols,
      });
      setGeneratedPassword(res.password);
      setGeneratedEntropy(res.entropy);
      setCopied(false);
    } catch (e) {
      console.error("Generator error", e);
    } finally {
      setIsLoading(false);
    }
  };

  const handleCopy = () => {
    if (!generatedPassword) return;
    navigator.clipboard.writeText(generatedPassword);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <div id="generator" className="glass-panel p-6 rounded-xl border border-white/5 relative overflow-hidden">
      {/* Decorative background glow */}
      <div className="absolute left-[-10%] bottom-[-10%] w-40 h-40 bg-primary-fixed-dim/5 rounded-full blur-3xl pointer-events-none"></div>

      <div className="flex items-center gap-2 mb-4">
        <div className="flex items-center justify-center w-8 h-8 rounded-lg bg-primary-fixed-dim/10 border border-primary-fixed-dim/20">
          <KeyRound className="w-4 h-4 text-primary-fixed-dim" />
        </div>
        <h3 className="font-sans text-lg font-bold text-on-background">
          Secure Key Generator
        </h3>
      </div>

      <p className="font-sans text-xs text-on-surface-variant/70 mb-5 leading-relaxed">
        Configure variables below to engineer strong, high-entropy passwords directly on our secure sandboxed environments.
      </p>

      {/* Preset Customizers */}
      <div className="flex flex-col gap-4 mb-6">
        {/* Slider */}
        <div className="flex flex-col gap-1">
          <div className="flex justify-between items-center text-sm">
            <span className="font-sans text-on-surface-variant font-medium">Key Length</span>
            <span className="font-mono text-secondary-fixed-dim font-bold">{length} characters</span>
          </div>
          <input
            type="range"
            min={8}
            max={64}
            value={length}
            onChange={(e) => setLength(parseInt(e.target.value))}
            className="w-full h-1.5 bg-white/10 rounded-lg appearance-none cursor-pointer accent-secondary-fixed-dim"
          />
        </div>

        {/* Toggles Grid */}
        <div className="grid grid-cols-1 min-[440px]:grid-cols-2 lg:grid-cols-1 xl:grid-cols-2 gap-3 mt-1">
          {/* Uppercase Toggle */}
          <button
            onClick={() => setUppercase(!uppercase)}
            aria-pressed={uppercase}
            className={`flex items-center justify-between p-2.5 rounded-lg border text-xs font-sans transition-all duration-300 outline-none focus:ring-2 focus:ring-secondary-fixed-dim/50 cursor-pointer ${
              uppercase
                ? "bg-secondary-fixed-dim/10 border-secondary-fixed-dim/30 text-secondary-fixed-dim shadow-[0_0_12px_rgba(0,220,230,0.05)]"
                : "bg-white/[0.02] border-white/5 text-on-surface-variant/40 hover:border-white/10"
            }`}
          >
            <span>Uppercase (A-Z)</span>
            <div
              className={`w-3.5 h-3.5 rounded-full border flex items-center justify-center flex-shrink-0 ${
                uppercase ? "border-secondary-fixed-dim bg-secondary-fixed-dim" : "border-white/20"
              }`}
            >
              {uppercase && <Check className="w-2.5 h-2.5 text-black stroke-[3px]" />}
            </div>
          </button>

          {/* Lowercase Toggle */}
          <button
            onClick={() => setLowercase(!lowercase)}
            aria-pressed={lowercase}
            className={`flex items-center justify-between p-2.5 rounded-lg border text-xs font-sans transition-all duration-300 outline-none focus:ring-2 focus:ring-secondary-fixed-dim/50 cursor-pointer ${
              lowercase
                ? "bg-secondary-fixed-dim/10 border-secondary-fixed-dim/30 text-secondary-fixed-dim shadow-[0_0_12px_rgba(0,220,230,0.05)]"
                : "bg-white/[0.02] border-white/5 text-on-surface-variant/40 hover:border-white/10"
            }`}
          >
            <span>Lowercase (a-z)</span>
            <div
              className={`w-3.5 h-3.5 rounded-full border flex items-center justify-center flex-shrink-0 ${
                lowercase ? "border-secondary-fixed-dim bg-secondary-fixed-dim" : "border-white/20"
              }`}
            >
              {lowercase && <Check className="w-2.5 h-2.5 text-black stroke-[3px]" />}
            </div>
          </button>

          {/* Numbers Toggle */}
          <button
            onClick={() => setNumbers(!numbers)}
            aria-pressed={numbers}
            className={`flex items-center justify-between p-2.5 rounded-lg border text-xs font-sans transition-all duration-300 outline-none focus:ring-2 focus:ring-secondary-fixed-dim/50 cursor-pointer ${
              numbers
                ? "bg-secondary-fixed-dim/10 border-secondary-fixed-dim/30 text-secondary-fixed-dim shadow-[0_0_12px_rgba(0,220,230,0.05)]"
                : "bg-white/[0.02] border-white/5 text-on-surface-variant/40 hover:border-white/10"
            }`}
          >
            <span>Numbers (0-9)</span>
            <div
              className={`w-3.5 h-3.5 rounded-full border flex items-center justify-center flex-shrink-0 ${
                numbers ? "border-secondary-fixed-dim bg-secondary-fixed-dim" : "border-white/20"
              }`}
            >
              {numbers && <Check className="w-2.5 h-2.5 text-black stroke-[3px]" />}
            </div>
          </button>

          {/* Symbols Toggle */}
          <button
            onClick={() => setSymbols(!symbols)}
            aria-pressed={symbols}
            className={`flex items-center justify-between p-2.5 rounded-lg border text-xs font-sans transition-all duration-300 outline-none focus:ring-2 focus:ring-secondary-fixed-dim/50 cursor-pointer ${
              symbols
                ? "bg-secondary-fixed-dim/10 border-secondary-fixed-dim/30 text-secondary-fixed-dim shadow-[0_0_12px_rgba(0,220,230,0.05)]"
                : "bg-white/[0.02] border-white/5 text-on-surface-variant/40 hover:border-white/10"
            }`}
          >
            <span>Symbols (!, $, %)</span>
            <div
              className={`w-3.5 h-3.5 rounded-full border flex items-center justify-center flex-shrink-0 ${
                symbols ? "border-secondary-fixed-dim bg-secondary-fixed-dim" : "border-white/20"
              }`}
            >
              {symbols && <Check className="w-2.5 h-2.5 text-black stroke-[3px]" />}
            </div>
          </button>
        </div>
      </div>

      {/* Primary Action Button */}
      <button
        onClick={handleCreate}
        disabled={isLoading}
        className="w-full bg-primary-fixed-dim text-black hover:shadow-[0_0_20px_5px_rgba(42,229,0,0.25)] hover:scale-[1.01] active:scale-[0.99] transition-all duration-300 py-2.5 rounded-lg font-sans font-bold text-sm flex items-center justify-center gap-2 cursor-pointer disabled:opacity-50"
      >
        <RotateCw className={`w-4 h-4 ${isLoading ? "animate-spin" : ""}`} />
        <span>{isLoading ? "Generating Secure Key..." : "Generate Security Key"}</span>
      </button>

      {/* Output Panel (if populated) */}
      {generatedPassword && (
        <div className="mt-5 p-4 rounded-lg bg-surface-container border border-white/5 flex flex-col gap-3 transition-all duration-300">
          <div className="flex justify-between items-center text-[11px] font-mono tracking-wider text-on-surface-variant/60">
            <span>GENERATED SECURE KEY</span>
            {generatedEntropy && (
              <span className="text-primary-fixed">~{generatedEntropy} bits entropy</span>
            )}
          </div>

          <div className="flex items-center justify-between gap-3 bg-black/30 p-2.5 rounded border border-white/5">
            <span className="font-mono text-sm text-secondary-fixed break-all select-all">
              {generatedPassword}
            </span>
            <button
              onClick={handleCopy}
              className={`p-2 rounded flex items-center justify-center transition-all ${
                copied
                  ? "bg-primary-fixed-dim/20 text-primary-fixed-dim border border-primary-fixed-dim/35"
                  : "bg-white/5 border border-white/10 text-on-surface-variant hover:text-white hover:bg-white/10"
              }`}
              title="Copy to clipboard"
            >
              {copied ? <Check className="w-4 h-4" /> : <Copy className="w-4 h-4" />}
            </button>
          </div>

          {copied && (
            <p className="text-primary-fixed-dim text-xs font-sans text-center animate-pulse">
              Securely copied to clipboard!
            </p>
          )}
        </div>
      )}
    </div>
  );
}
