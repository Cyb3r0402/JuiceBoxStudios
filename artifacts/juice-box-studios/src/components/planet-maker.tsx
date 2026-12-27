"use client";

import { useEffect, useRef, useState } from "react";
import { track } from "@vercel/analytics";
import { drawPlanet, makePlanet, type Planet } from "@/lib/planet";

const FIRST_SEED = 41;
const TURN_MS = 45_000;
const FRAME_MS = 1000 / 30;

export default function PlanetMaker() {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [planet, setPlanet] = useState<Planet | null>(null);
  const [made, setMade] = useState(0);

  useEffect(() => setPlanet(makePlanet(FIRST_SEED)), []);

  // Spins the planet while it is on screen, unless the visitor asked for less motion.
  useEffect(() => {
    const canvas = canvasRef.current;
    const context = canvas?.getContext("2d");
    if (!canvas || !context || !planet) return;
    drawPlanet(context, planet, 0);
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

    let frame = 0;
    let last = 0;
    const started = performance.now();
    const spin = (now: number) => {
      frame = requestAnimationFrame(spin);
      if (now - last < FRAME_MS) return;
      last = now;
      drawPlanet(context, planet, (now - started) / TURN_MS);
    };
    const observer = new IntersectionObserver(([entry]) => {
      cancelAnimationFrame(frame);
      if (entry.isIntersecting) frame = requestAnimationFrame(spin);
    });
    observer.observe(canvas);
    return () => {
      observer.disconnect();
      cancelAnimationFrame(frame);
    };
  }, [planet]);

  function next() {
    if (!made) track("Made a planet");
    setMade(made + 1);
    setPlanet(makePlanet(Math.floor(Math.random() * 2 ** 31)));
  }

  return (
    <div className="flex flex-col items-center text-center">
      <canvas ref={canvasRef} width={360} height={360} aria-hidden="true" className="aspect-square w-full max-w-[360px]" style={{ filter: planet ? `drop-shadow(0 0 26px ${planet.air}88)` : undefined }} />
      <p aria-live="polite" className="min-h-16">
        {planet && (
          <>
            <span className="font-title block text-3xl">{planet.name}</span>
            <span className="text-foam/80">{planet.kind}</span>
          </>
        )}
      </p>
      <button type="button" onClick={next} className="mt-4 min-h-12 rounded-full bg-sun px-7 text-lg font-bold text-ink transition-transform hover:scale-[1.03] active:scale-[0.98]">
        Make another planet
      </button>
      <p className="mt-3 max-w-xs text-sm text-foam/70">A toy for this page. The planets in the game are full size.</p>
    </div>
  );
}
