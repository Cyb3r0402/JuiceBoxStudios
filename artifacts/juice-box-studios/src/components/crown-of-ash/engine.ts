/**
 * Crown of Ash: game rules.
 *
 * This file has no drawing or browser code. The page calls `step` 60 times a
 * second and `render.ts` draws the result. The numbers that set the feel and
 * the difficulty are in the tables at the top.
 */

export const STEP = 1 / 60;

export type Action = "strike" | "heavy" | "dodge" | "mend";
export type Input = { move: -1 | 0 | 1; action: Action | null };

type Swing = { windup: number; active: number; recover: number; damage: number; reach: number; cost: number };

const PLAYER = {
  hp: 100,
  stamina: 100,
  speed: 200,
  staminaRegen: 42,
  staminaDelay: 0.4,
  flasks: 3 as number,
  mendHeal: 45,
  mendTime: 0.8,
  dodgeTime: 0.44,
  dodgeSpeed: 440,
  dodgeCost: 22,
  /** Part of the dodge, in seconds, in which nothing can hit the knight. */
  dodgeSafe: [0.03, 0.34],
  hurtTime: 0.3,
  /** How long a button press is remembered while another move finishes. */
  buffer: 0.22,
  /** Each lord's ashes make the knight hit this much harder. */
  ashDamage: 0.2,
  ashHeal: 50,
} as const;

export const SWINGS: Record<"strike" | "heavy", Swing> = {
  strike: { windup: 0.13, active: 0.1, recover: 0.2, damage: 14, reach: 92, cost: 15 },
  heavy: { windup: 0.4, active: 0.12, recover: 0.34, damage: 36, reach: 108, cost: 32 },
};

type FoeAttack = {
  kind: "slash" | "thrust" | "slam" | "thorns" | "embers";
  windup: number;
  active: number;
  recover: number;
  damage: number;
  /** Distance the weapon covers in front of the foe. */
  reach: number;
  /** The foe starts this attack only when the knight is this close. */
  range: number;
  /** Forward speed while the attack is active. */
  lunge?: number;
  /** Used only once the foe is below half health. */
  enraged?: boolean;
};

type FoeSpec = {
  name: string;
  title?: string;
  hp: number;
  speed: number;
  scale: number;
  /** Damage taken in a short time before the foe staggers. */
  poise: number;
  /** Rest between attacks, in seconds. */
  rest: number;
  attacks: FoeAttack[];
};

export type FoeKind = "hollow" | "lancer" | "thornbound" | "warden" | "king";

export const FOES: Record<FoeKind, FoeSpec> = {
  hollow: {
    name: "Hollow Soldier", hp: 42, speed: 82, scale: 0.96, poise: 14, rest: 0.9,
    attacks: [{ kind: "slash", windup: 0.6, active: 0.12, recover: 0.6, damage: 14, reach: 84, range: 74 }],
  },
  lancer: {
    name: "Hollow Lancer", hp: 36, speed: 70, scale: 1, poise: 20, rest: 1.1,
    attacks: [{ kind: "thrust", windup: 0.7, active: 0.16, recover: 0.75, damage: 17, reach: 122, range: 150, lunge: 260 }],
  },
  thornbound: {
    name: "Vael", title: "the Thornbound", hp: 330, speed: 100, scale: 1.3, poise: 85, rest: 0.45,
    attacks: [
      { kind: "slash", windup: 0.55, active: 0.14, recover: 0.6, damage: 17, reach: 118, range: 104 },
      { kind: "thrust", windup: 0.7, active: 0.26, recover: 0.7, damage: 20, reach: 118, range: 280, lunge: 620 },
      { kind: "thorns", windup: 0.7, active: 0.1, recover: 0.8, damage: 16, reach: 0, range: 460 },
    ],
  },
  warden: {
    name: "Oren", title: "Warden of the Kiln", hp: 400, speed: 80, scale: 1.48, poise: 110, rest: 0.45,
    attacks: [
      { kind: "slash", windup: 0.7, active: 0.14, recover: 0.65, damage: 20, reach: 132, range: 118 },
      { kind: "slam", windup: 0.9, active: 0.12, recover: 0.95, damage: 26, reach: 126, range: 330 },
      { kind: "embers", windup: 0.75, active: 0.1, recover: 0.75, damage: 15, reach: 0, range: 520 },
    ],
  },
  king: {
    name: "The Ashen King", title: "Bearer of the Crown", hp: 540, speed: 112, scale: 1.52, poise: 130, rest: 0.35,
    attacks: [
      { kind: "slash", windup: 0.52, active: 0.14, recover: 0.5, damage: 20, reach: 136, range: 122 },
      { kind: "thrust", windup: 0.62, active: 0.26, recover: 0.65, damage: 22, reach: 132, range: 320, lunge: 660 },
      { kind: "slam", windup: 0.85, active: 0.12, recover: 0.85, damage: 26, reach: 130, range: 260 },
      { kind: "embers", windup: 0.65, active: 0.1, recover: 0.6, damage: 16, reach: 0, range: 560, enraged: true },
      { kind: "thorns", windup: 0.6, active: 0.1, recover: 0.6, damage: 16, reach: 0, range: 560, enraged: true },
    ],
  },
};

/** An arena closes behind the knight and opens again when its lord falls. */
export type Arena = { left: number; right: number; lord: FoeKind };

export const LEVEL: { start: number; end: number; foes: [FoeKind, number][]; arenas: Arena[] } = {
  start: 120,
  end: 5700,
  foes: [
    ["hollow", 620], ["hollow", 980], ["lancer", 1180],
    ["hollow", 2420], ["lancer", 2520], ["hollow", 2900], ["hollow", 3010],
    ["lancer", 4240], ["hollow", 4300], ["hollow", 4620], ["lancer", 4700],
  ],
  arenas: [
    { left: 1400, right: 2160, lord: "thornbound" },
    { left: 3200, right: 3960, lord: "warden" },
    { left: 4920, right: 5700, lord: "king" },
  ],
};

export type Player = {
  x: number; dir: 1 | -1; vx: number; hp: number; stamina: number; staminaWait: number; flasks: number;
  state: "kneel" | "free" | "windup" | "active" | "recover" | "dodge" | "mend" | "hurt" | "dead";
  t: number; swing: "strike" | "heavy"; hits: Set<number>; dodgeDir: 1 | -1;
  buffered: Action | null; bufferT: number; walk: number; flash: number;
};

export type Foe = {
  id: number; kind: FoeKind; x: number; dir: 1 | -1; hp: number;
  state: "idle" | "chase" | "windup" | "active" | "recover" | "stagger" | "dead";
  t: number; attack: FoeAttack; rest: number; poise: number; landed: boolean;
  awake: boolean; walk: number; flash: number; moving: boolean;
};

export type Hazard = {
  kind: "thorn" | "ember" | "wave"; x: number; vx: number; w: number;
  /** Seconds since it appeared. It can hurt between `delay` and `delay + life`. */
  t: number; delay: number; life: number; damage: number; landed: boolean;
};

export type GameEvent = {
  type: "swing" | "heavy" | "hit" | "hurt" | "dodge" | "mend" | "empty" | "slam" | "erupt" | "kill" | "gate" | "ash" | "enrage" | "death";
  x: number; heavy?: boolean; big?: boolean;
};

export type Game = {
  player: Player; foes: Foe[]; hazards: Hazard[]; events: GameEvent[];
  ashes: number; arena: Arena | null; cleared: number; time: number;
  outcome: "playing" | "won" | "lost"; outcomeT: number;
  /** A lord's ashes drifting towards the knight. */
  ash: { x: number; t: number } | null;
  hitstop: number;
};

export const ASH_FLIGHT = 1.3;

const clamp = (v: number, lo: number, hi: number) => Math.max(lo, Math.min(hi, v));
const isLord = (foe: Foe) => FOES[foe.kind].title !== undefined;
export const isEnraged = (foe: Foe) => foe.kind === "king" && foe.hp < FOES.king.hp / 2;

export function createGame(): Game {
  let id = 0;
  const spawn = (kind: FoeKind, x: number): Foe => ({
    id: id++, kind, x, dir: -1, hp: FOES[kind].hp, state: "idle", t: 0, attack: FOES[kind].attacks[0],
    rest: 0.5, poise: 0, landed: false, awake: false, walk: 0, flash: 0, moving: false,
  });
  return {
    player: {
      x: LEVEL.start, dir: 1, vx: 0, hp: PLAYER.hp, stamina: PLAYER.stamina, staminaWait: 0, flasks: PLAYER.flasks,
      state: "kneel", t: 0, swing: "strike", hits: new Set(), dodgeDir: 1,
      buffered: null, bufferT: 0, walk: 0, flash: 0,
    },
    foes: [
      ...LEVEL.foes.map(([kind, x]) => spawn(kind, x)),
      ...LEVEL.arenas.map((a) => spawn(a.lord, a.right - 170)),
    ],
    hazards: [], events: [], ashes: 0, arena: null, cleared: 0, time: 0,
    outcome: "playing", outcomeT: 0, ash: null, hitstop: 0,
  };
}

export function currentLord(game: Game): Foe | null {
  return game.arena ? game.foes.find((f) => f.kind === game.arena!.lord && f.hp > 0) ?? null : null;
}

export function step(game: Game, input: Input, random: () => number = Math.random) {
  const p = game.player;
  // Presses are kept even during the short freeze that gives hits their weight.
  if (input.action) { p.buffered = input.action; p.bufferT = PLAYER.buffer; }
  if (game.hitstop > 0) { game.hitstop -= STEP; return; }

  if (game.outcome === "playing") game.time += STEP;
  else game.outcomeT += STEP;

  stepPlayer(game, input);
  stepArena(game);
  for (const foe of game.foes) stepFoe(game, foe, random);
  stepHazards(game);

  if (game.ash) {
    game.ash.t += STEP;
    if (game.ash.t >= ASH_FLIGHT) {
      game.ash = null;
      game.ashes += 1;
      p.hp = Math.min(PLAYER.hp, p.hp + PLAYER.ashHeal);
      p.flasks = Math.min(PLAYER.flasks, p.flasks + 1);
      game.events.push({ type: "ash", x: p.x });
      if (game.ashes === LEVEL.arenas.length) game.outcome = "won";
    }
  }
}

function setPlayer(p: Player, state: Player["state"]) { p.state = state; p.t = 0; }

function spend(p: Player, cost: number) {
  p.stamina = Math.max(0, p.stamina - cost);
  p.staminaWait = PLAYER.staminaDelay;
}

function stepPlayer(game: Game, input: Input) {
  const p = game.player;
  p.t += STEP;
  p.flash = Math.max(0, p.flash - STEP);
  p.vx = 0;
  if (p.state === "dead") return;
  if (game.outcome === "won") { if (p.state !== "kneel") setPlayer(p, "kneel"); return; }

  p.bufferT -= STEP;
  if (p.bufferT <= 0) p.buffered = null;
  p.staminaWait -= STEP;
  if (p.staminaWait <= 0) p.stamina = Math.min(PLAYER.stamina, p.stamina + PLAYER.staminaRegen * STEP);

  switch (p.state) {
    case "kneel":
      if (p.t > 0.5 && (input.move || p.buffered)) setPlayer(p, "free");
      break;
    case "free":
      if (p.buffered) { startAction(game, p.buffered, input.move); break; }
      if (input.move) { p.dir = input.move; p.vx = input.move * PLAYER.speed; }
      break;
    case "windup": {
      const swing = SWINGS[p.swing];
      if (p.t >= swing.windup) {
        setPlayer(p, "active");
        p.hits.clear();
        game.events.push({ type: p.swing === "heavy" ? "heavy" : "swing", x: p.x });
      }
      break;
    }
    case "active": {
      const swing = SWINGS[p.swing];
      p.vx = p.dir * (p.swing === "heavy" ? 190 : 110);
      for (const foe of game.foes) {
        const ahead = (foe.x - p.x) * p.dir;
        if (foe.hp > 0 && !p.hits.has(foe.id) && ahead > -24 && ahead < swing.reach + 14 * FOES[foe.kind].scale) {
          p.hits.add(foe.id);
          hitFoe(game, foe, swing.damage * (1 + PLAYER.ashDamage * game.ashes), p.swing === "heavy");
        }
      }
      if (p.t >= swing.active) setPlayer(p, "recover");
      break;
    }
    case "recover":
      // A dodge may cut a swing's recovery short, so a missed hit is not always punished.
      if (p.buffered === "dodge" && p.t > 0.08 && p.stamina > 0) startAction(game, "dodge", input.move);
      else if (p.t >= SWINGS[p.swing].recover) setPlayer(p, "free");
      break;
    case "dodge":
      p.vx = p.dodgeDir * PLAYER.dodgeSpeed * (1 - 0.55 * (p.t / PLAYER.dodgeTime));
      if (p.t >= PLAYER.dodgeTime) setPlayer(p, "free");
      break;
    case "mend":
      p.vx = input.move * PLAYER.speed * 0.25;
      if (p.t >= PLAYER.mendTime) {
        p.flasks -= 1;
        p.hp = Math.min(PLAYER.hp, p.hp + PLAYER.mendHeal);
        game.events.push({ type: "mend", x: p.x });
        setPlayer(p, "free");
      }
      break;
    case "hurt":
      p.vx = -p.dir * 130 * (1 - p.t / PLAYER.hurtTime);
      if (p.t >= PLAYER.hurtTime) setPlayer(p, "free");
      break;
  }

  p.x += p.vx * STEP;
  p.walk += Math.abs(p.vx) * STEP;
  const next = LEVEL.arenas[game.cleared];
  const left = game.arena ? game.arena.left + 30 : 40;
  const right = (game.arena ? game.arena.right : next ? next.right : LEVEL.end) - 30;
  p.x = clamp(p.x, left, right);
}

function startAction(game: Game, action: Action, move: Input["move"]) {
  const p = game.player;
  p.buffered = null;
  if (action === "mend") {
    if (p.flasks > 0 && p.hp < PLAYER.hp) setPlayer(p, "mend");
    else game.events.push({ type: "empty", x: p.x });
    return;
  }
  // Any stamina at all is enough to act; the cost is what leaves the knight open.
  if (p.stamina < 4) { game.events.push({ type: "empty", x: p.x }); return; }
  if (action === "dodge") {
    p.dodgeDir = move || p.dir;
    p.dir = p.dodgeDir;
    spend(p, PLAYER.dodgeCost);
    setPlayer(p, "dodge");
    game.events.push({ type: "dodge", x: p.x });
    return;
  }
  if (move) p.dir = move;
  p.swing = action;
  spend(p, SWINGS[action].cost);
  setPlayer(p, "windup");
}

function hurtPlayer(game: Game, damage: number, fromX: number): boolean {
  const p = game.player;
  if (p.state === "dead" || game.outcome !== "playing" || game.ash) return false;
  if (p.state === "dodge" && p.t >= PLAYER.dodgeSafe[0] && p.t <= PLAYER.dodgeSafe[1]) return false;
  if (p.flash > 0) return false;
  p.hp = Math.max(0, p.hp - damage);
  p.flash = 0.5;
  if (Math.abs(fromX - p.x) > 4) p.dir = fromX > p.x ? 1 : -1;
  game.events.push({ type: "hurt", x: p.x });
  game.hitstop = 0.06;
  if (p.hp <= 0) {
    setPlayer(p, "dead");
    game.outcome = "lost";
    game.events.push({ type: "death", x: p.x });
  } else setPlayer(p, "hurt");
  return true;
}

function hitFoe(game: Game, foe: Foe, damage: number, heavy: boolean) {
  const spec = FOES[foe.kind];
  const wasEnraged = isEnraged(foe);
  foe.hp = Math.max(0, foe.hp - damage);
  foe.awake = true;
  foe.flash = 0.12;
  foe.poise += damage * (heavy ? 1.3 : 1);
  game.hitstop = heavy ? 0.09 : 0.045;
  game.events.push({ type: "hit", x: foe.x, heavy });
  if (foe.hp <= 0) {
    foe.state = "dead"; foe.t = 0;
    game.events.push({ type: "kill", x: foe.x, big: isLord(foe) });
    if (isLord(foe)) {
      game.hazards = [];
      game.arena = null;
      game.cleared += 1;
      game.ash = { x: foe.x, t: 0 };
    }
    return;
  }
  if (isEnraged(foe) && !wasEnraged) game.events.push({ type: "enrage", x: foe.x });
  if (foe.poise >= spec.poise) {
    foe.poise = 0;
    foe.state = "stagger"; foe.t = 0;
  }
  if (!isLord(foe)) foe.x += (foe.x >= game.player.x ? 1 : -1) * (heavy ? 26 : 10);
}

function stepArena(game: Game) {
  const next = LEVEL.arenas[game.cleared];
  if (!next || game.arena || game.ash || game.outcome !== "playing") return;
  if (game.player.x > next.left + 90) {
    game.arena = next;
    const lord = game.foes.find((f) => f.kind === next.lord)!;
    lord.awake = true;
    lord.rest = 0.9;
    // Anything the knight ran past stays outside the gate.
    for (const foe of game.foes) if (foe !== lord && foe.x < next.right) foe.awake = false;
    game.events.push({ type: "gate", x: next.left });
  }
}

function stepFoe(game: Game, foe: Foe, random: () => number) {
  const spec = FOES[foe.kind];
  const p = game.player;
  foe.t += STEP;
  foe.flash = Math.max(0, foe.flash - STEP);
  foe.moving = false;
  if (foe.state === "dead") return;
  foe.poise = Math.max(0, foe.poise - 9 * STEP);

  const lord = isLord(foe);
  if (!foe.awake) {
    if (!lord && !game.arena && Math.abs(p.x - foe.x) < 330) foe.awake = true;
    else { foe.state = "idle"; return; }
  }
  if (game.outcome !== "playing") { foe.state = "idle"; return; }

  const gap = Math.abs(p.x - foe.x);
  const toward: 1 | -1 = p.x >= foe.x ? 1 : -1;
  const enraged = isEnraged(foe);

  switch (foe.state) {
    case "idle":
    case "chase": {
      foe.state = "chase";
      foe.dir = toward;
      foe.rest -= STEP * (enraged ? 1.5 : 1);
      if (foe.rest <= 0) {
        const options = spec.attacks.filter((a) => gap <= a.range && (!a.enraged || enraged)
          // Ground attacks are for keeping the knight honest at a distance.
          && (a.reach > 0 || gap > 130));
        // Common foes take turns, so a group never swings all at once.
        const waiting = !lord && game.foes.some((f) => f !== foe && f.hp > 0 && f.awake && (f.state === "windup" || f.state === "active"));
        // A lord that could only use a ranged attack usually keeps walking instead.
        if (options.length && !waiting && (gap <= spec.attacks[0].range || !lord || random() < 1.3 * STEP)) {
          foe.attack = options[Math.floor(random() * options.length)];
          foe.state = "windup"; foe.t = 0; foe.landed = false;
          break;
        }
      }
      if (gap > spec.attacks[0].range * 0.8) {
        foe.x += toward * spec.speed * (enraged ? 1.25 : 1) * STEP;
        foe.walk += spec.speed * STEP;
        foe.moving = true;
      }
      break;
    }
    case "windup":
      if (foe.t < foe.attack.windup * 0.55) foe.dir = toward;
      if (foe.t >= foe.attack.windup) {
        foe.state = "active"; foe.t = 0;
        release(game, foe, random);
      }
      break;
    case "active": {
      const attack = foe.attack;
      if (attack.lunge && gap > 34) foe.x += foe.dir * attack.lunge * STEP;
      const ahead = (p.x - foe.x) * foe.dir;
      if (!foe.landed && attack.reach > 0 && ahead > -26 && ahead < attack.reach) foe.landed = hurtPlayer(game, attack.damage, foe.x);
      if (foe.t >= attack.active) { foe.state = "recover"; foe.t = 0; }
      break;
    }
    case "recover":
      if (foe.t >= foe.attack.recover) { foe.state = "chase"; foe.t = 0; foe.rest = spec.rest * (0.6 + random() * 0.7); }
      break;
    case "stagger":
      if (foe.t >= (lord ? 1.1 : 0.55)) { foe.state = "chase"; foe.t = 0; foe.rest = 0.35; }
      break;
  }

  // Bodies do not overlap, except while the knight rolls through.
  if (p.state !== "dodge" && p.state !== "dead") {
    const room = 26 + 12 * spec.scale;
    const between = foe.x - p.x;
    if (Math.abs(between) < room) foe.x += (between >= 0 ? 1 : -1) * Math.min(room - Math.abs(between), 4);
  }
  for (const other of game.foes) {
    if (other !== foe && other.hp > 0 && other.awake && Math.abs(other.x - foe.x) < 44) foe.x += (foe.x >= other.x ? 1 : -1) * 0.8;
  }
  if (lord && game.arena) foe.x = clamp(foe.x, game.arena.left + 50, game.arena.right - 50);
}

/** The moment a foe's attack lands: starts anything that travels or erupts. */
function release(game: Game, foe: Foe, random: () => number) {
  const { kind, damage } = foe.attack;
  const p = game.player;
  const hazard = (h: Partial<Hazard> & Pick<Hazard, "kind" | "x">) =>
    game.hazards.push({ vx: 0, w: 30, t: 0, delay: 0.7, life: 0.3, damage, landed: false, ...h });
  if (kind === "slam") {
    const x = foe.x + foe.dir * 80;
    for (const side of [-1, 1]) hazard({ kind: "wave", x, vx: side * 330, w: 24, delay: 0.05, life: 1.1, damage: Math.round(damage * 0.6) });
    game.events.push({ type: "slam", x });
  } else if (kind === "thorns") {
    // A line of thorns that starts at the lord and runs through the knight.
    const dir = p.x >= foe.x ? 1 : -1;
    for (let i = 0; i < 6; i++) hazard({ kind: "thorn", x: foe.x + dir * (90 + i * 74), w: 30, delay: 0.45 + i * 0.12, life: 0.35 });
    game.events.push({ type: "erupt", x: p.x });
  } else if (kind === "embers") {
    for (let i = 0; i < 5; i++) hazard({ kind: "ember", x: p.x + (i === 0 ? 0 : (random() - 0.5) * 520), w: 38, delay: 0.75 + i * 0.22, life: 0.18 });
    game.events.push({ type: "erupt", x: p.x });
  } else game.events.push({ type: "swing", x: foe.x });
}

function stepHazards(game: Game) {
  const p = game.player;
  for (const h of game.hazards) {
    h.t += STEP;
    if (h.t < h.delay) continue;
    h.x += h.vx * STEP;
    if (!h.landed && Math.abs(p.x - h.x) < h.w + 10) h.landed = hurtPlayer(game, h.damage, h.x);
  }
  const { arena } = game;
  game.hazards = game.hazards.filter((h) => h.t < h.delay + h.life && (!arena || (h.x > arena.left && h.x < arena.right)));
}

export const MAX = { hp: PLAYER.hp, stamina: PLAYER.stamina, flasks: PLAYER.flasks, ashes: LEVEL.arenas.length };
export const TIMES = { dodge: PLAYER.dodgeTime, mend: PLAYER.mendTime };
