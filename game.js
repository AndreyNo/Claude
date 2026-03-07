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

// ─── Wands ────────────────────────────────────────────────────────────────────
const WANDS = [
  { name: 'Палочка (обычная)', cost: 0,   range: 55,  color: '#c8a060', glow: 'rgba(200,160,96,0.5)',  cooldown: 900,  abilityName: 'Ножи вперёд'   },
  { name: 'Палочка Серебра',   cost: 25,  range: 75,  color: '#80aaff', glow: 'rgba(128,170,255,0.6)', cooldown: 600,  abilityName: 'Вращающийся нож' },
  { name: 'Палочка Аметиста',  cost: 50,  range: 95,  color: '#cc66ff', glow: 'rgba(204,102,255,0.6)', cooldown: 900,  abilityName: 'Кислотный дождь' },
  { name: 'Палочка Легенды',   cost: 100, range: 120, color: '#ffd700', glow: 'rgba(255,215,0,0.7)',   cooldown: 1500, abilityName: 'Молния'          },
];

// ─── Destructible object HP ───────────────────────────────────────────────────
const BOX_MAX_HP         = 150;
const STATUE_MAX_HP      = 300;
const VICTORY_THRESHOLD  = 0.6; // 60% of palace destroyed = win

const roomBoxHp    = rooms.map(r => r.boxes.map(()   => ({ hp: BOX_MAX_HP,    maxHp: BOX_MAX_HP    })));
const roomStatueHp = rooms.map(r => r.statues.map(() => ({ hp: STATUE_MAX_HP, maxHp: STATUE_MAX_HP })));

const palaceTotalObjects = rooms.reduce((s, r) => s + r.boxes.length + r.statues.length, 0);
let palaceDestroyedCount = 0;
let gameTimer = 25 * 60 * 60; // 25 minutes at 60 fps
let gameWon   = false;

// ─── NPC Config ───────────────────────────────────────────────────────────────
const NPC_CFG = {
  sheryl:       { w:30, h:24, maxHp:1500,     damage:15, hostile:true,  ranged:false, aggroRange:200, attackRange:38, attackCooldown:90,  speed:2.5, label:'Шерил'    },
  hungryNikita: { w:24, h:34, maxHp:2000,     damage:20, hostile:true,  ranged:false, aggroRange:250, attackRange:38, attackCooldown:80,  speed:2.2, label:'Никита'    },
  guard:        { w:28, h:36, maxHp:2500,     damage:5,  hostile:true,  ranged:false, aggroRange:170, attackRange:42, attackCooldown:120, speed:1.5, label:'Охранник'  },
  killer:       { w:28, h:36, maxHp:3500,     damage:25, hostile:true,  ranged:true,  aggroRange:320, attackRange:300,attackCooldown:110, speed:0.8, label:'Киллер'    },
  frog:         { w:26, h:22, maxHp:500,      damage:0,  hostile:false, ranged:false, aggroRange:0,   attackRange:0,  attackCooldown:0,   speed:0,   label:'Лягушка'   },
  bearTrader:   { w:36, h:40, maxHp:Infinity, damage:0,  hostile:false, ranged:false, aggroRange:0,   attackRange:0,  attackCooldown:0,   speed:0,   label:'Торговец'  },
};

// ─── Room NPC definitions ─────────────────────────────────────────────────────
const ROOM_NPC_DEFS = [
  [{ type:'sheryl',       x:580 }],
  [{ type:'guard',        x:430 }],
  [{ type:'bearTrader',   x:400 }],
  [{ type:'killer',       x:540 }],
  [{ type:'frog',         x:310 }, { type:'sheryl',       x:610 }],
  [{ type:'guard',        x:320 }, { type:'killer',       x:660 }],
  [{ type:'hungryNikita', x:400 }],
  [{ type:'killer',       x:520 }],
  [{ type:'frog',         x:390 }],
  [{ type:'killer',       x:610 }, { type:'hungryNikita', x:190 }],
];

// ─── NPC state ────────────────────────────────────────────────────────────────
let npcs        = [];
let projectiles = [];
let effects     = [];
const mouse     = { x: 0, y: 0 };

function createNPC(def) {
  const cfg = NPC_CFG[def.type];
  return {
    type:           def.type,
    x:              def.x,
    y:              FLOOR_Y - cfg.h,
    w:              cfg.w,
    h:              cfg.h,
    damage:         cfg.damage,
    hostile:        cfg.hostile,
    ranged:         cfg.ranged || false,
    aggroRange:     cfg.aggroRange,
    attackRange:    cfg.attackRange,
    attackCooldown: cfg.attackCooldown,
    speed:          cfg.speed,
    label:          cfg.label,
    hp:             cfg.maxHp,
    maxHp:          cfg.maxHp,
    hitFlash:       0,
    vx:             0,
    attackTimer:    0,
    aggro:          false,
    facing:         1,
    animTimer:      0,
    shoutTimer:     0,
  };
}

function initRoomNPCs(idx) {
  npcs        = (ROOM_NPC_DEFS[idx] || []).map(createNPC);
  projectiles = [];
  effects     = [];
}

// ─── Room state ───────────────────────────────────────────────────────────────
let currentRoomIndex = 1;
let roomLabelTimer   = 120;

function enterRoom(newIndex, fromLeft) {
  currentRoomIndex = newIndex;
  roomLabelTimer   = 120;
  player.x  = fromLeft ? 20 : canvas.width - PLAYER_SIZE - 20;
  player.y  = FLOOR_Y - PLAYER_SIZE;
  player.vx = 0;
  player.vy = 0;
  player.onGround = false;
  initRoomNPCs(newIndex);
}

// ─── Player ───────────────────────────────────────────────────────────────────
const player = {
  x:               60,
  y:               FLOOR_Y - PLAYER_SIZE,
  w:               PLAYER_SIZE,
  h:               PLAYER_SIZE,
  vx:              0,
  vy:              0,
  onGround:        false,
  blinkTimer:      0,
  blinking:        false,
  health:          100,
  maxHealth:       100,
  invincibleTimer: 0,
  water:           0,
  wand:            0,
  ownedWands:      new Set([0]),
  cooldowns:       [0, 0, 0, 0],
  attackTimer:     0,
  attackFrame:     0,
  facing:          1,
};

let gameOver = false;
let shopOpen = false;

// ─── Shop & attack helpers ────────────────────────────────────────────────────
function tryOpenShop() {
  const near = npcs.find(n =>
    n.type === 'bearTrader' &&
    Math.abs((n.x + n.w / 2) - (player.x + player.w / 2)) < 90 &&
    Math.abs((n.y + n.h / 2) - (player.y + player.h / 2)) < 80);
  if (near) shopOpen = true;
}

function buyWand(tier) {
  const wand = WANDS[tier];
  if (player.ownedWands.has(tier)) {   // already owned — just equip
    player.wand = tier;
    shopOpen    = false;
    return;
  }
  if (player.water >= wand.cost) {
    player.water -= wand.cost;
    player.ownedWands.add(tier);
    player.wand = tier;
    shopOpen    = false;
  }
}

function selectWand(tier) {
  if (player.ownedWands.has(tier)) player.wand = tier;
}

// ─── NPC damage ───────────────────────────────────────────────────────────────
function damageNPC(npc, amount) {
  if (npc.hp === Infinity) return;
  npc.hp       = Math.max(0, npc.hp - amount);
  npc.hitFlash = 10;
  if (npc.hp <= 0) {
    const idx = npcs.indexOf(npc);
    if (idx !== -1) npcs.splice(idx, 1);
  }
}

// ─── Object damage (boxes / statues) ─────────────────────────────────────────
function damageObject(roomIdx, type, objIdx, amount) {
  const arr = type === 'box' ? roomBoxHp[roomIdx] : roomStatueHp[roomIdx];
  const obj = arr[objIdx];
  if (obj.hp <= 0) return;
  obj.hp = Math.max(0, obj.hp - amount);
  if (obj.hp <= 0) {
    player.water += type === 'box' ? 5 : 10;
    palaceDestroyedCount++;
  }
}

// ─── Abilities ────────────────────────────────────────────────────────────────
function fireAbility(mx, my) {
  const tier = player.wand;
  if (player.cooldowns[tier] > 0) return;
  player.cooldowns[tier] = WANDS[tier].cooldown;
  switch (tier) {
    case 0: fireKnives();            break;
    case 1: fireOrbit();             break;
    case 2: fireAcidRain(mx, my);   break;
    case 3: fireLightning(mx, my);  break;
  }
}

function fireKnives() {
  const pcx = player.x + player.w / 2;
  const pcy = player.y + player.h / 2;
  for (let k = -2; k <= 2; k++) {
    const angle = k * 0.14;
    const spd   = 10;
    effects.push({
      type: 'knife', x: pcx - 9, y: pcy - 3,
      vx: player.facing * spd * Math.cos(angle),
      vy: spd * Math.sin(angle),
      w: 18, h: 6,
      life: 55, maxLife: 55, damage: 500, hit: false,
    });
  }
}

function fireOrbit() {
  const old = effects.findIndex(e => e.type === 'orbit');
  if (old !== -1) effects.splice(old, 1);
  effects.push({
    type: 'orbit', angle: 0, radius: 58,
    life: 600, maxLife: 600, damage: 1000,
    npcCooldowns: new Map(), objCooldowns: new Map(),
  });
}

function fireAcidRain(mx, my) {
  const drops = [];
  for (let i = 0; i < 18; i++) {
    drops.push({
      x: mx + (Math.random() - 0.5) * 120,
      y: -20 - Math.random() * 80,
      speed: 9 + Math.random() * 5,
    });
  }
  effects.push({
    type: 'rain', cx: mx, width: 120,
    life: 200, maxLife: 200, damage: 1700,
    drops, applied: false,
  });
}

function fireLightning(mx, my) {
  let target = null, minDist = Infinity;
  for (const npc of npcs) {
    if (!npc.hostile) continue;
    const d = Math.hypot((npc.x + npc.w / 2) - mx, (npc.y + npc.h / 2) - my);
    if (d < minDist) { minDist = d; target = npc; }
  }
  const tx = target ? target.x + target.w / 2 : mx;
  const ty = target ? target.y : my;
  const segs = [{ x: tx, y: -10 }];
  for (let i = 1; i < 9; i++) {
    const t  = i / 9;
    segs.push({ x: tx + (Math.random() - 0.5) * 40 * Math.sin(t * Math.PI), y: -10 + t * (ty + 10) });
  }
  segs.push({ x: tx, y: ty });
  if (target) damageNPC(target, 2500);
  // Also damage objects near the strike point
  const room = rooms[currentRoomIndex];
  room.boxes.forEach((b, bi) => {
    if (Math.hypot((b.x + b.w / 2) - tx, (b.y + b.h / 2) - ty) < 120)
      damageObject(currentRoomIndex, 'box', bi, 2500);
  });
  room.statues.forEach((s, si) => {
    if (Math.hypot((s.x + s.w / 2) - tx, (s.y + s.h / 2) - ty) < 120)
      damageObject(currentRoomIndex, 'statue', si, 2500);
  });
  effects.push({ type: 'lightning', segs, life: 36, maxLife: 36 });
}

// ─── Update effects ────────────────────────────────────────────────────────────
function updateEffects() {
  const pcx = player.x + player.w / 2;
  const pcy = player.y + player.h / 2;

  for (let i = effects.length - 1; i >= 0; i--) {
    const e = effects[i];
    e.life--;
    if (e.life <= 0) { effects.splice(i, 1); continue; }

    if (e.type === 'knife') {
      e.x += e.vx; e.y += e.vy;
      if (!e.hit) {
        for (const npc of npcs) {
          if (npc.hostile && overlaps(e, npc)) {
            damageNPC(npc, e.damage); e.hit = true; e.life = 0; break;
          }
        }
      }
      if (!e.hit) {
        const room = rooms[currentRoomIndex];
        room.boxes.forEach((b, bi) => {
          if (e.hit || roomBoxHp[currentRoomIndex][bi].hp <= 0) return;
          if (overlaps(e, b)) { damageObject(currentRoomIndex, 'box', bi, e.damage); e.hit = true; e.life = 0; }
        });
        if (!e.hit) room.statues.forEach((s, si) => {
          if (e.hit || roomStatueHp[currentRoomIndex][si].hp <= 0) return;
          if (overlaps(e, s)) { damageObject(currentRoomIndex, 'statue', si, e.damage); e.hit = true; e.life = 0; }
        });
      }
    }

    if (e.type === 'orbit') {
      e.angle += 0.09;
      const kx = pcx + Math.cos(e.angle) * e.radius;
      const ky = pcy + Math.sin(e.angle) * e.radius;
      const kb = { x: kx - 10, y: ky - 10, w: 20, h: 20 };
      for (const npc of [...npcs]) {
        if (!npc.hostile) continue;
        const cd = e.npcCooldowns.get(npc) || 0;
        if (cd > 0) { e.npcCooldowns.set(npc, cd - 1); continue; }
        if (overlaps(kb, npc)) { damageNPC(npc, e.damage); e.npcCooldowns.set(npc, 60); }
      }
      const room = rooms[currentRoomIndex];
      room.boxes.forEach((b, bi) => {
        if (roomBoxHp[currentRoomIndex][bi].hp <= 0) return;
        const key = `b${bi}`;
        const cd = e.objCooldowns.get(key) || 0;
        if (cd > 0) { e.objCooldowns.set(key, cd - 1); return; }
        if (overlaps(kb, b)) { damageObject(currentRoomIndex, 'box', bi, e.damage); e.objCooldowns.set(key, 60); }
      });
      room.statues.forEach((s, si) => {
        if (roomStatueHp[currentRoomIndex][si].hp <= 0) return;
        const key = `s${si}`;
        const cd = e.objCooldowns.get(key) || 0;
        if (cd > 0) { e.objCooldowns.set(key, cd - 1); return; }
        if (overlaps(kb, s)) { damageObject(currentRoomIndex, 'statue', si, e.damage); e.objCooldowns.set(key, 60); }
      });
    }

    if (e.type === 'rain') {
      for (const d of e.drops) { d.x += (Math.random() - 0.5) * 0.5; d.y += d.speed; }
      e.drops = e.drops.filter(d => d.y < canvas.height + 10);
      if (!e.applied && e.life < e.maxLife - 30) {
        e.applied = true;
        for (const npc of [...npcs]) {
          if (!npc.hostile) continue;
          if (Math.abs((npc.x + npc.w / 2) - e.cx) < e.width / 2) damageNPC(npc, e.damage);
        }
        const room = rooms[currentRoomIndex];
        room.boxes.forEach((b, bi) => {
          if (Math.abs((b.x + b.w / 2) - e.cx) < e.width / 2) damageObject(currentRoomIndex, 'box', bi, e.damage);
        });
        room.statues.forEach((s, si) => {
          if (Math.abs((s.x + s.w / 2) - e.cx) < e.width / 2) damageObject(currentRoomIndex, 'statue', si, e.damage);
        });
      }
    }
  }
}

const WAND_MELEE_DMG = [50, 100, 150, 300];

function tryAttack() {
  if (player.attackTimer > 0) return;
  player.attackTimer = 22;
  player.attackFrame = 12;
  const range = WANDS[player.wand].range;
  const pcx   = player.x + player.w / 2;
  const pcy   = player.y + player.h / 2;
  const room  = rooms[currentRoomIndex];
  const dmg   = WAND_MELEE_DMG[player.wand];

  room.boxes.forEach((b, i) => {
    if (roomBoxHp[currentRoomIndex][i].hp <= 0) return;
    if (Math.hypot(b.x + b.w / 2 - pcx, b.y + b.h / 2 - pcy) < range) {
      damageObject(currentRoomIndex, 'box', i, dmg);
    }
  });
  room.statues.forEach((s, i) => {
    if (roomStatueHp[currentRoomIndex][i].hp <= 0) return;
    if (Math.hypot(s.x + s.w / 2 - pcx, s.y + s.h / 2 - pcy) < range) {
      damageObject(currentRoomIndex, 'statue', i, dmg);
    }
  });
}

// ─── Input ────────────────────────────────────────────────────────────────────
const keys = {};

canvas.setAttribute('tabindex', '0');
canvas.focus();

window.addEventListener('click', () => {
  if (gameOver) restartGame();
  else canvas.focus();
});

canvas.addEventListener('keydown', e => {
  if (['Space','ArrowLeft','ArrowRight','ArrowUp'].includes(e.code)) e.preventDefault();
});
canvas.addEventListener('keyup', e => { keys[e.code] = false; });

window.addEventListener('keydown', e => {
  if (['Space','ArrowLeft','ArrowRight','ArrowUp'].includes(e.code)) e.preventDefault();

  if (gameOver) {
    if (e.code === 'Enter') restartGame();
    return;
  }

  if (shopOpen) {
    if (e.code === 'Digit1') buyWand(0);
    if (e.code === 'Digit2') buyWand(1);
    if (e.code === 'Digit3') buyWand(2);
    if (e.code === 'Digit4') buyWand(3);
    if (e.code === 'Escape') shopOpen = false;
    return; // block movement while shop is open
  }

  keys[e.code] = true;
  if (e.code === 'KeyE') tryOpenShop();
  if (e.code === 'KeyF') tryAttack();
  if (e.code === 'Digit1') selectWand(0);
  if (e.code === 'Digit2') selectWand(1);
  if (e.code === 'Digit3') selectWand(2);
  if (e.code === 'Digit4') selectWand(3);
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

// ─── Mouse tracking ───────────────────────────────────────────────────────────
canvas.addEventListener('mousemove', e => {
  const r = canvas.getBoundingClientRect();
  mouse.x = (e.clientX - r.left) * (canvas.width  / r.width);
  mouse.y = (e.clientY - r.top)  * (canvas.height / r.height);
});
canvas.addEventListener('mousedown', e => {
  if (e.button !== 0) return;
  if (!gameOver && !shopOpen) fireAbility(mouse.x, mouse.y);
});

// ─── AABB collision helper ────────────────────────────────────────────────────
function overlaps(a, b) {
  return a.x < b.x + b.w && a.x + a.w > b.x &&
         a.y < b.y + b.h && a.y + a.h > b.y;
}

// ─── Resolve player vs solids ─────────────────────────────────────────────────
function resolveCollisions() {
  const room     = rooms[currentRoomIndex];
  const dest     = roomBoxHp[currentRoomIndex];
  const liveBoxes = room.boxes.filter((_, i) => dest[i].hp > 0);
  const solids   = [...room.platforms, ...liveBoxes];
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

// ─── Damage & restart ─────────────────────────────────────────────────────────
function damagePlayer(amount) {
  if (player.invincibleTimer > 0) return;
  player.health = Math.max(0, player.health - amount);
  player.invincibleTimer = 90;
  if (player.health <= 0) gameOver = true;
}

function restartGame() {
  player.health          = player.maxHealth;
  player.water           = 0;
  player.wand            = 0;
  player.ownedWands      = new Set([0]);
  player.cooldowns       = [0, 0, 0, 0];
  player.attackTimer     = 0;
  player.attackFrame     = 0;
  player.facing          = 1;
  player.x               = 60;
  player.y               = FLOOR_Y - PLAYER_SIZE;
  player.vx              = 0;
  player.vy              = 0;
  player.invincibleTimer = 0;
  currentRoomIndex       = 1;
  roomLabelTimer         = 120;
  gameOver               = false;
  gameWon                = false;
  shopOpen               = false;
  palaceDestroyedCount   = 0;
  gameTimer              = 25 * 60 * 60;
  rooms.forEach((r, ri) => {
    r.boxes.forEach((_, i)   => { roomBoxHp[ri][i].hp    = BOX_MAX_HP;    });
    r.statues.forEach((_, i) => { roomStatueHp[ri][i].hp = STATUE_MAX_HP; });
  });
  initRoomNPCs(1);
}

// ─── Update NPCs ──────────────────────────────────────────────────────────────
function updateNPCs() {
  for (const npc of npcs) {
    npc.attackTimer = Math.max(0, npc.attackTimer - 1);
    npc.shoutTimer  = Math.max(0, npc.shoutTimer  - 1);
    npc.hitFlash    = Math.max(0, npc.hitFlash    - 1);
    npc.animTimer++;

    if (!npc.hostile) {
      if (npc.type === 'frog' && npc.animTimer % 90 === 0) {
        npc.vx = (Math.random() < 0.5 ? -1 : 1) * (Math.random() * 1.5 + 0.5);
      }
      npc.x += npc.vx;
      npc.vx *= 0.92;
      npc.x = Math.max(20, Math.min(canvas.width - npc.w - 20, npc.x));
      continue;
    }

    const pcx  = player.x + player.w / 2;
    const pcy  = player.y + player.h / 2;
    const ncx  = npc.x + npc.w / 2;
    const ncy  = npc.y + npc.h / 2;
    const dx   = pcx - ncx;
    const dy   = pcy - ncy;
    const dist = Math.sqrt(dx * dx + dy * dy);

    npc.aggro  = dist < npc.aggroRange;
    if (dx !== 0) npc.facing = dx > 0 ? 1 : -1;

    if (npc.aggro) {
      if (npc.ranged) {
        // Back off if player too close
        if (Math.abs(dx) < 120) npc.x -= npc.facing * npc.speed;
        // Shoot horizontally
        if (Math.abs(dx) < npc.attackRange && npc.attackTimer === 0) {
          npc.attackTimer = npc.attackCooldown;
          projectiles.push({
            x:      npc.facing > 0 ? npc.x + npc.w : npc.x - 12,
            y:      ncy - 4,
            vx:     npc.facing * 7,
            vy:     0,
            w:      12, h: 5,
            damage: npc.damage,
          });
        }
      } else {
        // Move toward player
        if (dist > npc.attackRange) {
          npc.x += npc.facing * npc.speed;
        } else if (npc.attackTimer === 0) {
          if (npc.type === 'guard') npc.shoutTimer = 50;
          damagePlayer(npc.damage);
          npc.attackTimer = npc.attackCooldown;
        }
      }
    } else {
      // Idle patrol
      if (npc.animTimer % 120 === 0) npc.facing *= -1;
      npc.x += npc.facing * Math.min(npc.speed * 0.4, 1);
    }

    npc.x = Math.max(10, Math.min(canvas.width - npc.w - 10, npc.x));
  }

  // Update projectiles
  for (let i = projectiles.length - 1; i >= 0; i--) {
    const p = projectiles[i];
    p.x += p.vx;
    p.y += p.vy;
    if (p.x < -20 || p.x > canvas.width + 20) {
      projectiles.splice(i, 1);
      continue;
    }
    if (overlaps(player, p)) {
      damagePlayer(p.damage);
      projectiles.splice(i, 1);
    }
  }
}

// ─── Update ───────────────────────────────────────────────────────────────────
function update() {
  // Timer counts down regardless of shop state, stops on game over
  if (!gameOver) {
    gameTimer = Math.max(0, gameTimer - 1);
    if (gameTimer <= 0) {
      gameWon  = palaceDestroyedCount / palaceTotalObjects >= VICTORY_THRESHOLD;
      gameOver = true;
    }
  }

  if (gameOver || shopOpen) return;

  player.invincibleTimer = Math.max(0, player.invincibleTimer - 1);
  player.attackTimer     = Math.max(0, player.attackTimer - 1);
  player.attackFrame     = Math.max(0, player.attackFrame - 1);
  for (let i = 0; i < 4; i++) player.cooldowns[i] = Math.max(0, player.cooldowns[i] - 1);

  if (player.vx > 0) player.facing =  1;
  if (player.vx < 0) player.facing = -1;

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

  updateNPCs();
  updateEffects();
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

function drawBox(b, hpObj) {
  ctx.fillStyle = '#7a4f28';
  ctx.fillRect(b.x, b.y, b.w, b.h);
  ctx.strokeStyle = '#4a2e10';
  ctx.lineWidth = 2;
  ctx.strokeRect(b.x + 1, b.y + 1, b.w - 2, b.h - 2);
  ctx.strokeStyle = '#4a2e10';
  ctx.lineWidth = 1;
  ctx.beginPath(); ctx.moveTo(b.x + 4, b.y + 4); ctx.lineTo(b.x + b.w - 4, b.y + b.h - 4); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(b.x + b.w - 4, b.y + 4); ctx.lineTo(b.x + 4, b.y + b.h - 4); ctx.stroke();
  ctx.fillStyle = 'rgba(255,255,255,0.12)';
  ctx.fillRect(b.x, b.y, b.w, 3);
  if (hpObj && hpObj.hp < hpObj.maxHp) {
    const pct = hpObj.hp / hpObj.maxHp;
    ctx.fillStyle = '#300'; ctx.fillRect(b.x, b.y - 5, b.w, 3);
    ctx.fillStyle = pct > 0.5 ? '#4d4' : '#f84';
    ctx.fillRect(b.x, b.y - 5, Math.floor(b.w * pct), 3);
  }
}

function drawStatue(s, hpObj) {
  const capH  = Math.max(6,  Math.floor(s.h * 0.12));
  const baseH = Math.max(8,  Math.floor(s.h * 0.16));
  const bodyH = s.h - capH - baseH;
  ctx.fillStyle = '#4a4a4a';
  ctx.fillRect(s.x - 4, s.y + capH + bodyH, s.w + 8, baseH);
  ctx.fillStyle = '#686868';
  ctx.fillRect(s.x, s.y + capH, s.w, bodyH);
  ctx.fillStyle = '#555';
  ctx.fillRect(s.x - 4, s.y, s.w + 8, capH);
  ctx.fillStyle = 'rgba(255,255,255,0.08)';
  ctx.fillRect(s.x, s.y + capH, 3, bodyH);
  if (hpObj && hpObj.hp < hpObj.maxHp) {
    const pct = hpObj.hp / hpObj.maxHp;
    ctx.fillStyle = '#300'; ctx.fillRect(s.x - 4, s.y - 5, s.w + 8, 3);
    ctx.fillStyle = pct > 0.5 ? '#4d4' : '#f84';
    ctx.fillRect(s.x - 4, s.y - 5, Math.floor((s.w + 8) * pct), 3);
  }
}

function drawDoor(side) {
  const dw = 18, dh = 68;
  const x  = side === 'left' ? 0 : canvas.width - dw;
  const y  = FLOOR_Y - dh;
  ctx.fillStyle = '#a06010';
  ctx.fillRect(x, y - 6, dw, dh + 6);
  const ox = side === 'left' ? x + 4 : x;
  ctx.fillStyle = '#0a0a0a';
  ctx.fillRect(ox, y, dw - 4, dh - 4);
  ctx.fillStyle = 'rgba(255, 190, 40, 0.12)';
  ctx.fillRect(x, y, dw, dh);
}

function drawRoomLabel(room) {
  if (roomLabelTimer <= 0) return;
  const alpha = Math.min(1, roomLabelTimer / 30);
  ctx.save();
  ctx.globalAlpha = alpha;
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

  ctx.fillStyle = 'rgba(0,0,0,0.3)';
  ctx.fillRect(x + 4, y + h - 4, w, 8);

  const bodyGrad = ctx.createLinearGradient(x, y, x + w, y + h);
  bodyGrad.addColorStop(0, '#f5a623');
  bodyGrad.addColorStop(1, '#d4880f');
  ctx.fillStyle = bodyGrad;
  ctx.fillRect(x, y, w, h);

  ctx.fillStyle = '#f5a623';
  ctx.fillRect(x + 4, y - 7, 8, 8);
  ctx.fillRect(x + w - 12, y - 7, 8, 8);
  ctx.fillStyle = '#ffcdd2';
  ctx.fillRect(x + 6, y - 5, 4, 5);
  ctx.fillRect(x + w - 10, y - 5, 4, 5);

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

  ctx.fillStyle = '#e25555';
  ctx.fillRect(x + w / 2 - 3, y + 20, 6, 4);

  ctx.strokeStyle = 'rgba(255,255,255,0.6)';
  ctx.lineWidth = 1;
  ctx.beginPath(); ctx.moveTo(x + 2, y + 22); ctx.lineTo(x - 10, y + 20); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(x + 2, y + 24); ctx.lineTo(x - 10, y + 26); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(x + w - 2, y + 22); ctx.lineTo(x + w + 10, y + 20); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(x + w - 2, y + 24); ctx.lineTo(x + w + 10, y + 26); ctx.stroke();

  ctx.strokeStyle = '#f5a623';
  ctx.lineWidth = 3;
  ctx.lineCap = 'round';
  ctx.beginPath();
  const tailX   = player.vx >= 0 ? x - 2 : x + w + 2;
  const curlDir = player.vx >= 0 ? -1 : 1;
  ctx.moveTo(tailX, y + h - 6);
  ctx.quadraticCurveTo(tailX + curlDir * 18, y + h + 4, tailX + curlDir * 12, y + h - 14);
  ctx.stroke();

  // Wand (idle: small stick in hand; attacking: arc sweep)
  const wand   = WANDS[player.wand];
  const handX  = x + w / 2 + player.facing * (w / 2 - 2);
  const handY  = y + h * 0.58;

  if (player.attackFrame > 0) {
    const progress  = 1 - player.attackFrame / 12;
    const baseAngle = player.facing > 0 ? -0.6 : Math.PI + 0.6;
    const sweepArc  = player.facing * progress * 2.4;
    ctx.save();
    ctx.strokeStyle = wand.color;
    ctx.lineWidth   = 3;
    ctx.lineCap     = 'round';
    ctx.beginPath();
    ctx.arc(handX, handY, 30, baseAngle, baseAngle + sweepArc, player.facing < 0);
    ctx.stroke();
    // Range indicator (faint)
    ctx.strokeStyle = 'rgba(255,255,255,0.12)';
    ctx.lineWidth   = 1;
    ctx.beginPath();
    ctx.arc(x + w / 2, y + h / 2, WANDS[player.wand].range, 0, Math.PI * 2);
    ctx.stroke();
    ctx.restore();
  } else {
    ctx.fillStyle = wand.color;
    ctx.fillRect(handX, handY - 2, player.facing * 12, 3);
  }
}

// ─── NPC draw functions ───────────────────────────────────────────────────────
function drawSheryl(x, y, w, h, facing, t) {
  ctx.save();
  ctx.translate(x + w / 2, y);
  if (facing < 0) ctx.scale(-1, 1);
  const hw = w / 2;

  // Shadow
  ctx.fillStyle = 'rgba(0,0,0,0.25)';
  ctx.fillRect(-hw, h - 2, w, 4);

  // Tail (wag)
  const wag = Math.sin(t * 0.15) * 8;
  ctx.strokeStyle = '#8B4513';
  ctx.lineWidth = 3;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(-hw + 2, h - 8);
  ctx.quadraticCurveTo(-hw - 12, h - 18 + wag, -hw - 6, h - 30 + wag);
  ctx.stroke();

  // Body
  ctx.fillStyle = '#a0522d';
  ctx.fillRect(-hw + 2, 10, w - 4, h - 16);

  // Head
  ctx.fillStyle = '#b06030';
  ctx.fillRect(hw - 15, 2, 15, 14);

  // Floppy ear
  ctx.fillStyle = '#7a3c1a';
  ctx.fillRect(hw - 13, -3, 7, 12);
  ctx.fillRect(hw - 7, -1, 8, 10);

  // Legs (animated)
  const la = Math.floor(t / 8) % 2;
  ctx.fillStyle = '#7a3c1a';
  ctx.fillRect(-hw + 3,  h - 8 + la,        5, 8 - la);
  ctx.fillRect(-hw + 10, h - 8 + (1 - la),  5, 8 - (1 - la));
  ctx.fillRect(hw - 15,  h - 8 + (1 - la),  5, 8 - (1 - la));
  ctx.fillRect(hw - 8,   h - 8 + la,        5, 8 - la);

  // Eye
  ctx.fillStyle = '#111';
  ctx.fillRect(hw - 9, 5, 3, 3);
  ctx.fillStyle = '#fff';
  ctx.fillRect(hw - 8, 5, 1, 1);

  // Nose
  ctx.fillStyle = '#333';
  ctx.fillRect(hw - 4, 11, 4, 3);

  // Tongue
  ctx.fillStyle = '#ff6060';
  ctx.fillRect(hw - 5, 13, 4, 4);

  ctx.restore();
}

function drawHungryNikita(x, y, w, h, facing, t) {
  ctx.save();
  ctx.translate(x + w / 2, y);
  if (facing < 0) ctx.scale(-1, 1);
  const hw = w / 2;

  // Shadow
  ctx.fillStyle = 'rgba(0,0,0,0.25)';
  ctx.fillRect(-hw, h - 2, w, 4);

  // Legs
  const la = Math.floor(t / 10) % 2;
  ctx.fillStyle = '#3a5080';
  ctx.fillRect(-hw + 2,  h - 14 + la * 2,        7, 14 - la * 2);
  ctx.fillRect(hw - 9,   h - 14 + (1 - la) * 2,  7, 14 - (1 - la) * 2);

  // Body
  ctx.fillStyle = '#b03030';
  ctx.fillRect(-hw + 2, 14, w - 4, h - 26);

  // Arms (flailing)
  const armSway = Math.sin(t * 0.12) * 5;
  ctx.fillStyle = '#f0c090';
  ctx.fillRect(-hw - 3, 15 + armSway,  5, 13);
  ctx.fillRect(hw - 2,  15 - armSway,  5, 13);

  // Neck
  ctx.fillStyle = '#f0c090';
  ctx.fillRect(-2, 10, 4, 6);

  // Head
  ctx.fillStyle = '#f0c090';
  ctx.fillRect(-hw + 2, 0, w - 4, 13);

  // Messy hair
  ctx.fillStyle = '#5a2810';
  ctx.fillRect(-hw, -5, w, 7);
  ctx.fillRect(-hw - 2, -3, 6, 6);
  ctx.fillRect(hw - 4,  -3, 6, 6);
  ctx.fillRect(-hw + 4, -8, 5, 6);
  ctx.fillRect(hw - 8,  -7, 5, 5);

  // Eyes (wide, hungry)
  ctx.fillStyle = '#fff';
  ctx.fillRect(-hw + 4, 2, 7, 6);
  ctx.fillRect(hw - 11, 2, 7, 6);
  ctx.fillStyle = '#111';
  ctx.fillRect(-hw + 6, 3, 3, 4);
  ctx.fillRect(hw - 9,  3, 3, 4);
  ctx.fillStyle = '#880000';
  ctx.fillRect(-hw + 7, 4, 2, 2);
  ctx.fillRect(hw - 8,  4, 2, 2);

  // Open mouth
  ctx.fillStyle = '#600';
  ctx.fillRect(-3, 9, 6, 4);
  ctx.fillStyle = '#ff8080';
  ctx.fillRect(-2, 10, 4, 2);

  ctx.restore();
}

function drawGuard(x, y, w, h, facing, aggro, shoutTimer) {
  ctx.save();
  ctx.translate(x + w / 2, y);
  if (facing < 0) ctx.scale(-1, 1);
  const hw = w / 2;

  // Shadow
  ctx.fillStyle = 'rgba(0,0,0,0.25)';
  ctx.fillRect(-hw, h - 2, w, 4);

  // Boots
  ctx.fillStyle = '#222244';
  ctx.fillRect(-hw + 2,  h - 14, 8, 14);
  ctx.fillRect(hw - 10,  h - 14, 8, 14);

  // Body (uniform)
  ctx.fillStyle = '#2255aa';
  ctx.fillRect(-hw + 1, 12, w - 2, h - 24);

  // Belt
  ctx.fillStyle = '#aa8822';
  ctx.fillRect(-hw + 1, h - 16, w - 2, 4);

  // Badge
  ctx.fillStyle = '#ffd700';
  ctx.fillRect(hw - 12, 16, 8, 6);
  ctx.fillStyle = '#ffaa00';
  ctx.fillRect(hw - 11, 17, 6, 4);

  // Arms
  ctx.fillStyle = '#2255aa';
  ctx.fillRect(-hw - 3, 13, 5, 14);
  ctx.fillRect(hw - 2,  13, 5, 14);

  // Neck
  ctx.fillStyle = '#f0c090';
  ctx.fillRect(-2, 8, 4, 6);

  // Head
  ctx.fillStyle = '#f0c090';
  ctx.fillRect(-hw + 3, 2, w - 6, 10);

  // Helmet
  ctx.fillStyle = '#1133aa';
  ctx.fillRect(-hw + 1, -2, w - 2, 8);
  ctx.fillRect(-hw - 1, 1,  w + 2, 4);
  ctx.fillStyle = 'rgba(255,255,255,0.15)';
  ctx.fillRect(-hw + 3, -1, 5, 4);

  // Eyes
  ctx.fillStyle = aggro ? '#ff4444' : '#334466';
  ctx.fillRect(-hw + 6, 4, 4, 4);
  ctx.fillRect(hw - 10, 4, 4, 4);

  ctx.restore();

  // Speech bubble drawn in world space (no flip issue)
  if (shoutTimer > 0) {
    const alpha = Math.min(1, shoutTimer / 50);
    ctx.save();
    ctx.globalAlpha = alpha;
    const bx = facing > 0 ? x + w + 4 : x - 60;
    const by = y - 20;
    ctx.fillStyle = '#fff';
    ctx.fillRect(bx, by, 56, 18);
    // Pointer triangle
    ctx.beginPath();
    if (facing > 0) {
      ctx.moveTo(bx, by + 6);
      ctx.lineTo(bx - 6, by + 9);
      ctx.lineTo(bx, by + 12);
    } else {
      ctx.moveTo(bx + 56, by + 6);
      ctx.lineTo(bx + 62, by + 9);
      ctx.lineTo(bx + 56, by + 12);
    }
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = '#222';
    ctx.font = 'bold 11px monospace';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText('СТОП!', bx + 28, by + 9);
    ctx.restore();
  }
}

function drawKiller(x, y, w, h, facing, aggro) {
  ctx.save();
  ctx.translate(x + w / 2, y);
  if (facing < 0) ctx.scale(-1, 1);
  const hw = w / 2;

  // Shadow
  ctx.fillStyle = 'rgba(0,0,0,0.35)';
  ctx.fillRect(-hw, h - 2, w, 4);

  // Legs
  ctx.fillStyle = '#1a1a1a';
  ctx.fillRect(-hw + 2,  h - 14, 8, 14);
  ctx.fillRect(hw - 10,  h - 14, 8, 14);

  // Coat
  ctx.fillStyle = '#222222';
  ctx.fillRect(-hw, 10, w, h - 22);
  ctx.fillStyle = '#2a2a2a';
  ctx.fillRect(-hw, 10, 5, h - 22);

  // Gun arm
  ctx.fillStyle = '#1a1a1a';
  ctx.fillRect(hw - 2,  16, 8, 5);
  ctx.fillStyle = '#666';
  ctx.fillRect(hw + 4,  16, 14, 4);
  ctx.fillStyle = '#444';
  ctx.fillRect(hw + 3,  18, 6,  8);

  // Other arm
  ctx.fillStyle = '#1a1a1a';
  ctx.fillRect(-hw - 6, 16, 8, 5);

  // Head
  ctx.fillStyle = '#1a1a1a';
  ctx.fillRect(-hw + 2, 2, w - 4, 12);

  // Hat brim
  ctx.fillStyle = '#111';
  ctx.fillRect(-hw, 1, w, 4);
  // Hat top
  ctx.fillRect(-hw + 3, -7, w - 6, 10);

  // Eyes (glow red when aggro)
  ctx.fillStyle = aggro ? '#ff2222' : '#660000';
  ctx.fillRect(-hw + 5, 5, 5, 3);
  ctx.fillRect(hw - 10, 5, 5, 3);
  if (aggro) {
    ctx.fillStyle = 'rgba(255,0,0,0.2)';
    ctx.fillRect(-hw + 3, 3, w - 6, 8);
  }

  ctx.restore();
}

function drawFrog(x, y, w, h, t) {
  ctx.save();
  ctx.translate(x + w / 2, y);
  const hw = w / 2;
  const bob = Math.sin(t * 0.06) * 1.5;

  // Shadow
  ctx.fillStyle = 'rgba(0,0,0,0.25)';
  ctx.fillRect(-hw, h - 2, w, 4);

  // Back legs
  ctx.fillStyle = '#3a8a3a';
  ctx.fillRect(-hw - 4, h - 8, 10, 6);
  ctx.fillRect(hw - 6,  h - 8, 10, 6);

  // Body
  ctx.fillStyle = '#50aa50';
  ctx.fillRect(-hw + 2, 6 + bob, w - 4, h - 12);

  // Belly
  ctx.fillStyle = '#90dd70';
  ctx.fillRect(-hw + 5, 10 + bob, w - 10, h - 18);

  // Head
  ctx.fillStyle = '#50aa50';
  ctx.fillRect(-hw, bob, w, 10);

  // Bulging eyes
  ctx.fillStyle = '#90dd70';
  ctx.fillRect(-hw - 2, -6 + bob, 10, 10);
  ctx.fillRect(hw - 8,  -6 + bob, 10, 10);
  ctx.fillStyle = '#111';
  ctx.fillRect(-hw,     -4 + bob, 5, 5);
  ctx.fillRect(hw - 6,  -4 + bob, 5, 5);
  ctx.fillStyle = '#fff';
  ctx.fillRect(-hw,     -4 + bob, 2, 2);
  ctx.fillRect(hw - 6,  -4 + bob, 2, 2);

  // Smile
  ctx.fillStyle = '#2a6a2a';
  ctx.fillRect(-hw + 3, 5 + bob, w - 6, 2);

  ctx.restore();
}

function drawBearTrader(x, y, w, h) {
  ctx.save();
  ctx.translate(x + w / 2, y);
  const hw = w / 2;

  // Shadow
  ctx.fillStyle = 'rgba(0,0,0,0.3)';
  ctx.fillRect(-hw - 1, h - 2, w + 4, 5);

  // Legs
  ctx.fillStyle = '#6b4423';
  ctx.fillRect(-hw + 3,  h - 14, 10, 14);
  ctx.fillRect(hw - 13,  h - 14, 10, 14);

  // Body
  ctx.fillStyle = '#8b5e3c';
  ctx.fillRect(-hw, 10, w, h - 20);

  // Belly
  ctx.fillStyle = '#c4956a';
  ctx.fillRect(-hw + 6, 14, w - 12, h - 28);

  // Arms
  ctx.fillStyle = '#8b5e3c';
  ctx.fillRect(-hw - 4, 12, 8, 18);
  ctx.fillRect(hw - 4,  12, 8, 18);

  // Satchel
  ctx.fillStyle = '#a07840';
  ctx.fillRect(hw - 8,  18, 12, 14);
  ctx.fillStyle = '#8a6030';
  ctx.fillRect(hw - 7,  19, 10, 6);

  // Head
  ctx.fillStyle = '#8b5e3c';
  ctx.fillRect(-hw + 2, 0, w - 4, 14);

  // Ears
  ctx.fillStyle = '#7a4c2c';
  ctx.fillRect(-hw + 2, -6, 8, 8);
  ctx.fillRect(hw - 10, -6, 8, 8);
  ctx.fillStyle = '#d4856a';
  ctx.fillRect(-hw + 4, -4, 4, 4);
  ctx.fillRect(hw - 8,  -4, 4, 4);

  // Eyes (friendly)
  ctx.fillStyle = '#222';
  ctx.fillRect(-hw + 7, 3, 5, 5);
  ctx.fillRect(hw - 12, 3, 5, 5);
  ctx.fillStyle = '#fff';
  ctx.fillRect(-hw + 8, 4, 2, 2);
  ctx.fillRect(hw - 11, 4, 2, 2);

  // Nose
  ctx.fillStyle = '#4a2810';
  ctx.fillRect(-3, 9, 6, 4);

  // Smile
  ctx.strokeStyle = '#5a3010';
  ctx.lineWidth = 1.5;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(-4, 12);
  ctx.quadraticCurveTo(0, 15, 4, 12);
  ctx.stroke();

  // Hat
  ctx.fillStyle = '#5a3810';
  ctx.fillRect(-hw, -2, w, 4);
  ctx.fillRect(-hw + 4, -10, w - 8, 10);
  ctx.fillStyle = '#8a5830';
  ctx.fillRect(-hw + 5, -9, 5, 4);

  ctx.restore();
}

// ─── Draw all NPCs ────────────────────────────────────────────────────────────
function drawNPCs() {
  for (const npc of npcs) {
    const { x, y, w, h, type, facing, aggro, shoutTimer, animTimer } = npc;

    switch (type) {
      case 'sheryl':       drawSheryl(x, y, w, h, facing, animTimer);        break;
      case 'hungryNikita': drawHungryNikita(x, y, w, h, facing, animTimer);  break;
      case 'guard':        drawGuard(x, y, w, h, facing, aggro, shoutTimer); break;
      case 'killer':       drawKiller(x, y, w, h, facing, aggro);            break;
      case 'frog':         drawFrog(x, y, w, h, animTimer);                  break;
      case 'bearTrader':   drawBearTrader(x, y, w, h);                       break;
    }

    // Hit flash overlay
    if (npc.hitFlash > 0) {
      ctx.save();
      ctx.globalAlpha = npc.hitFlash / 10 * 0.65;
      ctx.fillStyle = '#ff2222';
      ctx.fillRect(npc.x, npc.y, npc.w, npc.h);
      ctx.restore();
    }

    // HP bar (hostile only, finite HP)
    if (npc.hostile && npc.maxHp !== Infinity) {
      const bw  = npc.w + 10;
      const bx  = npc.x - 5;
      const by  = npc.y - 7;
      const pct = npc.hp / npc.maxHp;
      ctx.fillStyle = '#300';
      ctx.fillRect(bx, by, bw, 4);
      ctx.fillStyle = pct > 0.5 ? '#0d0' : pct > 0.25 ? '#fa0' : '#d00';
      ctx.fillRect(bx, by, Math.floor(bw * pct), 4);
    }

    // Name label
    ctx.font = '9px monospace';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    const lw = ctx.measureText(npc.label).width;
    ctx.fillStyle = 'rgba(0,0,0,0.6)';
    ctx.fillRect(x + w / 2 - lw / 2 - 3, y - 18, lw + 6, 13);
    ctx.fillStyle = npc.hostile && aggro ? '#ff7070' : '#cccccc';
    ctx.fillText(npc.label, x + w / 2, y - 12);

    // [E] prompt for bearTrader when player is close
    if (type === 'bearTrader') {
      const dx = Math.abs((x + w / 2) - (player.x + player.w / 2));
      const dy = Math.abs((y + h / 2) - (player.y + player.h / 2));
      if (dx < 90 && dy < 80) {
        const prompt = '[E] Магазин';
        const pw = ctx.measureText(prompt).width;
        ctx.fillStyle = 'rgba(0,0,0,0.75)';
        ctx.fillRect(x + w / 2 - pw / 2 - 4, y - 34, pw + 8, 14);
        ctx.fillStyle = '#ffd700';
        ctx.fillText(prompt, x + w / 2, y - 27);
      }
    }
  }
}

// ─── Draw projectiles ─────────────────────────────────────────────────────────
function drawProjectiles() {
  for (const p of projectiles) {
    // Glow
    ctx.fillStyle = 'rgba(255,200,0,0.3)';
    ctx.fillRect(p.x - 3, p.y - 3, p.w + 6, p.h + 6);
    // Bullet
    ctx.fillStyle = '#ffd700';
    ctx.fillRect(p.x, p.y, p.w, p.h);
    // Trail
    ctx.fillStyle = 'rgba(255,100,0,0.5)';
    ctx.fillRect(p.x - p.vx * 2, p.y + 1, p.w * 0.6, p.h - 2);
  }
}

// ─── Palace integrity + timer bar (top-center) ───────────────────────────────
function drawPalaceHUD() {
  const destroyed = palaceDestroyedCount / palaceTotalObjects;
  const intact    = 1 - destroyed;
  const totalSec  = Math.ceil(gameTimer / 60);
  const mins      = Math.floor(totalSec / 60);
  const secs      = totalSec % 60;
  const timeStr   = `${mins}:${String(secs).padStart(2, '0')}`;
  const timerUrgent = gameTimer < 60 * 60; // last minute

  const bw = 280, bh = 14;
  const bx = (canvas.width - bw) / 2;
  const by = 8;

  // Background panel
  ctx.fillStyle = 'rgba(0,0,0,0.65)';
  ctx.fillRect(bx - 60, by - 2, bw + 120, bh + 4);

  // Integrity bar (left side)
  ctx.fillStyle = '#300';
  ctx.fillRect(bx, by, bw, bh);
  const intactCol = intact > 0.6 ? '#88ff44' : intact > 0.3 ? '#ffaa00' : '#ff4444';
  ctx.fillStyle = intactCol;
  ctx.fillRect(bx, by, Math.floor(bw * intact), bh);
  ctx.strokeStyle = 'rgba(255,255,255,0.2)'; ctx.lineWidth = 1;
  ctx.strokeRect(bx, by, bw, bh);

  // Victory threshold marker (60%)
  const markX = bx + Math.floor(bw * (1 - VICTORY_THRESHOLD));
  ctx.fillStyle = '#fff';
  ctx.fillRect(markX - 1, by - 2, 2, bh + 4);

  // Labels
  ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
  ctx.font = 'bold 9px monospace';
  ctx.fillStyle = '#fff';
  ctx.fillText(`Дворец: ${Math.round(intact * 100)}%`, bx + bw / 2, by + bh / 2);

  // Timer (right of bar)
  ctx.textAlign = 'left'; ctx.font = `bold 11px monospace`;
  ctx.fillStyle = timerUrgent ? '#ff4444' : '#eee';
  ctx.fillText(timeStr, bx + bw + 8, by + bh / 2);

  // Label left of bar
  ctx.textAlign = 'right'; ctx.font = '9px monospace';
  ctx.fillStyle = '#aaa';
  ctx.fillText('ЦЕЛОСТНОСТЬ', bx - 4, by + bh / 2);
}

// ─── HUD (HP + Water + Wand slots + Cooldown) ────────────────────────────────
function drawHUD() {
  const bw = 168, bh = 14, x = 12, y = 12;
  const slotH = 22, slotGap = 3;
  const totalH = bh * 2 + 8 + slotH * 4 + slotGap * 3 + 14;

  // Background
  ctx.fillStyle = 'rgba(0,0,0,0.65)';
  ctx.fillRect(x - 3, y - 3, bw + 6, totalH);

  // ── HP bar ──────────────────────────────────────────────────────────────
  ctx.fillStyle = '#4a0000';
  ctx.fillRect(x, y, bw, bh);
  const hpPct = player.health / player.maxHealth;
  const hpCol = hpPct > 0.5 ? '#2ecc71' : hpPct > 0.25 ? '#f39c12' : '#e74c3c';
  if (player.invincibleTimer <= 0 || Math.floor(player.invincibleTimer / 6) % 2 === 0) {
    ctx.fillStyle = hpCol;
    ctx.fillRect(x, y, Math.max(0, Math.floor(bw * hpPct)), bh);
  }
  ctx.strokeStyle = 'rgba(255,255,255,0.35)'; ctx.lineWidth = 1;
  ctx.strokeRect(x, y, bw, bh);
  ctx.fillStyle = '#fff'; ctx.font = 'bold 9px monospace';
  ctx.textAlign = 'left'; ctx.textBaseline = 'middle';
  ctx.fillText(`HP  ${player.health} / ${player.maxHealth}`, x + 5, y + bh / 2);

  // ── Water ──────────────────────────────────────────────────────────────
  const wy = y + bh + 4;
  ctx.fillStyle = '#00263a'; ctx.fillRect(x, wy, bw, bh);
  ctx.strokeStyle = 'rgba(128,200,255,0.4)'; ctx.strokeRect(x, wy, bw, bh);
  ctx.fillStyle = '#80ccff'; ctx.font = 'bold 9px monospace';
  ctx.textBaseline = 'middle';
  ctx.fillText(`~  ВОДА  ${player.water}`, x + 5, wy + bh / 2);

  // ── Wand slots ─────────────────────────────────────────────────────────
  const sy0 = wy + bh + 8;
  WANDS.forEach((wand, i) => {
    const sy      = sy0 + i * (slotH + slotGap);
    const active  = player.wand === i;
    const owned   = player.ownedWands.has(i);
    const cd      = player.cooldowns[i];
    const cdPct   = cd / wand.cooldown;

    // Slot background
    ctx.fillStyle = active ? 'rgba(255,255,255,0.12)' : 'rgba(0,0,0,0.3)';
    ctx.fillRect(x, sy, bw, slotH);
    if (active) {
      ctx.strokeStyle = wand.color; ctx.lineWidth = 1;
      ctx.strokeRect(x, sy, bw, slotH);
    }

    if (!owned) {
      // Locked slot
      ctx.fillStyle = '#444'; ctx.font = '9px monospace';
      ctx.textBaseline = 'middle';
      ctx.fillText(`[${i+1}] ${wand.name}`, x + 6, sy + slotH / 2);
      ctx.fillStyle = '#666'; ctx.textAlign = 'right';
      ctx.fillText(`~ ${wand.cost}`, x + bw - 4, sy + slotH / 2);
      ctx.textAlign = 'left';
      return;
    }

    // Key + colour dot + name
    ctx.fillStyle = '#888'; ctx.font = '9px monospace'; ctx.textBaseline = 'middle';
    ctx.fillText(`[${i+1}]`, x + 4, sy + slotH / 2);
    ctx.fillStyle = wand.color;
    ctx.fillRect(x + 24, sy + 5, 8, 8);
    ctx.fillStyle = active ? '#fff' : '#aaa'; ctx.font = '9px monospace';
    ctx.fillText(wand.name, x + 36, sy + slotH / 2);

    // Cooldown bar (right portion)
    if (cd > 0) {
      ctx.fillStyle = '#222';
      ctx.fillRect(x + bw - 46, sy + 4, 42, 6);
      ctx.fillStyle = '#cc6600';
      ctx.fillRect(x + bw - 46, sy + 4, Math.floor(42 * (1 - cdPct)), 6);
      ctx.fillStyle = '#888'; ctx.font = '7px monospace'; ctx.textAlign = 'right';
      ctx.textBaseline = 'middle';
      ctx.fillText(`${(cd / 60).toFixed(0)}с`, x + bw - 3, sy + 7);
      ctx.textAlign = 'left';
    } else {
      ctx.fillStyle = '#55ff55'; ctx.font = 'bold 8px monospace';
      ctx.textAlign = 'right'; ctx.textBaseline = 'middle';
      ctx.fillText('ЛКМ', x + bw - 4, sy + slotH / 2);
      ctx.textAlign = 'left';
    }
  });
}

// ─── Shop overlay ─────────────────────────────────────────────────────────────
function drawShop() {
  const mw = 320, mh = 246;
  const mx = (canvas.width  - mw) / 2;
  const my = (canvas.height - mh) / 2;

  // Panel
  ctx.fillStyle = 'rgba(8,4,0,0.93)';
  ctx.fillRect(mx, my, mw, mh);
  ctx.strokeStyle = '#8b5e3c';
  ctx.lineWidth   = 2;
  ctx.strokeRect(mx, my, mw, mh);
  ctx.strokeStyle = 'rgba(200,160,96,0.25)';
  ctx.lineWidth   = 1;
  ctx.strokeRect(mx + 2, my + 2, mw - 4, mh - 4);

  // Title
  ctx.fillStyle    = '#ffd700';
  ctx.font         = 'bold 13px monospace';
  ctx.textAlign    = 'center';
  ctx.textBaseline = 'top';
  ctx.fillText('МАГАЗИН ТОРГОВЦА', mx + mw / 2, my + 10);

  ctx.fillStyle = '#8b5e3c';
  ctx.fillRect(mx + 10, my + 27, mw - 20, 1);

  // Items
  WANDS.forEach((wand, i) => {
    const iy     = my + 36 + i * 44;
    const owned  = player.ownedWands.has(i);
    const active = player.wand === i;
    const afford = player.water >= wand.cost;

    // Row background
    ctx.fillStyle = active ? 'rgba(139,94,60,0.35)' : 'rgba(255,255,255,0.04)';
    ctx.fillRect(mx + 8, iy, mw - 16, 38);
    if (active) {
      ctx.strokeStyle = 'rgba(255,215,0,0.55)';
      ctx.lineWidth   = 1;
      ctx.strokeRect(mx + 8, iy, mw - 16, 38);
    }

    // Key hint
    ctx.fillStyle    = '#666';
    ctx.font         = '10px monospace';
    ctx.textAlign    = 'left';
    ctx.textBaseline = 'middle';
    ctx.fillText(`[${i + 1}]`, mx + 14, iy + 19);

    // Colour swatch
    ctx.fillStyle = wand.color;
    ctx.fillRect(mx + 34, iy + 12, 12, 12);

    // Name
    ctx.fillStyle = owned || afford ? '#eee' : '#555';
    ctx.font      = '11px monospace';
    ctx.fillText(wand.name, mx + 54, iy + 19);

    // Price / status (right side)
    ctx.textAlign = 'right';
    if (owned) {
      ctx.fillStyle = '#ffd700';
      ctx.fillText(active ? '[ЭКИПИРОВАНА]' : '[КУПЛЕНА]', mx + mw - 12, iy + 19);
    } else if (wand.cost === 0) {
      ctx.fillStyle = '#66cc66';
      ctx.fillText('БЕСПЛАТНО', mx + mw - 12, iy + 19);
    } else {
      ctx.fillStyle = afford ? '#60bbff' : '#884444';
      ctx.fillText(`~ ${wand.cost}`, mx + mw - 12, iy + 19);
    }
  });

  // Footer
  ctx.fillStyle    = '#60bbff';
  ctx.font         = '10px monospace';
  ctx.textAlign    = 'left';
  ctx.textBaseline = 'bottom';
  ctx.fillText(`Вода: ${player.water}  ~`, mx + 12, my + mh - 8);
  ctx.fillStyle = '#555';
  ctx.textAlign = 'right';
  ctx.fillText('1–4 купить  |  Esc закрыть', mx + mw - 12, my + mh - 8);
}

// ─── Draw effects ─────────────────────────────────────────────────────────────
function drawEffects() {
  const pcx = player.x + player.w / 2;
  const pcy = player.y + player.h / 2;

  for (const e of effects) {
    const alpha = Math.min(1, e.life / Math.max(1, e.maxLife * 0.4));

    // ── Knife ──────────────────────────────────────────────────────────────
    if (e.type === 'knife') {
      ctx.save();
      ctx.globalAlpha = 0.92;
      ctx.translate(e.x + e.w / 2, e.y + e.h / 2);
      ctx.rotate(Math.atan2(e.vy, e.vx));
      ctx.fillStyle = '#ffe066';
      ctx.fillRect(-e.w / 2, -e.h / 2, e.w, e.h);
      ctx.fillStyle = '#fff';
      ctx.fillRect(-e.w / 2, -1, e.w * 0.65, 2);
      // Handle
      ctx.fillStyle = '#8b5e3c';
      ctx.fillRect(e.w / 2 - 5, -e.h / 2, 5, e.h);
      ctx.restore();
    }

    // ── Orbit ──────────────────────────────────────────────────────────────
    if (e.type === 'orbit') {
      const kx = pcx + Math.cos(e.angle) * e.radius;
      const ky = pcy + Math.sin(e.angle) * e.radius;
      // Dashed orbit ring
      ctx.save();
      ctx.strokeStyle = 'rgba(128,170,255,0.18)';
      ctx.lineWidth = 1; ctx.setLineDash([5, 5]);
      ctx.beginPath(); ctx.arc(pcx, pcy, e.radius, 0, Math.PI * 2);
      ctx.stroke(); ctx.setLineDash([]);
      // Glow halo
      ctx.fillStyle = 'rgba(128,170,255,0.25)';
      ctx.beginPath(); ctx.arc(kx, ky, 14, 0, Math.PI * 2); ctx.fill();
      // Knife blade
      ctx.translate(kx, ky);
      ctx.rotate(e.angle + Math.PI / 2);
      ctx.fillStyle = '#80aaff';
      ctx.fillRect(-3, -14, 6, 28);
      ctx.fillStyle = '#fff';
      ctx.fillRect(-2, -13, 3, 7);
      // Remaining time arc
      const lifeArc = (e.life / e.maxLife) * Math.PI * 2;
      ctx.setTransform(1,0,0,1,0,0);
      ctx.strokeStyle = 'rgba(128,170,255,0.5)';
      ctx.lineWidth = 2; ctx.lineCap = 'round';
      ctx.beginPath(); ctx.arc(pcx, pcy, e.radius + 6, -Math.PI / 2, -Math.PI / 2 + lifeArc);
      ctx.stroke();
      ctx.restore();
    }

    // ── Acid rain ──────────────────────────────────────────────────────────
    if (e.type === 'rain') {
      ctx.save();
      // Target column tint
      const colAlpha = Math.min(0.28, e.life / e.maxLife * 0.4);
      ctx.fillStyle = `rgba(80,220,40,${colAlpha})`;
      ctx.fillRect(e.cx - e.width / 2, 0, e.width, canvas.height);
      // Droplets
      for (const d of e.drops) {
        const a = Math.min(0.9, 1 - d.y / canvas.height * 0.3);
        ctx.globalAlpha = a;
        ctx.fillStyle = '#66ff44';
        ctx.fillRect(d.x - 2, d.y, 4, 14);
        // Splat at bottom
        if (d.y > FLOOR_Y - 10) {
          ctx.fillStyle = 'rgba(80,220,40,0.5)';
          ctx.fillRect(d.x - 5, FLOOR_Y - 4, 10, 4);
        }
      }
      ctx.globalAlpha = 1;
      // Area border
      ctx.strokeStyle = 'rgba(80,220,40,0.5)';
      ctx.lineWidth = 1; ctx.setLineDash([4, 4]);
      ctx.strokeRect(e.cx - e.width / 2, 0, e.width, canvas.height);
      ctx.setLineDash([]);
      ctx.restore();
    }

    // ── Lightning ──────────────────────────────────────────────────────────
    if (e.type === 'lightning') {
      const a = e.life / e.maxLife;
      ctx.save();
      ctx.globalAlpha = a;
      // Outer glow
      ctx.strokeStyle = 'rgba(160,180,255,0.4)';
      ctx.lineWidth = 8; ctx.lineCap = 'round'; ctx.lineJoin = 'round';
      ctx.beginPath();
      e.segs.forEach((s, i) => i === 0 ? ctx.moveTo(s.x, s.y) : ctx.lineTo(s.x, s.y));
      ctx.stroke();
      // Core
      ctx.strokeStyle = '#cce0ff'; ctx.lineWidth = 3;
      ctx.beginPath();
      e.segs.forEach((s, i) => i === 0 ? ctx.moveTo(s.x, s.y) : ctx.lineTo(s.x, s.y));
      ctx.stroke();
      // Bright center
      ctx.strokeStyle = '#ffffff'; ctx.lineWidth = 1;
      ctx.beginPath();
      e.segs.forEach((s, i) => i === 0 ? ctx.moveTo(s.x, s.y) : ctx.lineTo(s.x, s.y));
      ctx.stroke();
      // Impact flash
      if (a > 0.6) {
        const last = e.segs[e.segs.length - 1];
        ctx.fillStyle = `rgba(200,220,255,${(a - 0.6) * 1.5})`;
        ctx.beginPath(); ctx.arc(last.x, last.y, 18, 0, Math.PI * 2); ctx.fill();
      }
      ctx.restore();
    }
  }
}

// ─── Game-over / victory overlay ──────────────────────────────────────────────
function drawGameOver() {
  ctx.fillStyle = gameWon ? 'rgba(0,20,0,0.82)' : 'rgba(0,0,0,0.78)';
  ctx.fillRect(0, 0, canvas.width, canvas.height);

  ctx.textAlign    = 'center';
  ctx.textBaseline = 'middle';

  if (gameWon) {
    ctx.font      = 'bold 52px monospace';
    ctx.fillStyle = '#ffd700';
    ctx.fillText('ПОБЕДА!', canvas.width / 2, canvas.height / 2 - 50);

    const pct = Math.round(palaceDestroyedCount / palaceTotalObjects * 100);
    ctx.font      = '18px monospace';
    ctx.fillStyle = '#88ff44';
    ctx.fillText(`Дворец разрушен на ${pct}%`, canvas.width / 2, canvas.height / 2 - 8);
  } else {
    ctx.font      = 'bold 46px monospace';
    ctx.fillStyle = '#e74c3c';
    // Died by enemies or ran out of time
    if (player.health <= 0) {
      ctx.fillText('ВЫ ПРОИГРАЛИ', canvas.width / 2, canvas.height / 2 - 50);
    } else {
      ctx.fillText('ВРЕМЯ ВЫШЛО', canvas.width / 2, canvas.height / 2 - 50);
      const pct = Math.round(palaceDestroyedCount / palaceTotalObjects * 100);
      ctx.font      = '18px monospace';
      ctx.fillStyle = '#ff8866';
      ctx.fillText(`Разрушено лишь ${pct}% (нужно ${Math.round(VICTORY_THRESHOLD * 100)}%)`, canvas.width / 2, canvas.height / 2 - 8);
    }
  }

  ctx.font      = '16px monospace';
  ctx.fillStyle = '#aaaaaa';
  ctx.fillText('Enter или клик — начать заново', canvas.width / 2, canvas.height / 2 + 30);
}

// ─── Render ───────────────────────────────────────────────────────────────────
function draw() {
  ctx.clearRect(0, 0, canvas.width, canvas.height);

  const room = rooms[currentRoomIndex];
  drawBackground(room);

  if (room.hasDoorLeft)  drawDoor('left');
  if (room.hasDoorRight) drawDoor('right');

  for (let i = 1; i < room.platforms.length; i++) drawPlatform(room.platforms[i], false);
  drawPlatform(room.platforms[0], true);

  room.boxes.forEach((b, i)   => { const o = roomBoxHp[currentRoomIndex][i];    if (o.hp > 0) drawBox(b, o);    });
  room.statues.forEach((s, i) => { const o = roomStatueHp[currentRoomIndex][i]; if (o.hp > 0) drawStatue(s, o); });

  drawEffects();
  drawNPCs();
  drawProjectiles();

  // Player flashes while invincible
  if (player.invincibleTimer <= 0 || Math.floor(player.invincibleTimer / 4) % 2 === 0) {
    drawPlayer();
  }

  drawPalaceHUD();
  drawHUD();
  drawRoomLabel(room);

  if (shopOpen)  drawShop();
  if (gameOver)  drawGameOver();
}

// ─── Game loop ────────────────────────────────────────────────────────────────
function loop() {
  update();
  draw();
  requestAnimationFrame(loop);
}

// ─── Init ─────────────────────────────────────────────────────────────────────
initRoomNPCs(1);
requestAnimationFrame(loop);
