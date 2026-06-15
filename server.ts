import express from "express";
import path from "path";
import { createServer as createViteServer } from "vite";

const app = express();
const PORT = 3000;

app.use(express.json());

// List of very common dictionary passwords to check for
const COMMON_PASSWORDS = new Set([
  "password", "password123", "123456", "123456789", "qwerty", "12345", "12345678", "111111",
  "security", "admin", "admin123", "welcome", "letmein", "sunshine", "iloveyou", "computer",
  "football", "secret", "password1", "monkey", "charles", "michael", "jordan", "daniel"
]);

// Helper: Calculate password strength details
function analyzePasswordStrength(password: string) {
  const len = password.length;
  if (!password) {
    return {
      score: 0,
      strength: "Weak" as const,
      entropy: 0,
      crack_time: "Instantly",
      checklist: { length: false, mixedCase: false, numbers: false, specialSymbols: false },
      suggestions: ["Please enter a password with at least 1 character."]
    };
  }

  // Identify character pools
  const hasLower = /[a-z]/.test(password);
  const hasUpper = /[A-Z]/.test(password);
  const hasNumber = /[0-9]/.test(password);
  const hasSpecial = /[^a-zA-Z0-9]/.test(password);

  let poolSize = 0;
  if (hasLower) poolSize += 26;
  if (hasUpper) poolSize += 26;
  if (hasNumber) poolSize += 10;
  if (hasSpecial) poolSize += 32;

  // If password uses unique outside-ASCII characters, give it a baseline pool size
  if (poolSize === 0) {
    poolSize = 10; // default minimum pool size
  }

  // Entropy evaluation
  const entropy = Math.round(len * Math.log2(poolSize) * 10) / 10;

  // Checklist items
  const isLengthOk = len >= 12; // "Length (12+ chars)"
  const isMixedCase = hasLower && hasUpper;
  const isNumbers = hasNumber;
  const isSpecialSymbols = hasSpecial;

  // Core scoring algorithm
  let score = 0;

  // Length weight: Up to 35 points (3.5 points per character up to 10 chars, 4 points each up to 12 chars)
  score += Math.min(35, len <= 10 ? len * 3.5 : 35);
  
  // Variety weight: Up to 35 points (8.75 points for each of the 4 pools present)
  let poolsCount = 0;
  if (hasLower) poolsCount++;
  if (hasUpper) poolsCount++;
  if (hasNumber) poolsCount++;
  if (hasSpecial) poolsCount++;
  score += poolsCount * 8.75;

  // Entropy weight: Up to 30 points (relative to 80+ bits representing maximum entropy score)
  score += Math.min(30, (entropy / 80) * 30);

  // Severe dictionary check penalty
  const rawClean = password.toLowerCase().trim();
  const isCommon = COMMON_PASSWORDS.has(rawClean);
  if (isCommon) {
    score = Math.min(score, 12); // Hard cap common passwords at a very low level
  }

  // Final rounding and clamping
  score = Math.max(0, Math.min(100, Math.round(score)));

  // Standard labels
  let strength: "Weak" | "Medium" | "Strong" | "Very Strong" = "Weak";
  if (score >= 80) {
    strength = "Very Strong";
  } else if (score >= 60) {
    strength = "Strong";
  } else if (score >= 30) {
    strength = "Medium";
  }

  // Estimated crack time
  // Brute force rig guessing 1e10 (10 billion) attempts per second
  const guessesPerSecond = 1e10;
  const totalGuesses = Math.pow(2, entropy);
  const secondsToCrack = totalGuesses / (2 * guessesPerSecond); // average time is half the pool search

  let crack_time = "Instantly";
  if (secondsToCrack < 1) {
    crack_time = "Instantly";
  } else if (secondsToCrack < 60) {
    crack_time = `${Math.round(secondsToCrack)} Seconds`;
  } else if (secondsToCrack < 3600) {
    crack_time = `${Math.round(secondsToCrack / 60)} Minutes`;
  } else if (secondsToCrack < 86400) {
    crack_time = `${Math.round(secondsToCrack / 3600)} Hours`;
  } else if (secondsToCrack < 2592000) {
    crack_time = `${Math.round(secondsToCrack / 86400)} Days`;
  } else if (secondsToCrack < 31536000) {
    crack_time = `${Math.round(secondsToCrack / 2592000)} Months`;
  } else {
    const years = secondsToCrack / 31536000;
    if (years >= 1e9) {
      crack_time = "Trillions of Years";
    } else if (years >= 1e6) {
      crack_time = `${Math.round(years / 1e6)} Million Years`;
    } else if (years >= 1000) {
      crack_time = `${Math.round(years / 1000)}k+ Years`;
    } else {
      crack_time = `${Math.round(years)} Years`;
    }
  }

  // Suggestions
  const suggestions: string[] = [];
  if (isCommon) {
    suggestions.push("This is a highly common dictionary password. Avoid standard terms to stay safe.");
  }
  if (len < 12) {
    suggestions.push(`Make it longer. Increasing length is the single most effective way to resist brute force.`);
  }
  if (!isMixedCase) {
    suggestions.push("Combine upper & lower case characters (mixed case) to expand complexity.");
  }
  if (!isNumbers) {
    suggestions.push("Include at least one digit (0-9) to secure your character space.");
  }
  if (!isSpecialSymbols) {
    suggestions.push("Add special characters (e.g. !, $, #, %) to prevent pattern predicting.");
  }

  // Default encouraging suggestion
  if (suggestions.length === 0) {
    suggestions.push("Excellent engineering! This is a highly robust password ready for zero-trust environments.");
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
}

// Generate Secure Random Password
function generateSecurePassword(reqData: {
  length: number;
  uppercase: boolean;
  lowercase: boolean;
  numbers: boolean;
  symbols: boolean;
}) {
  const uppercaseChars = "ABCDEFGHIJKLMNOPQRSTUVWXYZ";
  const lowercaseChars = "abcdefghijklmnopqrstuvwxyz";
  const numberChars = "0123456789";
  const symbolChars = "!@#$%^&*()_+-=[]{}|;':\",./<>?`~";

  let availablePool = "";
  const guaranteedCharacters: string[] = [];

  if (reqData.uppercase) {
    availablePool += uppercaseChars;
    guaranteedCharacters.push(uppercaseChars[Math.floor(Math.random() * uppercaseChars.length)]);
  }
  if (reqData.lowercase) {
    availablePool += lowercaseChars;
    guaranteedCharacters.push(lowercaseChars[Math.floor(Math.random() * lowercaseChars.length)]);
  }
  if (reqData.numbers) {
    availablePool += numberChars;
    guaranteedCharacters.push(numberChars[Math.floor(Math.random() * numberChars.length)]);
  }
  if (reqData.symbols) {
    availablePool += symbolChars;
    guaranteedCharacters.push(symbolChars[Math.floor(Math.random() * symbolChars.length)]);
  }

  // Fallback if none are selected
  if (!availablePool) {
    availablePool = lowercaseChars + numberChars;
    guaranteedCharacters.push(lowercaseChars[Math.floor(Math.random() * lowercaseChars.length)]);
    guaranteedCharacters.push(numberChars[Math.floor(Math.random() * numberChars.length)]);
  }

  const length = Math.max(8, Math.min(64, reqData.length || 16));
  let resultPassword = "";

  // Fill up with guaranteed first to prevent missing categories
  for (let i = 0; i < guaranteedCharacters.length && resultPassword.length < length; i++) {
    resultPassword += guaranteedCharacters[i];
  }

  // Complete the rest
  while (resultPassword.length < length) {
    const randomIndex = Math.floor(Math.random() * availablePool.length);
    resultPassword += availablePool[randomIndex];
  }

  // Shuffle the password so the guaranteed chars aren't all at the start
  const arr = resultPassword.split("");
  for (let i = arr.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [arr[i], arr[j]] = [arr[j], arr[i]];
  }
  resultPassword = arr.join("");

  // Calculate entropy of generated password
  const uniqueCharsCount = new Set(availablePool).size;
  const entropy = Math.round(length * Math.log2(uniqueCharsCount) * 10) / 10;

  return {
    password: resultPassword,
    entropy
  };
}

// REST Interface supporting both "/api" and direct routes
app.post("/api/analyze-password", (req, res) => {
  const { password } = req.body;
  const analysis = analyzePasswordStrength(password);
  res.json(analysis);
});

app.post("/analyze-password", (req, res) => {
  const { password } = req.body;
  const analysis = analyzePasswordStrength(password);
  res.json(analysis);
});

app.post("/api/generate-password", (req, res) => {
  const { length, uppercase, lowercase, numbers, symbols } = req.body;
  const generated = generateSecurePassword({ length, uppercase, lowercase, numbers, symbols });
  res.json(generated);
});

app.post("/generate-password", (req, res) => {
  const { length, uppercase, lowercase, numbers, symbols } = req.body;
  const generated = generateSecurePassword({ length, uppercase, lowercase, numbers, symbols });
  res.json(generated);
});

// Configure Vite SPA serving / middleware loading
async function startServer() {
  if (process.env.NODE_ENV !== "production") {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), "dist");
    app.use(express.static(distPath));
    app.get("*", (req, res) => {
      res.sendFile(path.join(distPath, "index.html"));
    });
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`Password Strength Visualizer server active at http://localhost:${PORT}`);
  });
}

startServer();
