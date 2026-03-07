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
const FLOOR_H     = 30;
const FLOOR_Y     = canvas.height - FLOOR_H; // 420

// ─── Room definitions ────────────────────────────────────────────────────────
// Each room: { name, bgTop, bgBot, platforms, boxes, statues, hasDoorLeft, hasDoorRight }
// boxes are collidable crates; statues are decorative pillars.
function mkFloor() { return { x: 0, y: FLOOR_Y, w: canvas.width, h: FLOOR_H }; }

const rooms = [
  // 0 — Подвал
  {
    name: 'Подвал',
    bgTop: '#050508', bgBot: '#1a0505',
    platforms: [
      mkFloor(),
      { x: 50,  y: 360, w: 100, h: 16 },
      { x: 220, y: 295, w: 120, h: 16 },
      { x: 420, y: 230, w: 100, h: 16 },
      { x: 580, y: 295, w: 120, h: 16 },
      { x: 670, y: 370, w: 100, h: 16 },
    ],
    boxes: [
      { x: 60,  y: FLOOR_Y - 32, w: 32, h: 32 },
      { x: 95,  y: FLOOR_Y - 32, w: 32, h: 32 },
      { x: 680, y: FLOOR_Y - 32, w: 32, h: 32 },
    ],
    statues: [
      { x: 375, y: FLOOR_Y - 72, w: 28, h: 72 },
      { x: 415, y: FLOOR_Y - 72, w: 28, h: 72 },
    ],
    hasDoorLeft: false, hasDoorRight: true,
  },
  // 1 — Холл (стартовая комната)
  {
    name: 'Холл',
    bgTop: '#0f0c29', bgBot: '#302b63',
    platforms: [
      mkFloor(),
      { x: 80,  y: 330, w: 120, h: 16 },
      { x: 270, y: 270, w: 140, h: 16 },
      { x: 480, y: 210, w: 120, h: 16 },
      { x: 620, y: 300, w: 100, h: 16 },
      { x: 160, y: 180, w: 110, h: 16 },
      { x: 360, y: 130, w: 130, h: 16 },
    ],
    boxes: [
      { x: 350, y: FLOOR_Y - 32, w: 32, h: 32 },
      { x: 385, y: FLOOR_Y - 32, w: 32, h: 32 },
    ],
    statues: [
      { x: 50,  y: FLOOR_Y - 72, w: 28, h: 72 },
      { x: 715, y: FLOOR_Y - 72, w: 28, h: 72 },
    ],
    hasDoorLeft: true, hasDoorRight: true,
  },
  // 2 — Библиотека
  {
    name: 'Библиотека',
    bgTop: '#0d1117', bgBot: '#161b22',
    platforms: [
      mkFloor(),
      { x: 0,   y: 310, w: 100, h: 16 },
      { x: 160, y: 250, w: 100, h: 16 },
      { x: 320, y: 190, w: 160, h: 16 },
      { x: 550, y: 250, w: 100, h: 16 },
      { x: 700, y: 310, w: 100, h: 16 },
      { x: 240, y: 355, w: 80,  h: 16 },
      { x: 460, y: 355, w: 80,  h: 16 },
    ],
    boxes: [
      { x: 170, y: FLOOR_Y - 32, w: 32, h: 32 },
      { x: 205, y: FLOOR_Y - 32, w: 32, h: 32 },
      { x: 580, y: FLOOR_Y - 32, w: 32, h: 32 },
      { x: 615, y: FLOOR_Y - 32, w: 32, h: 32 },
    ],
    statues: [
      { x: 340, y: 190 - 72, w: 28, h: 72 },
      { x: 430, y: 190 - 72, w: 28, h: 72 },
    ],
    hasDoorLeft: true, hasDoorRight: true,
  },
  // 3 — Башня
  {
    name: 'Башня',
    bgTop: '#080c10', bgBot: '#101820',
    platforms: [
      mkFloor(),
      { x: 100, y: 370, w: 80,  h: 16 },
      { x: 260, y: 320, w: 80,  h: 16 },
      { x: 400, y: 260, w: 80,  h: 16 },
      { x: 530, y: 200, w: 80,  h: 16 },
      { x: 640, y: 140, w: 80,  h: 16 },
      { x: 340, y: 80,  w: 200, h: 16 },
      { x: 0,   y: 210, w: 80,  h: 16 },
      { x: 700, y: 310, w: 100, h: 16 },
    ],
    boxes: [
      { x: 360, y: 80 - 32, w: 32, h: 32 },
      { x: 500, y: 80 - 32, w: 32, h: 32 },
    ],
    statues: [
      { x: 420, y: FLOOR_Y - 72, w: 28, h: 72 },
    ],
    hasDoorLeft: true, hasDoorRight: true,
  },
  // 4 — Сад
  {
    name: 'Сад',
    bgTop: '#061006', bgBot: '#0a1e0a',
    platforms: [
      mkFloor(),
      { x: 50,  y: 350, w: 140, h: 16 },
      { x: 260, y: 300, w: 100, h: 16 },
      { x: 430, y: 350, w: 140, h: 16 },
      { x: 610, y: 280, w: 120, h: 16 },
      { x: 180, y: 220, w: 120, h: 16 },
      { x: 370, y: 170, w: 100, h: 16 },
      { x: 560, y: 200, w: 80,  h: 16 },
    ],
    boxes: [
      { x: 435, y: FLOOR_Y - 32, w: 32, h: 32 },
      { x: 470, y: FLOOR_Y - 32, w: 32, h: 32 },
      { x: 505, y: FLOOR_Y - 32, w: 32, h: 32 },
    ],
    statues: [
      { x: 100, y: FLOOR_Y - 72, w: 28, h: 72 },
      { x: 670, y: FLOOR_Y - 72, w: 28, h: 72 },
    ],
    hasDoorLeft: true, hasDoorRight: true,
  },
  // 5 — Арсенал
  {
    name: 'Арсенал',
    bgTop: '#140800', bgBot: '#281000',
    platforms: [
      mkFloor(),
      { x: 0,   y: 380, w: 120, h: 16 },
      { x: 200, y: 340, w: 80,  h: 16 },
      { x: 350, y: 280, w: 120, h: 16 },
      { x: 550, y: 220, w: 100, h: 16 },
      { x: 680, y: 160, w: 120, h: 16 },
      { x: 100, y: 250, w: 120, h: 16 },
      { x: 260, y: 180, w: 80,  h: 16 },
    ],
    boxes: [
      { x: 10,  y: FLOOR_Y - 32, w: 32, h: 32 },
      { x: 10,  y: FLOOR_Y - 64, w: 32, h: 32 },
      { x: 10,  y: FLOOR_Y - 96, w: 32, h: 32 },
      { x: 750, y: FLOOR_Y - 32, w: 32, h: 32 },
      { x: 750, y: FLOOR_Y - 64, w: 32, h: 32 },
    ],
    statues: [
      { x: 360, y: FLOOR_Y - 72, w: 28, h: 72 },
    ],
    hasDoorLeft: true, hasDoorRight: true,
  },
  // 6 — Тронный зал
  {
    name: 'Тронный зал',
    bgTop: '#140014', bgBot: '#1e001e',
    platforms: [
      mkFloor(),
      { x: 0,   y: 350, w: 150, h: 16 },
      { x: 200, y: 290, w: 120, h: 16 },
      { x: 380, y: 220, w: 240, h: 16 },
      { x: 660, y: 290, w: 140, h: 16 },
      { x: 300, y: 160, w: 80,  h: 16 },
      { x: 500, y: 140, w: 80,  h: 16 },
    ],
    boxes: [
      { x: 490, y: 220 - 32, w: 32, h: 32 },
    ],
    statues: [
      { x: 10,  y: FLOOR_Y - 72,  w: 28, h: 72 },
      { x: 758, y: FLOOR_Y - 72,  w: 28, h: 72 },
      { x: 205, y: 290 - 72,      w: 28, h: 72 },
      { x: 665, y: 290 - 72,      w: 28, h: 72 },
    ],
    hasDoorLeft: true, hasDoorRight: true,
  },
  // 7 — Лаборатория
  {
    name: 'Лаборатория',
    bgTop: '#001414', bgBot: '#002820',
    platforms: [
      mkFloor(),
      { x: 50,  y: 370, w: 80,  h: 16 },
      { x: 200, y: 320, w: 60,  h: 16 },
      { x: 320, y: 265, w: 60,  h: 16 },
      { x: 440, y: 210, w: 60,  h: 16 },
      { x: 560, y: 155, w: 60,  h: 16 },
      { x: 650, y: 265, w: 80,  h: 16 },
      { x: 690, y: 370, w: 80,  h: 16 },
      { x: 150, y: 210, w: 100, h: 16 },
    ],
    boxes: [
      { x: 200, y: FLOOR_Y - 32, w: 32, h: 32 },
      { x: 235, y: FLOOR_Y - 32, w: 32, h: 32 },
      { x: 200, y: FLOOR_Y - 64, w: 32, h: 32 },
    ],
    statues: [
      { x: 540, y: FLOOR_Y - 72, w: 28, h: 72 },
    ],
    hasDoorLeft: true, hasDoorRight: true,
  },
  // 8 — Ледяная пещера
  {
    name: 'Ледяная пещера',
    bgTop: '#000820', bgBot: '#001540',
    platforms: [
      mkFloor(),
      { x: 0,   y: 310, w: 100, h: 16 },
      { x: 160, y: 360, w: 100, h: 16 },
      { x: 310, y: 290, w: 100, h: 16 },
      { x: 460, y: 230, w: 100, h: 16 },
      { x: 610, y: 290, w: 100, h: 16 },
      { x: 700, y: 360, w: 100, h: 16 },
      { x: 340, y: 165, w: 120, h: 16 },
    ],
    boxes: [
      { x: 350, y: 165 - 32, w: 32, h: 32 },
      { x: 385, y: 165 - 32, w: 32, h: 32 },
      { x: 420, y: 165 - 32, w: 32, h: 32 },
    ],
    statues: [
      { x: 390, y: 165 - 32 - 56, w: 24, h: 56 },
    ],
    hasDoorLeft: true, hasDoorRight: true,
  },
  // 9 — Вулкан
  {
    name: 'Вулкан',
    bgTop: '#140000', bgBot: '#3c0000',
    platforms: [
      mkFloor(),
      { x: 0,   y: 375, w: 80,  h: 16 },
      { x: 140, y: 330, w: 80,  h: 16 },
      { x: 270, y: 275, w: 80,  h: 16 },
      { x: 370, y: 190, w: 260, h: 16 },
      { x: 610, y: 275, w: 80,  h: 16 },
      { x: 690, y: 330, w: 80,  h: 16 },
      { x: 100, y: 240, w: 80,  h: 16 },
    ],
    boxes: [
      { x: 380, y: 190 - 32, w: 32, h: 32 },
      { x: 590, y: 190 - 32, w: 32, h: 32 },
    ],
    statues: [
      { x: 480, y: 190 - 72, w: 28, h: 72 },
    ],
    hasDoorLeft: true, hasDoorRight: false,
  },
];

// ─── Room state ───────────────────────────────────────────────────────────────
let currentRoomIndex = 1; // start in Холл
let roomLabelTimer   = 120;

function enterRoom(newIndex, fromLeft) {
  currentRoomIndex = newIndex;
  roomLabelTimer   = 120;
  player.x  = fromLeft ? 20 : canvas.width - PLAYER_SIZE - 20;
  player.y  = FLOOR_Y - PLAYER_SIZE;
  player.vx = 0;
  player.vy = 0;
  player.onGround = false;
}

// ─── Player ───────────────────────────────────────────────────────────────────
const player = {
  x: 60,
  y: FLOOR_Y - PLAYER_SIZE,
  w: PLAYER_SIZE,
  h: PLAYER_SIZE,
  vx: 0,
  vy: 0,
  onGround:   false,
  blinkTimer: 0,
  blinking:   false,
};

// ─── Input ────────────────────────────────────────────────────────────────────
const keys = {};

canvas.setAttribute('tabindex', '0');
canvas.focus();
window.addEventListener('click', () => canvas.focus());

canvas.addEventListener('keydown', e => {
  keys[e.code] = true;
  if (['Space','ArrowLeft','ArrowRight','ArrowUp'].includes(e.code)) e.preventDefault();
});
canvas.addEventListener('keyup', e => { keys[e.code] = false; });

window.addEventListener('keydown', e => {
  keys[e.code] = true;
  if (['Space','ArrowLeft','ArrowRight','ArrowUp'].includes(e.code)) e.preventDefault();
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
  return a.x < b.x + b.w && a.x + a.w > b.x &&
         a.y < b.y + b.h && a.y + a.h > b.y;
}

// ─── Resolve player vs solids ────────────────────────────────────────────────
function resolveCollisions() {
  const room = rooms[currentRoomIndex];
  const solids = [...room.platforms, ...room.boxes];
  player.onGround = false;

  for (const s of solids) {
    if (!overlaps(player, s)) continue;

    const overlapLeft  = (player.x + player.w) - s.x;
    const overlapRight = (s.x + s.w) - player.x;
    const overlapTop   = (player.y + player.h) - s.y;
    const overlapBot   = (s.y + s.h) - player.y;

    const minH = Math.min(overlapLeft, overlapRight);
    const minV = Math.min(overlapTop, overlapBot);

    if (minV < minH) {
      if (overlapTop < overlapBot) {
        player.y = s.y - player.h;
        player.vy = 0;
        player.onGround = true;
      } else {
        player.y = s.y + s.h;
        player.vy = 0;
      }
    } else {
      player.x  = overlapLeft < overlapRight ? s.x - player.w : s.x + s.w;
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

  player.vy += GRAVITY;
  player.x  += player.vx;
  player.y  += player.vy;

  resolveCollisions();

  // ── Door transitions ──────────────────────────────────────────────────────
  const room = rooms[currentRoomIndex];

  if (room.hasDoorRight && player.x + player.w > canvas.width) {
    if (currentRoomIndex + 1 < rooms.length) {
      enterRoom(currentRoomIndex + 1, true);
      return;
    }
  }
  if (room.hasDoorLeft && player.x < 0) {
    if (currentRoomIndex - 1 >= 0) {
      enterRoom(currentRoomIndex - 1, false);
      return;
    }
  }

  // World bounds (no door on that side)
  if (player.x < 0)                        { player.x = 0; player.vx = 0; }
  if (player.x + player.w > canvas.width)  { player.x = canvas.width - player.w; player.vx = 0; }

  // Fell out — respawn in current room
  if (player.y > canvas.height + 50) {
    player.x = 60; player.y = FLOOR_Y - PLAYER_SIZE;
    player.vx = 0; player.vy = 0;
  }

  // Blink timer
  player.blinkTimer++;
  if (player.blinkTimer > 180) {
    player.blinking = true;
    if (player.blinkTimer > 190) { player.blinking = false; player.blinkTimer = 0; }
  }
}

// ─── Draw helpers ─────────────────────────────────────────────────────────────
function drawBackground(room) {
  const grad = ctx.createLinearGradient(0, 0, 0, canvas.height);
  grad.addColorStop(0, room.bgTop);
  grad.addColorStop(1, room.bgBot);
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, canvas.width, canvas.height);

  // Stars — deterministic per room
  ctx.fillStyle = 'rgba(255,255,255,0.55)';
  let s = currentRoomIndex * 7919 + 13;
  for (let i = 0; i < 20; i++) {
    s = Math.imul(s, 1664525) + 1013904223 | 0;
    const sx = (s >>> 0) % canvas.width;
    s = Math.imul(s, 1664525) + 1013904223 | 0;
    const sy = (s >>> 0) % Math.floor(canvas.height * 0.45);
    ctx.fillRect(sx, sy, 2, 2);
  }
}

function drawPlatform(p, isFloor) {
  ctx.fillStyle = isFloor ? '#16213e' : '#e94560';
  ctx.fillRect(p.x, p.y, p.w, p.h);
  ctx.fillStyle = isFloor ? '#1a2a50' : '#ff6b81';
  ctx.fillRect(p.x, p.y, p.w, 4);
  ctx.fillStyle = 'rgba(0,0,0,0.35)';
  ctx.fillRect(p.x, p.y + p.h - 3, p.w, 3);
}

function drawBox(b) {
  ctx.fillStyle = '#7a4f28';
  ctx.fillRect(b.x, b.y, b.w, b.h);
  ctx.strokeStyle = '#4a2e10';
  ctx.lineWidth = 2;
  ctx.strokeRect(b.x + 1, b.y + 1, b.w - 2, b.h - 2);
  // X cross
  ctx.strokeStyle = '#4a2e10';
  ctx.lineWidth = 1;
  ctx.beginPath(); ctx.moveTo(b.x + 4, b.y + 4); ctx.lineTo(b.x + b.w - 4, b.y + b.h - 4); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(b.x + b.w - 4, b.y + 4); ctx.lineTo(b.x + 4, b.y + b.h - 4); ctx.stroke();
  // top highlight
  ctx.fillStyle = 'rgba(255,255,255,0.12)';
  ctx.fillRect(b.x, b.y, b.w, 3);
}

function drawStatue(s) {
  const capH  = Math.max(6,  Math.floor(s.h * 0.12));
  const baseH = Math.max(8,  Math.floor(s.h * 0.16));
  const bodyH = s.h - capH - baseH;
  // base
  ctx.fillStyle = '#4a4a4a';
  ctx.fillRect(s.x - 4, s.y + capH + bodyH, s.w + 8, baseH);
  // body
  ctx.fillStyle = '#686868';
  ctx.fillRect(s.x, s.y + capH, s.w, bodyH);
  // cap
  ctx.fillStyle = '#555';
  ctx.fillRect(s.x - 4, s.y, s.w + 8, capH);
  // side highlight
  ctx.fillStyle = 'rgba(255,255,255,0.08)';
  ctx.fillRect(s.x, s.y + capH, 3, bodyH);
}

function drawDoor(side) {
  const dw = 18, dh = 68;
  const x  = side === 'left' ? 0 : canvas.width - dw;
  const y  = FLOOR_Y - dh;
  // frame
  ctx.fillStyle = '#a06010';
  ctx.fillRect(x, y - 6, dw, dh + 6);
  // opening
  const ox = side === 'left' ? x + 4 : x;
  ctx.fillStyle = '#0a0a0a';
  ctx.fillRect(ox, y, dw - 4, dh - 4);
  // glow
  ctx.fillStyle = 'rgba(255, 190, 40, 0.12)';
  ctx.fillRect(x, y, dw, dh);
}

function drawRoomLabel(room) {
  if (roomLabelTimer <= 0) return;
  const alpha = Math.min(1, roomLabelTimer / 30);
  ctx.save();
  ctx.globalAlpha = alpha;
  const text = `${currentRoomIndex === 0 ? '🏚 ' : ''}${room.name}`;
  ctx.font = 'bold 15px monospace';
  const tw = ctx.measureText(room.name).width;
  ctx.fillStyle = 'rgba(0,0,0,0.55)';
  ctx.fillRect(canvas.width / 2 - tw / 2 - 12, 14, tw + 24, 28);
  ctx.fillStyle = '#fff';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(room.name, canvas.width / 2, 28);
  ctx.restore();
  roomLabelTimer--;
}

function drawPlayer() {
  const { x, y, w, h } = player;

  // shadow
  ctx.fillStyle = 'rgba(0,0,0,0.3)';
  ctx.fillRect(x + 4, y + h - 4, w, 8);

  // body
  const bodyGrad = ctx.createLinearGradient(x, y, x + w, y + h);
  bodyGrad.addColorStop(0, '#f5a623');
  bodyGrad.addColorStop(1, '#d4880f');
  ctx.fillStyle = bodyGrad;
  ctx.fillRect(x, y, w, h);

  // ears
  ctx.fillStyle = '#f5a623';
  ctx.fillRect(x + 4, y - 7, 8, 8);
  ctx.fillRect(x + w - 12, y - 7, 8, 8);
  ctx.fillStyle = '#ffcdd2';
  ctx.fillRect(x + 6, y - 5, 4, 5);
  ctx.fillRect(x + w - 10, y - 5, 4, 5);

  // eyes
  const eyeY = player.blinking ? y + 11 : y + 9;
  const eyeH = player.blinking ? 2 : 7;
  ctx.fillStyle = '#fff';
  ctx.fillRect(x + 6, eyeY, 8, eyeH);
  ctx.fillRect(x + w - 14, eyeY, 8, eyeH);
  if (!player.blinking) {
    ctx.fillStyle = '#222';
    ctx.fillRect(x + 9, y + 12, 4, 4);
    ctx.fillRect(x + w - 11, y + 12, 4, 4);
    ctx.fillStyle = '#fff';
    ctx.fillRect(x + 11, y + 12, 1, 1);
    ctx.fillRect(x + w - 9, y + 12, 1, 1);
  }

  // nose
  ctx.fillStyle = '#e25555';
  ctx.fillRect(x + w / 2 - 3, y + 20, 6, 4);

  // whiskers
  ctx.strokeStyle = 'rgba(255,255,255,0.6)';
  ctx.lineWidth = 1;
  ctx.beginPath(); ctx.moveTo(x + 2, y + 22); ctx.lineTo(x - 10, y + 20); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(x + 2, y + 24); ctx.lineTo(x - 10, y + 26); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(x + w - 2, y + 22); ctx.lineTo(x + w + 10, y + 20); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(x + w - 2, y + 24); ctx.lineTo(x + w + 10, y + 26); ctx.stroke();

  // tail
  ctx.strokeStyle = '#f5a623';
  ctx.lineWidth = 3;
  ctx.lineCap = 'round';
  ctx.beginPath();
  const tailX   = player.vx >= 0 ? x - 2 : x + w + 2;
  const curlDir = player.vx >= 0 ? -1 : 1;
  ctx.moveTo(tailX, y + h - 6);
  ctx.quadraticCurveTo(tailX + curlDir * 18, y + h + 4, tailX + curlDir * 12, y + h - 14);
  ctx.stroke();
}

// ─── Render ───────────────────────────────────────────────────────────────────
function draw() {
  ctx.clearRect(0, 0, canvas.width, canvas.height);

  const room = rooms[currentRoomIndex];
  drawBackground(room);

  // Doors
  if (room.hasDoorLeft)  drawDoor('left');
  if (room.hasDoorRight) drawDoor('right');

  // Platforms (skip index 0 = floor, draw last)
  for (let i = 1; i < room.platforms.length; i++) drawPlatform(room.platforms[i], false);
  drawPlatform(room.platforms[0], true); // floor on top

  // Boxes & statues
  for (const b of room.boxes)   drawBox(b);
  for (const s of room.statues) drawStatue(s);

  drawPlayer();
  drawRoomLabel(room);
}

// ─── Game loop ────────────────────────────────────────────────────────────────
function loop() {
  update();
  draw();
  requestAnimationFrame(loop);
}

requestAnimationFrame(loop);
