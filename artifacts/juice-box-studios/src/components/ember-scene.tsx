/** The drawn beach at the top of the homepage: a campfire in front, a city across the bay, a rocket leaving for orbit. */

// A small seeded generator, so the server draws the same scene every time.
function seeded(seed: number) {
  return () => {
    seed = (seed * 16807) % 2147483647;
    return seed / 2147483647;
  };
}

const HORIZON = 590;

const random = seeded(77);
const stars = Array.from({ length: 60 }, () => ({ x: Math.round(random() * 1600), y: Math.round(random() * 230), r: +(0.8 + random() * 1.5).toFixed(1), o: +(0.3 + random() * 0.6).toFixed(2) }));
const glints = Array.from({ length: 34 }, () => {
  const depth = random();
  return { x: Math.round(random() * 1600), y: Math.round(HORIZON + 8 + depth * 120), w: Math.round(14 + depth * 60), o: +(0.25 + random() * 0.45).toFixed(2) };
});

const towers = (() => {
  const colors = ["#fff3dc", "#ffd9c2", "#d6f1ee", "#ffe6a8", "#ffffff"];
  const list: { x: number; w: number; h: number; color: string; top: number }[] = [];
  for (let x = 905; x < 1330; ) {
    const w = 18 + random() * 22;
    const middle = 1 - Math.abs(x - 1105) / 260;
    list.push({ x: Math.round(x), w: Math.round(w), h: Math.round(26 + middle * 100 * (0.45 + random() * 0.75)), color: colors[Math.floor(random() * colors.length)], top: Math.floor(random() * 3) });
    x += w + 1 + random() * 5;
  }
  return list;
})();

function Cloud({ x, y, size }: { x: number; y: number; size: number }) {
  return (
    <g transform={`translate(${x} ${y}) scale(${size})`}>
      <g className="scene-cloud">
        <path d="M0 60 a34 34 0 0 1 22 -58 a48 48 0 0 1 88 -16 a42 42 0 0 1 70 22 a30 30 0 0 1 20 52 z" fill="#fff" />
        <path d="M0 60 a34 34 0 0 1 -8 -26 q40 22 96 12 q60 -8 116 -10 a30 30 0 0 1 -4 24 z" fill="#c9ecf7" />
      </g>
    </g>
  );
}

function Palm({ x, y, size, flip = 1 }: { x: number; y: number; size: number; flip?: 1 | -1 }) {
  const fronds = [-172, -148, -112, -74, -38, -10, 14];
  return (
    <g transform={`translate(${x} ${y}) scale(${size * flip} ${size})`}>
      <g className="scene-palm">
        <path d="M-15 0 C-8 -120 10 -220 66 -318 L82 -310 C36 -214 20 -120 19 0 Z" fill="#a8663a" />
        <path d="M4 0 C8 -120 26 -216 74 -314 L82 -310 C36 -214 20 -120 19 0 Z" fill="#7f4526" />
        {[-40, -84, -128, -172, -214, -254].map((ring, i) => (
          <path key={ring} d={`M${-11 + i * i * 1.7} ${ring} q14 9 30 0`} stroke="#6a371d" strokeWidth="4" fill="none" />
        ))}
        <g transform="translate(74 -314)">
          {fronds.map((angle, i) => (
            <g key={angle} transform={`rotate(${angle})`}>
              <path d={`M0 0 Q80 ${i > 2 ? -44 : 44} 176 ${i > 2 ? 26 : -26} Q88 ${i > 2 ? -4 : 4} 0 0`} fill={i % 2 ? "#159a62" : "#0c7a52"} />
              <path d={`M4 0 Q80 ${i > 2 ? -26 : 26} 172 ${i > 2 ? 25 : -25}`} stroke="#5fd08a" strokeWidth="3" fill="none" />
            </g>
          ))}
          <circle cx="-8" cy="12" r="11" fill="#6a371d" />
          <circle cx="12" cy="16" r="11" fill="#7f4526" />
        </g>
      </g>
    </g>
  );
}

export default function EmberScene({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 1600 900" preserveAspectRatio="xMidYMax slice" aria-hidden="true" className={className}>
      <defs>
        <linearGradient id="sky" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#0b1a5c" />
          <stop offset="0.28" stopColor="#0f4aa5" />
          <stop offset="0.66" stopColor="#1b86cf" />
          <stop offset="0.88" stopColor="#6fd3ea" />
          <stop offset="1" stopColor="#d8f6ee" />
        </linearGradient>
        <linearGradient id="sea" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#0c6db0" />
          <stop offset="0.45" stopColor="#0fa3bd" />
          <stop offset="1" stopColor="#6fe6d2" />
        </linearGradient>
        <linearGradient id="beach" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#ffeab8" />
          <stop offset="1" stopColor="#ffd17f" />
        </linearGradient>
        <linearGradient id="planet" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor="#ffb38a" />
          <stop offset="0.55" stopColor="#f26d7d" />
          <stop offset="1" stopColor="#7a3f9d" />
        </linearGradient>
        <linearGradient id="trail" x1="0" y1="1" x2="0.35" y2="0">
          <stop offset="0" stopColor="#fff" />
          <stop offset="1" stopColor="#fff" stopOpacity="0.55" />
        </linearGradient>
        <radialGradient id="glow">
          <stop offset="0" stopColor="#ff9a3c" stopOpacity="0.75" />
          <stop offset="1" stopColor="#ff9a3c" stopOpacity="0" />
        </radialGradient>
        <clipPath id="planet-disc"><circle r="92" /></clipPath>
      </defs>

      <rect width="1600" height="600" fill="url(#sky)" />
      {stars.map((star, i) => <circle key={i} cx={star.x} cy={star.y} r={star.r} fill="#fff" opacity={star.o} />)}

      {/* A ringed planet, close enough to visit */}
      <g transform="translate(1376 176) rotate(-18)">
        <path d="M-168 0 A168 40 0 0 1 168 0" stroke="#ffe2a6" strokeWidth="13" fill="none" opacity="0.85" />
        <circle r="92" fill="url(#planet)" />
        <g clipPath="url(#planet-disc)">
          <path d="M-100 -44 q50 16 100 0 t100 0 v20 q-50 16 -100 0 t-100 0 z" fill="#ffd0a8" opacity="0.55" />
          <path d="M-100 14 q50 -14 100 0 t100 0 v14 q-50 14 -100 0 t-100 0 z" fill="#b9477f" opacity="0.5" />
          <path d="M110 -70 A100 100 0 0 1 -60 90 A150 150 0 0 0 110 -70 z" fill="#3a1c63" opacity="0.32" />
        </g>
        <path d="M-168 0 A168 40 0 0 0 168 0" stroke="#fff1cf" strokeWidth="13" fill="none" />
      </g>
      <g transform="translate(235 180)">
        <circle r="40" fill="#e6f3ff" />
        <circle cx="-12" cy="-10" r="9" fill="#bcd6ef" /><circle cx="15" cy="9" r="13" fill="#bcd6ef" /><circle cx="-14" cy="17" r="5" fill="#bcd6ef" />
      </g>

      <Cloud x={70} y={432} size={1.15} />
      <Cloud x={395} y={500} size={0.6} />
      <Cloud x={1360} y={455} size={1} />
      <Cloud x={880} y={455} size={0.5} />

      {/* Far shore: hills, then the city */}
      <path d={`M0 ${HORIZON} V540 Q120 478 250 528 Q350 484 470 552 Q560 566 640 ${HORIZON} Z`} fill="#3fae86" />
      <path d={`M0 ${HORIZON} V566 Q140 528 300 566 Q400 552 520 ${HORIZON} Z`} fill="#2b8f74" />
      <path d={`M790 ${HORIZON} Q900 548 1020 562 Q1180 536 1320 552 Q1450 500 1600 536 V${HORIZON} Z`} fill="#3fae86" />
      {/* The rocket, on its way from the city to orbit */}
      <path d="M1128 590 C1130 500 1146 420 1214 352 L1220 357 C1164 424 1160 505 1166 590 Z" fill="url(#trail)" />
      <g transform="translate(1233 336) rotate(42)">
        <path d="M-7 21 Q0 52 7 21 z" fill="#ffc93c" />
        <path d="M-9 12 L-19 26 L-6 21 z M9 12 L19 26 L6 21 z" fill="#ff5a36" />
        <path d="M0 -34 Q15 -12 9 22 H-9 Q-15 -12 0 -34 z" fill="#fffbef" />
        <path d="M0 -34 Q8 -22 10 -10 H-10 Q-8 -22 0 -34 z" fill="#ff5a36" />
        <circle cy="2" r="4.5" fill="#1b86cf" />
      </g>
      {towers.map((tower) => (
        <g key={tower.x} transform={`translate(${tower.x} ${HORIZON - tower.h})`}>
          {tower.top === 1 && <path d={`M0 1 L${tower.w / 2} ${-tower.w * 0.7} L${tower.w} 1 z`} fill="#ff7b5c" />}
          {tower.top === 2 && <path d={`M0 1 a${tower.w / 2} ${tower.w / 2} 0 0 1 ${tower.w} 0 z`} fill="#33b8c4" />}
          <rect width={tower.w} height={tower.h} fill={tower.color} />
          <rect x={tower.w * 0.62} width={tower.w * 0.38} height={tower.h} fill="#1c6ea4" opacity="0.16" />
          {Array.from({ length: Math.max(1, Math.floor((tower.h - 10) / 13)) }, (_, i) => <rect key={i} x="4" y={8 + i * 13} width={tower.w - 8} height="4" fill="#2a86b8" opacity="0.5" />)}
        </g>
      ))}

      {/* Sea */}
      <rect y={HORIZON} width="1600" height="230" fill="url(#sea)" />
      <g className="scene-swell">
        {glints.map((glint, i) => <rect key={i} x={glint.x} y={glint.y} width={glint.w} height="3" rx="1.5" fill="#fff" opacity={glint.o} />)}
      </g>
      <path className="scene-swell" d="M-60 728 Q180 690 420 716 T900 706 T1360 716 T1680 700 V780 H-60 Z" fill="#a4f3e2" opacity="0.75" />

      {/* Beach */}
      <path d="M-20 748 Q200 706 440 734 T920 724 T1340 736 T1620 716 V910 H-20 Z" fill="#fff" />
      <path d="M-20 760 Q200 718 440 746 T920 736 T1340 748 T1620 728 V910 H-20 Z" fill="#e8bf74" />
      <path d="M-20 774 Q200 732 440 760 T920 750 T1340 762 T1620 742 V910 H-20 Z" fill="url(#beach)" />
      <path d="M-20 862 Q260 806 560 850 T1120 842 T1620 826 V910 H-20 Z" fill="#ffc56c" opacity="0.55" />

      <Palm x={150} y={858} size={1.18} />
      <Palm x={52} y={878} size={0.88} />
      <Palm x={1500} y={852} size={1.22} flip={-1} />
      <path d="M1240 806 q12 -18 34 -14 q24 -14 40 6 q16 2 18 12 z" fill="#8fa3b8" /><path d="M1240 806 q30 -8 92 4 z" fill="#6d829b" />

      {/* Campfire, and someone looking up */}
      <ellipse cx="800" cy="826" rx="210" ry="46" fill="url(#glow)" />
      <g transform="translate(800 826)">
        <path d="M-52 2 L40 -12 L44 0 L-48 14 z" fill="#7f4526" /><path d="M52 2 L-40 -12 L-44 0 L48 14 z" fill="#a8663a" />
        <path className="scene-flame" d="M0 -98 C34 -62 44 -40 32 -14 Q18 4 0 4 Q-20 4 -33 -14 C-42 -42 -16 -50 -14 -76 C-4 -70 2 -82 0 -98 z" fill="#ff5a36" />
        <path className="scene-flame" style={{ animationDelay: "-0.3s" }} d="M4 -66 C24 -42 26 -26 19 -10 Q10 3 0 3 Q-13 3 -19 -10 C-24 -28 -6 -34 -6 -50 C0 -48 4 -56 4 -66 z" fill="#ffc93c" />
        <path className="scene-flame" style={{ animationDelay: "-0.55s" }} d="M1 -34 C12 -22 11 -12 7 -4 Q0 3 -7 -4 C-12 -14 -2 -20 1 -34 z" fill="#fffbef" />
        {[-62, -40, -14, 14, 40, 62].map((x, i) => <ellipse key={x} cx={x} cy={16 - Math.abs(x) * 0.12} rx="14" ry="9" fill={i % 2 ? "#8fa3b8" : "#6d829b"} />)}
        {[[-12, 0], [8, -0.8], [18, -1.7], [-4, -2.4], [12, -3.1]].map(([x, delay]) => <circle key={x} className="scene-ember" cx={x} cy="-80" r="3.4" fill="#ffc93c" style={{ animationDelay: `${delay}s` }} />)}
      </g>
      <g transform="translate(908 832)">
        <ellipse cx="4" cy="6" rx="54" ry="9" fill="#c98f45" opacity="0.6" />
        <path d="M-34 4 Q-38 -14 -14 -16 L22 -14 Q38 -6 34 6 z" fill="#c98457" />
        <path d="M-16 0 Q-24 -52 6 -60 Q36 -54 32 4 z" fill="#ff8a4c" />
        <path d="M-14 -4 l9 -9 l8 9 l9 -9 l8 9 l9 -9 l3 12 q-24 9 -46 2 z" fill="#8a4a24" />
        <path d="M-6 -42 Q-30 -30 -36 -8 L-27 -5 Q-20 -22 0 -32 z" fill="#d9976a" />
        <circle cx="0" cy="-76" r="18" fill="#d9976a" />
        <path d="M-9 -93 Q12 -106 23 -84 Q30 -62 18 -52 Q8 -58 8 -72 Q-2 -78 -9 -93 z" fill="#3b2018" />
      </g>
    </svg>
  );
}
