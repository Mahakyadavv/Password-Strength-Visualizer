import { useState } from "react";
import { ShieldCheck, Cpu, Menu, X } from "lucide-react";

interface HeaderProps {
  appName?: string;
}

export default function Header({ appName = "Password Strength Visualizer" }: HeaderProps) {
  const [menuOpen, setMenuOpen] = useState(false);

  return (
    <nav className="fixed top-0 left-0 w-full z-50 bg-surface/40 backdrop-blur-xl border-b border-white/5 shadow-2xl">
      <div className="flex justify-between items-center px-4 sm:px-6 py-4 max-w-7xl mx-auto">
        {/* Logo and App Title */}
        <div className="flex items-center gap-3">
          <div className="relative flex items-center justify-center w-9 h-9 rounded-lg bg-primary-fixed-dim/10 border border-primary-fixed-dim/20 shadow-[0_0_15px_rgba(42,229,0,0.1)]">
            <ShieldCheck className="w-5 h-5 text-primary-fixed-dim" />
            <div className="absolute inset-0 bg-primary-fixed-dim/5 blur-sm rounded-lg"></div>
          </div>
          <span className="font-sans text-lg sm:text-xl font-bold text-primary-fixed-dim tracking-tight">
            {appName}
          </span>
        </div>

        {/* Desktop Navigation links */}
        <div className="hidden md:flex gap-6 items-center">
          <a
            href="#scanner"
            className="text-primary-fixed-dim font-bold border-b-2 border-primary-fixed-dim pb-1 font-sans text-sm tracking-wide transition-all outline-none focus:ring-1 focus:ring-primary-fixed-dim focus:ring-offset-1 rounded-sm"
          >
            Core Analyzer
          </a>
          <a
            href="#generator"
            className="text-on-surface-variant/80 hover:text-primary-fixed-dim hover:bg-white/5 px-2 py-1 rounded font-sans text-sm tracking-wide transition-all outline-none focus:ring-1 focus:ring-primary-fixed-dim"
          >
            Secure Generator
          </a>
          <a
            href="#security-tips"
            className="text-on-surface-variant/80 hover:text-primary-fixed-dim hover:bg-white/5 px-2 py-1 rounded font-sans text-sm tracking-wide transition-all outline-none focus:ring-1 focus:ring-primary-fixed-dim"
          >
            Security Insights
          </a>
        </div>

        {/* CTA Buttons (Desktop) */}
        <div className="hidden md:flex items-center gap-3">
          <div className="flex items-center gap-1 bg-white/5 px-3 py-1.5 rounded-md border border-white/5 font-mono text-xs text-on-surface-variant">
            <Cpu className="w-3.5 h-3.5 text-secondary-fixed-dim animate-pulse" />
            <span>PORT: 3000 (SECURE)</span>
          </div>
          <button className="bg-primary-fixed-dim text-black hover:shadow-[0_0_20px_4px_rgba(42,229,0,0.3)] hover:scale-[1.03] px-4 py-1.5 rounded-md font-sans text-xs font-bold transition-all duration-300 outline-none focus:ring-2 focus:ring-primary-fixed-dim/50 focus:ring-offset-1">
            System Active
          </button>
        </div>

        {/* Mobile Hamburger toggle button */}
        <button
          onClick={() => setMenuOpen(!menuOpen)}
          className="md:hidden flex items-center justify-center w-10 h-10 rounded-lg text-on-surface-variant hover:text-primary-fixed-dim hover:bg-white/5 transition-all outline-none focus:ring-2 focus:ring-primary-fixed-dim/50 focus:ring-offset-1 focus:outline-none"
          aria-expanded={menuOpen}
          aria-label="Toggle navigation menu"
        >
          {menuOpen ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
        </button>
      </div>

      {/* Mobile Drawer menu list */}
      {menuOpen && (
        <div className="md:hidden absolute top-full left-0 w-full bg-surface-dim/95 backdrop-blur-2xl border-b border-white/5 p-6 flex flex-col gap-4 shadow-2xl z-40 animate-[fadeIn_0.2s_ease-out]">
          <a
            href="#scanner"
            onClick={() => setMenuOpen(false)}
            className="text-primary-fixed-dim font-bold font-sans text-base py-2.5 border-b border-white/5 transition-all outline-none focus:text-primary-fixed-dim"
          >
            Core Analyzer
          </a>
          <a
            href="#generator"
            onClick={() => setMenuOpen(false)}
            className="text-on-surface-variant hover:text-primary-fixed-dim py-2.5 border-b border-white/5 font-sans text-base transition-all outline-none focus:text-primary-fixed-dim"
          >
            Secure Generator
          </a>
          <a
            href="#security-tips"
            onClick={() => setMenuOpen(false)}
            className="text-on-surface-variant hover:text-primary-fixed-dim py-2.5 border-b border-white/5 font-sans text-base transition-all outline-none focus:text-primary-fixed-dim"
          >
            Security Insights
          </a>
          <div className="flex flex-col gap-3 mt-2">
            <div className="flex items-center justify-center gap-1.5 bg-white/5 px-3 py-2.5 rounded-md border border-white/5 font-mono text-xs text-on-surface-variant">
              <Cpu className="w-3.5 h-3.5 text-secondary-fixed-dim animate-pulse" />
              <span>PORT: 3000 (SECURE)</span>
            </div>
            <button className="bg-primary-fixed-dim text-black font-sans text-sm font-bold py-2.5 rounded-lg hover:shadow-[0_0_20px_4px_rgba(42,229,0,0.3)] transition-all outline-none focus:ring-2 focus:ring-primary-fixed-dim/50">
              System Active
            </button>
          </div>
        </div>
      )}
    </nav>
  );
}
