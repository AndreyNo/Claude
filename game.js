// ─── Canvas setup ────────────────────────────────────────────────────────────
const canvas = document.getElementById('canvas');
const ctx    = canvas.getContext('2d');

canvas.width  = 800;
canvas.height = 450;

// ─── Constants ───────────────────────────────────────────────────────────────
const GRAVITY     = 0.5;
const JUMP_FORCE  = -11;
const SPEED       = 4;
const PLAYER_SIZE = 32;

// ─── Level geometry ──────────────────────────────────────────────────────────
// Each platform: { x, y, w, h }
const FLOOR = { x: 0, y: canvas.height - 30, w: canvas.width, h: 30 };

const platforms = [
  FLOOR,
  { x: 80,  y: 330, w: 120, h: 16 },
  { x: 270, y: 270, w: 140, h: 16 },
  { x: 480, y: 210, w: 120, h: 16 },
  { x: 620, y: 300, w: 100, h: 16 },
  { x: 160, y: 180, w: 110, h: 16 },
  { x: 360, y: 130, w: 130, h: 16 },
];

// ─── Player ───────────────────────────────────────────────────────────────────
const player = {
  x:       60,
  y:       FLOOR.y - PLAYER_SIZE,
  w:       PLAYER_SIZE,
  h:       PLAYER_SIZE,
  vx:      0,
  vy:      0,
  onGround: false,
  // simple eye blink
  blinkTimer: 0,
  blinking:   false,
};

// ─── Input ────────────────────────────────────────────────────────────────────
const keys = {};

// Focus canvas so Safari receives keyboard events
canvas.setAttribute('tabindex', '0');
canvas.focus();
window.addEventListener('click', () => canvas.focus());

canvas.addEventListener('keydown', e => {
  keys[e.code] = true;
  if (['Space','ArrowLeft','ArrowRight','ArrowUp'].includes(e.code)) {
    e.preventDefault();
  }
});
canvas.addEventListener('keyup', e => { keys[e.code] = false; });

// Fallback: also listen on window
window.addEventListener('keydown', e => {
  keys[e.code] = true;
  if (['Space','ArrowLeft','ArrowRight','ArrowUp'].includes(e.code)) {
    e.preventDefault();
  }
});
window.addEventListener('keyup', e => { keys[e.code] = false; });

// ─── On-screen buttons ────────────────────────────────────────────────────────
function makeBtn(label, code, style) {
  const btn = document.createElement('button');
  btn.textContent = label;
  btn.style.cssText = `position:fixed;bottom:${style.bottom};${style.side}:${style.sideVal};
    width:64px;height:64px;font-size:24px;border-radius:50%;border:none;
    background:rgba(255,255,255,0.25);color:#fff;cursor:pointer;
    -webkit-user-select:none;user-select:none;touch-action:none;`;
  const down = e => { e.preventDefault(); keys[code] = true; };
  const up   = e => { e.preventDefault(); keys[code] = false; };
  btn.addEventListener('mousedown',  down);
  btn.addEventListener('touchstart', down, { passive: false });
  btn.addEventListener('mouseup',    up);
  btn.addEventListener('touchend',   up);
  btn.addEventListener('mouseleave', up);
  document.body.appendChild(btn);
}
makeBtn('◀', 'ArrowLeft',  { bottom: '24px', side: 'left',  sideVal: '24px' });
makeBtn('▶', 'ArrowRight', { bottom: '24px', side: 'left',  sideVal: '100px' });
makeBtn('▲', 'Space',      { bottom: '24px', side: 'right', sideVal: '24px' });

// ─── AABB collision helper ────────────────────────────────────────────────────
function overlaps(a, b) {
  return a.x < b.x + b.w &&
         a.x + a.w > b.x &&
         a.y < b.y + b.h &&
         a.y + a.h > b.y;
}

// ─── Resolve player vs platforms ─────────────────────────────────────────────
function resolveCollisions() {
  player.onGround = false;

  for (const plat of platforms) {
    if (!overlaps(player, plat)) continue;

    const overlapLeft  = (player.x + player.w) - plat.x;
    const overlapRight = (plat.x + plat.w) - player.x;
    const overlapTop   = (player.y + player.h) - plat.y;
    const overlapBot   = (plat.y + plat.h) - player.y;

    const minH = Math.min(overlapLeft, overlapRight);
    const minV = Math.min(overlapTop,  overlapBot);

    if (minV < minH) {
      // vertical collision
      if (overlapTop < overlapBot) {
        // landing on top
        player.y = plat.y - player.h;
        player.vy = 0;
        player.onGround = true;
      } else {
        // hitting from below
        player.y = plat.y + plat.h;
        player.vy = 0;
      }
    } else {
      // horizontal collision
      if (overlapLeft < overlapRight) {
        player.x = plat.x - player.w;
      } else {
        player.x = plat.x + plat.w;
      }
      player.vx = 0;
    }
  }
}

// ─── Update ───────────────────────────────────────────────────────────────────
function update() {
  // Horizontal movement
  player.vx = 0;
  if (keys['ArrowLeft']  || keys['KeyA']) player.vx = -SPEED;
  if (keys['ArrowRight'] || keys['KeyD']) player.vx =  SPEED;

  // Jump
  if ((keys['Space'] || keys['ArrowUp'] || keys['KeyW']) && player.onGround) {
    player.vy = JUMP_FORCE;
    player.onGround = false;
  }

  // Gravity
  player.vy += GRAVITY;

  // Move
  player.x += player.vx;
  player.y += player.vy;

  // Collisions
  resolveCollisions();

  // World bounds (left / right walls)
  if (player.x < 0) { player.x = 0; player.vx = 0; }
  if (player.x + player.w > canvas.width) {
    player.x = canvas.width - player.w;
    player.vx = 0;
  }

  // Fell out of the world — respawn
  if (player.y > canvas.height + 50) {
    player.x  = 60;
    player.y  = FLOOR.y - PLAYER_SIZE;
    player.vx = 0;
    player.vy = 0;
  }

  // Blink timer
  player.blinkTimer++;
  if (player.blinkTimer > 180) {
    player.blinking = true;
    if (player.blinkTimer > 190) {
      player.blinking  = false;
      player.blinkTimer = 0;
    }
  }
}

// ─── Draw helpers ─────────────────────────────────────────────────────────────
function drawBackground() {
  // Sky gradient
  const grad = ctx.createLinearGradient(0, 0, 0, canvas.height);
  grad.addColorStop(0, '#0f0c29');
  grad.addColorStop(1, '#302b63');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, canvas.width, canvas.height);

  // Stars
  ctx.fillStyle = 'rgba(255,255,255,0.6)';
  // deterministic positions via seeded-like array
  const stars = [
    [30,20],[120,55],[200,15],[340,40],[430,10],[510,60],[670,25],[740,50],
    [80,90],[260,80],[390,95],[600,70],[760,85],[150,130],[480,120],[700,140],
  ];
  for (const [sx, sy] of stars) {
    ctx.fillRect(sx, sy, 2, 2);
  }
}

function drawPlatform(p, isFloor) {
  // Body
  ctx.fillStyle = isFloor ? '#16213e' : '#e94560';
  ctx.fillRect(p.x, p.y, p.w, p.h);

  // Top highlight
  ctx.fillStyle = isFloor ? '#1a2a50' : '#ff6b81';
  ctx.fillRect(p.x, p.y, p.w, isFloor ? 4 : 4);

  // Bottom shadow
  ctx.fillStyle = 'rgba(0,0,0,0.35)';
  ctx.fillRect(p.x, p.y + p.h - 3, p.w, 3);
}

function drawPlayer() {
  const { x, y, w, h } = player;

  // Body shadow
  ctx.fillStyle = 'rgba(0,0,0,0.3)';
  ctx.fillRect(x + 4, y + h - 4, w, 8);

  // Body
  const bodyGrad = ctx.createLinearGradient(x, y, x + w, y + h);
  bodyGrad.addColorStop(0, '#f5a623');
  bodyGrad.addColorStop(1, '#d4880f');
  ctx.fillStyle = bodyGrad;
  ctx.fillRect(x, y, w, h);

  // Ear left
  ctx.fillStyle = '#f5a623';
  ctx.fillRect(x + 4,  y - 7, 8, 8);
  // Ear right
  ctx.fillRect(x + w - 12, y - 7, 8, 8);

  // Inner ears
  ctx.fillStyle = '#ffcdd2';
  ctx.fillRect(x + 6,  y - 5, 4, 5);
  ctx.fillRect(x + w - 10, y - 5, 4, 5);

  // Eyes
  const eyeY = player.blinking ? y + 11 : y + 9;
  const eyeH = player.blinking ? 2 : 7;

  ctx.fillStyle = '#fff';
  ctx.fillRect(x + 6,  eyeY, 8, eyeH);
  ctx.fillRect(x + w - 14, eyeY, 8, eyeH);

  if (!player.blinking) {
    ctx.fillStyle = '#222';
    ctx.fillRect(x + 9,  y + 12, 4, 4);
    ctx.fillRect(x + w - 11, y + 12, 4, 4);
    // Pupils gleam
    ctx.fillStyle = '#fff';
    ctx.fillRect(x + 11, y + 12, 1, 1);
    ctx.fillRect(x + w - 9, y + 12, 1, 1);
  }

  // Nose
  ctx.fillStyle = '#e25555';
  ctx.fillRect(x + w/2 - 3, y + 20, 6, 4);

  // Whiskers
  ctx.strokeStyle = 'rgba(255,255,255,0.6)';
  ctx.lineWidth = 1;
  // left whiskers
  ctx.beginPath(); ctx.moveTo(x + 2, y + 22); ctx.lineTo(x - 10, y + 20); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(x + 2, y + 24); ctx.lineTo(x - 10, y + 26); ctx.stroke();
  // right whiskers
  ctx.beginPath(); ctx.moveTo(x + w - 2, y + 22); ctx.lineTo(x + w + 10, y + 20); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(x + w - 2, y + 24); ctx.lineTo(x + w + 10, y + 26); ctx.stroke();

  // Tail (simple arc when moving)
  ctx.strokeStyle = '#f5a623';
  ctx.lineWidth = 3;
  ctx.lineCap = 'round';
  ctx.beginPath();
  const tailX = player.vx >= 0 ? x - 2 : x + w + 2;
  const curlDir = player.vx >= 0 ? -1 : 1;
  ctx.moveTo(tailX, y + h - 6);
  ctx.quadraticCurveTo(
    tailX + curlDir * 18, y + h + 4,
    tailX + curlDir * 12, y + h - 14
  );
  ctx.stroke();
}

// ─── Render ───────────────────────────────────────────────────────────────────
function draw() {
  ctx.clearRect(0, 0, canvas.width, canvas.height);

  drawBackground();

  // Platforms
  for (let i = 1; i < platforms.length; i++) drawPlatform(platforms[i], false);
  drawPlatform(FLOOR, true);

  drawPlayer();
}

// ─── Game loop ────────────────────────────────────────────────────────────────
function loop() {
  update();
  draw();
  requestAnimationFrame(loop);
}

requestAnimationFrame(loop);
