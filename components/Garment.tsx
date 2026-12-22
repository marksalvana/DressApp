import { useId } from "react";
import { bounds } from "@/lib/shapes";
import type { Worn } from "@/lib/outfit";
import { byId, type Fabric } from "@/lib/wardrobe";

const MIRROR = "translate(400 0) scale(-1 1)";

function isDark(hex: string) {
  const n = parseInt(hex.slice(1), 16);
  return 0.299 * (n >> 16) + 0.587 * ((n >> 8) & 255) + 0.114 * (n & 255) < 105;
}

export function FabricPattern({ id, fabric, color }: { id: string; fabric: Fabric; color: string }) {
  const n = parseInt(color.slice(1), 16);
  const pale = 0.299 * (n >> 16) + 0.587 * ((n >> 8) & 255) + 0.114 * (n & 255) > 200;
  const ink = pale ? "#2f4a7a" : "#ffffff";
  const size = { solid: 1, stripe: 14, gingham: 16, dot: 18, floral: 30 }[fabric];
  return (
    <pattern id={id} width={size} height={size} patternUnits="userSpaceOnUse">
      {fabric === "stripe" && <rect width="14" height="5" fill={ink} opacity=".85" />}
      {fabric === "gingham" && <><rect width="8" height="16" fill={ink} opacity=".45" /><rect width="16" height="8" fill={ink} opacity=".45" /></>}
      {fabric === "dot" && <><circle cx="4.5" cy="4.5" r="2.6" fill={ink} opacity=".9" /><circle cx="13.5" cy="13.5" r="2.6" fill={ink} opacity=".9" /></>}
      {fabric === "floral" && [[8, 8], [23, 22]].map(([x, y]) => (
        <g key={x} fill={ink} opacity=".9">
          <circle cx={x} cy={y - 3.4} r="2.6" /><circle cx={x + 3.3} cy={y - 1} r="2.6" /><circle cx={x + 2} cy={y + 2.8} r="2.6" />
          <circle cx={x - 2} cy={y + 2.8} r="2.6" /><circle cx={x - 3.3} cy={y - 1} r="2.6" />
          <circle cx={x} cy={y} r="1.7" fill="#f0b429" opacity="1" />
        </g>
      ))}
    </pattern>
  );
}

/** One garment as a paper cut-out. Uses inline attributes only, so it survives PNG export. */
export function Garment({ worn, tabs = false }: { worn: Worn; tabs?: boolean }) {
  const pid = `f${useId().replace(/[^a-zA-Z0-9]/g, "")}`;
  const g = byId.get(worn.id)!;
  const dark = isDark(worn.color);
  const seam = { fill: "none", stroke: dark ? "#ffffff" : "#1a1420", strokeOpacity: dark ? 0.35 : 0.32, strokeWidth: 1.5, strokeLinecap: "round" as const, strokeLinejoin: "round" as const };
  const edge = g.slot === "eyes" ? 0 : tabs ? 9 : 5;
  const both = (key: string, node: React.ReactNode) => <g key={key}>{node}<g transform={MIRROR}>{node}</g></g>;
  const strap = (s: NonNullable<typeof g.straps>[number], stroke: string, extra: number) => (
    <path key={s.d + extra} d={s.d} fill="none" stroke={stroke} strokeWidth={s.width + extra} strokeLinecap="round" strokeLinejoin="round"
      strokeDasharray={s.beads && !extra ? "0.1 7.6" : undefined} />
  );
  return (
    <>
      {worn.fabric !== "solid" && <defs><FabricPattern id={pid} fabric={worn.fabric} color={worn.color} /></defs>}
      {/* Fold tabs and the white paper edge */}
      {tabs && g.tabs?.map(([x, y, a], i) => both(`tab${i}`,
        <g transform={`rotate(${a} ${x} ${y})`}>
          <rect x={x - 9} y={y - 21} width="18" height="26" rx="2" fill="#fff" />
          <path d={`M${x - 7} ${y - 5}H${x + 7}`} stroke="#8a9099" strokeWidth="1.3" strokeDasharray="3 2.5" />
        </g>))}
      {edge > 0 && g.shape && <path d={g.shape} fill="#fff" stroke="#fff" strokeWidth={edge} strokeLinejoin="round" />}
      {edge > 0 && g.straps?.map((s) => strap(s, "#fff", edge * 0.7))}

      {g.straps?.map((s) => strap(s, worn.color, 0))}
      {g.shape && <path d={g.shape} fill={worn.color} />}
      {g.shape && worn.fabric !== "solid" && <path d={g.shape} fill={`url(#${pid})`} />}
      {g.trims?.map((t) => {
        const p = <path d={t.d} fill={{ light: "#fff", dark: "#120c16", metal: "#dcb255" }[t.tone]} fillOpacity={{ light: 0.3, dark: 0.35, metal: 1 }[t.tone]} stroke={seam.stroke} strokeOpacity={0.25} strokeWidth="1" strokeLinejoin="round" />;
        return t.mirror ? both(t.d, p) : <g key={t.d}>{p}</g>;
      })}
      {g.lines?.map((d) => <path key={d} d={d} {...seam} />)}
      {g.mlines?.map((d) => both(d, <path d={d} {...seam} />))}
      {g.buttons?.map(([x, y]) => <circle key={`${x}-${y}`} cx={x} cy={y} r="2.8" fill={dark ? "#e9e4da" : "#3a3038"} />)}
    </>
  );
}

/** A garment laid flat on the sheet, cropped to its own size, fold tabs showing. */
export function CutOut({ worn, tabs = true }: { worn: Worn; tabs?: boolean }) {
  const g = byId.get(worn.id)!;
  const [x, y, w, h] = bounds([...(g.shape ? [g.shape] : []), ...(g.straps?.map((s) => s.d) ?? [])]);
  const top = tabs && g.tabs ? 24 : 7;
  return (
    <svg viewBox={`${x - 7} ${y - top} ${w + 14} ${h + top + 7}`} aria-hidden="true" focusable="false">
      <Garment worn={worn} tabs={tabs} />
    </svg>
  );
}
