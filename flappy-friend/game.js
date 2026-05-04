// ─── AUDIO ENGINE ───────────────────────────────────────────────
const bgMusic      = document.getElementById('bgMusic');
const gameoverAudio= document.getElementById('gameoverAudio');
const clickSound   = document.getElementById('clickSound');
const flapSound    = document.getElementById('flapSound');

// Generate a simple beep as fallback flap/click sound using Web Audio API
function makeBeep(freq=440, dur=0.08, vol=0.3) {
  try {
    const ctx = new (window.AudioContext || window.webkitAudioContext)();
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.connect(gain); gain.connect(ctx.destination);
    osc.frequency.value = freq;
    osc.type = 'square';
    gain.gain.setValueAtTime(vol, ctx.currentTime);
    gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + dur);
    osc.start(); osc.stop(ctx.currentTime + dur);
  } catch(e){}
}

function playClick() {
  makeBeep(600, 0.08, 0.25);
  clickSound.currentTime = 0;
  clickSound.play().catch(()=>{});
}

function playFlap() {
  makeBeep(350, 0.06, 0.2);
  flapSound.currentTime = 0;
  flapSound.play().catch(()=>{});
}

function playBgMusic() {
  bgMusic.volume = 0.6;
  bgMusic.play().catch(()=>{});
}

function stopBgMusic() {
  bgMusic.pause();
  bgMusic.currentTime = 0;
}

function playGameover() {
  gameoverAudio.currentTime = 0;
  gameoverAudio.play().catch(()=>{});
}

// ─── ROAST MESSAGES ─────────────────────────────────────────────
const roasts = [
  "Even a dead fish can swim better than that! 🐟",
  "Bro hit the pipe like it was free wifi 😭",
  "Your friend's face is more aerodynamic than your brain 💀",
  "That was... impressively bad 👏",
  "Gravity called. It wants its trophy back 🏆",
  "0 to disaster in record time! 🚀💥",
  "You flapped like a broken ceiling fan 🌀",
  "Even grandma plays better with her eyes closed 👵",
  "The pipe wasn't moving... just saying 🤔",
  "Did you sneeze on the screen? 🤧",
  "New world record... for worst player 🥇",
  "Your friend is embarrassed and they're not even real here 😂"
];

// ─── PAGE TRANSITIONS ────────────────────────────────────────────
function showPage(id) {
  document.querySelectorAll('.page').forEach(p => {
    p.classList.remove('active');
    p.classList.add('slide-out');
  });
  setTimeout(() => {
    document.querySelectorAll('.page').forEach(p => p.classList.remove('slide-out'));
    document.getElementById(id).classList.add('active');
  }, 350);
}

function goToGame() {
  playClick();
  showPage('gamePage');
  setTimeout(() => {
    initGame();
    playBgMusic();
  }, 400);
}

function goHome() {
  playClick();
  stopBgMusic();
  stopGame();
  showPage('introPage');
}

// ─── CANVAS SETUP ────────────────────────────────────────────────
const canvas = document.getElementById('gameCanvas');
const ctx    = canvas.getContext('2d');

let W, H;
function resizeCanvas() {
  W = canvas.width  = canvas.offsetWidth;
  H = canvas.height = canvas.offsetHeight;
}
window.addEventListener('resize', resizeCanvas);

// ─── GAME STATE ──────────────────────────────────────────────────
let bird, pipes, score, bestScore, gameRunning, gamePaused, animId;
let friendImg = null;
let bgOffset  = 0;
let cloudOffset = 0;
let particles = [];
let groundOffset = 0;

// Cloud data
const clouds = [
  { x: 100, y: 60,  w: 120, speed: 0.3 },
  { x: 300, y: 100, w: 90,  speed: 0.2 },
  { x: 550, y: 50,  w: 150, speed: 0.25 },
  { x: 750, y: 130, w: 80,  speed: 0.35 },
];

const GROUND_H = 80;
const PIPE_W   = 65;
const PIPE_GAP = 170;
const GRAVITY  = 0.45;
const JUMP_VEL = -9;
const PIPE_SPEED = 3;
const BIRD_SIZE = 55;

// Load friend image
function loadFriendImage() {
  return new Promise(resolve => {
    const img = new Image();
    img.onload  = () => { friendImg = img; resolve(); };
    img.onerror = () => { friendImg = null; resolve(); };
    img.src = 'assets/friend.png';
  });
}

// ─── INIT GAME ───────────────────────────────────────────────────
async function initGame() {
  resizeCanvas();
  await loadFriendImage();
  score        = 0;
  bestScore    = parseInt(localStorage.getItem('flappyBestScore') || '0');
  gameRunning  = true;
  gamePaused   = false;
  particles    = [];

  document.getElementById('score').textContent = '0';
  document.getElementById('pauseBtn').textContent = '⏸';
  document.getElementById('pauseOverlay').classList.add('hidden');

  bird = {
    x: W * 0.25,
    y: H * 0.45,
    vy: 0,
    rotation: 0,
    alive: true
  };

  pipes = [];
  spawnPipe();

  if (animId) cancelAnimationFrame(animId);
  loop();
}

function stopGame() {
  gameRunning = false;
  if (animId) cancelAnimationFrame(animId);
}

// ─── PIPES ───────────────────────────────────────────────────────
let pipeTimer = 0;
const PIPE_INTERVAL = 90;

function spawnPipe() {
  const minTop = 80;
  const maxTop = H - GROUND_H - PIPE_GAP - 80;
  const topH   = minTop + Math.random() * (maxTop - minTop);
  pipes.push({
    x: W + 10,
    topH,
    passed: false,
    color: pickPipeColor()
  });
}

function pickPipeColor() {
  const colors = ['#27AE60','#2ECC71','#1ABC9C','#16A085'];
  return colors[Math.floor(Math.random() * colors.length)];
}

// ─── PARTICLES ───────────────────────────────────────────────────
function spawnParticles(x, y) {
  for (let i = 0; i < 18; i++) {
    const angle = (Math.PI * 2 / 18) * i;
    particles.push({
      x, y,
      vx: Math.cos(angle) * (2 + Math.random() * 4),
      vy: Math.sin(angle) * (2 + Math.random() * 4),
      life: 1,
      r: 4 + Math.random() * 6,
      color: ['#FFD700','#FF6B35','#FF4444','#FF69B4','#fff'][Math.floor(Math.random()*5)]
    });
  }
}

// ─── GAME LOOP ───────────────────────────────────────────────────
function loop() {
  if (!gameRunning) return;
  if (!gamePaused) update();
  draw();
  animId = requestAnimationFrame(loop);
}

function update() {
  if (!bird.alive) return;

  // Bird physics
  bird.vy += GRAVITY;
  bird.y  += bird.vy;
  bird.rotation = Math.max(-30, Math.min(90, bird.vy * 3.5));

  // Scroll
  bgOffset    = (bgOffset + 1) % (W * 2);
  groundOffset= (groundOffset + PIPE_SPEED) % 40;
  cloudOffset += 0.4;

  // Pipe spawn
  pipeTimer++;
  if (pipeTimer >= PIPE_INTERVAL) { spawnPipe(); pipeTimer = 0; }

  // Move pipes
  pipes.forEach(p => { p.x -= PIPE_SPEED; });
  pipes = pipes.filter(p => p.x > -PIPE_W - 20);

  // Score
  pipes.forEach(p => {
    if (!p.passed && p.x + PIPE_W < bird.x) {
      p.passed = true;
      score++;
      document.getElementById('score').textContent = score;
      showScorePop();
      makeBeep(880, 0.1, 0.2);
    }
  });

  // Collision
  const bx = bird.x - BIRD_SIZE/2 + 6;
  const by = bird.y - BIRD_SIZE/2 + 6;
  const bw = BIRD_SIZE - 12;
  const bh = BIRD_SIZE - 12;

  // Ground/ceiling
  if (bird.y + BIRD_SIZE/2 >= H - GROUND_H || bird.y - BIRD_SIZE/2 <= 0) {
    killBird();
    return;
  }

  // Pipes
  for (const p of pipes) {
    const px = p.x, pw = PIPE_W;
    const topBottom = p.topH;
    const botTop    = p.topH + PIPE_GAP;

    if (bx + bw > px && bx < px + pw) {
      if (by < topBottom || by + bh > botTop) {
        killBird(); return;
      }
    }
  }

  // Update particles
  particles.forEach(p => {
    p.x += p.vx; p.y += p.vy;
    p.vy += 0.15;
    p.life -= 0.03;
  });
  particles = particles.filter(p => p.life > 0);
}

function killBird() {
  bird.alive = false;
  spawnParticles(bird.x, bird.y);
  makeBeep(150, 0.4, 0.4);
  setTimeout(() => {
    gameRunning = false;
    stopBgMusic();
    playGameover();
    showGameOver();
  }, 800);
}

// ─── DRAWING ─────────────────────────────────────────────────────
function draw() {
  // Sky gradient
  const skyGrad = ctx.createLinearGradient(0, 0, 0, H);
  skyGrad.addColorStop(0,   '#87CEEB');
  skyGrad.addColorStop(0.7, '#B0E2FF');
  skyGrad.addColorStop(1,   '#E0F0FF');
  ctx.fillStyle = skyGrad;
  ctx.fillRect(0, 0, W, H);

  // Clouds
  drawClouds();

  // Pipes
  pipes.forEach(drawPipe);

  // Ground
  drawGround();

  // Bird
  if (bird.alive || particles.length === 0) drawBird();

  // Particles
  drawParticles();
}

function drawClouds() {
  clouds.forEach(c => {
    const x = ((c.x - cloudOffset * c.speed * 60) % (W + 200) + W + 200) % (W + 200) - 150;
    ctx.save();
    ctx.fillStyle = 'rgba(255,255,255,0.85)';
    ctx.beginPath();
    ctx.ellipse(x, c.y, c.w/2, 24, 0, 0, Math.PI*2);
    ctx.ellipse(x - c.w*0.25, c.y + 10, c.w*0.32, 20, 0, 0, Math.PI*2);
    ctx.ellipse(x + c.w*0.3,  c.y + 8,  c.w*0.3,  22, 0, 0, Math.PI*2);
    ctx.fill();
    ctx.restore();
  });
}

function drawPipe(p) {
  const capH = 28, capExt = 8;
  const gr = ctx.createLinearGradient(p.x, 0, p.x + PIPE_W, 0);
  gr.addColorStop(0,    '#1a7a3c');
  gr.addColorStop(0.35, p.color);
  gr.addColorStop(1,    '#145c2e');

  // Top pipe body
  ctx.fillStyle = gr;
  ctx.fillRect(p.x, 0, PIPE_W, p.topH - capH);

  // Top pipe cap
  ctx.fillStyle = '#27AE60';
  roundRect(ctx, p.x - capExt, p.topH - capH, PIPE_W + capExt*2, capH, 8);
  ctx.fill();

  // Highlight
  ctx.fillStyle = 'rgba(255,255,255,0.15)';
  ctx.fillRect(p.x + 8, 0, 10, p.topH - capH);

  // Bottom pipe body
  const botY = p.topH + PIPE_GAP;
  ctx.fillStyle = gr;
  ctx.fillRect(p.x, botY + capH, PIPE_W, H - GROUND_H - botY - capH);

  // Bottom pipe cap
  ctx.fillStyle = '#27AE60';
  roundRect(ctx, p.x - capExt, botY, PIPE_W + capExt*2, capH, 8);
  ctx.fill();

  // Highlight
  ctx.fillStyle = 'rgba(255,255,255,0.15)';
  ctx.fillRect(p.x + 8, botY + capH, 10, H - GROUND_H - botY - capH);
}

function drawGround() {
  // Dirt
  ctx.fillStyle = '#8B6914';
  ctx.fillRect(0, H - GROUND_H, W, GROUND_H);

  // Grass top
  ctx.fillStyle = '#5CB85C';
  ctx.fillRect(0, H - GROUND_H, W, 20);

  // Dashes
  ctx.fillStyle = 'rgba(0,0,0,0.12)';
  for (let x = -groundOffset; x < W + 40; x += 40) {
    ctx.fillRect(x, H - GROUND_H + 6, 22, 8);
  }
}

function drawBird() {
  ctx.save();
  ctx.translate(bird.x, bird.y);
  ctx.rotate((bird.rotation * Math.PI) / 180);

  const s = BIRD_SIZE;

  if (friendImg) {
    // Shadow
    ctx.fillStyle = 'rgba(0,0,0,0.2)';
    ctx.beginPath();
    ctx.ellipse(4, s/2 + 4, s/2, 10, 0, 0, Math.PI*2);
    ctx.fill();

    // Image in rounded square
    ctx.save();
    roundRect(ctx, -s/2, -s/2, s, s, 10);
    ctx.clip();
    ctx.drawImage(friendImg, -s/2, -s/2, s, s);
    ctx.restore();

    // Border
    ctx.strokeStyle = '#FFD700';
    ctx.lineWidth   = 3;
    roundRect(ctx, -s/2, -s/2, s, s, 10);
    ctx.stroke();
  } else {
    // Fallback emoji face
    ctx.fillStyle = '#FFD700';
    roundRect(ctx, -s/2, -s/2, s, s, 10);
    ctx.fill();
    ctx.strokeStyle = '#FF6B35';
    ctx.lineWidth   = 3;
    ctx.stroke();
    ctx.font = `${s * 0.7}px serif`;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText('😎', 0, 0);
  }

  ctx.restore();
}

function drawParticles() {
  particles.forEach(p => {
    ctx.save();
    ctx.globalAlpha = p.life;
    ctx.fillStyle   = p.color;
    ctx.beginPath();
    ctx.arc(p.x, p.y, p.r, 0, Math.PI*2);
    ctx.fill();
    ctx.restore();
  });
}

function roundRect(ctx, x, y, w, h, r) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.lineTo(x + w - r, y);
  ctx.quadraticCurveTo(x + w, y, x + w, y + r);
  ctx.lineTo(x + w, y + h - r);
  ctx.quadraticCurveTo(x + w, y + h, x + w - r, y + h);
  ctx.lineTo(x + r, y + h);
  ctx.quadraticCurveTo(x, y + h, x, y + h - r);
  ctx.lineTo(x, y + r);
  ctx.quadraticCurveTo(x, y, x + r, y);
  ctx.closePath();
}

// ─── SCORE POP ───────────────────────────────────────────────────
function showScorePop() {
  const el = document.createElement('div');
  el.className = 'score-pop';
  el.textContent = '+1';
  document.body.appendChild(el);
  setTimeout(() => el.remove(), 800);
}

// ─── CONTROLS ────────────────────────────────────────────────────
function flap() {
  if (!gameRunning || !bird.alive) return;
  if (gamePaused) return;
  bird.vy = JUMP_VEL;
  playFlap();
}

document.addEventListener('keydown', e => {
  if (e.code === 'Space' || e.code === 'ArrowUp') { e.preventDefault(); flap(); }
  if (e.code === 'Escape') togglePause();
});

canvas.addEventListener('click', flap);
canvas.addEventListener('touchstart', e => { e.preventDefault(); flap(); }, { passive: false });

// ─── PAUSE ───────────────────────────────────────────────────────
function togglePause() {
  playClick();
  if (!gameRunning && !gamePaused) return;
  gamePaused = !gamePaused;
  const overlay = document.getElementById('pauseOverlay');
  const btn     = document.getElementById('pauseBtn');

  if (gamePaused) {
    overlay.classList.remove('hidden');
    btn.textContent = '▶';
    bgMusic.pause();
  } else {
    overlay.classList.add('hidden');
    btn.textContent = '⏸';
    bgMusic.play().catch(()=>{});
  }
}

// ─── RESTART ─────────────────────────────────────────────────────
function restartGame() {
  playClick();
  stopBgMusic();
  gameoverAudio.pause();
  gameoverAudio.currentTime = 0;
  document.getElementById('pauseOverlay').classList.add('hidden');
  showPage('gamePage');
  setTimeout(() => {
    initGame();
    playBgMusic();
  }, 400);
}

// ─── GAME OVER UI ────────────────────────────────────────────────
function showGameOver() {
  if (score > bestScore) {
    bestScore = score;
    localStorage.setItem('flappyBestScore', bestScore);
  }

  document.getElementById('finalScore').textContent = score;
  document.getElementById('bestScore').textContent  = bestScore;
  document.getElementById('gameoverMsg').textContent = roasts[Math.floor(Math.random() * roasts.length)];

  // Pick crash emoji
  const emojis = ['💥','😵','💀','🤕','😭','🙃'];
  document.getElementById('crashEmoji').textContent = emojis[Math.floor(Math.random() * emojis.length)];

  showPage('gameOverPage');
}

// ─── PIPE TIMER RESET ON INIT ────────────────────────────────────
const _origInit = initGame;
// pipeTimer needs reset
window.initGame = async function() {
  pipeTimer = 0;
  cloudOffset = 0;
  await _origInit();
};

// Already called above, just make sure:
window.initGame = initGame; // re-assign since we wrapped
