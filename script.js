const COLORS = [
  { name: 'Red', hex: '#ef4444' },
  { name: 'Blue', hex: '#3b82f6' },
  { name: 'Green', hex: '#22c55e' },
  { name: 'Yellow', hex: '#eab308' },
  { name: 'Purple', hex: '#a855f7' }
];

const PARTS = ['hat', 'eyes', 'nose', 'mouth', 'shirt'];
const PART_LABELS = {
  hat: '🎩 Hat',
  eyes: '👀 Eyes',
  nose: '🔴 Nose',
  mouth: '👄 Mouth',
  shirt: '👕 Shirt'
};

let secret = {};
let currentGuess = {};
let chancesLeft = 7;
let gameOver = false;

/* ================= WEB AUDIO SOUND & TUNE ENGINE ================= */
let audioCtx = null;
let soundEnabled = true;
let bgInterval = null;
let noteIndex = 0;

const MELODY = [
  523.25, 659.25, 783.99, 659.25, 587.33, 698.46, 880.00, 698.46,
  523.25, 659.25, 783.99, 1046.50, 987.77, 783.99, 659.25, 587.33
];

function ensureAudio() {
  if (!audioCtx) {
    audioCtx = new (window.AudioContext || window.webkitAudioContext)();
  }
  if (audioCtx.state === 'suspended') {
    audioCtx.resume();
  }
}

function playTone(freq, duration = 0.16, type = 'triangle', volume = 0.08) {
  if (!soundEnabled) return;
  ensureAudio();
  const osc = audioCtx.createOscillator();
  const gain = audioCtx.createGain();
  osc.type = type;
  osc.frequency.setValueAtTime(freq, audioCtx.currentTime);

  gain.gain.setValueAtTime(volume, audioCtx.currentTime);
  gain.gain.exponentialRampToValueAtTime(0.001, audioCtx.currentTime + duration);

  osc.connect(gain);
  gain.connect(audioCtx.destination);
  osc.start();
  osc.stop(audioCtx.currentTime + duration);
}

function startBgMusic() {
  if (bgInterval) clearInterval(bgInterval);
  bgInterval = setInterval(() => {
    if (!soundEnabled || gameOver) return;
    if (audioCtx && audioCtx.state === 'running') {
      playTone(MELODY[noteIndex % MELODY.length], 0.22, 'sine', 0.035);
      noteIndex++;
    }
  }, 420);
}

function toggleSound() {
  soundEnabled = !soundEnabled;
  const btn = document.getElementById('soundBtn');
  btn.innerText = soundEnabled ? '🔊 Music: ON' : '🔇 Music: OFF';
  if (soundEnabled) {
    ensureAudio();
    playTone(660, 0.12, 'triangle', 0.1);
  }
}

function playPopSound() {
  playTone(540, 0.09, 'triangle', 0.12);
}

function playCheckSound() {
  playTone(440, 0.1, 'sine', 0.12);
  setTimeout(() => playTone(554, 0.14, 'sine', 0.12), 90);
}

function playWinFanfare() {
  const notes = [523.25, 659.25, 783.99, 1046.50];
  notes.forEach((n, i) => {
    setTimeout(() => playTone(n, 0.25, 'triangle', 0.16), i * 130);
  });
}

function playLoseSound() {
  const notes = [440, 392, 349.23, 293.66];
  notes.forEach((n, i) => {
    setTimeout(() => playTone(n, 0.26, 'sawtooth', 0.08), i * 160);
  });
}

/* ================= FULL-BODY PURBLE SVG BUILDER ================= */
function buildPurbleSVG(cfg, w = 145, h = 185) {
  return `
    <svg viewBox="0 0 180 230" width="${w}" height="${h}" style="display:block; margin:0 auto;">
      <!-- Shoes / Feet -->
      <ellipse cx="64" cy="216" rx="22" ry="10" fill="#f97316" stroke="#1e1b4b" stroke-width="3"/>
      <ellipse cx="116" cy="216" rx="22" ry="10" fill="#f97316" stroke="#1e1b4b" stroke-width="3"/>

      <!-- Legs -->
      <rect x="62" y="190" width="14" height="24" rx="6" fill="#9333ea" stroke="#1e1b4b" stroke-width="3"/>
      <rect x="104" y="190" width="14" height="24" rx="6" fill="#9333ea" stroke="#1e1b4b" stroke-width="3"/>

      <!-- Arms -->
      <path d="M 38 142 Q 14 155 24 176" fill="none" stroke="#a855f7" stroke-width="13" stroke-linecap="round"/>
      <path d="M 38 142 Q 14 155 24 176" fill="none" stroke="#1e1b4b" stroke-width="3" stroke-linecap="round"/>
      <circle cx="24" cy="177" r="8" fill="#c084fc" stroke="#1e1b4b" stroke-width="2.5"/>

      <path d="M 142 142 Q 166 155 156 176" fill="none" stroke="#a855f7" stroke-width="13" stroke-linecap="round"/>
      <path d="M 142 142 Q 166 155 156 176" fill="none" stroke="#1e1b4b" stroke-width="3" stroke-linecap="round"/>
      <circle cx="156" cy="177" r="8" fill="#c084fc" stroke="#1e1b4b" stroke-width="2.5"/>

      <!-- Main Purble Bean Body -->
      <path d="M 45 95 C 42 52, 138 52, 135 95 C 145 140, 146 196, 90 196 C 34 196, 35 140, 45 95 Z"
            fill="#a855f7" stroke="#1e1b4b" stroke-width="3.5"/>

      <!-- Shirt / Outfit (Color Controlled) -->
      <path d="M 41 134 Q 90 146 139 134 C 144 166, 140 195, 90 195 C 40 195, 36 166, 41 134 Z"
            fill="${cfg.shirt}" stroke="#1e1b4b" stroke-width="3"/>
      <!-- Shirt Buttons -->
      <circle cx="90" cy="154" r="3.5" fill="#fff" stroke="#1e1b4b" stroke-width="1.5"/>
      <circle cx="90" cy="170" r="3.5" fill="#fff" stroke="#1e1b4b" stroke-width="1.5"/>

      <!-- Eyes (Color Controlled) -->
      <circle cx="71" cy="84" r="16" fill="#ffffff" stroke="#1e1b4b" stroke-width="3"/>
      <circle cx="109" cy="84" r="16" fill="#ffffff" stroke="#1e1b4b" stroke-width="3"/>
      <circle cx="73" cy="84" r="8.5" fill="${cfg.eyes}"/>
      <circle cx="107" cy="84" r="8.5" fill="${cfg.eyes}"/>
      <circle cx="75" cy="81" r="3" fill="#ffffff"/>
      <circle cx="109" cy="81" r="3" fill="#ffffff"/>

      <!-- Nose (Color Controlled) -->
      <ellipse cx="90" cy="103" rx="11" ry="8" fill="${cfg.nose}" stroke="#1e1b4b" stroke-width="2.5"/>

      <!-- Mouth (Color Controlled) -->
      <path d="M 69 116 Q 90 133 111 116 Z" fill="${cfg.mouth}" stroke="#1e1b4b" stroke-width="2.5"/>

      <!-- Hat (Color Controlled) -->
      <ellipse cx="90" cy="54" rx="54" ry="10" fill="${cfg.hat}" stroke="#1e1b4b" stroke-width="3"/>
      <path d="M 56 54 L 63 20 Q 90 12 117 20 L 124 54 Z" fill="${cfg.hat}" stroke="#1e1b4b" stroke-width="3"/>
      <rect x="59" y="43" width="62" height="8" rx="3" fill="#fbbf24" stroke="#1e1b4b" stroke-width="2"/>
    </svg>
  `;
}

/* ================= GAME LOGIC ================= */
function initGame() {
  chancesLeft = 7;
  gameOver = false;
  document.getElementById('triesText').innerText = `Chances: ${chancesLeft}`;
  document.getElementById('statusMsg').innerText = '';
  document.getElementById('historyList').innerHTML = '';
  document.getElementById('guessBtn').disabled = false;

  const booth = document.querySelector('.booth-window');
  booth.classList.remove('open');

  PARTS.forEach(part => {
    const rand = COLORS[Math.floor(Math.random() * COLORS.length)];
    secret[part] = rand.hex;
    currentGuess[part] = COLORS[0].hex;
  });

  document.getElementById('secretCharacter').innerHTML = buildPurbleSVG(secret, 126, 168);
  renderControls();
  updatePlayerDoll();
  startBgMusic();
}

function renderControls() {
  const area = document.getElementById('controlsArea');
  area.innerHTML = '';

  PARTS.forEach(part => {
    const row = document.createElement('div');
    row.className = 'row';
    row.innerHTML = `<span>${PART_LABELS[part]}</span>`;

    const btnWrap = document.createElement('div');
    btnWrap.className = 'colors';

    COLORS.forEach(c => {
      const btn = document.createElement('div');
      btn.className = 'color-btn' + (currentGuess[part] === c.hex ? ' active' : '');
      btn.style.background = c.hex;
      btn.onclick = () => {
        if (gameOver) return;
        ensureAudio();
        playPopSound();
        currentGuess[part] = c.hex;
        renderControls();
        updatePlayerDoll();
      };
      btnWrap.appendChild(btn);
    });

    row.appendChild(btnWrap);
    area.appendChild(row);
  });
}

function updatePlayerDoll() {
  document.getElementById('playerCharacter').innerHTML = buildPurbleSVG(currentGuess, 145, 185);
}

function checkGuess() {
  if (gameOver) return;
  ensureAudio();
  const mode = document.getElementById('modeSelect').value;

  let exact = 0;
  let secretLeft = [];
  let guessLeft = [];
  let slotStatus = [];

  PARTS.forEach(part => {
    if (currentGuess[part] === secret[part]) {
      exact++;
      slotStatus.push('✅');
    } else {
      slotStatus.push('❌');
      secretLeft.push(secret[part]);
      guessLeft.push(currentGuess[part]);
    }
  });

  let wrongPlace = 0;
  guessLeft.forEach(color => {
    const idx = secretLeft.indexOf(color);
    if (idx !== -1) {
      wrongPlace++;
      secretLeft.splice(idx, 1);
    }
  });

  chancesLeft--;
  document.getElementById('triesText').innerText = `Chances: ${chancesLeft}`;

  const item = document.createElement('div');
  item.className = 'guess-item';
  const dotsHtml = PARTS.map(p => `<div class="dot" style="background:${currentGuess[p]}"></div>`).join('');

  let clueHtml = mode === 'easy'
    ? `<span>${slotStatus.join('')}</span>`
    : `<span class="badge-green">✔ ${exact} Sahi</span><span class="badge-yellow">↔ ${wrongPlace} Jagah Galat</span>`;

  item.innerHTML = `<div class="mini-dots">${dotsHtml}</div><div class="clues">${clueHtml}</div>`;
  document.getElementById('historyList').prepend(item);

  if (exact === PARTS.length) {
    gameOver = true;
    document.getElementById('guessBtn').disabled = true;
    document.getElementById('secretCharacter').innerHTML = buildPurbleSVG(secret, 126, 168);
    document.querySelector('.booth-window').classList.add('open');
    document.getElementById('statusMsg').innerText = '🎉 Wah! Parda khul gaya—bilkul exact Purble!';
    playWinFanfare();
  } else if (chancesLeft === 0) {
    gameOver = true;
    document.getElementById('guessBtn').disabled = true;
    document.getElementById('secretCharacter').innerHTML = buildPurbleSVG(secret, 126, 168);
    document.querySelector('.booth-window').classList.add('open');
    document.getElementById('statusMsg').innerText = '😅 Chances khatam! Dekho parde ke peeche kaun tha.';
    playLoseSound();
  } else {
    playCheckSound();
  }
}

initGame();
