/** Makes a random toy planet for the homepage. It is a drawing, not the game's own planet generator. */

const TEXTURE_WIDTH = 512;
const TEXTURE_HEIGHT = 256;

type Color = [number, number, number];
type Kind = { name: string; sea: Color; shallow: Color; land: Color; high: Color; peak: Color; air: string; lights?: boolean };

const kinds: Kind[] = [
  { name: "Beach world", sea: [11, 108, 190], shallow: [84, 224, 214], land: [255, 222, 150], high: [52, 178, 98], peak: [24, 128, 88], air: "#8fe6ff" },
  { name: "City world", sea: [18, 74, 150], shallow: [48, 150, 205], land: [120, 190, 110], high: [196, 200, 206], peak: [255, 255, 255], air: "#a9d4ff", lights: true },
  { name: "Coral world", sea: [98, 40, 130], shallow: [230, 92, 150], land: [255, 170, 120], high: [255, 214, 130], peak: [255, 246, 214], air: "#ffb3d2" },
  { name: "Ember world", sea: [255, 106, 36], shallow: [255, 184, 60], land: [96, 42, 52], high: [62, 30, 48], peak: [168, 90, 84], air: "#ffb27a" },
  { name: "Ice world", sea: [48, 122, 178], shallow: [130, 214, 232], land: [214, 240, 250], high: [255, 255, 255], peak: [184, 206, 240], air: "#dff6ff" },
  { name: "Glowing jungle", sea: [16, 44, 92], shallow: [26, 168, 160], land: [30, 122, 92], high: [120, 220, 90], peak: [232, 120, 230], air: "#7ff5cf" },
];

const starts = ["Sol", "Mar", "Tiki", "Vel", "Oru", "Kai", "Zan", "Lumi", "Pel", "Nova", "Bri", "Cora"];
const ends = ["aria", "ona", "dune", "mere", "ith", "opolis", "ulu", "ara", "eon", "isle", "ova", "is"];

export type Planet = { name: string; kind: string; air: string; texture: Uint8ClampedArray };

function seeded(seed: number) {
  return () => {
    seed = (seed + 0x6d2b79f5) | 0;
    let t = Math.imul(seed ^ (seed >>> 15), 1 | seed);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

/** Smooth 3D noise from 0 to 1. Sampling it on a sphere leaves no seam in the texture. */
function makeNoise(random: () => number) {
  const values = Float32Array.from({ length: 4096 }, random);
  const at = (x: number, y: number, z: number) => values[(Math.imul(x, 73856093) ^ Math.imul(y, 19349663) ^ Math.imul(z, 83492791)) & 4095];
  const ease = (t: number) => t * t * (3 - 2 * t);
  const mix = (a: number, b: number, t: number) => a + (b - a) * t;
  return (x: number, y: number, z: number) => {
    const ix = Math.floor(x), iy = Math.floor(y), iz = Math.floor(z);
    const u = ease(x - ix), v = ease(y - iy), w = ease(z - iz);
    const layer = (k: number) => mix(mix(at(ix, iy, k), at(ix + 1, iy, k), u), mix(at(ix, iy + 1, k), at(ix + 1, iy + 1, k), u), v);
    return mix(layer(iz), layer(iz + 1), w);
  };
}

export function makePlanet(seed: number): Planet {
  const random = seeded(seed);
  const kind = kinds[Math.floor(random() * kinds.length)];
  const name = starts[Math.floor(random() * starts.length)] + ends[Math.floor(random() * ends.length)];
  const noise = makeNoise(random);
  const scale = 1.5 + random() * 1.7;
  const seaLevel = 0.42 + random() * 0.15;
  const cloudiness = 0.56 + random() * 0.12;
  const texture = new Uint8ClampedArray(TEXTURE_WIDTH * TEXTURE_HEIGHT * 3);

  const layers = (x: number, y: number, z: number, octaves: number) => {
    let sum = 0, size = 0.5, total = 0;
    for (let i = 0; i < octaves; i++) {
      sum += noise(x, y, z) * size;
      total += size;
      size *= 0.5;
      x *= 2.03; y *= 2.03; z *= 2.03;
    }
    return sum / total;
  };

  for (let row = 0; row < TEXTURE_HEIGHT; row++) {
    const latitude = ((row + 0.5) / TEXTURE_HEIGHT) * Math.PI;
    for (let column = 0; column < TEXTURE_WIDTH; column++) {
      const longitude = (column / TEXTURE_WIDTH) * Math.PI * 2;
      const x = Math.sin(latitude) * Math.cos(longitude), y = Math.cos(latitude), z = Math.sin(latitude) * Math.sin(longitude);
      const height = layers(x * scale + 20, y * scale + 20, z * scale + 20, 5);
      const above = height - seaLevel;
      let color = above < -0.05 ? kind.sea : above < 0 ? kind.shallow : above < 0.05 ? kind.land : above < 0.15 ? kind.high : kind.peak;
      if (kind.lights && above > 0.02 && noise(x * 34 + 90, y * 34 + 90, z * 34 + 90) > 0.7) color = [255, 214, 110];
      const cloud = layers(x * 2.6 + 60, y * 5 + 60, z * 2.6 + 60, 4) > cloudiness ? 0.82 : 0;
      const offset = (row * TEXTURE_WIDTH + column) * 3;
      for (let i = 0; i < 3; i++) texture[offset + i] = color[i] + (255 - color[i]) * cloud;
    }
  }
  return { name, kind: kind.name, air: kind.air, texture };
}

/** Draws the planet turned by `spin` (0 to 1 is one full turn), lit from the upper left. */
export function drawPlanet(context: CanvasRenderingContext2D, planet: Planet, spin: number) {
  const size = context.canvas.width;
  const radius = size * 0.42;
  const image = context.createImageData(size, size);
  const middle = size / 2;
  for (let py = 0; py < size; py++) {
    for (let px = 0; px < size; px++) {
      const x = (px + 0.5 - middle) / radius, y = (py + 0.5 - middle) / radius;
      const distance = x * x + y * y;
      if (distance > 1.02) continue;
      const z = Math.sqrt(Math.max(0, 1 - distance));
      const turn = Math.atan2(x, z) / (Math.PI * 2) + spin;
      const column = Math.floor((turn - Math.floor(turn)) * TEXTURE_WIDTH);
      const row = Math.min(TEXTURE_HEIGHT - 1, Math.floor((Math.acos(Math.max(-1, Math.min(1, -y))) / Math.PI) * TEXTURE_HEIGHT));
      const light = Math.max(0.16, Math.min(1.08, 0.34 - x * 0.5 - y * 0.42 + z * 0.62));
      const source = (row * TEXTURE_WIDTH + column) * 3, target = (py * size + px) * 4;
      image.data[target] = planet.texture[source] * light;
      image.data[target + 1] = planet.texture[source + 1] * light;
      image.data[target + 2] = planet.texture[source + 2] * light + (1 - light) * 26;
      image.data[target + 3] = 255 * Math.max(0, Math.min(1, (1 - Math.sqrt(distance)) * radius));
    }
  }
  context.putImageData(image, 0, 0);
}
