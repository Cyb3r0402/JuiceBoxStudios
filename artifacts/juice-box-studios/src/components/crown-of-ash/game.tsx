"use client";

import { useCallback, useEffect, useRef, useState, type PointerEvent, type ReactNode, type RefObject } from "react";
import Image from "next/image";
import Link from "next/link";
import { ArrowLeft, ChevronLeft, ChevronRight, FlaskConical, Hammer, Pause, Sword, Volume2, VolumeX, Wind } from "lucide-react";
import artwork from "@/assets/images/game-1.png";
import { Button } from "@/components/ui/button";
import { FOES, MAX, STEP, createGame, currentLord, step, type Action, type Game, type Input } from "./engine";
import { Renderer } from "./render";
import { Sound } from "./sound";

type Screen = "title" | "playing" | "paused" | "won" | "lost";

const MOVE_KEYS: Record<string, -1 | 1> = { ArrowLeft: -1, KeyA: -1, ArrowRight: 1, KeyD: 1 };
const ACTION_KEYS: Record<string, Action> = {
  KeyJ: "strike", KeyK: "heavy", Space: "dodge", ShiftLeft: "dodge", KeyL: "dodge", KeyE: "mend",
};
/** Lets the last blow play out before the ending covers it. */
const ENDING_DELAY = { won: 2.2, lost: 1.7 };

const CONTROLS = [
  ["A D or ← →", "Move"], ["J", "Strike"], ["K", "Heavy blow"], ["Space", "Roll through attacks"], ["E", "Drink an ember flask"], ["Esc", "Pause"],
];

export default function CrownOfAsh() {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const gameRef = useRef<Game | null>(null);
  const soundRef = useRef<Sound | null>(null);
  const screenRef = useRef<Screen>("title");
  const heldRef = useRef<{ keys: string[]; pad: -1 | 0 | 1; action: Action | null }>({ keys: [], pad: 0, action: null });
  const hpRef = useRef<HTMLDivElement>(null);
  const staminaRef = useRef<HTMLDivElement>(null);
  const lordHpRef = useRef<HTMLDivElement>(null);

  const [screen, setScreenState] = useState<Screen>("title");
  const [muted, setMuted] = useState(false);
  const [touch, setTouch] = useState(false);
  const [hud, setHud] = useState({ flasks: MAX.flasks, ashes: 0, lord: "" });
  const [seconds, setSeconds] = useState(0);

  const setScreen = useCallback((next: Screen) => {
    screenRef.current = next;
    heldRef.current = { keys: [], pad: 0, action: null };
    setScreenState(next);
  }, []);

  const begin = useCallback(() => {
    soundRef.current?.unlock();
    gameRef.current = createGame();
    setScreen("playing");
  }, [setScreen]);

  // The game loop: fixed 60 steps a second, drawn once per frame.
  useEffect(() => {
    const canvas = canvasRef.current!;
    const context = canvas.getContext("2d")!;
    const renderer = new Renderer(window.matchMedia("(prefers-reduced-motion: reduce)").matches);
    const sound = new Sound();
    soundRef.current = sound;
    gameRef.current = createGame();
    setTouch(window.matchMedia("(pointer: coarse)").matches);

    let width = 0, height = 0, ratio = 1;
    const resize = () => {
      ratio = Math.min(window.devicePixelRatio || 1, 2);
      width = canvas.clientWidth;
      height = canvas.clientHeight;
      canvas.width = Math.round(width * ratio);
      canvas.height = Math.round(height * ratio);
    };
    const observer = new ResizeObserver(resize);
    observer.observe(canvas);
    resize();

    let frame = 0, last = performance.now(), owed = 0, clock = 0;
    const tick = (now: number) => {
      frame = requestAnimationFrame(tick);
      const dt = Math.min(0.1, (now - last) / 1000);
      last = now;
      const game = gameRef.current!;
      if (screenRef.current === "playing") {
        owed += dt;
        while (owed >= STEP) {
          owed -= STEP;
          const held = heldRef.current;
          const input: Input = { move: held.pad || MOVE_KEYS[held.keys[held.keys.length - 1]] || 0, action: held.action };
          held.action = null;
          step(game, input);
        }
        renderer.react(game.events);
        sound.play(game.events);
        game.events = [];
        if (game.outcome !== "playing" && game.outcomeT > ENDING_DELAY[game.outcome]) {
          setSeconds(Math.round(game.time));
          setScreen(game.outcome);
        }
      }
      if (screenRef.current !== "paused") clock += dt;
      if (width && height) renderer.draw(context, width, height, ratio, game, clock, screenRef.current === "paused" ? 0 : dt);

      const lord = currentLord(game);
      if (hpRef.current) hpRef.current.style.transform = `scaleX(${game.player.hp / MAX.hp})`;
      if (staminaRef.current) staminaRef.current.style.transform = `scaleX(${game.player.stamina / MAX.stamina})`;
      if (lordHpRef.current && lord) lordHpRef.current.style.transform = `scaleX(${lord.hp / FOES[lord.kind].hp})`;
      const lordName = lord ? `${FOES[lord.kind].name}, ${FOES[lord.kind].title}` : "";
      setHud((h) => (h.flasks === game.player.flasks && h.ashes === game.ashes && h.lord === lordName ? h : { flasks: game.player.flasks, ashes: game.ashes, lord: lordName }));
    };
    frame = requestAnimationFrame(tick);
    return () => { cancelAnimationFrame(frame); observer.disconnect(); sound.close(); };
  }, [setScreen]);

  useEffect(() => {
    const down = (e: KeyboardEvent) => {
      if (e.ctrlKey || e.metaKey || e.altKey) return;
      if (e.code === "Escape" || e.code === "KeyP") {
        if (e.repeat) return;
        if (screenRef.current === "playing") setScreen("paused");
        else if (screenRef.current === "paused") setScreen("playing");
        return;
      }
      if (screenRef.current !== "playing") return;
      const held = heldRef.current;
      if (e.code in MOVE_KEYS) {
        e.preventDefault();
        if (!held.keys.includes(e.code)) held.keys.push(e.code);
      } else if (e.code in ACTION_KEYS) {
        e.preventDefault();
        if (!e.repeat) held.action = ACTION_KEYS[e.code];
      }
    };
    const up = (e: KeyboardEvent) => { heldRef.current.keys = heldRef.current.keys.filter((k) => k !== e.code); };
    const away = () => { if (screenRef.current === "playing") setScreen("paused"); };
    const hidden = () => { if (document.hidden) away(); };
    const pointer = (e: globalThis.PointerEvent) => { if (e.pointerType === "touch") setTouch(true); };
    window.addEventListener("keydown", down);
    window.addEventListener("keyup", up);
    window.addEventListener("blur", away);
    document.addEventListener("visibilitychange", hidden);
    window.addEventListener("pointerdown", pointer);
    return () => {
      window.removeEventListener("keydown", down);
      window.removeEventListener("keyup", up);
      window.removeEventListener("blur", away);
      document.removeEventListener("visibilitychange", hidden);
      window.removeEventListener("pointerdown", pointer);
    };
  }, [setScreen]);

  const steer = (e: PointerEvent<HTMLDivElement>) => {
    const box = e.currentTarget.getBoundingClientRect();
    heldRef.current.pad = e.clientX < box.left + box.width / 2 ? -1 : 1;
  };
  const release = () => { heldRef.current.pad = 0; };
  const press = (action: Action) => () => { heldRef.current.action = action; };

  const inGame = screen === "playing" || screen === "paused";

  return (
    <main className="fixed inset-0 select-none overflow-hidden bg-background font-sans text-foreground [-webkit-touch-callout:none]" onContextMenu={(e) => { if (touch) e.preventDefault(); }}>
      <canvas ref={canvasRef} className="absolute inset-0 h-full w-full touch-none" role="img" aria-label="Crown of Ash: a knight fights along a ruined, burning rampart" />

      {inGame && (
        <div className="pointer-events-none absolute inset-x-0 top-0 flex flex-col gap-3 p-[max(1rem,env(safe-area-inset-top))_max(1rem,env(safe-area-inset-right))_1rem_max(1rem,env(safe-area-inset-left))]">
          <div className="flex items-start justify-between gap-4">
            <div className="w-[min(20rem,60vw)]">
              <Meter label="Health" fill={hpRef} className="h-3 bg-gradient-to-r from-red-900 to-red-600" />
              <Meter label="Stamina" fill={staminaRef} className="h-2 bg-gradient-to-r from-emerald-900 to-emerald-600" />
              <p className="mt-2 flex flex-wrap gap-x-5 text-sm font-bold text-foreground/90 [text-shadow:0_1px_3px_#000]">
                <span>Flasks {hud.flasks}</span>
                <span className="text-accent">Lords&apos; ashes {hud.ashes} of {MAX.ashes}</span>
              </p>
            </div>
            <div className="pointer-events-auto flex gap-2">
              <Button size="icon" variant="outline" className="size-11 border-white/20 bg-black/50" aria-label={muted ? "Turn sound on" : "Turn sound off"}
                onClick={(e) => { const next = !muted; setMuted(next); if (soundRef.current) soundRef.current.muted = next; e.currentTarget.blur(); }}>
                {muted ? <VolumeX /> : <Volume2 />}
              </Button>
              <Button size="icon" variant="outline" className="size-11 border-white/20 bg-black/50" aria-label="Pause" onClick={() => setScreen("paused")}><Pause /></Button>
            </div>
          </div>
          {hud.lord && (
            <div className="mx-auto w-full max-w-xl text-center">
              <p className="mb-1 text-base font-bold [text-shadow:0_1px_4px_#000] sm:text-lg">{hud.lord}</p>
              <Meter label={`${hud.lord} health`} fill={lordHpRef} className="h-2.5 bg-gradient-to-r from-orange-900 to-orange-500" />
            </div>
          )}
        </div>
      )}

      {screen === "playing" && touch && (
        <div className="absolute inset-x-0 bottom-0 flex touch-none items-end justify-between p-[1rem_max(1rem,env(safe-area-inset-right))_max(1.25rem,env(safe-area-inset-bottom))_max(1rem,env(safe-area-inset-left))]">
          <div role="group" aria-label="Move" className="flex h-20 w-40 touch-none items-center justify-between rounded-full border border-white/25 bg-black/45 px-4 text-white/85"
            onPointerDown={(e) => { e.currentTarget.setPointerCapture(e.pointerId); steer(e); }}
            onPointerMove={(e) => { if (e.currentTarget.hasPointerCapture(e.pointerId)) steer(e); }}
            onPointerUp={release} onPointerCancel={release} onLostPointerCapture={release}>
            <ChevronLeft className="size-10" /><ChevronRight className="size-10" />
          </div>
          <div className="grid grid-cols-2 gap-2.5 landscape:grid-cols-4">
            <TouchButton label="Flask" onPress={press("mend")}><FlaskConical /></TouchButton>
            <TouchButton label="Heavy" onPress={press("heavy")}><Hammer /></TouchButton>
            <TouchButton label="Roll" onPress={press("dodge")}><Wind /></TouchButton>
            <TouchButton label="Strike" onPress={press("strike")} main><Sword /></TouchButton>
          </div>
        </div>
      )}

      {screen === "title" && (
        <Overlay art>
          <h1 className="cinzel text-4xl font-black leading-tight text-glow-accent sm:text-6xl">Crown of Ash</h1>
          <p className="max-w-md text-base leading-relaxed text-foreground/85 sm:text-lg">
            You were a knight of this empire once. Three fallen lords still hold its last rampart. Take their ashes, and take back your humanity.
          </p>
          <Button autoFocus size="lg" className="h-14 bg-accent px-8 text-lg font-bold text-accent-foreground hover:bg-accent/90" onClick={begin}>Rise, knight</Button>
          <Controls touch={touch} />
          <Leave />
        </Overlay>
      )}
      {screen === "paused" && (
        <Overlay>
          <h2 className="cinzel text-3xl font-black sm:text-5xl">Paused</h2>
          <div className="flex flex-wrap gap-3">
            <Button autoFocus size="lg" className="bg-accent font-bold text-accent-foreground hover:bg-accent/90" onClick={() => { soundRef.current?.unlock(); setScreen("playing"); }}>Continue</Button>
            <Button size="lg" variant="outline" className="border-white/25" onClick={begin}>Start again</Button>
          </div>
          <Controls touch={touch} />
          <Leave />
        </Overlay>
      )}
      {screen === "lost" && (
        <Overlay>
          <h2 className="cinzel text-3xl font-black text-red-500 sm:text-5xl">The ash claims you</h2>
          <p className="max-w-md text-lg text-foreground/85">
            {hud.ashes === 0 ? "You fell before any lord did." : `You fell carrying the ashes of ${hud.ashes} of ${MAX.ashes} lords.`} Watch for the glint above a foe, then roll through the blow.
          </p>
          <Button autoFocus size="lg" className="h-14 bg-accent px-8 text-lg font-bold text-accent-foreground hover:bg-accent/90" onClick={begin}>Rise again</Button>
          <Leave />
        </Overlay>
      )}
      {screen === "won" && (
        <Overlay>
          <h2 className="cinzel text-3xl font-black text-accent text-glow-accent sm:text-5xl">Humanity reclaimed</h2>
          <p className="max-w-md text-lg text-foreground/85">
            The Ashen King is dust, and the crown goes cold in your hands. You finished in {Math.floor(seconds / 60)}:{String(seconds % 60).padStart(2, "0")}.
          </p>
          <Button autoFocus size="lg" className="h-14 bg-accent px-8 text-lg font-bold text-accent-foreground hover:bg-accent/90" onClick={begin}>Play again</Button>
          <Leave />
        </Overlay>
      )}
    </main>
  );
}

function Meter({ label, fill, className }: { label: string; fill: RefObject<HTMLDivElement | null>; className: string }) {
  return (
    <div className="mb-1.5 overflow-hidden border border-white/25 bg-black/65">
      <span className="sr-only">{label}</span>
      <div ref={fill} className={`origin-left ${className}`} />
    </div>
  );
}

function TouchButton({ label, onPress, main, children }: { label: string; onPress: () => void; main?: boolean; children: ReactNode }) {
  return (
    <button type="button" onPointerDown={(e) => { e.preventDefault(); onPress(); }}
      className={`flex size-[4.5rem] touch-none flex-col items-center justify-center gap-0.5 rounded-full border text-xs font-bold active:scale-95 [&_svg]:size-6 ${main ? "border-accent/70 bg-accent/30 text-white" : "border-white/25 bg-black/45 text-white/90"}`}>
      {children}{label}
    </button>
  );
}

function Overlay({ art, children }: { art?: boolean; children: ReactNode }) {
  return (
    <div className="absolute inset-0 overflow-y-auto bg-black/70">
      {art && (
        <div className="fixed inset-0" aria-hidden="true">
          <Image src={artwork} alt="" fill priority sizes="100vw" className="origin-[55%_45%] scale-[1.22] object-cover object-[52%_60%]" />
          <div className="absolute inset-0 bg-gradient-to-r from-background via-background/85 to-background/20" />
        </div>
      )}
      <div className="relative mx-auto flex min-h-full max-w-6xl flex-col items-start justify-center gap-5 px-6 py-8 sm:px-12">{children}</div>
    </div>
  );
}

function Controls({ touch }: { touch: boolean }) {
  if (touch) return <p className="max-w-md text-sm leading-relaxed text-foreground/75">Move with the pad on the left. Strike, roll, land a heavy blow or drink a flask with the buttons on the right. When a foe glints, roll.</p>;
  return (
    <dl className="grid grid-cols-[auto_1fr] gap-x-5 gap-y-1.5 text-sm text-foreground/80">
      {CONTROLS.map(([key, what]) => <div key={key} className="contents"><dt className="font-bold text-foreground">{key}</dt><dd>{what}</dd></div>)}
    </dl>
  );
}

function Leave() {
  return <Link href="/#realms" className="inline-flex min-h-11 items-center gap-2 text-sm font-bold text-foreground/75 hover:text-foreground"><ArrowLeft className="size-4" /> Back to the realms</Link>;
}
