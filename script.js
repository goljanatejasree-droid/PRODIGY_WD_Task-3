// --- Socket.io Client Connection Setup ---
let socket = null;
if (typeof io !== 'undefined') {
  const isLocalhost = window.location.hostname === 'localhost' || window.location.hostname === '127.0.0.1';
  const isFileProtocol = window.location.protocol === 'file:';
  
  if (isLocalhost) {
    socket = io();
  } else if (isFileProtocol) {
    socket = io('http://localhost:3000');
  } else {
    // Hosted on static hosting like GitHub Pages - don't attempt connection
    socket = null;
  }
}

// --- Programmatic Winning Combinations Generator ---
function generateWinningCombinations(gridSize, targetLength) {
  const combos = [];
  
  // Horizontal check
  for (let r = 0; r < gridSize; r++) {
    for (let c = 0; c <= gridSize - targetLength; c++) {
      const combo = [];
      for (let i = 0; i < targetLength; i++) {
        combo.push(r * gridSize + (c + i));
      }
      combos.push(combo);
    }
  }
  
  // Vertical check
  for (let c = 0; c < gridSize; c++) {
    for (let r = 0; r <= gridSize - targetLength; r++) {
      const combo = [];
      for (let i = 0; i < targetLength; i++) {
        combo.push((r + i) * gridSize + c);
      }
      combos.push(combo);
    }
  }
  
  // Diagonal top-left to bottom-right
  for (let r = 0; r <= gridSize - targetLength; r++) {
    for (let c = 0; c <= gridSize - targetLength; c++) {
      const combo = [];
      for (let i = 0; i < targetLength; i++) {
        combo.push((r + i) * gridSize + (c + i));
      }
      combos.push(combo);
    }
  }
  
  // Diagonal top-right to bottom-left
  for (let r = 0; r <= gridSize - targetLength; r++) {
    for (let c = targetLength - 1; c < gridSize; c++) {
      const combo = [];
      for (let i = 0; i < targetLength; i++) {
        combo.push((r + i) * gridSize + (c - i));
      }
      combos.push(combo);
    }
  }
  
  return combos;
}

// Mock Leaderboard Database
const DEFAULT_LEADERBOARD = [
  { name: "DeepTac (AI)", avatar: "robot", wins: 195, played: 220, winRate: 88 },
  { name: "CoinMaster", avatar: "crown", wins: 95, played: 140, winRate: 68 },
  { name: "GridGuru", avatar: "astronaut", wins: 56, played: 90, winRate: 62 },
  { name: "RookieRival", avatar: "ninja", wins: 22, played: 50, winRate: 44 }
];

// Avatar Icons Map
const AVATAR_ICONS = {
  ninja: 'fa-user-ninja',
  astronaut: 'fa-user-astronaut',
  secret: 'fa-user-secret',
  robot: 'fa-robot',
  crown: 'fa-crown',
  ghost: 'fa-ghost'
};

// Simulated Opponents Pool
const ONLINE_OPPONENTS = [
  { name: 'AlphaRival', avatar: 'ninja' },
  { name: 'ByteMaster', avatar: 'robot' },
  { name: 'NovaAstral', avatar: 'astronaut' },
  { name: 'ShadowPawn', avatar: 'ghost' },
  { name: 'CrownSovereign', avatar: 'crown' }
];

// Bot Chat Responses Pool
const BOT_GREETINGS = [
  "GL HF!", "Hey! Ready for a good match?", "Hi, good luck!", "Let's see who claims gold!"
];
const BOT_MIDGAME = [
  "Nice play!", "Agh, you're blocking my path.", "Clever move.", "Ooh, tight grid here.", "Whoa, close one."
];
const BOT_REACT_USER_CHAT = [
  "Haha thanks!", "Gg indeed", "Oh man, stressful!", "You play well."
];

// --- Web Audio Synthesizer ---
let audioCtx = null;
let soundEnabled = true;

function initAudio() {
  if (!audioCtx) {
    audioCtx = new (window.AudioContext || window.webkitAudioContext)();
  }
  if (audioCtx.state === 'suspended') {
    audioCtx.resume();
  }
}

function playClickSound() {
  if (!soundEnabled) return;
  try {
    initAudio();
    const osc = audioCtx.createOscillator();
    const gain = audioCtx.createGain();
    osc.connect(gain);
    gain.connect(audioCtx.destination);
    
    osc.type = 'sine';
    osc.frequency.setValueAtTime(480, audioCtx.currentTime);
    osc.frequency.exponentialRampToValueAtTime(150, audioCtx.currentTime + 0.08);
    
    gain.gain.setValueAtTime(0.12, audioCtx.currentTime);
    gain.gain.linearRampToValueAtTime(0.01, audioCtx.currentTime + 0.08);
    
    osc.start();
    osc.stop(audioCtx.currentTime + 0.08);
  } catch (err) {
    console.error(err);
  }
}

function playWinSound() {
  if (!soundEnabled) return;
  try {
    initAudio();
    const notes = [261.63, 329.63, 392.00, 523.25]; // C Major Chord
    const now = audioCtx.currentTime;
    
    notes.forEach((freq, idx) => {
      const osc = audioCtx.createOscillator();
      const gain = audioCtx.createGain();
      osc.connect(gain);
      gain.connect(audioCtx.destination);
      
      osc.type = 'triangle';
      osc.frequency.setValueAtTime(freq, now + idx * 0.1);
      
      gain.gain.setValueAtTime(0, now + idx * 0.1);
      gain.gain.linearRampToValueAtTime(0.15, now + idx * 0.1 + 0.04);
      gain.gain.exponentialRampToValueAtTime(0.01, now + idx * 0.1 + 0.26);
      
      osc.start(now + idx * 0.1);
      osc.stop(now + idx * 0.1 + 0.3);
    });
  } catch (err) {
    console.error(err);
  }
}

function playDrawSound() {
  if (!soundEnabled) return;
  try {
    initAudio();
    const now = audioCtx.currentTime;
    const osc1 = audioCtx.createOscillator();
    const osc2 = audioCtx.createOscillator();
    const gain = audioCtx.createGain();
    
    osc1.connect(gain);
    osc2.connect(gain);
    gain.connect(audioCtx.destination);
    
    osc1.type = 'sawtooth';
    osc2.type = 'triangle';
    
    osc1.frequency.setValueAtTime(220, now);
    osc1.frequency.linearRampToValueAtTime(140, now + 0.35);
    
    osc2.frequency.setValueAtTime(165, now);
    osc2.frequency.linearRampToValueAtTime(110, now + 0.35);
    
    gain.gain.setValueAtTime(0.08, now);
    gain.gain.exponentialRampToValueAtTime(0.01, now + 0.35);
    
    osc1.start();
    osc1.stop(now + 0.35);
    osc2.start();
    osc2.stop(now + 0.35);
  } catch (err) {
    console.error(err);
  }
}

// --- Canvas Confetti ---
const canvas = document.getElementById('confetti-canvas');
const ctx = canvas.getContext('2d');
let particles = [];
let confettiId = null;

function resizeCanvas() {
  canvas.width = window.innerWidth;
  canvas.height = window.innerHeight;
}
window.addEventListener('resize', resizeCanvas);
resizeCanvas();

class ConfettiParticle {
  constructor(x, y, angle, spread) {
    this.x = x;
    this.y = y;
    const velocity = Math.random() * 14 + 11;
    const radAngle = (angle + (Math.random() * spread - spread / 2)) * Math.PI / 180;
    
    this.speedX = Math.cos(radAngle) * velocity;
    this.speedY = Math.sin(radAngle) * velocity;
    this.size = Math.random() * 7 + 6;
    
    const colors = ['#ffd700', '#ff3c6d', '#00ecff', '#e0e0e0', '#7c00ff', '#00ff66'];
    this.color = colors[Math.floor(Math.random() * colors.length)];
    this.rotation = Math.random() * 360;
    this.rotationSpeed = Math.random() * 6 - 3;
    this.gravity = 0.35;
    this.drag = 0.975;
  }
  
  update() {
    this.speedX *= this.drag;
    this.speedY *= this.drag;
    this.speedY += this.gravity;
    this.x += this.speedX;
    this.y += this.speedY;
    this.rotation += this.rotationSpeed;
  }
  
  draw() {
    ctx.save();
    ctx.translate(this.x, this.y);
    ctx.rotate((this.rotation * Math.PI) / 180);
    ctx.fillStyle = this.color;
    ctx.fillRect(-this.size / 2, -this.size / 2, this.size, this.size);
    ctx.restore();
  }
}

function triggerConfetti() {
  cancelAnimationFrame(confettiId);
  particles = [];
  const Y = canvas.height;
  for (let i = 0; i < 80; i++) particles.push(new ConfettiParticle(0, Y, -40, 25));
  for (let i = 0; i < 80; i++) particles.push(new ConfettiParticle(canvas.width, Y, -140, 25));
  animateConfetti();
}

function animateConfetti() {
  ctx.clearRect(0, 0, canvas.width, canvas.height);
  particles.forEach(p => {
    p.update();
    p.draw();
  });
  particles = particles.filter(p => p.y < canvas.height + 20 && p.x > -20 && p.x < canvas.width + 20);
  if (particles.length > 0) {
    confettiId = requestAnimationFrame(animateConfetti);
  } else {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
  }
}

// --- Dynamic Heuristic & Move Deciders (Shared) ---
let board = [];
let boardSize = 3;
let targetLength = 3;
let winningCombinations = [];

function checkWinner(boardState, player) {
  for (let combo of winningCombinations) {
    const isWin = combo.every(idx => boardState[idx] === player);
    if (isWin) return combo;
  }
  return null;
}

function checkBoardDraw(boardState) {
  return boardState.every(cell => cell !== '');
}

// Heuristic lines checks for max depth cutoffs
function computeBoardHeuristicScoring(tempBoard) {
  let score = 0;
  for (let combo of winningCombinations) {
    const marks = combo.map(i => tempBoard[i]);
    const xCount = marks.filter(m => m === 'X').length;
    const oCount = marks.filter(m => m === 'O').length;
    
    if (oCount > 0 && xCount === 0) {
      score += Math.pow(3, oCount - 1);
    } else if (xCount > 0 && oCount === 0) {
      score -= Math.pow(3, xCount - 1);
    }
  }
  return score;
}

// Alpha-Beta Minimax Evaluator
function runMinimaxAlgorithm(tempBoard, depth, isMax, alpha, beta, maxDepth) {
  const winO = checkWinner(tempBoard, 'O');
  if (winO) return 10 - depth;

  const winX = checkWinner(tempBoard, 'X');
  if (winX) return depth - 10;

  if (checkBoardDraw(tempBoard)) return 0;

  if (depth >= maxDepth) {
    return computeBoardHeuristicScoring(tempBoard);
  }

  if (isMax) {
    let value = -Infinity;
    for (let i = 0; i < tempBoard.length; i++) {
      if (tempBoard[i] === '') {
        tempBoard[i] = 'O';
        value = Math.max(value, runMinimaxAlgorithm(tempBoard, depth + 1, false, alpha, beta, maxDepth));
        tempBoard[i] = '';
        alpha = Math.max(alpha, value);
        if (alpha >= beta) break;
      }
    }
    return value;
  } else {
    let value = Infinity;
    for (let i = 0; i < tempBoard.length; i++) {
      if (tempBoard[i] === '') {
        tempBoard[i] = 'X';
        value = Math.min(value, runMinimaxAlgorithm(tempBoard, depth + 1, true, alpha, beta, maxDepth));
        tempBoard[i] = '';
        beta = Math.min(beta, value);
        if (alpha >= beta) break;
      }
    }
    return value;
  }
}

// AI Smart Move calculators
function calculateHardMove() {
  let bestVal = -Infinity;
  let bestMove = -1;

  for (let i = 0; i < board.length; i++) {
    if (board[i] === '') {
      board[i] = 'O';
      // Search limits: 3 plies for 4x4 or 5x5 configurations, 9 plies for 3x3
      const maxDepth = boardSize >= 4 ? 3 : 9;
      let moveVal = runMinimaxAlgorithm(board, 0, false, -Infinity, Infinity, maxDepth);
      board[i] = '';

      if (moveVal > bestVal) {
        bestVal = moveVal;
        bestMove = i;
      }
    }
  }
  return bestMove;
}

function calculateEasyMove() {
  const empty = [];
  board.forEach((val, idx) => {
    if (val === '') empty.push(idx);
  });
  if (empty.length === 0) return -1;

  // 35% chance bot attempts a check to win or block
  if (Math.random() < 0.35) {
    for (let combo of winningCombinations) {
      const marks = combo.map(i => board[i]);
      const oCount = marks.filter(m => m === 'O').length;
      const emptyCount = marks.filter(m => m === '').length;
      if (oCount === targetLength - 1 && emptyCount === 1) {
        return combo.find(i => board[i] === '');
      }
    }
    for (let combo of winningCombinations) {
      const marks = combo.map(i => board[i]);
      const xCount = marks.filter(m => m === 'X').length;
      const emptyCount = marks.filter(m => m === '').length;
      if (xCount === targetLength - 1 && emptyCount === 1) {
        return combo.find(i => board[i] === '');
      }
    }
  }

  return empty[Math.floor(Math.random() * empty.length)];
}

// --- PAGE ROUTING SYSTEM ---
document.addEventListener('DOMContentLoaded', () => {
  if (document.getElementById('dashboard-screen')) {
    initDashboard();
  } else if (document.getElementById('arena-screen')) {
    initArena();
  }
});

// ===================================================
// ================= DASHBOARD PAGE ==================
// ===================================================
function initDashboard() {
  let profile = { name: 'Challenger', avatar: 'ninja', played: 0, wins: 0, losses: 0, draws: 0 };

  // DOM Elements
  const themeBtn = document.getElementById('theme-toggle-btn');
  const soundBtn = document.getElementById('sound-toggle-btn');
  const usernameInput = document.getElementById('username-input');
  const avatarBtns = document.querySelectorAll('.avatar-btn');
  const saveProfileBtn = document.getElementById('save-profile-btn');
  const editProfileBtn = document.getElementById('edit-profile-btn');
  const profileSetupView = document.getElementById('profile-setup-view');
  const profileStatsView = document.getElementById('profile-stats-view');
  const userDisplayAvatar = document.getElementById('user-display-avatar');
  const userDisplayName = document.getElementById('user-display-name');
  const statPlayed = document.getElementById('stat-played');
  const statWins = document.getElementById('stat-wins');
  const statLosses = document.getElementById('stat-losses');
  const statDraws = document.getElementById('stat-draws');
  const leaderboardBody = document.getElementById('leaderboard-body');
  const enterArenaBtn = document.getElementById('enter-arena-btn');

  // Load Settings
  const savedTheme = localStorage.getItem('nexus_theme') || 'dark';
  document.documentElement.setAttribute('data-theme', savedTheme);
  updateThemeUI(savedTheme);

  const savedSound = localStorage.getItem('nexus_sound');
  if (savedSound !== null) soundEnabled = savedSound === 'true';
  updateSoundUI();

  const savedProfile = localStorage.getItem('nexus_profile');
  if (savedProfile) {
    try {
      profile = JSON.parse(savedProfile);
      renderProfileStats();
    } catch(e) { console.warn(e); }
  } else {
    toggleProfileSetup(true);
  }

  // Register and request leaderboard if server is running
  if (socket) {
    socket.on('leaderboard_update', (serverLeaderboard) => {
      renderLeaderboard(serverLeaderboard);
    });
    if (socket.connected) {
      socket.emit('register_profile', profile);
    } else {
      socket.on('connect', () => {
        socket.emit('register_profile', profile);
      });
    }
    socket.emit('get_leaderboard');
  } else {
    renderLeaderboard();
  }

  // Profile Form helpers
  function toggleProfileSetup(showForm) {
    if (showForm) {
      profileSetupView.style.display = 'flex';
      profileStatsView.style.display = 'none';
      usernameInput.value = profile.name;
      avatarBtns.forEach(btn => {
        btn.classList.toggle('active', btn.dataset.avatar === profile.avatar);
      });
    } else {
      profileSetupView.style.display = 'none';
      profileStatsView.style.display = 'flex';
    }
  }

  function renderProfileStats() {
    toggleProfileSetup(false);
    userDisplayName.textContent = profile.name;
    userDisplayAvatar.innerHTML = `<i class="fas ${AVATAR_ICONS[profile.avatar]}"></i>`;
    statPlayed.textContent = profile.played;
    statWins.textContent = profile.wins;
    statLosses.textContent = profile.losses;
    statDraws.textContent = profile.draws;
  }

  function renderLeaderboard(customList = null) {
    const entries = [];
    if (customList) {
      customList.forEach(item => entries.push({ ...item }));
    } else {
      DEFAULT_LEADERBOARD.forEach(item => entries.push({ ...item }));
      const userRate = profile.played > 0 ? Math.round((profile.wins / profile.played) * 100) : 0;
      const userExistsInDefault = entries.some(e => e.name === profile.name);
      if (!userExistsInDefault) {
        entries.push({
          name: profile.name + " (You)",
          avatar: profile.avatar,
          wins: profile.wins,
          played: profile.played,
          winRate: userRate,
          isUser: true
        });
      }
    }
    entries.sort((a, b) => (b.winRate || 0) - (a.winRate || 0) || (b.wins || 0) - (a.wins || 0));

    leaderboardBody.innerHTML = '';
    entries.forEach((entry, idx) => {
      const isUserRow = entry.isUser || entry.name === profile.name || entry.name === (profile.name + " (You)");
      const isUserClass = isUserRow ? 'class="user-row"' : '';
      const avatarIconClass = AVATAR_ICONS[entry.avatar] || 'fa-user-ninja';
      let rankCell = idx < 3 ? `<span class="rank-badge rank-${idx+1}">${idx+1}</span>` : idx + 1;
      
      leaderboardBody.innerHTML += `
        <tr ${isUserClass}>
          <td>${rankCell}</td>
          <td>
            <div class="lead-player-cell">
              <i class="fas ${avatarIconClass}"></i>
              <span>${entry.name}${isUserRow && !entry.name.includes('(You)') ? ' (You)' : ''}</span>
            </div>
          </td>
          <td>${entry.winRate || 0}%</td>
          <td>${entry.played || 0}</td>
        </tr>
      `;
    });
  }

  // Bind Events
  avatarBtns.forEach(btn => {
    btn.addEventListener('click', () => {
      playClickSound();
      avatarBtns.forEach(b => b.classList.remove('active'));
      btn.classList.add('active');
    });
  });

  saveProfileBtn.addEventListener('click', () => {
    const inputVal = usernameInput.value.trim();
    if (inputVal === '') return;
    profile.name = inputVal;
    const activeAvatarBtn = document.querySelector('.avatar-btn.active');
    profile.avatar = activeAvatarBtn ? activeAvatarBtn.dataset.avatar : 'ninja';
    playClickSound();
    localStorage.setItem('nexus_profile', JSON.stringify(profile));
    renderProfileStats();
    if (socket && socket.connected) {
      socket.emit('register_profile', profile);
    } else {
      renderLeaderboard();
    }
  });

  editProfileBtn.addEventListener('click', () => {
    playClickSound();
    toggleProfileSetup(true);
  });

  if (enterArenaBtn) {
    enterArenaBtn.addEventListener('click', () => {
      playClickSound();
      window.location.href = 'game.html';
    });
  }

  function updateThemeUI(theme) {
    const icon = themeBtn.querySelector('i');
    icon.className = theme === 'dark' ? 'fas fa-moon' : 'fas fa-sun';
  }

  function updateSoundUI() {
    const icon = soundBtn.querySelector('i');
    icon.className = soundEnabled ? 'fas fa-volume-up' : 'fas fa-volume-mute';
  }

  soundBtn.addEventListener('click', () => {
    soundEnabled = !soundEnabled;
    localStorage.setItem('nexus_sound', soundEnabled);
    updateSoundUI();
    if (soundEnabled) playClickSound();
  });

  themeBtn.addEventListener('click', () => {
    const curr = document.documentElement.getAttribute('data-theme');
    const target = curr === 'dark' ? 'light' : 'dark';
    document.documentElement.setAttribute('data-theme', target);
    localStorage.setItem('nexus_theme', target);
    updateThemeUI(target);
    playClickSound();
  });
}
// ===================================================
// ==================== ARENA PAGE ===================
// ===================================================
function initArena() {
  let profile = { name: 'Challenger', avatar: 'ninja', played: 0, wins: 0, losses: 0, draws: 0 };
  let activeGame = 'classic';
  let activeOpponentMode = 'pvp-local';
  let activeAIDifficulty = 'easy';
  let activeSkin = 'classic';
  let opponentName = 'AI Opponent';
  let matchmakingTimeout = null;
  
  let player1Name = 'Player 1';
  let player2Name = 'Player 2';
  let gameScores = { x: 0, o: 0, draws: 0 };
  let chatbotTyping = false;
  let isRealOnline = false;
  let onlineRoomId = null;
  let onlineUserSymbol = null;

  // DOM Elements - Views
  const setupView = document.getElementById('arena-setup-view');
  const playView = document.getElementById('arena-play-view');

  // DOM Elements - Selectors
  const gameCards = document.querySelectorAll('.game-card');
  const matchModeBtns = document.querySelectorAll('.match-mode-btn');
  const skinBtns = document.querySelectorAll('.skin-btn');
  const startMatchBtn = document.getElementById('start-match-btn');
  const p1NameInput = document.getElementById('p1-name-input');
  const p2NameInput = document.getElementById('p2-name-input');
  const aiDiffBtns = document.querySelectorAll('.ai-diff-btn');
  const exitMatchBtn = document.getElementById('exit-match-btn');
  const backToDashBtn = document.getElementById('back-to-dash-btn');

  // Matchmaking DOM elements
  const matchmakingModal = document.getElementById('matchmaking-modal');
  const cancelMatchmakingBtn = document.getElementById('cancel-matchmaking-btn');
  const searchPlayerName = document.getElementById('search-player-name');
  const searchPlayerAvatar = document.getElementById('search-player-avatar');
  const searchOpponentName = document.getElementById('search-opponent-name');
  const searchOpponentAvatar = document.getElementById('search-opponent-avatar');
  const searchOpponentSpinner = document.querySelector('.searching-spinner-ring');
  const matchmakingStatusText = document.getElementById('matchmaking-status-text');

  // DOM Elements - Play elements
  const arenaGameTitle = document.getElementById('arena-game-title');
  const arenaModeBadge = document.getElementById('arena-mode-badge');
  const arenaSoundBtn = document.getElementById('arena-sound-toggle-btn');
  const turnDot = document.getElementById('turn-dot');
  const turnText = document.getElementById('turn-text');
  const gameBoard = document.getElementById('game-board');
  const winLinePath = document.getElementById('winning-line');
  const arenaNameX = document.getElementById('arena-name-x');
  const arenaNameO = document.getElementById('arena-name-o');
  const arenaScoreX = document.getElementById('arena-score-x');
  const arenaScoreO = document.getElementById('arena-score-o');
  const arenaScoreDraws = document.getElementById('arena-score-draws');
  const cardX = document.getElementById('score-card-x');
  const cardO = document.getElementById('score-card-o');
  const resetBtn = document.getElementById('reset-board-btn');
  const clearScoresBtn = document.getElementById('clear-scores-btn');
  const evalBarFill = document.getElementById('eval-bar-fill');
  const evalValueText = document.getElementById('eval-value');
  const insightMoveText = document.getElementById('insight-move-text');
  const highlightHintBtn = document.getElementById('highlight-hint-btn');
  const lobbyChatPanel = document.getElementById('lobby-chat-panel');
  const chatLogsContainer = document.getElementById('chat-logs-container');
  const chatInput = document.getElementById('chat-input');
  const chatSendBtn = document.getElementById('chat-send-btn');
  const quickReplyBtns = document.querySelectorAll('.quick-reply-btn');
  const resultModal = document.getElementById('result-modal');
  const modalTitle = document.getElementById('modal-title');
  const modalMessage = document.getElementById('modal-message');
  const modalIconWinner = document.getElementById('modal-icon-winner');
  const modalIconDraw = document.getElementById('modal-icon-draw');
  const modalNewGameBtn = document.getElementById('modal-new-game-btn');
  const modalDashBtn = document.getElementById('modal-dash-btn');

  // Load state details
  const savedTheme = localStorage.getItem('nexus_theme') || 'dark';
  document.documentElement.setAttribute('data-theme', savedTheme);
  
  const savedSound = localStorage.getItem('nexus_sound');
  if (savedSound !== null) soundEnabled = savedSound === 'true';
  arenaSoundBtn.querySelector('i').className = soundEnabled ? 'fas fa-volume-up' : 'fas fa-volume-mute';

  const savedProfile = localStorage.getItem('nexus_profile');
  if (savedProfile) {
    try { profile = JSON.parse(savedProfile); } catch(e) {}
  }

  // Bind Selector Events
  gameCards.forEach(card => {
    card.addEventListener('click', () => {
      playClickSound();
      gameCards.forEach(c => c.classList.remove('active'));
      card.classList.add('active');
      activeGame = card.dataset.game;
    });
  });

  matchModeBtns.forEach(btn => {
    btn.addEventListener('click', () => {
      playClickSound();
      matchModeBtns.forEach(b => b.classList.remove('active'));
      btn.classList.add('active');
      activeOpponentMode = btn.dataset.matchmode;

      document.getElementById('config-pvp-local').classList.toggle('active', activeOpponentMode === 'pvp-local');
      document.getElementById('config-pvp-online').classList.toggle('active', activeOpponentMode === 'pvp-online');
      document.getElementById('config-ai').classList.toggle('active', activeOpponentMode === 'ai');
    });
  });

  skinBtns.forEach(btn => {
    btn.addEventListener('click', () => {
      playClickSound();
      skinBtns.forEach(b => b.classList.remove('active'));
      btn.classList.add('active');
      activeSkin = btn.dataset.skin;
    });
  });

  aiDiffBtns.forEach(btn => {
    btn.addEventListener('click', () => {
      playClickSound();
      aiDiffBtns.forEach(b => b.classList.remove('active'));
      btn.classList.add('active');
      activeAIDifficulty = btn.dataset.difficulty;
    });
  });

  // Launch Action
  startMatchBtn.addEventListener('click', () => {
    playClickSound();
    if (activeOpponentMode === 'pvp-online') {
      if (socket && socket.connected) {
        searchPlayerName.textContent = profile.name || 'You';
        searchPlayerAvatar.innerHTML = `<i class="fas ${AVATAR_ICONS[profile.avatar]}"></i>`;
        searchOpponentSpinner.style.display = 'block';
        searchOpponentAvatar.style.display = 'none';
        searchOpponentName.textContent = 'Searching...';
        matchmakingStatusText.textContent = 'Queueing on server for real opponent...';
        matchmakingModal.classList.add('show');

        // Emit queue event to server
        socket.emit('join_matchmaking', { profile, gameVariation: activeGame });

        // Listen for match_found
        socket.off('match_found');
        socket.on('match_found', ({ roomId, symbol, opponentName: oppName, opponentAvatar: oppAvatar }) => {
          matchmakingStatusText.textContent = `Matched! Connecting with ${oppName}...`;
          opponentName = oppName;

          searchOpponentSpinner.style.display = 'none';
          searchOpponentAvatar.style.display = 'inline-flex';
          searchOpponentAvatar.innerHTML = `<i class="fas ${AVATAR_ICONS[oppAvatar]}"></i>`;
          searchOpponentName.textContent = oppName;
          playWinSound();

          setTimeout(() => {
            matchmakingModal.classList.remove('show');
            launchArenaMatch(symbol, oppName, oppAvatar, roomId);
          }, 1800);
        });

      } else {
        // Fallback to simulated matchmaking
        searchPlayerName.textContent = profile.name || 'You';
        searchPlayerAvatar.innerHTML = `<i class="fas ${AVATAR_ICONS[profile.avatar]}"></i>`;
        searchOpponentSpinner.style.display = 'block';
        searchOpponentAvatar.style.display = 'none';
        searchOpponentName.textContent = 'Searching...';
        matchmakingStatusText.textContent = 'Searching for active competitors (Simulated)...';
        matchmakingModal.classList.add('show');

        matchmakingTimeout = setTimeout(() => {
          matchmakingStatusText.textContent = 'Opponent found! Connecting...';
          const opp = ONLINE_OPPONENTS[Math.floor(Math.random() * ONLINE_OPPONENTS.length)];
          opponentName = opp.name;

          searchOpponentSpinner.style.display = 'none';
          searchOpponentAvatar.style.display = 'inline-flex';
          searchOpponentAvatar.innerHTML = `<i class="fas ${AVATAR_ICONS[opp.avatar]}"></i>`;
          searchOpponentName.textContent = opp.name;
          playWinSound();

          matchmakingTimeout = setTimeout(() => {
            matchmakingModal.classList.remove('show');
            launchArenaMatch('X', opp.name, opp.avatar, null);
          }, 1600);
        }, 2200);
      }

    } else {
      launchArenaMatch(null, null, null, null);
    }
  });

  cancelMatchmakingBtn.addEventListener('click', () => {
    playClickSound();
    if (socket && socket.connected) {
      socket.emit('leave_matchmaking');
    }
    clearTimeout(matchmakingTimeout);
    matchmakingModal.classList.remove('show');
  });

  // Launch the match into the active play view
  function launchArenaMatch(symbol, oppNameVal, oppAvatarVal, roomIdVal) {
    isRealOnline = activeOpponentMode === 'pvp-online' && roomIdVal && socket;
    onlineRoomId = roomIdVal;
    onlineUserSymbol = symbol;

    // Set data-skin attribute on root for variables morphing
    document.documentElement.setAttribute('data-skin', activeSkin);

    // Load scores for this specific game card
    let scoresFull = { classic: { x: 0, o: 0, draws: 0 }, coins: { x: 0, o: 0, draws: 0 }, quantum: { x: 0, o: 0, draws: 0 } };
    const savedScores = localStorage.getItem('nexus_scores_v2');
    if (savedScores) {
      try {
        scoresFull = JSON.parse(savedScores);
        gameScores = scoresFull[activeGame] || { x: 0, o: 0, draws: 0 };
      } catch(e) {}
    } else {
      gameScores = { x: 0, o: 0, draws: 0 };
    }

    // Grid Board Settings & Titles morphing
    if (activeGame === 'classic') {
      boardSize = 3;
      targetLength = 3;
      arenaGameTitle.textContent = activeSkin === 'coins' ? 'COIN CLASH TTT (3x3)' : 'CLASSIC TIC-TAC-TOE (3x3)';
    } else if (activeGame === 'coins') {
      boardSize = 4;
      targetLength = 4;
      arenaGameTitle.textContent = activeSkin === 'coins' ? 'QUANTUM COINS TTT (4x4)' : 'QUANTUM TIC-TAC-TOE (4x4)';
    } else if (activeGame === 'quantum') {
      boardSize = 5;
      targetLength = 4;
      arenaGameTitle.textContent = activeSkin === 'coins' ? 'COSMIC COINS TTT (5x5)' : 'COSMIC TIC-TAC-TOE (5x5)';
    }
    winningCombinations = generateWinningCombinations(boardSize, targetLength);

    // Setup Names
    if (activeOpponentMode === 'pvp-local') {
      player1Name = p1NameInput.value.trim() || 'Player 1';
      player2Name = p2NameInput.value.trim() || 'Player 2';
      arenaModeBadge.textContent = 'Local PvP';
      lobbyChatPanel.style.display = 'none';
    } else if (activeOpponentMode === 'pvp-online') {
      player1Name = symbol === 'X' ? (profile.name || 'You') : oppNameVal;
      player2Name = symbol === 'O' ? (profile.name || 'You') : oppNameVal;
      arenaModeBadge.textContent = isRealOnline ? 'Online PvP' : 'Online (Simulated)';
      lobbyChatPanel.style.display = 'flex';
      initializeChatSession(oppNameVal);
    } else {
      player1Name = profile.name || 'You';
      player2Name = activeAIDifficulty === 'hard' ? 'DeepTac (AI)' : 'EasyBot (AI)';
      arenaModeBadge.textContent = `VS AI (${activeAIDifficulty})`;
      lobbyChatPanel.style.display = 'none';
    }

    // Set Scoreboard Symbols (X/O vs Coins)
    const arenaSymbolX = document.getElementById('arena-symbol-x');
    const arenaSymbolO = document.getElementById('arena-symbol-o');
    if (activeSkin === 'coins') {
      arenaSymbolX.innerHTML = `<div class="coin-marker coin-gold" style="width:26px; height:26px;"></div>`;
      arenaSymbolO.innerHTML = `<div class="coin-marker coin-silver" style="width:26px; height:26px;"></div>`;
    } else {
      arenaSymbolX.innerHTML = 'X';
      arenaSymbolX.className = 'score-symbol marker-x';
      arenaSymbolO.innerHTML = 'O';
      arenaSymbolO.className = 'score-symbol marker-o';
    }

    arenaNameX.textContent = player1Name;
    arenaNameO.textContent = player2Name;
    renderScores();

    // Socket listeners for online PvP
    if (isRealOnline) {
      socket.emit('join_room', { roomId: onlineRoomId });
      
      socket.off('opponent_move');
      socket.on('opponent_move', ({ index, symbol: sym }) => {
        if (currentPlayer !== onlineUserSymbol) {
          placePlayerMarker(index, sym);
        }
      });

      socket.off('opponent_chat');
      socket.on('opponent_chat', ({ message, senderName }) => {
        addChatMessage(senderName, message, 'opp');
      });

      socket.off('opponent_reset');
      socket.on('opponent_reset', () => {
        addChatMessage('System', 'Opponent reset the board', 'system');
        resetArenaMatchLocal();
      });

      socket.off('opponent_disconnected');
      socket.on('opponent_disconnected', () => {
        addChatMessage('System', 'Opponent disconnected from the match.', 'system');
        gameActive = false;
        alert('Your opponent has disconnected. Match ended.');
        exitActiveMatch();
      });
    }

    // Swap Panel Views
    setupView.style.display = 'none';
    playView.style.display = 'block';

    // Create Grid
    createGrid();
    currentPlayer = 'X';
    gameActive = true;
    updateTurnIndicator();
    updateLogicalAnalysis();
  }

  // Create Grid
  function createGrid() {
    gameBoard.className = `board-grid grid-${boardSize}x${boardSize}`;
    gameBoard.innerHTML = '';
    board = Array(boardSize * boardSize).fill('');
    for (let i = 0; i < board.length; i++) {
      gameBoard.innerHTML += `<button class="cell" data-index="${i}" id="cell-${i}"></button>`;
    }

    const cells = gameBoard.querySelectorAll('.cell');
    cells.forEach(cell => {
      cell.addEventListener('click', (e) => {
        const c = e.target.closest('.cell');
        const idx = parseInt(c.dataset.index);
        
        if (board[idx] !== '' || !gameActive) return;
        
        if (isRealOnline) {
          if (currentPlayer !== onlineUserSymbol) return;
          cells.forEach(item => item.classList.remove('cell-hint'));
          placePlayerMarker(idx, currentPlayer);
          socket.emit('play_move', { roomId: onlineRoomId, index: idx, symbol: onlineUserSymbol });
        } else {
          if (currentPlayer === 'O' && activeOpponentMode !== 'pvp-local') return;
          cells.forEach(item => item.classList.remove('cell-hint'));
          placePlayerMarker(idx, currentPlayer);
        }
      });
    });
  }

  function getMarkerHTML(player) {
    if (activeSkin === 'coins') {
      const coinClass = player === 'X' ? 'coin-gold' : 'coin-silver';
      return `<div class="coin-marker ${coinClass}"></div>`;
    } else {
      const symbolClass = player === 'X' ? 'symbol-x' : 'symbol-o';
      if (player === 'X') {
        return `
          <svg class="cell-symbol ${symbolClass}" viewBox="0 0 100 100">
            <line x1="22" y1="22" x2="78" y2="78" />
            <line x1="78" y1="22" x2="22" y2="78" />
          </svg>
        `;
      } else {
        return `
          <svg class="cell-symbol ${symbolClass}" viewBox="0 0 100 100">
            <circle cx="50" cy="50" r="28" />
          </svg>
        `;
      }
    }
  }

  function placePlayerMarker(index, player) {
    board[index] = player;
    const cell = document.getElementById(`cell-${index}`);
    cell.innerHTML = getMarkerHTML(player);
    cell.classList.add('occupied');
    playClickSound();

    const winCombo = checkWinner(board, player);
    if (winCombo) {
      endMatch(player, winCombo);
    } else if (checkBoardDraw(board)) {
      endMatch('Draw');
    } else {
      currentPlayer = player === 'X' ? 'O' : 'X';
      updateTurnIndicator();
      updateLogicalAnalysis();

      if (gameActive && currentPlayer === 'O' && !isRealOnline) {
        if (activeOpponentMode === 'ai') {
          setTimeout(() => {
            const idx = activeAIDifficulty === 'easy' ? calculateEasyMove() : calculateHardMove();
            if (idx !== -1) placePlayerMarker(idx, 'O');
          }, 650);
        } else if (activeOpponentMode === 'pvp-online') {
          setTimeout(() => {
            const idx = Math.random() < 0.2 ? calculateEasyMove() : calculateHardMove();
            if (idx !== -1) {
              placePlayerMarker(idx, 'O');
              triggerOpponentSimulatedChat();
            }
          }, 850 + Math.random() * 500);
        }
      }
    }
  }

  function updateTurnIndicator() {
    if (currentPlayer === 'X') {
      const symLabel = activeSkin === 'coins' ? 'Gold Coin' : 'X';
      turnText.innerHTML = `${player1Name} (${symLabel})'s Turn`;
      turnDot.className = 'indicator-pulse';
      cardX.classList.add('active-turn');
      cardO.classList.remove('active-turn');
    } else {
      const symLabel = activeSkin === 'coins' ? 'Silver Coin' : 'O';
      turnText.innerHTML = `${player2Name} (${symLabel})'s Turn`;
      turnDot.className = 'indicator-pulse turn-o';
      cardO.classList.add('active-turn');
      cardX.classList.remove('active-turn');
    }
  }

  function renderScores() {
    arenaScoreX.textContent = gameScores.x;
    arenaScoreO.textContent = gameScores.o;
    arenaScoreDraws.textContent = gameScores.draws;
  }

  function updateLogicalAnalysis() {
    let recommendedMove = -1;
    let highestVal = currentPlayer === 'X' ? -Infinity : Infinity;

    for (let i = 0; i < board.length; i++) {
      if (board[i] === '') {
        board[i] = currentPlayer;
        const maxD = boardSize >= 4 ? 3 : 9;
        const val = runMinimaxAlgorithm(board, 0, currentPlayer === 'O', -Infinity, Infinity, maxD);
        board[i] = '';

        if (currentPlayer === 'X') {
          if (val > highestVal) {
            highestVal = val;
            recommendedMove = i;
          }
        } else {
          if (val < highestVal) {
            highestVal = val;
            recommendedMove = i;
          }
        }
      }
    }

    const winO = checkWinner(board, 'O');
    const winX = checkWinner(board, 'X');
    let bestScore = 0;
    
    if (winX) bestScore = 10;
    else if (winO) bestScore = -10;
    else {
      const maxD = boardSize >= 4 ? 3 : 9;
      bestScore = runMinimaxAlgorithm(board, 0, false, -Infinity, Infinity, maxD);
    }

    let percentage = 50;
    if (bestScore > 0) percentage = Math.min(95, 50 + (bestScore * 4.5));
    else if (bestScore < 0) percentage = Math.max(5, 50 + (bestScore * 4.5));

    evalBarFill.style.width = `${percentage}%`;
    
    const labelLeft = document.getElementById('eval-label-left');
    const labelRight = document.getElementById('eval-label-right');
    if (activeSkin === 'coins') {
      labelLeft.textContent = 'Gold Adv';
      labelRight.textContent = 'Silver Adv';
    } else {
      labelLeft.textContent = 'X Advantage';
      labelRight.textContent = 'O Advantage';
    }

    evalValueText.textContent = bestScore > 1 ? `${player1Name} Winning` : (bestScore < -1 ? `${player2Name} Winning` : "Balanced / Draw");

    if (recommendedMove !== -1) {
      insightMoveText.textContent = `Strategic recommendation: Select Cell ${recommendedMove + 1}`;
      highlightHintBtn.style.display = 'inline-flex';
      highlightHintBtn.dataset.hintIndex = recommendedMove;
    } else {
      insightMoveText.textContent = "Strategic recommendation: Board Locked";
      highlightHintBtn.style.display = 'none';
    }
  }

  highlightHintBtn.addEventListener('click', () => {
    const hintIdx = parseInt(highlightHintBtn.dataset.hintIndex);
    if (hintIdx !== undefined && hintIdx !== -1) {
      playClickSound();
      const cell = document.getElementById(`cell-${hintIdx}`);
      cell.classList.add('cell-hint');
      setTimeout(() => cell.classList.remove('cell-hint'), 2500);
    }
  });

  function drawWinningStroke(combo) {
    const startIdx = combo[0];
    const endIdx = combo[combo.length - 1];
    const rStart = Math.floor(startIdx / boardSize);
    const colStart = startIdx % boardSize;
    const rEnd = Math.floor(endIdx / boardSize);
    const colEnd = endIdx % boardSize;

    const startX = ((colStart * 2 + 1) / (boardSize * 2)) * 100;
    const startY = ((rStart * 2 + 1) / (boardSize * 2)) * 100;
    const endX = ((colEnd * 2 + 1) / (boardSize * 2)) * 100;
    const endY = ((rEnd * 2 + 1) / (boardSize * 2)) * 100;

    winLinePath.setAttribute('x1', `${startX}`);
    winLinePath.setAttribute('y1', `${startY}`);
    winLinePath.setAttribute('x2', `${endX}`);
    winLinePath.setAttribute('y2', `${endY}`);

    const length = Math.sqrt(Math.pow(endX - startX, 2) + Math.pow(endY - startY, 2));
    winLinePath.style.strokeDasharray = `${length}`;
    winLinePath.style.strokeDashoffset = `${length}`;
    winLinePath.getBoundingClientRect();
    winLinePath.style.strokeDashoffset = '0';
  }

  function endMatch(winner, combo = null) {
    gameActive = false;
    profile.played++;

    if (winner === 'Draw') {
      gameScores.draws++;
      profile.draws++;
      playDrawSound();

      modalTitle.textContent = "Draw!";
      modalMessage.textContent = activeSkin === 'coins' ? "Coins balanced. Tactical layouts resolving to static." : "Markers balanced. Board is neutral.";
      modalIconWinner.style.display = 'none';
      modalIconDraw.style.display = 'flex';

      setTimeout(() => resultModal.classList.add('show'), 700);
    } else {
      gameScores[winner.toLowerCase()]++;
      combo.forEach(i => document.getElementById(`cell-${i}`).classList.add('winner-cell'));
      drawWinningStroke(combo);
      playWinSound();

      if (winner === 'X') {
        profile.wins++;
        triggerConfetti();
        modalTitle.textContent = "Victory!";
        modalMessage.textContent = activeSkin === 'coins' ? `${player1Name} has lined up matching Gold coins!` : `${player1Name} has lined up matching X marks!`;
      } else {
        profile.losses++;
        modalTitle.textContent = "Defeat!";
        modalMessage.textContent = activeSkin === 'coins' ? `${player2Name} has lined up matching Silver coins!` : `${player2Name} has lined up matching O marks!`;
      }
      modalIconWinner.style.display = 'flex';
      modalIconDraw.style.display = 'none';

      setTimeout(() => resultModal.classList.add('show'), 1100);
    }

    // Save Scores
    let scoresFull = { classic: { x: 0, o: 0, draws: 0 }, coins: { x: 0, o: 0, draws: 0 }, quantum: { x: 0, o: 0, draws: 0 } };
    const savedScores = localStorage.getItem('nexus_scores_v2');
    if (savedScores) {
      try {
        scoresFull = JSON.parse(savedScores);
      } catch(e) {}
    }
    scoresFull[activeGame] = gameScores;
    localStorage.setItem('nexus_scores_v2', JSON.stringify(scoresFull));
    localStorage.setItem('nexus_profile', JSON.stringify(profile));
    renderScores();

    if (socket && socket.connected) {
      socket.emit('register_profile', profile);
    }
  }

  // Chat System
  function initializeChatSession(realOppName = null) {
    chatLogsContainer.innerHTML = '';
    const activeOppName = realOppName || opponentName;
    if (isRealOnline) {
      addChatMessage('System', `Connected to real opponent: ${activeOppName}`, 'system');
      addChatMessage('System', `You are playing as ${onlineUserSymbol === 'X' ? 'Gold / X' : 'Silver / O'}`, 'system');
    } else {
      addChatMessage('System', `Connected to opponent: ${activeOppName}`, 'system');
      setTimeout(() => {
        const greeting = BOT_GREETINGS[Math.floor(Math.random() * BOT_GREETINGS.length)];
        triggerOpponentMessage(greeting, activeOppName);
      }, 1000);
    }
  }

  function addChatMessage(sender, text, type) {
    const div = document.createElement('div');
    div.className = `chat-msg chat-msg-${type}`;
    div.innerHTML = type === 'system' ? text : `<strong>${sender}:</strong> ${text}`;
    chatLogsContainer.appendChild(div);
    chatLogsContainer.scrollTop = chatLogsContainer.scrollHeight;
  }

  function triggerOpponentMessage(text, activeOppName = null) {
    chatbotTyping = true;
    const nameToUse = activeOppName || opponentName;
    const typingDiv = document.createElement('div');
    typingDiv.className = 'chat-msg chat-msg-opp';
    typingDiv.id = 'chat-typing-indicator';
    typingDiv.innerHTML = `<em>${nameToUse} is typing...</em>`;
    chatLogsContainer.appendChild(typingDiv);
    chatLogsContainer.scrollTop = chatLogsContainer.scrollHeight;

    setTimeout(() => {
      const indicator = document.getElementById('chat-typing-indicator');
      if (indicator) indicator.remove();
      addChatMessage(nameToUse, text, 'opp');
      chatbotTyping = false;
    }, 1200 + Math.random() * 800);
  }

  function triggerOpponentSimulatedChat() {
    if (chatbotTyping) return;
    if (Math.random() < 0.45) {
      setTimeout(() => {
        const phrase = BOT_MIDGAME[Math.floor(Math.random() * BOT_MIDGAME.length)];
        triggerOpponentMessage(phrase);
      }, 1000);
    }
  }

  function sendChatMessage() {
    const text = chatInput.value.trim();
    if (text === '') return;
    addChatMessage(profile.name, text, 'user');
    chatInput.value = '';
    playClickSound();

    if (isRealOnline) {
      socket.emit('send_chat', { roomId: onlineRoomId, message: text, senderName: profile.name });
    } else {
      setTimeout(() => {
        const response = BOT_REACT_USER_CHAT[Math.floor(Math.random() * BOT_REACT_USER_CHAT.length)];
        triggerOpponentMessage(response);
      }, 800);
    }
  }

  chatSendBtn.addEventListener('click', sendChatMessage);
  chatInput.addEventListener('keypress', (e) => { if (e.key === 'Enter') sendChatMessage(); });

  quickReplyBtns.forEach(btn => {
    btn.addEventListener('click', () => {
      const msg = btn.textContent;
      addChatMessage(profile.name, msg, 'user');
      playClickSound();
      if (isRealOnline) {
        socket.emit('send_chat', { roomId: onlineRoomId, message: msg, senderName: profile.name });
      } else {
        setTimeout(() => {
          const responses = ["Haha yeah!", "Gg!", "Nice grid", "Fascinating match!"];
          triggerOpponentMessage(responses[Math.floor(Math.random() * responses.length)]);
        }, 800);
      }
    });
  });

  function resetArenaMatchLocal() {
    createGrid();
    currentPlayer = 'X';
    gameActive = true;
    winLinePath.setAttribute('x1', '0');
    winLinePath.setAttribute('y1', '0');
    winLinePath.setAttribute('x2', '0');
    winLinePath.setAttribute('y2', '0');
    winLinePath.style.strokeDashoffset = '1000';
    updateTurnIndicator();
    updateLogicalAnalysis();
    resultModal.classList.remove('show');
  }

  // Arena Resets
  function resetArenaMatch() {
    resetArenaMatchLocal();
    if (activeOpponentMode === 'pvp-online' && !isRealOnline) initializeChatSession();
  }

  resetBtn.addEventListener('click', () => {
    playClickSound();
    if (isRealOnline) {
      socket.emit('reset_match', { roomId: onlineRoomId });
      addChatMessage('System', 'You reset the board', 'system');
    }
    resetArenaMatch();
  });
  
  clearScoresBtn.addEventListener('click', () => {
    playClickSound();
    gameScores = { x: 0, o: 0, draws: 0 };
    
    let scoresFull = { classic: { x: 0, o: 0, draws: 0 }, coins: { x: 0, o: 0, draws: 0 }, quantum: { x: 0, o: 0, draws: 0 } };
    const savedScores = localStorage.getItem('nexus_scores_v2');
    if (savedScores) {
      try { scoresFull = JSON.parse(savedScores); } catch(e) {}
    }
    scoresFull[activeGame] = gameScores;
    localStorage.setItem('nexus_scores_v2', JSON.stringify(scoresFull));
    renderScores();
  });

  modalNewGameBtn.addEventListener('click', () => {
    playClickSound();
    if (isRealOnline) {
      socket.emit('reset_match', { roomId: onlineRoomId });
      addChatMessage('System', 'You reset the board', 'system');
    }
    resetArenaMatch();
  });

  // Exit back to level selection
  function exitActiveMatch() {
    playClickSound();
    if (isRealOnline && socket && socket.connected) {
      socket.emit('leave_matchmaking');
    }
    playView.style.display = 'none';
    setupView.style.display = 'block';
    gameActive = false;
    resultModal.classList.remove('show');
  }

  exitMatchBtn.addEventListener('click', exitActiveMatch);

  // Mute audio
  arenaSoundBtn.addEventListener('click', () => {
    soundEnabled = !soundEnabled;
    localStorage.setItem('nexus_sound', soundEnabled);
    arenaSoundBtn.querySelector('i').className = soundEnabled ? 'fas fa-volume-up' : 'fas fa-volume-mute';
    if (soundEnabled) playClickSound();
  });

  // Page Navigation redirects
  const goToDashboard = () => {
    playClickSound();
    window.location.href = 'index.html';
  };
  backToDashBtn.addEventListener('click', goToDashboard);
  modalDashBtn.addEventListener('click', goToDashboard);
}
