export interface PasswordAnalysisRequest {
  password: string;
}

export interface SecurityChecklist {
  length: boolean;       // 12+ characters (as shown in the checklist design: "Length (12+ chars)")
  mixedCase: boolean;    // Uppercase and lowercase
  numbers: boolean;      // Numbers included
  specialSymbols: boolean; // Special symbols included
}

export interface PasswordAnalysisResponse {
  score: number;             // 0 to 100
  strength: 'Weak' | 'Medium' | 'Strong' | 'Very Strong';
  entropy: number;           // in bits
  crack_time: string;        // Estimated crack time
  checklist: SecurityChecklist;
  suggestions: string[];     // Improvement suggestions
}

export interface PasswordGeneratorRequest {
  length: number;
  uppercase: boolean;
  lowercase: boolean;
  numbers: boolean;
  symbols: boolean;
}

export interface PasswordGeneratorResponse {
  password: string;
  entropy: number;
}

export interface ScanHistoryItem {
  id: string;
  passwordMasked: string; // Masked representation, e.g. "••••••••"
  score: number;
  strength: 'Weak' | 'Medium' | 'Strong' | 'Very Strong';
  timestamp: string;      // e.g. "2 mins ago"
}
