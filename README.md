# 🛡️ High-Entropy Password Strength Visualizer

A professional, high-concept **Dark Cybersecurity SaaS Dashboard** built with custom Glassmorphism panels, luminous neon highlights, real-time mathematical validation, and state-of-the-art entropy diagnostics. It models zero-trust integrity to help users analyze, audit, and engineer highly secure, brute-force-resistant key passphrases.

---

## 🚀 Key Features

### 1. Advanced Password Cryptanalysis
* **Real-time Entropy Calculation ($H = L \cdot \log_2(R)$):** Evaluates exact cryptographic strength in bits relative to unique character pool sizes.
* **Brute-Force Attack Resistance Simulation:** Calculates estimated crack times against state-of-the-art supercomputers testing up to **10 Billion ($10^{10}$) hashes per second**.
* **Dictionary Word Filters:** Features built-in detection warning users if they are using highly common phrases (e.g. `password`, `123456`, `welcome`).

### 2. High-Tech Visualizers
* **Interactive Radial Score Dial:** An animated circular SVG ring displaying score values from 0-100, colored using protective heat zones (Green for safe, Red for vulnerable).
* **Segmented Strength Bar:** Multi-tier bar representing weak, medium, strong, or very strong classifications.
* **Responsive Security Checklist:** Live-checked circular indicators with checkmark states that evaluate password patterns dynamically as you type.

### 3. Integrated Security Key Generator
* **Length Customizer:** Slide ranges freely from 8 up to 64 character lengths.
* **Character Pool Toggle Matrix:** Select combinations of Uppercase, Lowercase, Numbers, and Symbols.
* **Guaranteed Generation:** Ensures at least one character of each active pool choice is securely present.
* **Secure clipboard sync:** Smooth copy-to-clipboard button with visual feedback logs.

### 4. Dynamic Audit logs
* **History scans session cache:** Records masked passwords and their numeric safety ratings, with persistent `localStorage` synchronization.

---

## 📁 System Architecture & Directory Tree

This project supports an **offline-first dual architecture**, giving you a live interactive Node/Express experience for port 3000 sandboxes, along with a portable native Python Flask backend.

```text
├── app.py                     # Portable Python Flask Backend (Endpoints: POST /analyze-password, POST /generate-password)
├── requirements.txt           # Python dependency declarations
├── server.ts                  # Production full-stack Express Node.js live API server & assets server (Port 3000)
├── package.json               # Node orchestration, tsx, esbuild bundling, & dependencies mapping
├── tsconfig.json              # TypeScript compilation setup
├── vite.config.ts             # Vite build & asset routing configurator
├── index.html                 # Core HTML viewport scaffolding
├── metadata.json              # Applet metadata permissions & properties
└── src/
    ├── main.tsx               # Viewport entry compiler load block
    ├── index.css              # Custom neon Tailwind CSS definitions, glass panels, & animations
    ├── types.ts               # Shared TypeScript API models
    ├── App.tsx                # Core state coordinator & layout dashboard view
    └── components/            # Modular sub-components
        ├── Header.tsx         # Navbar styled with cyber neon buttons
        ├── Checklist.tsx      # Secure password condition indicators
        ├── StrengthMeter.tsx  # Radial tracking dials and segmented meters
        ├── PasswordGenerator.tsx # Secure randomized password sliders and toggles
        ├── SecurityInsights.tsx  # Actionable structural mitigations
        └── RecentScans.tsx    # Live session history tracking log
```

---

## 🛠️ Setup & Installation Instructions

### Option A: The Full-Stack Node.js (Vite + Express) Setup
*Recommended for direct integration testing, containerized micro-architectures, or fast-preview browser debugging on port 3000.*

1. **Install Node.js dependencies**:
   ```bash
   npm install
   ```

2. **Boot development microservice**:
   ```bash
   npm run dev
   ```
   *The Express server boots on `0.0.0.0:3000` automatically loading the interactive Vite React app with instantaneous hot-reloading configurations.*

3. **Build and package to standalone production code**:
   ```bash
   npm run build
   ```
   *Compiles front-end assets into modern JS/CSS inside `/dist` and bundles `server.ts` into a fast, isolated ES-compliant `/dist/server.cjs` file.*

4. **Launch production code in stand-alone mode**:
   ```bash
   npm run start
   ```

---

### Option B: The Portable Python Flask Backend Setup
*Recommended for deployment alongside standard Python, Django, or Flask-based REST APIs.*

1. **Activate a Python Virtual Environment**:
   ```bash
   python -m venv venv
   source venv/bin/activate  # On Windows, use: venv\Scripts\activate
   ```

2. **Install Flask requirements**:
   ```bash
   pip install -r requirements.txt
   ```

3. **Run your security API**:
   ```bash
   python app.py
   ```
   *The Flask microservice will launch securely on `http://127.0.0.1:5000` supporting POST `/analyze-password` and POST `/generate-password` out-of-the-box.*

---

## 🧮 How Strength Estimations Work Under-The-Hood

### 1. Entropy ($H$)
We calculate entropy using the standard binary formula:
$$H = L \cdot \log_2(R)$$
Where $L$ is the character length, and $R$ is the size of the combined pool represented by active parameters (Lowercase $= 26$, Uppercase $= 26$, Digits $= 10$, Symbols $= 32$).

### 2. Durability rating (0-100)
A weight-based rating allocation ensures realistic security audits:
* **Length Weight (max 35%):** Awarded linearly; passwords below 12 characters are penalized, as length is critical for cryptographic integrity.
* **Character variety diversity (max 35%):** Allocation based on coverage of lowercase, uppercase, digits, and special symbols pools.
* **Entropy proportion (max 30%):** Proportioned against high-security standard ranges ($80+$ bits of entropy yields full marks).
* **Dictionary Filter Weight Cap:** Heavily intercepts standard simple words, capping scores at 12 to warn users against standard dictionary patterns.

---

## 🔒 Security Covenant

This visualizer utilizes **secured sandboxed environments**. All evaluations are carried out on client-side state hooks immediately upon keystroke, with secure encrypted payloads transmitted to server API ports. We do not store, log, or persist user passwords across external cloud networks.
