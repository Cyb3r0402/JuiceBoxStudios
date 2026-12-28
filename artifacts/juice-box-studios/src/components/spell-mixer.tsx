"use client";

import { useState } from "react";
import { spellElements, spellForms } from "@/lib/ember";

/** Lets a visitor pair the game's spell shapes and elements. */
export default function SpellMixer() {
  const [form, setForm] = useState(2);
  const [element, setElement] = useState(2);
  const { color } = spellElements[element];

  return (
    <div className="flex h-full flex-col rounded-[2rem] p-6 text-ink transition-colors duration-500 sm:p-8" style={{ backgroundColor: color }}>
      <h3 className="font-title text-2xl">Mix your own magic</h3>
      <p aria-live="polite" className="my-6 min-h-24 lg:min-h-40">
        <span className="font-title block text-4xl leading-tight sm:text-5xl">{spellElements[element].name} {spellForms[form].name}</span>
        <span className="mt-3 block text-lg font-medium">{spellForms[form].text} {spellElements[element].text}</span>
      </p>
      <div className="mt-auto flex flex-col gap-4">
        <Choices label="Element" options={spellElements} chosen={element} onChoose={setElement} />
        <Choices label="Shape" options={spellForms} chosen={form} onChoose={setForm} />
      </div>
    </div>
  );
}

function Choices({ label, options, chosen, onChoose }: { label: string; options: { name: string }[]; chosen: number; onChoose: (index: number) => void }) {
  return (
    <div role="group" aria-label={label} className="flex flex-wrap gap-1.5 sm:max-w-md">
      {options.map((option, index) => (
        <button key={option.name} type="button" aria-pressed={index === chosen} onClick={() => onChoose(index)} className={`min-h-11 flex-auto rounded-full px-2 font-bold transition-colors ${index === chosen ? "bg-ink text-white" : "bg-white/45 hover:bg-white/75"}`}>
          {option.name}
        </button>
      ))}
    </div>
  );
}
