import { useId } from "react";
import { pair, sym } from "@/lib/shapes";
import { describe, type Outfit } from "@/lib/outfit";
import { BACKDROPS, HAIR_COLORS, SKINS, byId, type Backdrop, type Hair, type Slot } from "@/lib/wardrobe";
import { Garment } from "./Garment";

const BODY = sym([200, 148], [187, 148], [186, 170], [184, 180, 164, 183, 150, 187], [138, 191, 137, 206],
  [131, 245, 118, 278, 112, 305], [104, 340, 98, 365, 95, 388], [88, 404, 86, 418, 91, 431], [98, 438, 108, 430, 110, 416], [112, 404, 111, 397, 113, 390],
  [119, 362, 130, 335, 136, 308], [144, 285, 156, 262, 161, 238], [163, 265, 170, 285, 169, 308], [164, 335, 150, 355, 149, 388],
  [147, 440, 150, 500, 153, 545], [150, 600, 158, 660, 163, 704], [162, 718, 153, 728, 155, 740], [160, 746, 180, 746, 183, 738], [184, 728, 180, 716, 180, 704],
  [186, 650, 190, 600, 187, 545], [191, 500, 197, 450, 200, 414]);
const BASE = sym([200, 208], [182, 206, 178, 181], [166, 184], [165, 206, 161, 225, 161, 238], [163, 265, 170, 285, 169, 308], [164, 335, 150, 355, 149, 388], [147, 410, 147, 428, 148, 444], [194, 446], [197, 430, 200, 416]);
const HEAD = sym([200, 62], [176, 62, 165, 82, 165, 106], [165, 130, 182, 152, 200, 152]);
const EARS = pair([167, 104], [158, 100, 158, 114, 168, 122]);

const FRINGE = sym([200, 55], [172, 53, 158, 76, 161, 114], [166, 112, 168, 104, 169, 98], [178, 94, 192, 86, 200, 78]);
const BLUNT = sym([200, 53], [168, 51, 154, 78, 157, 118], [166, 118, 167, 106, 168, 97], [184, 101, 200, 100]);
const CROP = sym([200, 48], [170, 46, 159, 68, 162, 102], [167, 100, 168, 92, 170, 86], [186, 78, 200, 82]);

const HAIR_BACK: Partial<Record<Hair, string>> = {
  bob: sym([200, 52], [152, 48, 146, 96, 148, 156], [160, 166, 200, 160]),
  long: sym([200, 52], [148, 48, 150, 110, 144, 150], [138, 190, 148, 210, 138, 252], [160, 268, 176, 250], [180, 200, 200, 190]),
  bun: sym([200, 14], [176, 14, 170, 34, 176, 48], [184, 60, 200, 60]),
  afro: sym([200, 22], [150, 18, 128, 60, 134, 104], [136, 140, 160, 158, 182, 150], [200, 150]),
};
const HAIR_FRONT: Record<Hair, string> = { bob: BLUNT, long: FRINGE, bun: FRINGE, afro: FRINGE, crop: CROP, braids: FRINGE };
const PLAITS = [0, 1, 2, 3, 4, 5, 6].map((i) => ({ y: 116 + i * 16, x: 160 - Math.sin(i / 2.2) * 10, r: 9.5 - i * 0.5 }));

function Hairpiece({ d, color }: { d: string; color: string }) {
  return <><path d={d} fill="#fff" stroke="#fff" strokeWidth="5" strokeLinejoin="round" /><path d={d} fill={color} /></>;
}

function Face() {
  return (
    <g fill="none" stroke="#2a1b1e" strokeLinecap="round">
      {[0, 1].map((m) => (
        <g key={m} transform={m ? "translate(400 0) scale(-1 1)" : undefined}>
          <path d="M178 101Q185 97 192 100" strokeWidth="2" opacity=".7" />
          <path d="M178 111Q185 105 192 111" strokeWidth="2.2" />
          <circle cx="185.5" cy="112" r="3" fill="#2a1b1e" stroke="none" />
          <circle cx="177" cy="125" r="6" fill="#e4572e" stroke="none" opacity=".2" />
        </g>
      ))}
      <path d="M199 118Q196 125 201 126" strokeWidth="1.5" opacity=".55" />
      <path d="M190 134Q195 131 200 133Q205 131 210 134Q200 143 190 134Z" fill="#b23a48" stroke="none" />
    </g>
  );
}

function Scenery({ name }: { name: Backdrop }) {
  const id = `b${useId().replace(/[^a-zA-Z0-9]/g, "")}`;
  const { color, ink, kind } = BACKDROPS[name];
  const all = { x: -2000, y: -2000, width: 4400, height: 4800 };
  return (
    <g data-scenery="">
      <defs>
        <pattern id={id} width="80" height="80" patternUnits="userSpaceOnUse">
          {kind === "grid" && <><path d="M20 0V80M40 0V80M60 0V80M0 20H80M0 40H80M0 60H80" stroke={ink} strokeWidth=".6" opacity=".22" /><path d="M0 0H80M0 0V80" stroke={ink} strokeWidth="1.8" opacity=".5" /></>}
          {kind === "dot" && [[20, 20], [60, 60]].map(([x, y]) => <circle key={x} cx={x} cy={y} r="4" fill={ink} opacity=".55" />)}
          {kind === "stripe" && <rect width="40" height="80" fill={ink} opacity=".28" />}
          {kind === "check" && <><rect width="40" height="80" fill={ink} opacity=".3" /><rect width="80" height="40" fill={ink} opacity=".3" /></>}
        </pattern>
      </defs>
      <rect {...all} fill={color} />
      <rect {...all} fill={`url(#${id})`} />
    </g>
  );
}

type Props = React.SVGProps<SVGSVGElement> & { outfit: Outfit; scenery?: boolean; view?: string; animate?: boolean };

export function Doll({ outfit, scenery = false, view = "50 0 300 775", animate = false, ...rest }: Props) {
  const { items } = outfit;
  const hair = HAIR_COLORS[outfit.hairColor];
  const bootsOver = items.shoes && byId.get(items.shoes.id)!.tall && (!items.bottom || byId.get(items.bottom.id)!.slim);

  // Bottom of the pile first.
  const order: Slot[] = [
    ...(bootsOver ? [] : ["shoes" as const]),
    ...(outfit.tuck ? (["top", "bottom"] as const) : (["bottom", "top"] as const)),
    ...(bootsOver ? ["shoes" as const] : []),
    "dress", "outer",
  ];
  const layer = (slot: Slot) => {
    const w = items[slot];
    return w && <g key={`${slot}-${w.id}`} className={animate ? "drop" : undefined}><Garment worn={w} /></g>;
  };

  return (
    <svg xmlns="http://www.w3.org/2000/svg" viewBox={view} role="img" aria-label={describe(outfit)} {...rest}>
      {scenery && <Scenery name={outfit.backdrop} />}
      <ellipse cx="200" cy="748" rx="82" ry="9" fill="#0a1512" opacity=".28" />
      {HAIR_BACK[outfit.hair] && <Hairpiece d={HAIR_BACK[outfit.hair]!} color={hair} />}
      <path d={`${BODY}${HEAD}${EARS}`} fill="#fff" stroke="#fff" strokeWidth="6" strokeLinejoin="round" />
      <path d={BODY} fill={SKINS[outfit.skin]} />
      <path d="M187 148Q200 162 213 148V156Q200 170 187 156Z" fill="#2a1b1e" opacity=".16" />
      <path d={BASE} fill="#eceae6" />
      <path d="M168 312Q200 318 232 312M200 416V400" fill="none" stroke="#1a1420" strokeOpacity=".18" strokeWidth="1.5" />
      {order.map(layer)}
      {layer("bag")}
      {layer("neck")}
      <path d={EARS} fill={SKINS[outfit.skin]} />
      <path d={HEAD} fill={SKINS[outfit.skin]} />
      <Face />
      {outfit.hair === "braids" && [0, 1].map((m) => (
        <g key={m} transform={m ? "translate(400 0) scale(-1 1)" : undefined}>
          {PLAITS.map((p) => <circle key={p.y} cx={p.x} cy={p.y} r={p.r + 2.5} fill="#fff" />)}
          {PLAITS.map((p) => <ellipse key={p.y} cx={p.x} cy={p.y} rx={p.r} ry={p.r + 0.5} fill={hair} stroke="#1a1420" strokeOpacity=".25" />)}
        </g>
      ))}
      <path d={HAIR_FRONT[outfit.hair]} fill={hair} />
      {layer("eyes")}
      {layer("hat")}
    </svg>
  );
}
