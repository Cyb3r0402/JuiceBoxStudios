"use client";

import { useState } from "react";
import GamePicture from "@/components/game-picture";
import { ages } from "@/lib/ember";

const last = ages.length - 1;
const start = 3; // Medieval, so there is something to see in both directions.

/** One town from one spot in every age. All pictures stay mounted, so dragging never waits for one to load. */
export default function AgeSlider() {
  const [age, setAge] = useState(start);

  return (
    <div className="relative overflow-hidden rounded-[2rem] bg-ink text-white">
      <div className="relative aspect-[4/5] sm:aspect-[16/9]">
        {ages.map((item, index) => (
          <div key={item.name} aria-hidden={index !== age} className={`absolute inset-0 transition-opacity duration-300 ${index <= age ? "opacity-100" : "opacity-0"}`}>
            <GamePicture name={`age-${index}`} alt={`The town in the ${item.name}`} sizes="(min-width: 1280px) 1216px, 100vw" className="size-full object-cover" />
          </div>
        ))}
        <div className="absolute inset-x-0 bottom-0 h-3/5 bg-linear-to-t from-ink to-transparent" />
      </div>

      <div className="absolute inset-x-0 bottom-0 p-5 sm:p-10">
        <p className="font-title text-3xl sm:text-5xl">{ages[age].name}</p>
        <p className="mt-2 text-lg text-white/85">{ages[age].text}</p>
        <input
          type="range"
          min={0}
          max={last}
          step={1}
          value={age}
          onChange={(event) => setAge(Number(event.target.value))}
          aria-label="Age of the town"
          aria-valuetext={ages[age].name}
          className="age-range mt-5 w-full"
        />
        <div aria-hidden="true" className="mt-1 flex justify-between text-sm font-semibold text-white/85">
          <span>Campfire</span>
          <span>Orbit</span>
        </div>
      </div>
    </div>
  );
}
