/** Facts and pictures from Ember to Orbit. Names, blurbs and spell effects match the game's own text. */

export type Planet = { slug: string; name: string; text: string; alt: string };

export const planets: Planet[] = [
  { slug: "solara", name: "Solara", text: "Turquoise seas, white beaches and busy modern cities.", alt: "The player on a quiet beach at sunrise, with a palm tree and mountains across the water" },
  { slug: "terra-nova", name: "Terra Nova", text: "Earth 2.0. White towers, flying cars and spotless parks.", alt: "A red hovercar between pink trees and tall white towers" },
  { slug: "coralis", name: "Coralis", text: "Pink skies over a world of coral trees and curious locals.", alt: "Coral trees and purple grass under a pink sky" },
  { slug: "emberon", name: "Emberon", text: "Black beaches and glowing seas. Bring courage.", alt: "Orange plains and a towered town beside a glowing lava sea" },
  { slug: "glacira", name: "Glacira", text: "Sparkling ice, crystal woods and cosy lantern towns.", alt: "A brick town with tall chimneys among snowy pine trees" },
  { slug: "primora", name: "Primora", text: "A wild first world. Lead its people out of the caves.", alt: "People in furs near huts on a wide plain, with green hills behind" },
];

export const ages = [
  { name: "Stone Age", text: "A fire, a few huts and a big idea." },
  { name: "Bronze Age", text: "The first real walls go up." },
  { name: "Iron Age", text: "Stronger tools, and a busier town." },
  { name: "Medieval Age", text: "Towers, steep roofs and steel greatswords." },
  { name: "Industrial Age", text: "Brick, smoke and tall chimneys." },
  { name: "Modern Age", text: "Glass towers, and cars on every road." },
  { name: "Future Age", text: "White spires, and traffic that floats." },
];

export const spellForms = [
  { name: "Lance", text: "A fast bolt with long range." },
  { name: "Orb", text: "A slow ball with a big burst." },
  { name: "Nova", text: "A blast all around you." },
  { name: "Rain", text: "Falls from the sky on a target." },
  { name: "Mend", text: "Heals you and nearby friends." },
];

export const spellElements = [
  { name: "Star", text: "Pure damage.", color: "#6fb7ff" },
  { name: "Fire", text: "Burns over time.", color: "#ff8a45" },
  { name: "Frost", text: "Slows foes.", color: "#a8f4ff" },
  { name: "Storm", text: "Staggers foes.", color: "#ffe85a" },
  { name: "Bloom", text: "Steals life.", color: "#7dff8a" },
];
