# RPS Arena ⚔️

Welcome to **RPS Arena**, a premium, cinematic Rock-Paper-Scissors battle simulator built using modern Vanilla JavaScript, CSS3 variables, and HTML5. Crafted with a polished dark glassmorphic design, reactive neon highlights, local-storage state tracking, synthesised retro sound effects, and adaptive AI algorithms.

## 🚀 Live Demo & Key Highlights
- **Cinematic Battle Ground**: Visual cards showing fighter statuses, choice names, and fluid, high-fidelity micro-interactions.
- **HP Duel Mode**: A fighting game-inspired mode where both you and the AI boss start with 100 HP. Rounds deal standard damage (25 HP) or Critical Hits (40 HP), complete with floating damage text overlays and camera shakes!
- **AI Boss Personas**:
  - **Byte-Bot [Easy]**: Speaks in simple robotic debug warnings. Features a 40% bias to throw a losing counter.
  - **The Oracle [Medium]**: Offers cryptic wisdom. Uses a balanced, random play style.
  - **Nexus Core [Hard AI]**: Monitors your transition history with a predictive sequence tracker (Markov model) to actively counter you! Speaks in tactical core updates.
- **Interactive Background Canvas**: A responsive, canvas-based particle network that drifts and links up dynamically, following your mouse cursor with a magnetic pull.
- **Embedded Web Audio Synthesizer**: Utilizes the HTML5 Web Audio API to dynamically compile and synthesise arcade chimes, sweep indicators, victory soundboards, damage strikes, and lock releases—bypassing the need for static `.mp3` assets.
- **Self-Contained Confetti Engine**: A custom physics-based confetti engine rendered on a lightweight `<canvas>` element for rewarding wins.
- **Combat Feed (Log)**: A scrolling historical log that documents every action, round victory, damage strike, and boss dialogue.
- **State Persistence**: Persists all match histories, streaks, high-scores, selected themes, difficulty configurations, and achievements in `localStorage`.

---

## 🎮 Game Rules & Match Flow
1. **The Classic Duel**:
   - ✊ **Rock** beats ✌️ **Scissors**
   - ✋ **Paper** beats ✊ **Rock**
   - ✌️ **Scissors** beats ✋ **Paper**
2. **Game Formats**:
   - **HP Duel Mode**: Start with 100 HP. Deal damage to reduce the opponent's HP to 0.
   - **Classic Mode**: Standard scoreboard format. First to 3 round wins secures the match.

---

## ⌨️ Accessibility & Controls

RPS Arena is fully accessible under ARIA standards and keyboard triggers:
- <kbd>R</kbd> &rarr; Choose **Rock**
- <kbd>P</kbd> &rarr; Choose **Paper**
- <kbd>S</kbd> &rarr; Choose **Scissors**
- <kbd>Space</kbd> &rarr; Trigger **Reset Data Modal**
- Full focus-visible styles, clean semantic HTML5 tabs, and status announcer nodes for screen readers.

---

## 🛠️ Tech Stack & Directory Structure
- **HTML5 & Canvas**: Semantic markup, particle grids, and confetti renderers.
- **Vanilla CSS3**: Tailored variables, responsive layout grids, backdrop-filters, custom keyframes, and combat shake animations.
- **ES6+ JavaScript**: Native modular events, pattern trackers, and AudioContext synthesizers.

```text
Rock-Paper-Sissors/
├── index.html        # App skeleton, layout cards, HUD, and modal dialog
├── style.css         # Custom themes, glassmorphism, responsive styles
├── app.js            # Core engine, AudioContext synthesis, Markov AI
└── README.md         # Documentation
```

---

## ⚡ Quick Start

RPS Arena requires **zero build systems, zero compiler steps, and zero dependencies**.
1. Double-click `index.html` (or drag it into any modern web browser).
2. Or serve it locally using a simple HTTP server:
   ```bash
   npx serve .
   ```
3. Begin your battle!
