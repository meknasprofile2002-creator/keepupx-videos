import { useId } from "react";
import { GENRE_LABELS, type Genre } from "@/lib/types";

/** Affiche 9:16 dessinée en SVG : une composition par genre, variée selon le titre. */
function hash(text: string) {
  let h = 2166136261;
  for (const c of text) h = Math.imul(h ^ c.charCodeAt(0), 16777619);
  return h >>> 0;
}

const PALETTE: Record<Genre, [string, string, string]> = {
  horreur: ["#14060a", "#6e1220", "#ff5a4a"],
  thriller: ["#0d0b08", "#5a3a12", "#f4b650"],
  "science-fiction": ["#04101c", "#0f4a70", "#6fe0ff"],
  romance: ["#22091f", "#a02c5e", "#ffc09a"],
  action: ["#160a04", "#a83c0c", "#ffd03d"],
  fantastique: ["#07130f", "#1d5a48", "#d9f59a"],
  drame: ["#0b0f16", "#34475f", "#dfe9f5"],
};

function Art({ genre, n, uid }: { genre: Genre; n: number; uid: string }) {
  const [dark, mid, lit] = PALETTE[genre];
  const r = (i: number, min: number, max: number) => min + (((n >>> (i * 4)) & 255) / 255) * (max - min);
  const grad = `url(#${uid}g)`, glow = `url(#${uid}l)`;
  switch (genre) {
    case "horreur": {
      const x = r(0, 74, 106), y = r(1, 118, 138);
      return <>
        <rect width="180" height="320" fill={dark} />
        {[0, 1, 2, 3, 4].map((i) => {
          const k = 1 - i * 0.19;
          return <rect key={i} x={x - x * k} y={y - y * k} width={180 * k} height={320 * k} fill={mid} opacity={0.12 + i * 0.09} />;
        })}
        <rect x={x - 17} y={y - 26} width="34" height="78" fill={lit} />
        <path d={`M${x - 17} ${y + 52}h34L${x + 70} 320H${x - 70}Z`} fill={glow} opacity=".75" />
        <path d={`M${x - 5} ${y + 52}v-34a5 7 0 1 1 10 0v34Z`} fill={dark} />
      </>;
    }
    case "thriller": {
      const tilt = r(0, -14, -6);
      return <>
        <rect width="180" height="320" fill={grad} />
        <g transform={`rotate(${tilt} 90 150)`}>{Array.from({ length: 15 }, (_, i) => <rect key={i} x="-60" y={i * 21 - 20} width="300" height={r(i % 5, 7, 12)} fill={lit} opacity={0.75 - i * 0.04} />)}</g>
        <path d="M62 320v-66c0-24 14-32 22-36-10-7-15-19-15-33 0-22 12-36 29-36s29 14 29 36c0 14-5 26-15 33 12 4 30 14 30 40v62Z" fill={dark} />
        <path d="M58 158c8-6 20-9 40-9s34 4 42 10c-12 4-70 4-82-1ZM76 150c2-18 8-24 23-24s21 7 23 24Z" fill={dark} />
      </>;
    }
    case "science-fiction": {
      const cx = r(0, 40, 130), rad = r(1, 56, 78);
      return <>
        <rect width="180" height="320" fill={dark} />
        {Array.from({ length: 34 }, (_, i) => <circle key={i} cx={(i * 53 + n) % 180} cy={(i * 37 + (n >>> 5)) % 230} r={i % 5 ? 0.6 : 1.2} fill="#fff" opacity=".7" />)}
        <circle cx={cx} cy="112" r={rad} fill={grad} />
        <ellipse cx={cx} cy="112" rx={rad * 1.65} ry={rad * 0.24} fill="none" stroke={lit} strokeWidth="2.500" transform={`rotate(-18 ${cx} 112)`} opacity=".85" />
        <path d="M0 246q46-18 92-6t88-8v88H0Z" fill="#020811" />
        <path d="M88 240v-13a3 4 0 1 1 6 0v13Z" fill={lit} />
      </>;
    }
    case "romance": {
      const y = r(0, 100, 130);
      return <>
        <rect width="180" height="320" fill={grad} />
        <circle cx="90" cy={y} r="52" fill={lit} />
        {[0, 1, 2, 3, 4, 5].map((i) => <rect key={i} x={46 + i * 5} y={y + 74 + i * 14} width={88 - i * 10} height="3" rx="1.500" fill={lit} opacity={0.7 - i * 0.1} />)}
        <path d="M0 176h180v10H0Z" fill={dark} opacity=".5" />
        <path d="M62 236c0-40 2-58 10-66-6-4-8-10-8-17 0-10 6-17 14-17 7 0 12 5 13 13l3 4-3 3c0 8-4 12-8 14 8 8 9 28 9 66Z" fill={dark} />
        <path d="M122 236c0-40-2-56-10-64 5-4 8-10 8-17 0-10-6-17-14-17-7 0-12 6-13 14l-3 4 3 2c0 7 3 12 8 14-8 8-9 26-9 64Z" fill={dark} />
        <rect y="234" width="180" height="86" fill={dark} />
      </>;
    }
    case "action": {
      const x = r(0, 60, 110);
      return <>
        <rect width="180" height="320" fill={dark} />
        {Array.from({ length: 22 }, (_, i) => { const a = (i / 22) * Math.PI * 2 + r(1, 0, 0.3), w = i % 3 ? 0.035 : 0.09;
          const pt = (t: number) => `${(x + Math.cos(t) * 420).toFixed(1)} ${(130 + Math.sin(t) * 420).toFixed(1)}`;
          return <path key={i} d={`M${x} 130L${pt(a - w)}L${pt(a + w)}Z`} fill={i % 2 ? mid : lit} opacity={i % 2 ? 0.8 : 0.5} />; })}
        <circle cx={x} cy="130" r="24" fill={lit} />
        <path d={`M${x - 8} 232l6-42-20-14 6-34 14-9a8 8 0 1 1 12-3l12 15 20-4 2 8-25 7-6-6-4 20 16 20-4 44h-10l2-38-10-8-3 44Z`} fill={dark} />
        <path d="M0 236l180-16v100H0Z" fill="#080402" />
      </>;
    }
    case "fantastique": {
      const x = r(0, 50, 130), t = r(1, 56, 124);
      return <>
        <rect width="180" height="320" fill={grad} />
        <circle cx={x} cy="82" r="40" fill={lit} /><circle cx={x + 15} cy="74" r="35" fill={mid} opacity=".88" />
        <path d="M0 210l34-52 22 30 34-66 30 58 22-28 38 56v112H0Z" fill="#123a2f" />
        <path d={`M${t - 9} 250v-86l-5-6v-10h5v6h5v-6h8v6h5v-6h5v10l-5 6v86Z`} fill={dark} />
        <rect x={t - 2} y="176" width="5" height="10" rx="2.500" fill={lit} />
        <path d="M0 246q40-22 86-8t94-10v92H0Z" fill={dark} />
      </>;
    }
    case "drame": {
      const x = r(0, 44, 66);
      return <>
        <rect width="180" height="320" fill={dark} />
        <rect x={x} y="50" width="78" height="118" fill={grad} />
        {Array.from({ length: 26 }, (_, i) => <path key={i} d={`M${x + ((i * 29) % 76) + 1} ${54 + ((i * 41) % 98)}l-2 13`} stroke={lit} strokeWidth=".9" opacity=".55" />)}
        <path d={`M${x + 38} 50h3v118h-3ZM${x} 107h78v3H${x}Z`} fill={dark} />
        <path d={`M${x} 214h78l44 76H${x + 20}Z`} fill={lit} opacity=".13" />
        <path d={`M${x + 24} 264v-62h4v30h28v32h-4v-26H${x + 28}v26Z`} fill="#000" />
      </>;
    }
  }
}

export function Poster({ title, genre, className = "", caption }: { title: string; genre: Genre; className?: string; caption?: string }) {
  const uid = useId().replace(/[^a-zA-Z0-9]/g, "");
  const n = hash(title);
  const [dark, mid, lit] = PALETTE[genre];
  const longest = Math.max(...title.split(/\s+/).map((w) => w.length));
  return (
    <div className={`@container relative aspect-9/16 overflow-hidden rounded-lg bg-panel ${className}`}>
      <svg viewBox="0 0 180 320" preserveAspectRatio="xMidYMid slice" className="absolute inset-0 size-full" aria-hidden style={{ filter: `hue-rotate(${(n % 31) - 15}deg)` }}>
        <defs>
          <linearGradient id={`${uid}g`} x1="0" y1="0" x2="0" y2="1"><stop stopColor={mid} /><stop offset="1" stopColor={dark} /></linearGradient>
          <linearGradient id={`${uid}l`} x1="0" y1="0" x2="0" y2="1"><stop stopColor={lit} /><stop offset="1" stopColor={mid} stopOpacity="0" /></linearGradient>
        </defs>
        <Art genre={genre} n={n} uid={uid} />
      </svg>
      <div className="absolute inset-x-0 bottom-0 bg-linear-to-t from-black/90 to-transparent p-[8cqw] pt-[34cqw]">
        <p className="font-poster font-extrabold uppercase leading-[1.04] text-white [overflow-wrap:anywhere]" style={{ fontSize: `${longest > 11 ? 13 : title.length > 26 ? 14 : 18}cqw` }}>{title}</p>
        <p className="mt-[4cqw] text-[clamp(10px,6.5cqw,14px)] text-white/75">{caption ?? GENRE_LABELS[genre]}</p>
      </div>
    </div>
  );
}
