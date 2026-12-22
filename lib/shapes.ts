// Garments are drawn on a 400 x 800 sheet, with the doll centred on x = 200.
// Most clothes are symmetrical, so we only write the left half and mirror it.

/** 2 numbers = line, 4 = quadratic curve, 6 = cubic curve. The last two are the end point. */
export type Seg = number[];

const CMD: Record<number, string> = { 2: "L", 4: "Q", 6: "C" };
const flip = (n: number[]) => n.map((v, i) => (i % 2 === 0 ? 400 - v : v));
const cmd = (s: Seg) => `${CMD[s.length]}${s.join(" ")}`;

/** One closed shape: draw the left half from the centre line, mirror it back up. */
export function sym(start: [number, number], ...segs: Seg[]): string {
  const ends = [start, ...segs.map((s) => s.slice(-2))];
  let d = `M${start.join(" ")}` + segs.map(cmd).join("");
  d += `L${flip(ends[ends.length - 1]).join(" ")}`;
  for (let i = segs.length - 1; i >= 0; i--) {
    const c = segs[i].slice(0, -2);
    const reversed = c.length === 4 ? [c[2], c[3], c[0], c[1]] : c;
    d += cmd(flip([...reversed, ...ends[i]]));
  }
  return d + "Z";
}

/** Two closed shapes: the left one as written, plus its mirror image (shoes, open jackets). */
export function pair(start: [number, number], ...segs: Seg[]): string {
  const one = (s: number[], g: Seg[]) => `M${s.join(" ")}${g.map(cmd).join("")}Z`;
  return one(start, segs) + one(flip(start), segs.map(flip));
}

export function circle(cx: number, cy: number, r: number): string {
  const k = r * 0.5523;
  return `M${cx} ${cy - r}C${cx + k} ${cy - r} ${cx + r} ${cy - k} ${cx + r} ${cy}C${cx + r} ${cy + k} ${cx + k} ${cy + r} ${cx} ${cy + r}C${cx - k} ${cy + r} ${cx - r} ${cy + k} ${cx - r} ${cy}C${cx - r} ${cy - k} ${cx - k} ${cy - r} ${cx} ${cy - r}Z`;
}

/** Bounding box of paths that use only absolute M/L/Q/C commands. */
export function bounds(paths: string[]): [number, number, number, number] {
  const n = paths.join(" ").match(/-?\d*\.?\d+/g)!.map(Number);
  const xs = n.filter((_, i) => i % 2 === 0);
  const ys = n.filter((_, i) => i % 2 === 1);
  const x = Math.min(...xs), y = Math.min(...ys);
  return [x, y, Math.max(...xs) - x, Math.max(...ys) - y];
}
