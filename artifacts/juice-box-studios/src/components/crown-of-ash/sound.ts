import type { GameEvent } from "./engine";

/** Small synthesised effects, so the game needs no audio files. */
export class Sound {
  muted = false;
  private context: AudioContext | null = null;
  private noise: AudioBuffer | null = null;

  /** Browsers allow audio only after a press, so the start button calls this. */
  unlock() {
    if (typeof AudioContext === "undefined") return;
    if (!this.context) {
      const context = new AudioContext();
      const noise = context.createBuffer(1, context.sampleRate, context.sampleRate);
      const data = noise.getChannelData(0);
      for (let i = 0; i < data.length; i++) data[i] = Math.random() * 2 - 1;
      this.context = context;
      this.noise = noise;
    }
    void this.context.resume().catch(() => {});
  }

  close() {
    void this.context?.close().catch(() => {});
    this.context = null;
  }

  play(events: GameEvent[]) {
    if (this.muted || !this.context) return;
    for (const { type, heavy, big } of events) {
      if (type === "swing") this.hiss(1500, 0.12, 0.12);
      else if (type === "heavy") this.hiss(750, 0.22, 0.2);
      else if (type === "hit") { this.hiss(heavy ? 900 : 2300, 0.1, 0.3); this.tone(heavy ? 95 : 170, 45, 0.16, 0.35, "triangle"); }
      else if (type === "hurt") { this.tone(130, 50, 0.24, 0.45, "sawtooth"); this.hiss(500, 0.15, 0.25); }
      else if (type === "dodge") this.hiss(420, 0.2, 0.16);
      else if (type === "slam") { this.tone(75, 26, 0.55, 0.7, "sine"); this.hiss(260, 0.4, 0.4); }
      else if (type === "erupt") this.hiss(330, 0.5, 0.22);
      else if (type === "empty") this.tone(110, 90, 0.07, 0.12, "square");
      else if (type === "mend" || type === "ash") [392, 494, 587].forEach((f, i) => this.tone(f, f, 0.6, 0.13, "sine", i * 0.1));
      else if (type === "gate" || type === "enrage") { this.tone(58, 41, 1.3, 0.5, "sawtooth"); this.hiss(200, 0.8, 0.25); }
      else if (type === "kill") this.tone(big ? 110 : 150, 30, big ? 1.4 : 0.4, 0.35, "triangle");
      else if (type === "death") [196, 156, 98].forEach((f, i) => this.tone(f, f * 0.94, 1.2, 0.22, "triangle", i * 0.28));
    }
  }

  private envelope(volume: number, length: number, at: number) {
    const gain = this.context!.createGain();
    gain.gain.setValueAtTime(volume * 0.6, at);
    gain.gain.exponentialRampToValueAtTime(0.001, at + length);
    gain.connect(this.context!.destination);
    return gain;
  }

  private tone(from: number, to: number, length: number, volume: number, type: OscillatorType, wait = 0) {
    const at = this.context!.currentTime + wait;
    const oscillator = this.context!.createOscillator();
    oscillator.type = type;
    oscillator.frequency.setValueAtTime(from, at);
    oscillator.frequency.exponentialRampToValueAtTime(to, at + length);
    oscillator.connect(this.envelope(volume, length, at));
    oscillator.start(at);
    oscillator.stop(at + length);
  }

  private hiss(frequency: number, length: number, volume: number) {
    const at = this.context!.currentTime;
    const source = this.context!.createBufferSource();
    source.buffer = this.noise;
    const filter = this.context!.createBiquadFilter();
    filter.type = "bandpass";
    filter.frequency.value = frequency;
    source.connect(filter).connect(this.envelope(volume, length, at));
    source.start(at, Math.random() * 0.4, length);
  }
}
