/* ==========================================================================
   RPS ARENA - UPGRADED GAME LOGIC
   ========================================================================== */

document.addEventListener('DOMContentLoaded', () => {
  // --- Game State ---
  const state = {
    scores: { player: 0, computer: 0 },
    stats: {
      played: 0,
      wins: 0,
      losses: 0,
      draws: 0,
      streak: 0,
      maxStreak: 0
    },
    achievements: [
      { id: 'first_win', title: 'First Blood', desc: 'Win your first battle in the arena', icon: '⚔️', unlocked: false, check: (s) => s.wins >= 1 },
      { id: 'wins_5', title: 'Gladiator', desc: 'Defeat the Arena AI 5 times', icon: '🛡️', unlocked: false, check: (s) => s.wins >= 5 },
      { id: 'wins_10', title: 'Champion', desc: 'Defeat the Arena AI 10 times', icon: '👑', unlocked: false, check: (s) => s.wins >= 10 },
      { id: 'streak_5', title: 'Unstoppable', desc: 'Achieve a streak of 5 wins', icon: '🔥', unlocked: false, check: (s) => s.maxStreak >= 5 },
      { id: 'games_50', title: 'Arena Veteran', desc: 'Complete 50 total battles', icon: '💀', unlocked: false, check: (s) => s.played >= 50 }
    ],
    settings: {
      theme: 'cyberpunk',
      mode: 'duel', // 'classic' or 'duel'
      boss: 'oracle', // 'bytebot', 'oracle', or 'nexus'
      sound: true
    },
    playerHistory: [],
    hp: { player: 100, computer: 100 },
    round: 1
  };

  // --- Boss Profiles (AI and Dialogues) ---
  const BOSS_PROFILES = {
    bytebot: {
      name: 'BYTE-BOT',
      emoji: '🤖',
      difficulty: 'EASY',
      quotes: {
        intro: 'HELLO CARBON-BASED UNIT. PREPARE FOR AN EASY RECKONING.',
        winRound: 'COMPUTATION RESULT: I WON. ERROR: THIS WAS NOT SKILL.',
        loseRound: 'ALERT: UNIT DAMAGED. EXECUTING CRYING_EMOJI.EXE.',
        draw: 'SYSTEM STALEMATE. RETRYING OPERATION.',
        victory: 'VICTORY SECURED. INITIATING SMUG_DANCE.GIF.',
        defeat: 'SYSTEM SHUTDOWN. YOU CRUSHED MY CIRCUITS.'
      }
    },
    oracle: {
      name: 'THE ORACLE',
      emoji: '🔮',
      difficulty: 'MEDIUM',
      quotes: {
        intro: 'I see your options drifting in the matrix. Let us see which you choose.',
        winRound: 'As foretold by the algorithms. Your selection was predictable.',
        loseRound: 'An unexpected branching path. Fascinating choice.',
        draw: 'Harmonious echo in the stream. Choices aligned.',
        victory: 'The prediction models were 100% correct. Farewell.',
        defeat: 'My sights failed to forecast your random variance.'
      }
    },
    nexus: {
      name: 'NEXUS CORE',
      emoji: '🌐',
      difficulty: 'PREDICTIVE AI',
      quotes: {
        intro: 'Tactical analysis active. I will track your sequences and counters.',
        winRound: 'Pattern detected. You repeated your sequence transitions.',
        loseRound: 'Sequence tracking interrupted. Calibrating Markov weights.',
        draw: 'Mutual simulation collision. Equal forces.',
        victory: 'Human prediction completed. Optimal efficiency achieved.',
        defeat: 'Anomaly detected. Sequence modeling failed to capture your madness.'
      }
    }
  };

  const CHOICES = {
    rock: { emoji: '✊', beats: 'scissors', label: 'ROCK' },
    paper: { emoji: '✋', beats: 'rock', label: 'PAPER' },
    scissors: { emoji: '✌️', beats: 'paper', label: 'SCISSORS' }
  };

  // --- DOM Elements ---
  const body = document.body;
  const themeSelect = document.getElementById('theme-select');
  const modeSelect = document.getElementById('mode-select');
  const bossSelect = document.getElementById('boss-select');
  const soundToggle = document.getElementById('sound-toggle');
  const soundOnIcon = soundToggle.querySelector('.sound-on');
  const soundOffIcon = soundToggle.querySelector('.sound-off');
  
  const playerScoreEl = document.getElementById('player-score');
  const computerScoreEl = document.getElementById('computer-score');
  
  const playerFighter = document.getElementById('player-fighter');
  const computerFighter = document.getElementById('computer-fighter');
  const playerVisual = document.getElementById('player-visual');
  const computerVisual = document.getElementById('computer-visual');
  const playerChoiceName = document.getElementById('player-choice-name');
  const computerChoiceName = document.getElementById('computer-choice-name');
  
  const countdownDisplay = document.getElementById('countdown-display');
  const resultBadgeContainer = document.getElementById('result-badge-container');
  const resultBadge = document.getElementById('result-badge');
  const versusIndicator = document.getElementById('versus-indicator');
  
  const choiceButtons = document.querySelectorAll('.choice-btn');
  
  const statPlayedEl = document.getElementById('stat-played');
  const statWinsEl = document.getElementById('stat-wins');
  const statLossesEl = document.getElementById('stat-losses');
  const statDrawsEl = document.getElementById('stat-draws');
  const statRatioEl = document.getElementById('stat-ratio');
  const statStreakEl = document.getElementById('stat-streak');
  const statMaxStreakEl = document.getElementById('stat-max-streak');
  
  const achievementsList = document.getElementById('achievements-list');
  const combatLogEl = document.getElementById('combat-log');
  
  const resetTrigger = document.getElementById('btn-reset-trigger');
  const resetModal = document.getElementById('reset-modal');
  const resetCancel = document.getElementById('btn-reset-cancel');
  const resetConfirm = document.getElementById('btn-reset-confirm');
  
  const matchOverModal = document.getElementById('match-over-modal');
  const matchOverTitle = document.getElementById('match-over-title');
  const matchOverDesc = document.getElementById('match-over-desc');
  const rematchBtn = document.getElementById('btn-rematch');
  
  const playerHpBar = document.getElementById('player-hp-bar');
  const playerHpText = document.getElementById('player-hp-text');
  const bossHpBar = document.getElementById('boss-hp-bar');
  const bossHpText = document.getElementById('boss-hp-text');
  const bossHudName = document.getElementById('boss-hud-name');
  const bossDifficultyBadge = document.getElementById('boss-difficulty');
  const bossAvatarFace = document.getElementById('boss-avatar-face');
  const bossDialog = document.getElementById('boss-dialog');
  const bossDialogText = document.getElementById('boss-dialog-text');
  const playerStreakBadge = document.getElementById('player-streak-badge');
  const roundCounterEl = document.getElementById('round-counter');
  
  const floatingContainer = document.getElementById('floating-text-container');
  const announcer = document.getElementById('announcer');
  
  // Confetti Canvas
  const confettiCanvas = document.getElementById('confetti-canvas');
  const confettiCtx = confettiCanvas.getContext('2d');
  
  // Background Canvas
  const bgCanvas = document.getElementById('bg-particles');
  const bgCtx = bgCanvas.getContext('2d');

  // --- Sound Synthesizer (Web Audio API) ---
  let audioCtx = null;

  function initAudio() {
    if (!audioCtx) {
      audioCtx = new (window.AudioContext || window.webkitAudioContext)();
    }
  }

  function playSynthSound(freqs, durations, type = 'sine', volume = 0.1) {
    if (!state.settings.sound) return;
    initAudio();
    if (audioCtx.state === 'suspended') {
      audioCtx.resume();
    }

    const masterGain = audioCtx.createGain();
    masterGain.gain.setValueAtTime(volume, audioCtx.currentTime);
    masterGain.connect(audioCtx.destination);

    let startTime = audioCtx.currentTime;

    freqs.forEach((freq, index) => {
      const osc = audioCtx.createOscillator();
      const gainNode = audioCtx.createGain();
      
      osc.type = type;
      osc.frequency.setValueAtTime(freq, startTime);
      
      gainNode.gain.setValueAtTime(volume, startTime);
      gainNode.gain.exponentialRampToValueAtTime(0.0001, startTime + durations[index]);
      
      osc.connect(gainNode);
      gainNode.connect(masterGain);
      
      osc.start(startTime);
      osc.stop(startTime + durations[index]);
      
      startTime += durations[index] * 0.7;
    });
  }

  const sounds = {
    click: () => playSynthSound([280, 440], [0.08, 0.08], 'triangle', 0.15),
    hover: () => playSynthSound([160], [0.03], 'sine', 0.05),
    tick: () => playSynthSound([580], [0.05], 'sine', 0.1),
    fight: () => playSynthSound([380, 760], [0.1, 0.25], 'sawtooth', 0.12),
    win: () => playSynthSound([523.25, 659.25, 783.99, 1046.50], [0.1, 0.1, 0.1, 0.3], 'triangle', 0.18),
    lose: () => playSynthSound([293.66, 220.00, 146.83], [0.15, 0.15, 0.4], 'sawtooth', 0.15),
    draw: () => playSynthSound([300, 300], [0.1, 0.12], 'sine', 0.12),
    unlock: () => playSynthSound([440, 554.37, 659.25, 880.00], [0.08, 0.08, 0.08, 0.35], 'sine', 0.2),
    hit: () => playSynthSound([200, 120], [0.1, 0.15], 'triangle', 0.25),
    crit: () => playSynthSound([180, 350, 90], [0.1, 0.1, 0.2], 'sawtooth', 0.25),
    matchOverWin: () => playSynthSound([440, 554, 659, 880, 1109, 1318], [0.1, 0.1, 0.1, 0.1, 0.1, 0.5], 'triangle', 0.25),
    matchOverLose: () => playSynthSound([200, 150, 100, 80], [0.15, 0.15, 0.15, 0.5], 'sawtooth', 0.25)
  };

  // --- Background Particles Canvas ---
  let bgParticles = [];
  let bgWidth = bgCanvas.width = window.innerWidth;
  let bgHeight = bgCanvas.height = window.innerHeight;
  let mouse = { x: null, y: null, radius: 100 };

  window.addEventListener('resize', () => {
    bgWidth = bgCanvas.width = window.innerWidth;
    bgHeight = bgCanvas.height = window.innerHeight;
    confettiCanvas.width = window.innerWidth;
    confettiCanvas.height = window.innerHeight;
  });

  window.addEventListener('mousemove', (e) => {
    mouse.x = e.clientX;
    mouse.y = e.clientY;
  });

  window.addEventListener('mouseout', () => {
    mouse.x = null;
    mouse.y = null;
  });

  class BgParticle {
    constructor() {
      this.x = Math.random() * bgWidth;
      this.y = Math.random() * bgHeight;
      this.size = Math.random() * 2 + 1;
      this.speedX = Math.random() * 0.4 - 0.2;
      this.speedY = Math.random() * 0.4 - 0.2;
      this.color = 'rgba(255, 255, 255, 0.15)';
    }

    update() {
      this.x += this.speedX;
      this.y += this.speedY;

      // Wrap-around bounds check
      if (this.x < 0) this.x = bgWidth;
      if (this.x > bgWidth) this.x = 0;
      if (this.y < 0) this.y = bgHeight;
      if (this.y > bgHeight) this.y = 0;

      // Mouse interactive push/pull effect
      if (mouse.x != null && mouse.y != null) {
        const dx = this.x - mouse.x;
        const dy = this.y - mouse.y;
        const dist = Math.hypot(dx, dy);
        if (dist < mouse.radius) {
          const force = (mouse.radius - dist) / mouse.radius;
          this.x += (dx / dist) * force * 2;
          this.y += (dy / dist) * force * 2;
        }
      }
    }

    draw() {
      bgCtx.fillStyle = this.color;
      bgCtx.beginPath();
      bgCtx.arc(this.x, this.y, this.size, 0, Math.PI * 2);
      bgCtx.fill();
    }
  }

  function initBgParticles() {
    bgParticles = [];
    const count = Math.min(60, Math.floor((bgWidth * bgHeight) / 25000));
    for (let i = 0; i < count; i++) {
      bgParticles.push(new BgParticle());
    }
  }

  function animateBgParticles() {
    bgCtx.clearRect(0, 0, bgWidth, bgHeight);
    
    // Set color based on active theme
    const activeColor = getComputedStyle(document.documentElement).getPropertyValue('--accent-color').trim() || '#FF007F';
    
    bgParticles.forEach(p => {
      p.color = activeColor + '18'; // add opacity
      p.update();
      p.draw();
    });

    // Draw connection lines
    for (let i = 0; i < bgParticles.length; i++) {
      for (let j = i + 1; j < bgParticles.length; j++) {
        const dist = Math.hypot(bgParticles[i].x - bgParticles[j].x, bgParticles[i].y - bgParticles[j].y);
        if (dist < 120) {
          bgCtx.strokeStyle = activeColor + '08';
          bgCtx.lineWidth = 0.5;
          bgCtx.beginPath();
          bgCtx.moveTo(bgParticles[i].x, bgParticles[i].y);
          bgCtx.lineTo(bgParticles[j].x, bgParticles[j].y);
          bgCtx.stroke();
        }
      }
    }

    requestAnimationFrame(animateBgParticles);
  }

  // Initialize background elements
  initBgParticles();
  animateBgParticles();

  // --- Confetti Canvas Particles (High-DPI Optimized) ---
  let confettiParticles = [];
  let confettiAnimId = null;

  function resizeConfettiCanvas() {
    const dpr = window.devicePixelRatio || 1;
    confettiCanvas.width = window.innerWidth * dpr;
    confettiCanvas.height = window.innerHeight * dpr;
    confettiCanvas.style.width = `${window.innerWidth}px`;
    confettiCanvas.style.height = `${window.innerHeight}px`;
    confettiCtx.scale(dpr, dpr);
  }
  window.addEventListener('resize', resizeConfettiCanvas);
  resizeConfettiCanvas();

  class ConfettiParticle {
    constructor(x, y, angle, spread) {
      this.x = x;
      this.y = y;
      
      // Cannon velocity physics (launch upwards and outwards)
      const velocity = Math.random() * 15 + 10;
      const radAngle = (angle + (Math.random() * spread - spread / 2)) * (Math.PI / 180);
      
      this.vx = Math.cos(radAngle) * velocity;
      this.vy = Math.sin(radAngle) * velocity;
      
      // Size and Shapes (0: Rectangle, 1: Circle, 2: Ribbon)
      this.size = Math.random() * 6 + 6;
      this.shapeType = Math.floor(Math.random() * 3);
      
      // Wobble & 3D flutter parameters
      this.wobble = Math.random() * Math.PI * 2;
      this.wobbleSpeed = Math.random() * 0.15 + 0.05;
      
      // Wind, gravity, and drag
      this.gravity = 0.45;
      this.drag = 0.96;
      
      // Color Palettes (Vibrant Arcade Hues)
      const hues = [0, 45, 130, 195, 270, 310]; // Red, Gold, Emerald, Cyan, Purple, Pink
      this.color = `hsl(${hues[Math.floor(Math.random() * hues.length)]}, 95%, 55%)`;
      
      // Alpha Fade Out
      this.alpha = 1.0;
      this.fadeSpeed = Math.random() * 0.01 + 0.008;
      
      // Rotation
      this.rotation = Math.random() * 360;
      this.rotationSpeed = Math.random() * 8 - 4;
    }

    update() {
      // Apply velocity and drag
      this.vx *= this.drag;
      this.vy *= this.drag;
      this.vy += this.gravity; // Gravity pull
      
      this.x += this.vx;
      this.y += this.vy;
      
      // Wobble (air-resistance flutter)
      this.wobble += this.wobbleSpeed;
      this.x += Math.sin(this.wobble) * 0.8;
      
      // Rotation
      this.rotation += this.rotationSpeed;
      
      // Fade out
      this.alpha -= this.fadeSpeed;
    }

    draw() {
      if (this.alpha <= 0) return;
      
      confettiCtx.save();
      confettiCtx.translate(this.x, this.y);
      confettiCtx.rotate((this.rotation * Math.PI) / 180);
      
      // Simulated 3D tilt/skew using cosine of wobble
      const skewX = Math.cos(this.wobble);
      confettiCtx.scale(skewX, 1);
      
      confettiCtx.fillStyle = this.color;
      confettiCtx.globalAlpha = this.alpha;
      
      confettiCtx.beginPath();
      if (this.shapeType === 0) {
        // Rectangle
        confettiCtx.fillRect(-this.size / 2, -this.size / 2, this.size, this.size * 1.5);
      } else if (this.shapeType === 1) {
        // Circle
        confettiCtx.arc(0, 0, this.size / 2, 0, Math.PI * 2);
        confettiCtx.fill();
      } else {
        // Ribbon / Wave
        confettiCtx.moveTo(-this.size, 0);
        confettiCtx.bezierCurveTo(-this.size / 2, -5, this.size / 2, 5, this.size, 0);
        confettiCtx.lineWidth = Math.random() * 2 + 2;
        confettiCtx.strokeStyle = this.color;
        confettiCtx.stroke();
      }
      confettiCtx.closePath();
      
      confettiCtx.restore();
    }
  }

  function startConfetti() {
    cancelAnimationFrame(confettiAnimId);
    confettiParticles = [];
    
    const w = window.innerWidth;
    const h = window.innerHeight;

    // Trigger dual bottom cannons (left and right corners launching diagonally up)
    for (let i = 0; i < 90; i++) {
      // Left Cannon (launching at -45 degrees)
      confettiParticles.push(new ConfettiParticle(0, h, -45, 35));
      // Right Cannon (launching at -135 degrees)
      confettiParticles.push(new ConfettiParticle(w, h, -135, 35));
    }
    
    animateConfetti();
    
    // Stop after 3.5 seconds
    setTimeout(() => {
      cancelAnimationFrame(confettiAnimId);
      confettiCtx.clearRect(0, 0, window.innerWidth, window.innerHeight);
    }, 3500);
  }

  function animateConfetti() {
    confettiCtx.clearRect(0, 0, window.innerWidth, window.innerHeight);
    
    confettiParticles.forEach((p, index) => {
      p.update();
      p.draw();
      
      // Remove dead particles
      if (p.alpha <= 0 || p.y > window.innerHeight) {
        confettiParticles.splice(index, 1);
      }
    });

    if (confettiParticles.length > 0) {
      confettiAnimId = requestAnimationFrame(animateConfetti);
    }
  }

  // --- Local Storage Operations ---
  function saveToLocalStorage() {
    localStorage.setItem('rps_arena_state_v2', JSON.stringify({
      scores: state.scores,
      stats: state.stats,
      achievements: state.achievements.map(a => ({ id: a.id, unlocked: a.unlocked })),
      settings: state.settings,
      playerHistory: state.playerHistory
    }));
  }

  function loadFromLocalStorage() {
    const saved = localStorage.getItem('rps_arena_state_v2');
    if (saved) {
      try {
        const parsed = JSON.parse(saved);
        if (parsed.scores) state.scores = parsed.scores;
        if (parsed.stats) state.stats = parsed.stats;
        if (parsed.settings) state.settings = { ...state.settings, ...parsed.settings };
        if (parsed.playerHistory) state.playerHistory = parsed.playerHistory;
        
        if (parsed.achievements) {
          parsed.achievements.forEach(savedA => {
            const ach = state.achievements.find(a => a.id === savedA.id);
            if (ach) ach.unlocked = savedA.unlocked;
          });
        }
      } catch (e) {
        console.error('Failed to parse local storage', e);
      }
    }
  }

  // --- UI Helpers ---
  function updateScoresUI() {
    playerScoreEl.textContent = state.scores.player;
    computerScoreEl.textContent = state.scores.computer;
  }

  function updateStatsUI() {
    statPlayedEl.textContent = state.stats.played;
    statWinsEl.textContent = state.stats.wins;
    statLossesEl.textContent = state.stats.losses;
    statDrawsEl.textContent = state.stats.draws;
    
    const ratio = state.stats.played > 0 
      ? Math.round((state.stats.wins / state.stats.played) * 100) 
      : 0;
    statRatioEl.textContent = `${ratio}%`;
    statStreakEl.textContent = state.stats.streak;
    statMaxStreakEl.textContent = state.stats.maxStreak;

    // Show streak badge if streak is >= 3
    if (state.stats.streak >= 3) {
      playerStreakBadge.textContent = `${state.stats.streak} STREAK`;
      playerStreakBadge.classList.remove('hidden');
    } else {
      playerStreakBadge.classList.add('hidden');
    }
  }

  function renderAchievements() {
    achievementsList.innerHTML = '';
    state.achievements.forEach(ach => {
      const item = document.createElement('div');
      item.className = `achievement-item ${ach.unlocked ? 'unlocked' : 'locked'}`;
      item.setAttribute('role', 'listitem');
      item.innerHTML = `
        <div class="achievement-icon">${ach.icon}</div>
        <div class="achievement-info">
          <div class="achievement-title">${ach.title}</div>
          <div class="achievement-desc">${ach.desc}</div>
        </div>
      `;
      achievementsList.appendChild(item);
    });
  }

  function announceToScreenReader(msg) {
    announcer.textContent = msg;
  }

  function logCombatEvent(msg, type = 'info') {
    const row = document.createElement('div');
    row.className = `log-row ${type}`;
    row.textContent = msg;
    combatLogEl.appendChild(row);
    combatLogEl.scrollTop = combatLogEl.scrollHeight;
  }

  function triggerBossSpeech(quoteType) {
    const profile = BOSS_PROFILES[state.settings.boss];
    const quote = profile.quotes[quoteType];
    if (!quote) return;

    bossDialogText.textContent = quote;
    bossDialog.classList.remove('hidden');

    // Bounce speech bubble entry
    bossDialog.style.transform = 'translateY(10px) scale(0.9)';
    bossDialog.style.opacity = '0';
    setTimeout(() => {
      bossDialog.style.transform = 'translateY(0) scale(1)';
      bossDialog.style.opacity = '1';
      bossDialog.style.transition = 'all 0.3s cubic-bezier(0.175, 0.885, 0.32, 1.275)';
    }, 20);

    // Bounce avatar emoji head to simulate talking
    bossAvatarFace.style.transform = 'scale(1.2) rotate(10deg)';
    setTimeout(() => {
      bossAvatarFace.style.transform = 'scale(1) rotate(0)';
    }, 300);
  }

  function applyBossProfile() {
    const profile = BOSS_PROFILES[state.settings.boss];
    bossHudName.textContent = profile.name;
    bossDifficultyBadge.textContent = profile.difficulty;
    bossAvatarFace.textContent = profile.emoji;
    
    // Trigger startup dialogue bubble
    triggerBossSpeech('intro');
    logCombatEvent(`Entered arena with ${profile.name} [${profile.difficulty}].`, 'info');
  }

  function updateHpBarsUI() {
    if (state.settings.mode === 'duel') {
      playerHpBar.style.width = `${state.hp.player}%`;
      playerHpText.textContent = `${state.hp.player} / 100 HP`;
      
      bossHpBar.style.width = `${state.hp.computer}%`;
      bossHpText.textContent = `${state.hp.computer} / 100 HP`;
    } else {
      // Classic Mode uses bars as visual match progress indicators (first to 3)
      const playerProgress = (state.scores.player / 3) * 100;
      const bossProgress = (state.scores.computer / 3) * 100;

      playerHpBar.style.width = `${Math.min(playerProgress, 100)}%`;
      playerHpText.textContent = `${state.scores.player} / 3 Score`;
      
      bossHpBar.style.width = `${Math.min(bossProgress, 100)}%`;
      bossHpText.textContent = `${state.scores.computer} / 3 Score`;
    }
  }

  // --- Dynamic Floating Combat Text ---
  function spawnFloatingText(text, type, isPlayerCard = true) {
    const rect = isPlayerCard 
      ? playerFighter.getBoundingClientRect() 
      : computerFighter.getBoundingClientRect();
    
    const arenaRect = document.getElementById('arena-card').getBoundingClientRect();
    
    const span = document.createElement('span');
    span.className = `floating-combat-text ${type}`;
    span.textContent = text;
    
    // Relative coordinates inside arena container
    const x = rect.left - arenaRect.left + (rect.width / 2) - 40;
    const y = rect.top - arenaRect.top + (rect.height / 2) - 30;
    
    span.style.left = `${x}px`;
    span.style.top = `${y}px`;
    
    floatingContainer.appendChild(span);
    setTimeout(() => span.remove(), 1200);
  }

  // --- AI Logic Engine ---
  function getComputerChoice() {
    const boss = state.settings.boss;
    const choiceKeys = Object.keys(CHOICES);
    
    if (boss === 'bytebot') {
      // Bytebot plays with 40% bias to lose
      if (state.playerHistory.length > 0 && Math.random() < 0.40) {
        const lastPlay = state.playerHistory[state.playerHistory.length - 1];
        // Find choice that loses to player's last play
        const losingChoice = Object.keys(CHOICES).find(key => CHOICES[lastPlay].beats === key);
        return losingChoice || choiceKeys[Math.floor(Math.random() * 3)];
      }
      return choiceKeys[Math.floor(Math.random() * 3)];
    } 
    
    if (boss === 'nexus' && state.playerHistory.length >= 3) {
      // Nexus Tactical Predictive AI (Markov pattern modeler)
      const len = state.playerHistory.length;
      const lastTwo = state.playerHistory.slice(len - 2).join(',');
      
      const patternFollowUps = { rock: 0, paper: 0, scissors: 0 };
      
      for (let i = 0; i < len - 2; i++) {
        const seq = state.playerHistory.slice(i, i + 2).join(',');
        if (seq === lastTwo) {
          const nextMove = state.playerHistory[i + 2];
          patternFollowUps[nextMove]++;
        }
      }
      
      const predictedMove = Object.keys(patternFollowUps).reduce((a, b) => 
        patternFollowUps[a] > patternFollowUps[b] ? a : b
      );
      
      if (patternFollowUps[predictedMove] > 0) {
        // Counter player's predicted move
        return Object.keys(CHOICES).find(key => CHOICES[key].beats === predictedMove);
      }
      
      // Fallback: counter player's overall most frequent choice
      const counts = { rock: 0, paper: 0, scissors: 0 };
      state.playerHistory.forEach(c => counts[c]++);
      const overallMostFrequent = Object.keys(counts).reduce((a, b) => counts[a] > counts[b] ? a : b);
      return Object.keys(CHOICES).find(key => CHOICES[key].beats === overallMostFrequent);
    }
    
    // Standard AI (Oracle) - Pure Random Choice
    return choiceKeys[Math.floor(Math.random() * 3)];
  }

  // --- Battle Cycle Resolution ---
  function playRound(playerChoice) {
    // Disable inputs
    toggleInputControls(true);
    
    // Reset fighter UI states
    playerFighter.className = 'fighter';
    computerFighter.className = 'fighter';
    playerVisual.textContent = '✊';
    computerVisual.textContent = '✊';
    playerChoiceName.textContent = '-';
    computerChoiceName.textContent = '-';
    
    resultBadgeContainer.classList.add('hidden');
    versusIndicator.classList.add('hidden');
    countdownDisplay.classList.remove('hidden');
    
    state.playerHistory.push(playerChoice);
    if (state.playerHistory.length > 25) state.playerHistory.shift();

    // 1. Countdown Sequence
    let count = 3;
    countdownDisplay.textContent = count;
    sounds.tick();
    
    playerVisual.style.transform = 'translateY(15px) rotate(-10deg)';
    computerVisual.style.transform = 'translateY(15px) rotate(10deg)';

    const timer = setInterval(() => {
      count--;
      if (count > 0) {
        countdownDisplay.textContent = count;
        sounds.tick();
        playerVisual.style.transform = `translateY(${10 * count}px) rotate(${-8 * count}deg)`;
        computerVisual.style.transform = `translateY(${10 * count}px) rotate(${8 * count}deg)`;
      } else {
        clearInterval(timer);
        
        countdownDisplay.classList.add('hidden');
        versusIndicator.classList.remove('hidden');
        versusIndicator.textContent = 'SHOWDOWN';
        sounds.fight();
        
        // 2. Computer thinking sequence
        computerFighter.classList.add('thinking');
        
        setTimeout(() => {
          computerFighter.classList.remove('thinking');
          const computerChoice = getComputerChoice();
          resolveOutcome(playerChoice, computerChoice);
        }, 550);
      }
    }, 450);
  }

  function resolveOutcome(playerChoice, computerChoice) {
    const playerWin = CHOICES[playerChoice].beats === computerChoice;
    const computerWin = CHOICES[computerChoice].beats === playerChoice;
    
    let result = 'draw';
    if (playerWin) result = 'win';
    if (computerWin) result = 'lose';

    state.stats.played++;
    
    // Resolve outcomes, damage, and floating indicators
    if (result === 'win') {
      state.scores.player++;
      state.stats.wins++;
      state.stats.streak++;
      if (state.stats.streak > state.stats.maxStreak) {
        state.stats.maxStreak = state.stats.streak;
      }
      
      // HP damage
      if (state.settings.mode === 'duel') {
        const isCrit = Math.random() < 0.25; // 25% chance for a critical hit!
        const damage = isCrit ? 40 : 25;
        state.hp.computer = Math.max(state.hp.computer - damage, 0);
        
        // Shakes & flashes
        computerFighter.classList.add('damage-shake');
        bossHpBar.classList.add('flash-damage');
        setTimeout(() => {
          computerFighter.classList.remove('damage-shake');
          bossHpBar.classList.remove('flash-damage');
        }, 400);

        if (isCrit) {
          sounds.crit();
          spawnFloatingText(`CRITICAL -${damage} HP`, 'crit', false);
          logCombatEvent(`Critical hit! You deal ${damage} damage to AI boss!`, 'win');
        } else {
          sounds.hit();
          spawnFloatingText(`-${damage} HP`, 'damage', false);
          logCombatEvent(`You played ${CHOICES[playerChoice].label} against AI's ${CHOICES[computerChoice].label}. CPU takes ${damage} damage.`, 'win');
        }
      } else {
        sounds.win();
        logCombatEvent(`Round victory! You played ${CHOICES[playerChoice].label} against AI's ${CHOICES[computerChoice].label}.`, 'win');
      }

      // Dialog trigger
      triggerBossSpeech('loseRound');
      startConfetti();
      announceToScreenReader(`Round Victory! You played ${CHOICES[playerChoice].label} against AI's ${CHOICES[computerChoice].label}.`);
      
    } else if (result === 'lose') {
      state.scores.computer++;
      state.stats.losses++;
      state.stats.streak = 0;
      
      if (state.settings.mode === 'duel') {
        const isCrit = Math.random() < 0.25;
        const damage = isCrit ? 40 : 25;
        state.hp.player = Math.max(state.hp.player - damage, 0);
        
        // Shakes & flashes
        playerFighter.classList.add('damage-shake');
        playerHpBar.classList.add('flash-damage');
        document.getElementById('arena-card').classList.add('arena-shake');
        setTimeout(() => {
          playerFighter.classList.remove('damage-shake');
          playerHpBar.classList.remove('flash-damage');
          document.getElementById('arena-card').classList.remove('arena-shake');
        }, 400);

        if (isCrit) {
          sounds.crit();
          spawnFloatingText(`CRITICAL -${damage} HP`, 'crit', true);
          logCombatEvent(`Ouch! Boss deals a critical ${damage} damage to you!`, 'lose');
        } else {
          sounds.hit();
          spawnFloatingText(`-${damage} HP`, 'damage', true);
          logCombatEvent(`Defeat! AI played ${CHOICES[computerChoice].label} against your ${CHOICES[playerChoice].label}. You take ${damage} damage.`, 'lose');
        }
      } else {
        sounds.lose();
        logCombatEvent(`Round Defeat! AI played ${CHOICES[computerChoice].label} against your ${CHOICES[playerChoice].label}.`, 'lose');
      }

      triggerBossSpeech('winRound');
      announceToScreenReader(`Round Defeat! AI played ${CHOICES[computerChoice].label} against your ${CHOICES[playerChoice].label}.`);
      
    } else {
      state.stats.draws++;
      state.stats.streak = 0;
      
      sounds.draw();
      spawnFloatingText('BLOCKED', 'block', true);
      spawnFloatingText('BLOCKED', 'block', false);
      
      logCombatEvent(`Draw! Both selected ${CHOICES[playerChoice].label}. Spells blocked.`, 'draw');
      triggerBossSpeech('draw');
      announceToScreenReader(`Draw. Both played ${CHOICES[playerChoice].label}.`);
    }

    // Set emojis/choices name
    playerVisual.textContent = CHOICES[playerChoice].emoji;
    computerVisual.textContent = CHOICES[computerChoice].emoji;
    playerChoiceName.textContent = CHOICES[playerChoice].label;
    computerChoiceName.textContent = CHOICES[computerChoice].label;
    
    // Scale bounce impact
    playerVisual.style.transform = 'scale(1.2)';
    computerVisual.style.transform = 'scale(1.2)';
    setTimeout(() => {
      playerVisual.style.transform = 'scale(1)';
      computerVisual.style.transform = 'scale(1)';
    }, 250);

    if (result === 'win') {
      playerFighter.classList.add('winner');
      computerFighter.classList.add('loser');
      resultBadge.className = 'result-badge result-win';
      resultBadge.textContent = 'ROUND WIN';
    } else if (result === 'lose') {
      computerFighter.classList.add('winner');
      playerFighter.classList.add('loser');
      resultBadge.className = 'result-badge result-lose';
      resultBadge.textContent = 'ROUND LOSE';
    } else {
      resultBadge.className = 'result-badge result-draw';
      resultBadge.textContent = 'DRAW';
    }

    versusIndicator.classList.add('hidden');
    resultBadgeContainer.classList.remove('hidden');

    // UI sync
    updateScoresUI();
    updateStatsUI();
    updateHpBarsUI();
    checkAchievements();
    saveToLocalStorage();

    // Check Match Over conditions
    setTimeout(() => {
      checkMatchOver();
    }, 600);
  }

  function checkMatchOver() {
    const isDuel = state.settings.mode === 'duel';
    
    if (isDuel) {
      if (state.hp.player <= 0) {
        triggerMatchOver(false);
      } else if (state.hp.computer <= 0) {
        triggerMatchOver(true);
      } else {
        // Increment round
        state.round++;
        roundCounterEl.textContent = `ROUND ${state.round}`;
        toggleInputControls(false);
      }
    } else {
      // Classic Mode: First to 3 wins
      if (state.scores.player >= 3) {
        triggerMatchOver(true);
      } else if (state.scores.computer >= 3) {
        triggerMatchOver(false);
      } else {
        state.round++;
        roundCounterEl.textContent = `ROUND ${state.round}`;
        toggleInputControls(false);
      }
    }
  }

  function triggerMatchOver(playerWon) {
    const profile = BOSS_PROFILES[state.settings.boss];
    toggleInputControls(true);
    
    if (playerWon) {
      sounds.matchOverWin();
      startConfetti();
      matchOverTitle.textContent = 'MATCH VICTORY';
      matchOverTitle.style.color = 'var(--color-win)';
      matchOverTitle.style.textShadow = '0 0 20px rgba(0, 255, 102, 0.5)';
      matchOverDesc.textContent = `Congratulations! You have defeated ${profile.name} and conquered the arena!`;
      triggerBossSpeech('defeat');
      logCombatEvent(`🏆 Match Victory! You defeated ${profile.name} in round ${state.round}!`, 'win');
    } else {
      sounds.matchOverLose();
      matchOverTitle.textContent = 'MATCH DEFEAT';
      matchOverTitle.style.color = 'var(--color-lose)';
      matchOverTitle.style.textShadow = '0 0 20px rgba(255, 51, 51, 0.5)';
      matchOverDesc.textContent = `${profile.name} has dominated the duel. Better luck next fight.`;
      triggerBossSpeech('victory');
      logCombatEvent(`💀 Match Defeat! You fell to ${profile.name} in round ${state.round}.`, 'lose');
    }

    matchOverModal.classList.remove('hidden');
  }

  rematchBtn.addEventListener('click', () => {
    sounds.click();
    resetMatchState();
    matchOverModal.classList.add('hidden');
  });

  function resetMatchState() {
    // Reset round/HP
    state.hp = { player: 100, computer: 100 };
    state.round = 1;
    roundCounterEl.textContent = 'ROUND 1';
    
    // Clear display visual cards
    playerFighter.className = 'fighter';
    computerFighter.className = 'fighter';
    playerVisual.textContent = '🎮';
    computerVisual.textContent = '🤖';
    playerChoiceName.textContent = '-';
    computerChoiceName.textContent = '-';
    
    resultBadgeContainer.classList.add('hidden');
    versusIndicator.classList.remove('hidden');
    versusIndicator.textContent = 'FIGHT';
    
    // If not duel, reset points
    if (state.settings.mode === 'classic') {
      state.scores = { player: 0, computer: 0 };
      updateScoresUI();
    }

    updateHpBarsUI();
    applyBossProfile();
    toggleInputControls(false);
  }

  function checkAchievements() {
    let unlockedAny = false;
    state.achievements.forEach(ach => {
      if (!ach.unlocked && ach.check(state.stats)) {
        ach.unlocked = true;
        unlockedAny = true;
        sounds.unlock();
        announceToScreenReader(`Challenge Unlocked: ${ach.title}. ${ach.desc}`);
        triggerAchievementBanner(ach);
      }
    });

    if (unlockedAny) {
      renderAchievements();
    }
  }

  function triggerAchievementBanner(ach) {
    const banner = document.createElement('div');
    banner.style.position = 'fixed';
    banner.style.bottom = '2rem';
    banner.style.right = '2rem';
    banner.style.background = 'rgba(15, 23, 42, 0.9)';
    banner.style.border = '2px solid var(--accent-secondary)';
    banner.style.boxShadow = 'var(--neon-glow-secondary)';
    banner.style.padding = '1rem 1.5rem';
    banner.style.borderRadius = '16px';
    banner.style.display = 'flex';
    banner.style.alignItems = 'center';
    banner.style.gap = '1rem';
    banner.style.zIndex = '1000';
    banner.style.fontFamily = 'var(--font-body)';
    banner.style.animation = 'modalIn 0.4s cubic-bezier(0.175, 0.885, 0.32, 1.275)';
    banner.innerHTML = `
      <span style="font-size: 2rem;">🏆</span>
      <div>
        <div style="font-weight: 800; font-size: 0.85rem; letter-spacing: 1px; color: var(--accent-secondary); font-family: var(--font-display);">CHALLENGE UNLOCKED</div>
        <div style="font-weight: 700; color: #fff; font-size: 0.95rem;">${ach.title}</div>
        <div style="font-size: 0.75rem; color: var(--text-secondary);">${ach.desc}</div>
      </div>
    `;
    document.body.appendChild(banner);
    setTimeout(() => {
      banner.style.opacity = '0';
      banner.style.transition = 'opacity 0.5s ease';
      setTimeout(() => banner.remove(), 500);
    }, 4000);
  }

  function toggleInputControls(disabled) {
    choiceButtons.forEach(btn => {
      btn.disabled = disabled;
    });
  }

  // --- Themes System ---
  function applyTheme(themeName) {
    body.className = `theme-${themeName}`;
    state.settings.theme = themeName;
    saveToLocalStorage();
    
    const ambientGlow = document.getElementById('ambient-glow');
    if (themeName === 'cyberpunk') {
      ambientGlow.style.background = 'radial-gradient(circle, rgba(255, 0, 127, 0.09) 0%, transparent 70%)';
    } else if (themeName === 'matrix') {
      ambientGlow.style.background = 'radial-gradient(circle, rgba(0, 255, 85, 0.09) 0%, transparent 70%)';
    } else if (themeName === 'velvet') {
      ambientGlow.style.background = 'radial-gradient(circle, rgba(189, 147, 249, 0.09) 0%, transparent 70%)';
    } else if (themeName === 'classic') {
      ambientGlow.style.background = 'radial-gradient(circle, rgba(255, 255, 255, 0.05) 0%, transparent 70%)';
    }
  }

  themeSelect.addEventListener('change', (e) => {
    applyTheme(e.target.value);
    sounds.click();
  });

  // --- Game Mode Selector ---
  modeSelect.addEventListener('change', (e) => {
    state.settings.mode = e.target.value;
    sounds.click();
    saveToLocalStorage();
    logCombatEvent(`Switched rules format to: ${e.target.value === 'duel' ? 'HP Duel Mode' : 'Classic Mode'}.`, 'info');
    resetMatchState();
  });

  // --- Boss Selector ---
  bossSelect.addEventListener('change', (e) => {
    state.settings.boss = e.target.value;
    sounds.click();
    saveToLocalStorage();
    resetMatchState();
  });

  // --- Sound Toggle ---
  soundToggle.addEventListener('click', () => {
    state.settings.sound = !state.settings.sound;
    soundToggle.setAttribute('aria-pressed', state.settings.sound);
    if (state.settings.sound) {
      soundOnIcon.classList.remove('hidden');
      soundOffIcon.classList.add('hidden');
      sounds.click();
      announceToScreenReader('Sound effects enabled');
    } else {
      soundOnIcon.classList.add('hidden');
      soundOffIcon.classList.remove('hidden');
      announceToScreenReader('Sound effects muted');
    }
    saveToLocalStorage();
  });

  // --- Reset Confirmation ---
  resetTrigger.addEventListener('click', () => {
    sounds.click();
    resetModal.classList.remove('hidden');
  });

  resetCancel.addEventListener('click', () => {
    sounds.click();
    resetModal.classList.add('hidden');
  });

  resetConfirm.addEventListener('click', () => {
    // Erase everything
    state.scores = { player: 0, computer: 0 };
    state.stats = { played: 0, wins: 0, losses: 0, draws: 0, streak: 0, maxStreak: 0 };
    state.playerHistory = [];
    state.achievements.forEach(a => a.unlocked = false);
    
    sounds.lose();
    updateScoresUI();
    updateStatsUI();
    renderAchievements();
    
    // Clear feed
    combatLogEl.innerHTML = '<div class="log-row info">Arena memory wiped. Choose your weapon.</div>';
    
    saveToLocalStorage();
    resetMatchState();
    
    resetModal.classList.add('hidden');
    announceToScreenReader('Game data cleared successfully');
  });

  resetModal.addEventListener('click', (e) => {
    if (e.target === resetModal) resetModal.classList.add('hidden');
  });

  // --- Choice Buttons Event Listeners ---
  choiceButtons.forEach(btn => {
    btn.addEventListener('click', (e) => {
      const choice = e.currentTarget.getAttribute('data-choice');
      playRound(choice);
    });
    btn.addEventListener('mouseenter', () => {
      sounds.hover();
    });
  });

  // --- Keyboard Shortcuts System ---
  window.addEventListener('keydown', (e) => {
    if (!resetModal.classList.contains('hidden') || !matchOverModal.classList.contains('hidden')) return;
    
    const isPlaying = Array.from(choiceButtons).some(btn => btn.disabled);
    if (isPlaying) return;

    const key = e.key.toLowerCase();
    if (key === 'r') {
      sounds.click();
      playRound('rock');
    } else if (key === 'p') {
      sounds.click();
      playRound('paper');
    } else if (key === 's') {
      sounds.click();
      playRound('scissors');
    } else if (e.code === 'Space') {
      e.preventDefault();
      sounds.click();
      resetModal.classList.remove('hidden');
    }
  });

  // --- App Initialization ---
  loadFromLocalStorage();
  
  // Apply saved settings
  themeSelect.value = state.settings.theme;
  applyTheme(state.settings.theme);
  
  modeSelect.value = state.settings.mode;
  bossSelect.value = state.settings.boss;
  
  if (state.settings.sound) {
    soundOnIcon.classList.remove('hidden');
    soundOffIcon.classList.add('hidden');
  } else {
    soundOnIcon.classList.add('hidden');
    soundOffIcon.classList.remove('hidden');
  }
  
  updateScoresUI();
  updateStatsUI();
  renderAchievements();
  resetMatchState();
});
