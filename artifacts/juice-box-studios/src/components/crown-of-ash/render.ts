/**
 * Crown of Ash: drawing. Everything is painted in code, in the colours of the
 * Crown of Ash artwork: cold steel ruins on one side, the burning city behind.
 */
import {
  ASH_FLIGHT, FOES, LEVEL, SWINGS, TIMES, isEnraged,
  type Foe, type FoeKind, type Game, type GameEvent, type Hazard, type Player,
} from "./engine";

type Ctx = CanvasRenderingContext2D;
type Spark = { x: number; y: number; vx: number; vy: number; t: number; life: number; size: number; color: string; gravity: number };
type Look = {
  scale: number; steel: string; light: string; cloth: string; rim: string; eye: string;
  weapon: "sword" | "spear" | "hammer"; blade: string; bladeLength: number;
  head: "helm" | "hood" | "thorns" | "furnace" | "crown"; cape: number;
};
type Pose = { lean: number; arm: number; blade: number; extend: number; stride: number; kneel: number };

const TILE = 1200;
const EMBER = "#ff9a3c";

const KNIGHT: Look = {
  scale: 1, steel: "#59616d", light: "#aab4c0", cloth: "#1b1c24", rim: "#ff9d55", eye: "#ffd9a0",
  weapon: "sword", blade: "#cfd8e2", bladeLength: 62, head: "helm", cape: 1,
};
const LOOKS: Record<FoeKind, Look> = {
  hollow: { scale: FOES.hollow.scale, steel: "#4a4038", light: "#7d6c5b", cloth: "#2a211d", rim: "#b0643a", eye: "#ff6a3c", weapon: "sword", blade: "#8b7a6a", bladeLength: 46, head: "hood", cape: 0.35 },
  lancer: { scale: FOES.lancer.scale, steel: "#414650", light: "#737b88", cloth: "#242630", rim: "#b0643a", eye: "#ff6a3c", weapon: "spear", blade: "#a49a8c", bladeLength: 84, head: "hood", cape: 0.5 },
  thornbound: { scale: FOES.thornbound.scale, steel: "#3f4a3c", light: "#7f8f6b", cloth: "#1d2419", rim: "#c98a4b", eye: "#c5f06a", weapon: "sword", blade: "#93a07f", bladeLength: 70, head: "thorns", cape: 0.9 },
  warden: { scale: FOES.warden.scale, steel: "#4b3a35", light: "#8f6c58", cloth: "#231714", rim: "#ff8a3c", eye: "#ffb347", weapon: "hammer", blade: "#ff7a2a", bladeLength: 62, head: "furnace", cape: 0.3 },
  king: { scale: FOES.king.scale, steel: "#3b3844", light: "#8d879c", cloth: "#190f16", rim: "#ff7a2e", eye: "#ffdf8a", weapon: "sword", blade: "#ffb066", bladeLength: 78, head: "crown", cape: 1.25 },
};

const lerp = (a: number, b: number, t: number) => a + (b - a) * t;
const ease = (t: number) => { const c = Math.max(0, Math.min(1, t)); return c * c * (3 - 2 * c); };

/** Repeatable random numbers, so the scenery is the same on every visit. */
function seeded(seed: number) {
  let s = seed;
  return () => { s = (s * 1664525 + 1013904223) >>> 0; return s / 2 ** 32; };
}

function layer(height: number, paint: (c: Ctx) => void) {
  const canvas = document.createElement("canvas");
  canvas.width = TILE;
  canvas.height = height;
  paint(canvas.getContext("2d")!);
  return canvas;
}

function paintSpires(c: Ctx, h: number) {
  const r = seeded(11);
  for (let i = 0; i < 9; i++) {
    const x = 40 + i * 132 + r() * 40, w = 38 + r() * 46, top = 60 + r() * 150;
    const g = c.createLinearGradient(0, top, 0, h);
    g.addColorStop(0, "#38262a"); g.addColorStop(1, "#5a3027");
    c.fillStyle = g;
    c.fillRect(x, top, w, h - top);
    for (const [ox, ow, oh] of [[0, w * 0.26, 50], [w * 0.37, w * 0.26, 86], [w * 0.74, w * 0.26, 42]]) {
      if (r() < 0.2) continue;
      c.beginPath(); c.moveTo(x + ox, top + 1); c.lineTo(x + ox + ow / 2, top - oh); c.lineTo(x + ox + ow, top + 1); c.fill();
    }
    c.fillStyle = "rgba(255,150,70,.35)";
    for (let y = top + 34; y < h - 60; y += 62) if (r() < 0.55) c.fillRect(x + w / 2 - 3, y, 6, 20);
  }
}

function arch(c: Ctx, x: number, y: number, w: number, h: number) {
  c.moveTo(x, y + h);
  c.lineTo(x, y + w * 0.7);
  c.quadraticCurveTo(x + w * 0.06, y + w * 0.2, x + w / 2, y);
  c.quadraticCurveTo(x + w * 0.94, y + w * 0.2, x + w, y + w * 0.7);
  c.lineTo(x + w, y + h);
  c.closePath();
}

function paintRuins(c: Ctx, h: number) {
  const r = seeded(29);
  for (let i = 0; i < 4; i++) {
    const x = i * 300, top = 120 + r() * 70, w = 206 + r() * 40;
    const g = c.createLinearGradient(x, 0, x + w, 0);
    g.addColorStop(0, "#4a2a22"); g.addColorStop(0.25, "#2a2228"); g.addColorStop(1, "#181a22");
    // Wall with a broken top edge and see-through gothic windows.
    c.beginPath();
    c.moveTo(x, h); c.lineTo(x, top + 14);
    for (let k = 0; k <= 8; k++) c.lineTo(x + (w * k) / 8, top + (k % 2 ? 0 : 26) * r() + (i % 2 ? k * 9 : (8 - k) * 5));
    c.lineTo(x + w, h); c.closePath();
    for (let k = 0; k < 2; k++) arch(c, x + 26 + k * (w / 2 - 8), top + 118, w / 2 - 44, 150);
    c.fillStyle = g;
    c.fill("evenodd");
    c.strokeStyle = "rgba(255,150,84,.28)"; c.lineWidth = 3;
    c.beginPath();
    for (let k = 0; k < 2; k++) arch(c, x + 26 + k * (w / 2 - 8), top + 118, w / 2 - 44, 150);
    c.stroke();
    c.strokeStyle = "rgba(0,0,0,.28)"; c.lineWidth = 1.5;
    for (let y = top + 60; y < h; y += 24) { c.beginPath(); c.moveTo(x, y); c.lineTo(x + w, y); c.globalCompositeOperation = "source-atop"; c.stroke(); c.globalCompositeOperation = "source-over"; }
    // A buttress with a pinnacle beside each wall.
    c.fillStyle = "#14161e";
    c.fillRect(x + w + 8, top + 60, 26, h);
    c.beginPath(); c.moveTo(x + w + 4, top + 62); c.lineTo(x + w + 21, top - 24); c.lineTo(x + w + 38, top + 62); c.fill();
  }
}

function paintGround(c: Ctx, h: number) {
  const r = seeded(53);
  const g = c.createLinearGradient(0, 0, 0, h);
  g.addColorStop(0, "#4a474d"); g.addColorStop(0.09, "#2b2b33"); g.addColorStop(0.5, "#17181f"); g.addColorStop(1, "#0a0a10");
  c.fillStyle = g; c.fillRect(0, 0, TILE, h);
  c.lineWidth = 2;
  let y = 0;
  for (const rowHeight of [22, 34, 48, 70, 100]) {
    let x = 0;
    while (x < TILE) {
      const w = Math.min(TILE - x, 60 + r() * 70 + rowHeight);
      c.strokeStyle = "rgba(0,0,0,.45)"; c.strokeRect(x, y, w, rowHeight);
      c.fillStyle = `rgba(${r() < 0.5 ? "255,200,160" : "120,140,180"},${r() * 0.05})`; c.fillRect(x + 2, y + 2, w - 4, rowHeight - 4);
      if (r() < 0.35) {
        c.strokeStyle = "rgba(0,0,0,.4)";
        c.beginPath(); c.moveTo(x + w * r(), y); c.lineTo(x + w * r(), y + rowHeight * 0.6); c.lineTo(x + w * r(), y + rowHeight); c.stroke();
      }
      x += w;
    }
    y += rowHeight;
  }
  // Drifts of ash.
  for (let i = 0; i < 11; i++) {
    const x = 60 + r() * (TILE - 120), w = 30 + r() * 70;
    c.fillStyle = "rgba(205,205,215,.3)";
    c.beginPath(); c.ellipse(x, 5 + r() * 8, w, 4 + r() * 4, 0, 0, Math.PI * 2); c.fill();
  }
}

/** Thorn vines, used for the arena gates and along the front of the scene. */
function vine(c: Ctx, points: [number, number][], width: number, color: string) {
  c.strokeStyle = color; c.fillStyle = color; c.lineCap = "round"; c.lineWidth = width;
  c.beginPath(); c.moveTo(...points[0]);
  for (let i = 1; i < points.length; i++) c.lineTo(...points[i]);
  c.stroke();
  for (let i = 1; i < points.length; i++) {
    const [x, y] = points[i], [px, py] = points[i - 1];
    const a = Math.atan2(y - py, x - px) + (i % 2 ? 1 : -1) * 1.3;
    c.beginPath();
    c.moveTo(x - Math.cos(a + 1.57) * width * 0.6, y - Math.sin(a + 1.57) * width * 0.6);
    c.lineTo(x + Math.cos(a) * width * 2.6, y + Math.sin(a) * width * 2.6);
    c.lineTo(x + Math.cos(a + 1.57) * width * 0.6, y + Math.sin(a + 1.57) * width * 0.6);
    c.fill();
  }
}

function paintForeground(c: Ctx, h: number) {
  for (const [from, to, base] of [[40, 460, 0.72], [700, 1150, 0.8]]) {
    const points: [number, number][] = [];
    for (let i = 0; i <= 22; i++) {
      const t = i / 22;
      points.push([lerp(from, to, t), h * base - Math.sin(t * Math.PI) * h * 0.42 + Math.sin(i * 1.4) * 7]);
    }
    vine(c, points, 8, "#0b0a0f");
  }
}

function bar(c: Ctx, x1: number, y1: number, x2: number, y2: number, width: number, color: string) {
  c.strokeStyle = color; c.lineWidth = width; c.lineCap = "round";
  c.beginPath(); c.moveTo(x1, y1); c.lineTo(x2, y2); c.stroke();
}

/** A plate-covered limb: dark outline, steel, and a lit edge. */
function limb(c: Ctx, x1: number, y1: number, x2: number, y2: number, width: number, look: Look, far = false) {
  bar(c, x1, y1, x2, y2, width + 3, "#08080c");
  bar(c, x1, y1, x2, y2, width, far ? look.cloth : look.steel);
  if (!far) bar(c, x1 - width * 0.2, y1 - width * 0.15, x2 - width * 0.2, y2 - width * 0.15, width * 0.28, look.light);
}

/** Draws a figure with its feet at 0,0, facing right, about 104 units tall. */
function drawFigure(c: Ctx, look: Look, pose: Pose, time: number, glow: number) {
  const { kneel } = pose;
  const hipY = lerp(-47, -29, kneel);
  const lean = lerp(pose.lean, 0.3, kneel);
  const shoulderX = Math.sin(lean) * 38, shoulderY = hipY - Math.cos(lean) * 36;
  const headX = shoulderX + 3 + lean * 9 + kneel * 5, headY = shoulderY - 14 + kneel * 5;

  // Cape
  if (look.cape) {
    const sway = Math.sin(time * 2.3) * 4 + pose.stride * 3, length = look.cape;
    c.fillStyle = look.cloth; c.strokeStyle = "#08080c"; c.lineWidth = 2;
    c.beginPath();
    c.moveTo(shoulderX + 5, shoulderY - 4);
    c.quadraticCurveTo(shoulderX - 26, shoulderY + 14, -20 - 16 * length - sway, lerp(-6, -2, length));
    for (let i = 1; i <= 4; i++) c.lineTo(-20 - 16 * length - sway + i * 7 * length, (i % 2 ? -11 : -3));
    c.quadraticCurveTo(-6, hipY, shoulderX + 5, shoulderY - 4);
    c.fill(); c.stroke();
    c.strokeStyle = look.rim; c.globalAlpha *= 0.5; c.lineWidth = 1.5;
    c.beginPath(); c.moveTo(shoulderX - 3, shoulderY); c.quadraticCurveTo(shoulderX - 26, shoulderY + 14, -20 - 16 * length - sway, -6); c.stroke();
    c.globalAlpha *= 2;
  }

  // Legs
  const leg = (swing: number, far: boolean) => {
    const footX = lerp(swing * 20, far ? -26 : 19, kneel);
    const kneeX = lerp(swing * 13 + 5, far ? -8 : 20, kneel), kneeY = lerp(-24, far ? -5 : -30, kneel);
    limb(c, far ? -4 : 3, hipY, kneeX, kneeY, 12, look, far);
    limb(c, kneeX, kneeY, footX, -5, 10, look, far);
    bar(c, footX - 2, -4, footX + 8, -4, 8, far ? look.cloth : look.steel);
  };
  leg(-pose.stride, true);

  // Hand and weapon position
  const reach = 27 + pose.extend * 16;
  const handX = lerp(shoulderX + Math.sin(pose.arm) * reach, 27, kneel);
  const handY = lerp(shoulderY + 4 + Math.cos(pose.arm) * reach, -47, kneel);
  const blade = lerp(pose.blade, Math.PI / 2, kneel);
  limb(c, shoulderX - 3, shoulderY + 4, handX - 3, handY + 3, 8, look, true);

  // Body
  c.fillStyle = look.steel; c.strokeStyle = "#08080c"; c.lineWidth = 2.5;
  c.beginPath();
  c.moveTo(-10, hipY + 4); c.lineTo(shoulderX - 15, shoulderY + 6);
  c.quadraticCurveTo(shoulderX, shoulderY - 9, shoulderX + 14, shoulderY + 6);
  c.lineTo(11, hipY + 4); c.closePath(); c.fill(); c.stroke();
  c.strokeStyle = look.light; c.globalAlpha *= 0.55; c.lineWidth = 1.5;
  for (let i = 1; i < 4; i++) {
    const t = i / 4;
    c.beginPath(); c.moveTo(lerp(shoulderX - 13, -9, t), lerp(shoulderY + 6, hipY + 4, t)); c.lineTo(lerp(shoulderX + 11, 9, t), lerp(shoulderY + 10, hipY + 6, t)); c.stroke();
  }
  c.globalAlpha /= 0.55;
  bar(c, -10, hipY + 5, shoulderX - 15, shoulderY + 7, 2, look.rim);
  if (glow > 0) {
    // Light through the chest plate: the furnace in the Warden, humanity in the knight.
    const x = shoulderX * 0.6 + 2, y = lerp(shoulderY, hipY, 0.42), g = c.createRadialGradient(x, y, 0, x, y, 24);
    g.addColorStop(0, `rgba(255,190,100,${glow})`); g.addColorStop(1, "rgba(255,120,40,0)");
    c.fillStyle = g; c.fillRect(x - 24, y - 24, 48, 48);
  }
  leg(pose.stride, false);
  c.fillStyle = look.cloth;
  c.beginPath(); c.moveTo(-11, hipY); c.lineTo(12, hipY); c.lineTo(10 + pose.stride * 4, hipY + 19); c.lineTo(0, hipY + 14); c.lineTo(-13 + pose.stride * 3, hipY + 22); c.fill();

  drawHead(c, look, headX, headY, lean, time);

  // Weapon, then the near arm over its grip
  c.save();
  c.translate(handX, handY); c.rotate(blade);
  drawWeapon(c, look);
  c.restore();
  const elbowX = (shoulderX + handX) / 2 - 3, elbowY = (shoulderY + handY) / 2 + 6 * (1 - pose.extend);
  limb(c, shoulderX, shoulderY + 4, elbowX, elbowY, 10, look);
  limb(c, elbowX, elbowY, handX, handY, 8, look);
  c.fillStyle = look.steel; c.strokeStyle = "#08080c"; c.lineWidth = 2;
  c.beginPath(); c.ellipse(shoulderX - 1, shoulderY + 3, 11, 9, 0.2, 0, Math.PI * 2); c.fill(); c.stroke();
  c.strokeStyle = look.light; c.lineWidth = 1.5;
  c.beginPath(); c.arc(shoulderX - 1, shoulderY + 3, 7, Math.PI, Math.PI * 1.7); c.stroke();
}

function drawHead(c: Ctx, look: Look, x: number, y: number, lean: number, time: number) {
  c.save();
  c.translate(x, y); c.rotate(lean * 0.6);
  c.strokeStyle = "#08080c"; c.lineWidth = 2.5;
  if (look.head === "hood") {
    c.fillStyle = look.cloth;
    c.beginPath(); c.moveTo(-11, 9); c.quadraticCurveTo(-15, -13, 1, -14); c.quadraticCurveTo(13, -11, 10, 4); c.lineTo(5, 10); c.closePath(); c.fill(); c.stroke();
    c.fillStyle = "#0a0809"; c.beginPath(); c.ellipse(5, -1, 5, 7, 0, 0, Math.PI * 2); c.fill();
  } else {
    c.fillStyle = look.steel;
    c.beginPath(); c.moveTo(-10, 9); c.quadraticCurveTo(-13, -13, 0, -13); c.quadraticCurveTo(10, -12, 13, -1); c.lineTo(7, 9); c.closePath(); c.fill(); c.stroke();
    c.strokeStyle = look.light; c.lineWidth = 2;
    c.beginPath(); c.moveTo(-7, 3); c.quadraticCurveTo(-9, -9, 1, -10); c.stroke();
    c.fillStyle = "#08080c"; c.fillRect(2, -4, 10, 3.4);
  }
  if (look.head === "thorns") {
    for (let i = 0; i < 6; i++) { const a = -2.7 + i * 0.42; bar(c, Math.cos(a) * 10, Math.sin(a) * 11, Math.cos(a - 0.15) * (20 + (i % 2) * 7), Math.sin(a - 0.15) * (20 + (i % 2) * 7), 3, "#54452f"); }
  } else if (look.head === "furnace") {
    c.fillStyle = EMBER;
    for (let i = 0; i < 3; i++) c.fillRect(3 + i * 3, 1, 1.6, 6);
    bar(c, -9, -8, -15, -21, 5, look.steel); bar(c, 4, -11, 9, -24, 5, look.steel);
  } else if (look.head === "crown") {
    c.fillStyle = "#d8a24a"; c.strokeStyle = "#2a1508"; c.lineWidth = 1.5;
    c.beginPath(); c.moveTo(-12, -7);
    for (let i = 0; i <= 4; i++) { const px = -13 + i * 6.2; c.lineTo(px, -20 - (i === 2 ? 9 : (i % 2) * 2)); c.lineTo(px + 3, -12); }
    c.lineTo(12, -7); c.closePath(); c.fill(); c.stroke();
    for (let i = 0; i < 5; i++) {
      const f = 7 + Math.sin(time * 11 + i * 2) * 4;
      c.fillStyle = i % 2 ? "rgba(255,120,40,.8)" : "rgba(255,200,100,.8)";
      c.beginPath(); c.moveTo(-15 + i * 6.2, -19); c.quadraticCurveTo(-14 + i * 6.2, -24 - f, -11 + i * 6, -28 - f); c.quadraticCurveTo(-9 + i * 6.2, -22, -10 + i * 6.2, -18); c.fill();
    }
  }
  c.fillStyle = look.eye; c.shadowColor = look.eye; c.shadowBlur = 8;
  c.fillRect(6, look.head === "hood" ? -3 : -3.6, 4, 2.4);
  c.restore();
}

function drawWeapon(c: Ctx, look: Look) {
  const length = look.bladeLength;
  if (look.weapon === "sword") {
    bar(c, -13, 0, 4, 0, 4, "#2c2420");
    bar(c, 5, -9, 5, 9, 4, look.light);
    c.fillStyle = look.blade; c.strokeStyle = "#08080c"; c.lineWidth = 1.5;
    c.beginPath(); c.moveTo(7, -4); c.lineTo(length - 9, -3); c.lineTo(length, 0); c.lineTo(length - 9, 3); c.lineTo(7, 4); c.closePath(); c.fill(); c.stroke();
    bar(c, 10, 0, length - 14, 0, 1, "rgba(20,20,30,.5)");
  } else if (look.weapon === "spear") {
    bar(c, -38, 0, length - 18, 0, 5, "#08080c"); bar(c, -38, 0, length - 18, 0, 3, "#5b4636");
    c.fillStyle = look.blade;
    c.beginPath(); c.moveTo(length - 20, -6); c.lineTo(length, 0); c.lineTo(length - 20, 6); c.lineTo(length - 25, 0); c.fill();
  } else {
    bar(c, -18, 0, length - 10, 0, 7, "#08080c"); bar(c, -18, 0, length - 10, 0, 4, "#4d3a30");
    c.fillStyle = "#2d2320"; c.strokeStyle = "#08080c"; c.lineWidth = 2;
    c.fillRect(length - 18, -17, 22, 34); c.strokeRect(length - 18, -17, 22, 34);
    c.save(); c.fillStyle = look.blade; c.shadowColor = look.blade; c.shadowBlur = 14;
    c.fillRect(length - 14, 10, 14, 5); c.fillRect(length - 14, -15, 14, 5); c.fillRect(length - 9, -10, 4, 20); c.restore();
  }
}

const REST: Pose = { lean: 0.08, arm: 0.75, blade: 0.55, extend: 0, stride: 0, kneel: 0 };

/** Weapon poses for a swing: raise during the wind-up, cut, then settle. */
function swingPose(kind: "slash" | "thrust" | "slam" | "cast", phase: string, t: number, big: boolean): Pose {
  const raised: Pose = kind === "thrust"
    ? { ...REST, lean: -0.14, arm: -0.5, blade: -0.04, extend: 0.1, stride: -0.35 }
    : kind === "cast"
      ? { ...REST, lean: -0.1, arm: 2.7, blade: -1.57, extend: 0.7 }
      : { ...REST, lean: big ? -0.3 : -0.16, arm: big ? 3.5 : 3.1, blade: big ? -2.7 : -2.2, extend: 0.4, stride: -0.3 };
  const done: Pose = kind === "thrust"
    ? { ...REST, lean: 0.42, arm: 1.5, blade: 0, extend: 1, stride: 0.95 }
    : kind === "cast"
      ? { ...REST, lean: 0.3, arm: 0.8, blade: 1.4, extend: 0.6 }
      : { ...REST, lean: big ? 0.45 : 0.3, arm: 0.95, blade: big ? 0.85 : 0.4, extend: 0.9, stride: 0.7 };
  if (phase === "windup") return mix(REST, raised, ease(t * 1.4));
  if (phase === "active") return mix(raised, done, ease(t * 1.6));
  return mix(done, REST, ease(t * 1.3 - 0.3));
}

function mix(a: Pose, b: Pose, t: number): Pose {
  return {
    lean: lerp(a.lean, b.lean, t), arm: lerp(a.arm, b.arm, t), blade: lerp(a.blade, b.blade, t),
    extend: lerp(a.extend, b.extend, t), stride: lerp(a.stride, b.stride, t), kneel: lerp(a.kneel, b.kneel, t),
  };
}

export class Renderer {
  private far = layer(440, (c) => paintSpires(c, 440));
  private ruins = layer(420, (c) => paintRuins(c, 420));
  private ground = layer(274, (c) => paintGround(c, 274));
  private front = layer(170, (c) => paintForeground(c, 170));
  private sparks: Spark[] = [];
  private flakes = Array.from({ length: 70 }, () => ({ x: Math.random(), y: Math.random(), z: 0.4 + Math.random() * 0.9, hot: Math.random() < 0.3 }));
  private camera = 0;
  private shake = 0;
  private ready = false;

  constructor(private calm: boolean) {}

  /** Turns game events into sparks and screen shake. */
  react(events: GameEvent[]) {
    for (const e of events) {
      if (e.type === "hit") { this.burst(e.x, -62, e.heavy ? 20 : 10, ["#ffd08a", "#ff8a3c", "#8f2a1c"], 260); this.shake = Math.max(this.shake, e.heavy ? 7 : 3); }
      else if (e.type === "hurt") { this.burst(e.x, -60, 14, ["#c2281c", "#7a1510"], 230); this.shake = 9; }
      else if (e.type === "kill") this.burst(e.x, -50, e.big ? 90 : 30, ["#8d8a90", "#55535c", EMBER], e.big ? 340 : 190, -60);
      else if (e.type === "slam") { this.burst(e.x, -6, 26, ["#ffb35c", "#6d5c55"], 330); this.shake = 13; }
      else if (e.type === "ash" || e.type === "mend") this.burst(e.x, -40, 34, ["#ffe2a8", "#ffb052"], 150, -120);
      else if (e.type === "dodge") this.burst(e.x, -4, 7, ["#77747c"], 90);
      else if (e.type === "enrage") { this.burst(e.x, -90, 70, ["#ffcf6a", "#ff6a1f"], 380, -80); this.shake = 14; }
      else if (e.type === "gate") this.shake = 8;
    }
  }

  private burst(x: number, y: number, count: number, colors: string[], speed: number, gravity = 520) {
    for (let i = 0; i < count; i++) {
      const a = Math.random() * Math.PI * 2, v = speed * (0.3 + Math.random() * 0.7);
      this.sparks.push({ x, y, vx: Math.cos(a) * v, vy: Math.sin(a) * v - 60, t: 0, life: 0.35 + Math.random() * 0.65, size: 1.5 + Math.random() * 3, color: colors[i % colors.length], gravity });
    }
  }

  draw(c: Ctx, cssWidth: number, cssHeight: number, ratio: number, game: Game, time: number, dt: number) {
    // The scene is 540 units tall, or taller when a narrow screen needs the width.
    const scale = Math.min(cssHeight / 540, cssWidth / 660);
    const w = cssWidth / scale, h = cssHeight / scale;
    const floor = Math.max(h - 150, h * 0.5) - (h > 800 ? h * 0.12 : 0);
    const p = game.player;

    const target = Math.max(0, Math.min(LEVEL.end - w, p.x - w * (game.arena ? 0.45 : 0.36) + (game.arena ? 0 : p.dir * 20)));
    this.camera = this.ready ? lerp(this.camera, target, Math.min(1, dt * 5)) : target;
    this.ready = true;
    this.shake = Math.max(0, this.shake - dt * 34);
    const jolt = this.calm ? 0 : this.shake;

    c.setTransform(ratio * scale, 0, 0, ratio * scale, 0, 0);
    this.drawSky(c, w, h, floor, time);
    this.tile(c, this.far, 0.18, floor - 395, w);
    this.haze(c, w, floor, 0.3);
    this.tile(c, this.ruins, 0.45, floor - 372, w);
    this.haze(c, w, floor, 0.22);

    c.save();
    c.translate(-this.camera + (Math.random() - 0.5) * jolt, floor + (Math.random() - 0.5) * jolt);
    for (let x = Math.floor(this.camera / TILE) * TILE; x < this.camera + w; x += TILE) c.drawImage(this.ground, x, -8, TILE + 1, Math.max(274, h - floor + 30));
    if (game.arena) { this.drawGate(c, game.arena.left, time); this.drawGate(c, game.arena.right, time); }
    else { const next = LEVEL.arenas[game.cleared]; if (next) this.drawGate(c, next.right, time); }

    for (const hazard of game.hazards) this.drawHazard(c, hazard, time);
    for (const foe of game.foes) if (Math.abs(foe.x - this.camera - w / 2) < w / 2 + 180) this.drawFoe(c, foe, time);
    this.drawPlayer(c, game, time);
    if (game.ash) this.drawAsh(c, game, time);
    this.drawSparks(c, dt);
    c.restore();

    this.drawFlakes(c, w, h, time);
    this.tile(c, this.front, 1.25, h - 128, w);
    const shade = c.createRadialGradient(w / 2, h * 0.5, Math.min(w, h) * 0.35, w / 2, h * 0.5, Math.max(w, h) * 0.72);
    shade.addColorStop(0, "rgba(5,4,10,0)"); shade.addColorStop(1, "rgba(5,4,10,.72)");
    c.fillStyle = shade; c.fillRect(0, 0, w, h);
    if (p.hp < 30 && game.outcome === "playing") { c.fillStyle = `rgba(150,16,10,${0.1 + Math.sin(time * 5) * 0.05})`; c.fillRect(0, 0, w, h); }
  }

  private drawSky(c: Ctx, w: number, h: number, floor: number, time: number) {
    // The fire is always ahead: the nearer the king, the more the sky burns.
    const near = this.camera / LEVEL.end;
    const sky = c.createLinearGradient(0, 0, 0, floor);
    sky.addColorStop(0, near > 0.6 ? "#1f141b" : "#171923"); sky.addColorStop(0.55, near > 0.6 ? "#5a2a20" : "#3a2a30"); sky.addColorStop(1, "#8a4427");
    c.fillStyle = sky; c.fillRect(0, 0, w, h);
    const x = w * 0.72, y = floor - 120, r = 330 + near * 190 + Math.sin(time * 1.7) * 10;
    const fire = c.createRadialGradient(x, y, 0, x, y, r);
    fire.addColorStop(0, "rgba(255,190,96,.95)"); fire.addColorStop(0.35, "rgba(240,116,40,.55)"); fire.addColorStop(1, "rgba(200,70,30,0)");
    c.fillStyle = fire; c.fillRect(0, 0, w, floor);
  }

  private haze(c: Ctx, w: number, floor: number, strength: number) {
    const g = c.createLinearGradient(0, floor - 240, 0, floor);
    g.addColorStop(0, "rgba(190,92,48,0)"); g.addColorStop(1, `rgba(190,92,48,${strength})`);
    c.fillStyle = g; c.fillRect(0, floor - 240, w, 240);
  }

  private tile(c: Ctx, image: HTMLCanvasElement, depth: number, y: number, w: number) {
    for (let x = -((this.camera * depth) % TILE); x < w; x += TILE) c.drawImage(image, x, y);
  }

  private drawGate(c: Ctx, x: number, time: number) {
    for (let k = 0; k < 4; k++) {
      const points: [number, number][] = [];
      for (let i = 0; i <= 13; i++) points.push([x + Math.sin(i * 0.85 + k * 1.7 + Math.sin(time + k) * 0.08) * (17 - i * 0.5) + (k - 1.5) * 5, 6 - i * 17]);
      vine(c, points, 6 - k * 0.7, ["#120d10", "#2b1d18", "#3d2a20", "#1b1416"][k]);
    }
  }

  private shadow(c: Ctx, width: number) {
    c.fillStyle = "rgba(0,0,0,.42)";
    c.beginPath(); c.ellipse(0, 2, width, 6, 0, 0, Math.PI * 2); c.fill();
  }

  private trail(c: Ctx, reach: number, t: number, color: string, thrust: boolean) {
    c.save();
    c.globalAlpha = 0.75 * (1 - t * 0.6);
    if (thrust) {
      const g = c.createLinearGradient(0, 0, reach, 0);
      g.addColorStop(0, "rgba(255,255,255,0)"); g.addColorStop(1, color);
      c.fillStyle = g;
      c.beginPath(); c.moveTo(-20, -66); c.lineTo(reach, -60); c.lineTo(-20, -54); c.fill();
    } else {
      const end = lerp(-1.9, 0.9, ease(t * 1.6));
      c.fillStyle = color;
      c.beginPath(); c.arc(4, -60, reach, Math.max(-2.1, end - 1.7), end); c.arc(-6, -56, reach * 0.62, end, Math.max(-2.1, end - 1.5), true); c.closePath(); c.fill();
    }
    c.restore();
  }

  private drawPlayer(c: Ctx, game: Game, time: number) {
    const p: Player = game.player;
    c.save();
    c.translate(p.x, 0);
    c.save();
    c.scale(p.dir, 1);
    this.shadow(c, 27);
    if (p.flash > 0 && p.state !== "dead" && Math.floor(p.flash * 24) % 2) c.globalAlpha = 0.5;
    let pose: Pose = { ...REST, arm: REST.arm + Math.sin(time * 2) * 0.04 };
    if (p.state === "kneel") pose = { ...REST, kneel: game.outcome === "won" ? ease(p.t * 1.2) : 1 };
    else if (p.state === "free" && p.vx) pose = { ...REST, lean: 0.2, stride: Math.sin(p.walk / 21), arm: 0.4, blade: 0.75 };
    else if (p.state === "windup" || p.state === "active" || p.state === "recover") {
      pose = swingPose("slash", p.state, p.t / SWINGS[p.swing][p.state], p.swing === "heavy");
    } else if (p.state === "mend") pose = { ...REST, lean: -0.15, arm: lerp(0.8, 2.3, ease((p.t / TIMES.mend) * 2)), blade: 2.2, extend: -0.4 };
    else if (p.state === "hurt") pose = { ...REST, lean: -0.35, arm: 0.2, blade: 1.1, stride: -0.5 };
    if (p.state === "dodge") {
      const t = p.t / TIMES.dodge;
      c.translate(0, -30); c.rotate(ease(t) * Math.PI * 2); c.scale(0.82, 0.74); c.translate(0, 48);
      pose = { ...REST, kneel: Math.sin(t * Math.PI) * 0.9, lean: 0.5 };
    } else if (p.state === "dead") {
      const t = ease(p.t * 1.1);
      c.rotate(-t * 1.45); c.translate(t * 4, -t * 8); c.globalAlpha = Math.max(0.25, 1 - p.t * 0.35);
      pose = { ...REST, arm: 1.3, blade: 0.9, lean: -0.2 };
    }
    drawFigure(c, KNIGHT, pose, time, 0.12 + game.ashes * 0.25);
    c.restore();
    if (p.state === "active") { c.scale(p.dir, 1); this.trail(c, SWINGS[p.swing].reach, p.t / SWINGS[p.swing].active, p.swing === "heavy" ? "rgba(255,190,110,.8)" : "rgba(225,235,250,.65)", false); }
    c.restore();
  }

  private drawFoe(c: Ctx, foe: Foe, time: number) {
    const look = LOOKS[foe.kind], { attack } = foe;
    if (foe.state === "dead" && foe.t > 1.4) return;
    c.save();
    c.translate(foe.x, 0); c.scale(foe.dir, 1);
    this.shadow(c, 27 * look.scale);
    const kind = attack.kind === "thorns" || attack.kind === "embers" ? "cast" : attack.kind;
    let pose: Pose = { ...REST, arm: 0.6 + Math.sin(time * 1.8 + foe.id) * 0.06, lean: foe.kind === "hollow" ? 0.24 : 0.1, blade: foe.kind === "lancer" ? -0.9 : 0.7 };
    if (foe.moving) pose.stride = Math.sin(foe.walk / 17) * 0.8;
    if (foe.state === "windup" || foe.state === "active" || foe.state === "recover") pose = swingPose(kind, foe.state, foe.t / attack[foe.state], kind === "slam");
    else if (foe.state === "stagger") pose = { ...REST, lean: -0.32, arm: 0.1, blade: 1.2, stride: -0.6 };
    c.save();
    c.scale(look.scale, look.scale);
    if (foe.state === "dead") { const t = ease(foe.t); c.rotate(-t * 1.3); c.globalAlpha = Math.max(0, 1 - foe.t / 1.3); }
    drawFigure(c, look, pose, time + foe.id, foe.kind === "warden" ? 0.8 : isEnraged(foe) ? 0.95 : 0);
    if (foe.flash > 0) { c.globalAlpha = 0.35; drawFigure(c, { ...look, steel: "#fff", light: "#fff", cloth: "#ffd9b0" }, pose, time + foe.id, 0); }
    c.restore();

    if (foe.state === "windup") {
      // A glint grows as the blow comes: the signal to roll.
      const t = foe.t / attack.windup, r = 5 + t * 17, y = -112 * look.scale;
      c.save(); c.translate(-6, y); c.rotate(t * 2); c.globalAlpha = 0.35 + t * 0.65;
      c.fillStyle = t > 0.65 ? "#fff1cf" : EMBER; c.shadowColor = EMBER; c.shadowBlur = 16;
      c.beginPath();
      for (let i = 0; i < 8; i++) { const a = (i * Math.PI) / 4, d = i % 2 ? r * 0.22 : r; c.lineTo(Math.cos(a) * d, Math.sin(a) * d); }
      c.fill(); c.restore();
    } else if (foe.state === "active" && attack.reach > 0) {
      c.save(); c.scale(look.scale, look.scale);
      this.trail(c, attack.reach / look.scale, foe.t / attack.active, "rgba(255,140,70,.75)", kind === "thrust"); c.restore();
    }
    c.restore();

    const spec = FOES[foe.kind];
    if (!spec.title && foe.hp > 0 && foe.hp < spec.hp) {
      c.fillStyle = "rgba(0,0,0,.7)"; c.fillRect(foe.x - 25, -128, 50, 6);
      c.fillStyle = "#b5321f"; c.fillRect(foe.x - 24, -127, (48 * foe.hp) / spec.hp, 4);
    }
  }

  private drawHazard(c: Ctx, h: Hazard, time: number) {
    const live = h.t >= h.delay, warn = Math.min(1, h.t / h.delay);
    c.save(); c.translate(h.x, 0);
    if (h.kind === "wave") {
      const fade = 1 - Math.max(0, h.t - h.delay) / h.life, height = 34 + 18 * fade;
      c.globalAlpha = 0.4 + 0.6 * fade; c.fillStyle = "#ff8a35"; c.shadowColor = EMBER; c.shadowBlur = 16;
      c.beginPath(); c.moveTo(-26, 4);
      for (let i = 0; i <= 6; i++) c.lineTo(-22 + i * 7.5, i % 2 ? -height * (0.7 + 0.3 * Math.sin(time * 30 + i)) : -height * 0.3);
      c.lineTo(27, 4); c.fill();
    } else {
      const thorn = h.kind === "thorn";
      if (!live) {
        c.fillStyle = `rgba(${thorn ? "190,225,90" : "255,120,40"},${0.2 + warn * 0.45})`;
        c.beginPath(); c.ellipse(0, 2, h.w * (0.4 + warn * 0.6), 7, 0, 0, Math.PI * 2); c.fill();
        c.strokeStyle = thorn ? "#cdea78" : "#ffb060"; c.lineWidth = 2;
        c.beginPath(); c.ellipse(0, 2, h.w, 8, 0, 0, Math.PI * 2); c.stroke();
        if (!thorn) { const y = -520 * (1 - warn ** 2); bar(c, 14 * (1 - warn), y - 46, 0, y - 12, 7, "rgba(255,130,50,.55)"); bar(c, 0, y - 14, 0, y - 12, 15, "#ffd58a"); }
      } else {
        const t = (h.t - h.delay) / h.life;
        if (thorn) {
          const up = Math.sin(Math.min(1, t * 1.6 + 0.25) * Math.PI) * 0.4 + 0.65;
          for (let i = -2; i <= 2; i++) {
            c.fillStyle = i % 2 ? "#3c3324" : "#5d5136"; c.strokeStyle = "#120e09"; c.lineWidth = 1.5;
            c.beginPath(); c.moveTo(i * 10 - 7, 5); c.lineTo(i * 14, -(84 - Math.abs(i) * 17) * up); c.lineTo(i * 10 + 7, 5); c.fill(); c.stroke();
          }
        } else {
          const r = h.w * (0.6 + t * 0.7), g = c.createRadialGradient(0, -12, 0, 0, -12, r);
          g.addColorStop(0, "rgba(255,240,190,.95)"); g.addColorStop(0.5, "rgba(255,130,40,.8)"); g.addColorStop(1, "rgba(220,60,20,0)");
          c.globalAlpha = 1 - t * 0.5; c.fillStyle = g; c.fillRect(-r, -12 - r, r * 2, r * 2);
        }
      }
    }
    c.restore();
  }

  private drawAsh(c: Ctx, game: Game, time: number) {
    const ash = game.ash!, t = ease(ash.t / ASH_FLIGHT);
    for (let i = 0; i < 22; i++) {
      const lag = Math.max(0, Math.min(1, t * 1.35 - i * 0.016));
      const x = lerp(ash.x, game.player.x, lag) + Math.sin(time * 5 + i * 1.9) * 26 * (1 - lag);
      const y = -58 - Math.sin(lag * Math.PI) * 80 + Math.cos(time * 4 + i * 2.3) * 24 * (1 - lag);
      c.fillStyle = i % 3 ? "#ffb95e" : "#fff0c8"; c.globalAlpha = 0.85;
      c.beginPath(); c.arc(x, y, 2 + (i % 4), 0, Math.PI * 2); c.fill();
    }
    c.globalAlpha = 1;
  }

  private drawSparks(c: Ctx, dt: number) {
    this.sparks = this.sparks.filter((s) => (s.t += dt) < s.life);
    for (const s of this.sparks) {
      s.vy += s.gravity * dt; s.x += s.vx * dt; s.y = Math.min(2, s.y + s.vy * dt);
      c.globalAlpha = 1 - s.t / s.life; c.fillStyle = s.color;
      c.fillRect(s.x - s.size / 2, s.y - s.size / 2, s.size, s.size);
    }
    c.globalAlpha = 1;
  }

  private drawFlakes(c: Ctx, w: number, h: number, time: number) {
    for (const f of this.flakes) {
      const x = (((f.x * w * 1.3 - time * 24 * f.z - this.camera * 0.6 * f.z + Math.sin(time + f.y * 9) * 14) % (w + 20)) + w + 20) % (w + 20) - 10;
      const y = (f.hot ? 1 - ((f.y + time * 0.045 * f.z) % 1) : (f.y + time * 0.05 * f.z) % 1) * h;
      c.globalAlpha = f.hot ? 0.8 : 0.5; c.fillStyle = f.hot ? "#ff9c48" : "#d5d3da";
      c.beginPath(); c.arc(x, y, 1.5 * f.z, 0, Math.PI * 2); c.fill();
    }
    c.globalAlpha = 1;
  }
}
