import { BACKDROPS, FABRICS, HAIRS, HAIR_COLORS, PRINTABLE, SKINS, SLOTS, WARDROBE, byId, type Backdrop, type Fabric, type Hair, type Slot } from "./wardrobe";

export type Worn = { id: string; color: string; fabric: Fabric };
export type Outfit = {
  skin: number;
  hair: Hair;
  hairColor: number;
  backdrop: Backdrop;
  /** Top tucked into the bottoms. */
  tuck: boolean;
  items: Partial<Record<Slot, Worn>>;
};

export function wear(o: Outfit, item: Worn): Outfit {
  const slot = byId.get(item.id)!.slot;
  const items = { ...o.items, [slot]: item };
  // A dress replaces separates. A top added afterwards is layered underneath it.
  if (slot === "dress") { delete items.top; delete items.bottom; }
  if (slot === "bottom") delete items.dress;
  return { ...o, items };
}

export function takeOff(o: Outfit, slot: Slot): Outfit {
  const items = { ...o.items };
  delete items[slot];
  return { ...o, items };
}

// Share links ----------------------------------------------------------------
// e.g. "1.bob.0.mat.1~tee.f4f4ee.stripe~jeans.4a6f9c.solid"
export function encode(o: Outfit): string {
  const worn = SLOTS.flatMap(({ id }) => o.items[id] ?? []);
  return [
    [o.skin, o.hair, o.hairColor, o.backdrop, o.tuck ? 1 : 0].join("."),
    ...worn.map((w) => [w.id, w.color.slice(1), w.fabric].join(".")),
  ].join("~");
}

/** Links and saved looks are untrusted input: anything unrecognised is dropped. */
export function decode(code: string): Outfit | null {
  const [head, ...rest] = code.split("~");
  const [skin, hair, hairColor, backdrop, tuck] = head.split(".");
  if (!SKINS[+skin] || !HAIR_COLORS[+hairColor] || !HAIRS.includes(hair as Hair) || !Object.hasOwn(BACKDROPS, backdrop ?? "")) return null;
  const o: Outfit = { skin: +skin, hair: hair as Hair, hairColor: +hairColor, backdrop: backdrop as Backdrop, tuck: tuck === "1", items: {} };
  for (const part of rest) {
    const [id, hex, fabric] = part.split(".");
    const g = byId.get(id);
    if (!g || !/^[0-9a-f]{6}$/i.test(hex ?? "")) continue;
    o.items[g.slot] = { id, color: `#${hex.toLowerCase()}`, fabric: FABRICS.includes(fabric as Fabric) ? (fabric as Fabric) : "solid" };
  }
  if (o.items.dress) delete o.items.bottom;
  return o;
}

export function describe(o: Outfit): string {
  const names = SLOTS.flatMap(({ id }) => { const w = o.items[id]; return w ? byId.get(w.id)!.name.toLowerCase() : []; });
  return names.length ? `Paper doll wearing ${names.join(", ")}` : "Paper doll with nothing added yet";
}

// Shuffle --------------------------------------------------------------------
// Each shuffle draws from one palette, so random outfits still go together.
const PALETTES = [
  ["#f7f7f2", "#4a6f9c", "#c8313b", "#22262e"],
  ["#c6a779", "#f7f7f2", "#5e3d2a", "#2e6b57"],
  ["#f3b6c4", "#c8313b", "#f7f7f2", "#8c3b4a"],
  ["#2f3b52", "#a9c8e8", "#f0c53c", "#f7f7f2"],
  ["#9ab08a", "#f7f7f2", "#c6a779", "#e2643b"],
  ["#22262e", "#8a9099", "#f7f7f2", "#8a72b8"],
  ["#e2643b", "#f3b6c4", "#8c3b4a", "#c6a779"],
  ["#8a72b8", "#9ab08a", "#f0c53c", "#2f3b52"],
];
const pick = <T,>(a: readonly T[]) => a[Math.floor(Math.random() * a.length)];

export function shuffle(o: Outfit, locked: ReadonlySet<Slot>): Outfit {
  const palette = [...pick(PALETTES)].sort(() => Math.random() - 0.5);
  const items: Outfit["items"] = {};
  for (const s of locked) if (o.items[s]) items[s] = o.items[s];

  const dressed = items.dress || (!items.bottom && !locked.has("dress") && !(locked.has("top") && items.top) && Math.random() < 0.3);
  const chance: Record<Slot, number> = {
    top: dressed ? 0 : 1, bottom: dressed ? 0 : 1, dress: dressed ? 1 : 0,
    outer: 0.45, shoes: 1, hat: 0.35, eyes: 0.3, neck: 0.3, bag: 0.5,
  };
  let n = 0;
  let printed = Object.values(items).some((w) => w.fabric !== "solid");
  for (const { id: slot } of SLOTS) {
    if (locked.has(slot) || Math.random() >= chance[slot]) continue;
    // One print per outfit is plenty.
    const print = !printed && PRINTABLE.includes(slot) && Math.random() < 0.35;
    printed ||= print;
    items[slot] = { id: pick(WARDROBE.filter((g) => g.slot === slot)).id, color: palette[n++ % palette.length], fabric: print ? pick(FABRICS.slice(1)) : "solid" };
  }
  return { ...o, items, tuck: Math.random() < 0.5 };
}

// Ready-made looks -----------------------------------------------------------
export const LOOKS: { name: string; code: string }[] = [
  { name: "Saturday market", code: "2.long.1.mat.1~tee.f7f7f2.stripe~wide.4a6f9c.solid~trench.c6a779.solid~sneakers.f7f7f2.solid~tote.eadfc6.solid" },
  { name: "Gallery opening", code: "4.afro.0.blush.0~slip.2e6b57.solid~blazer.22262e.solid~maryjanes.a32a36.solid~pendant.d9a92f.solid" },
  { name: "Picnic, probably", code: "0.braids.5.sky.0~sundress.c8313b.gingham~sandals.c6a779.solid~sunhat.dcc08a.solid" },
  { name: "First cold day", code: "1.bob.0.lemon.0~rollneck.f7f7f2.solid~pleated.8c3b4a.solid~puffer.2f3b52.solid~tallboots.5e3d2a.solid~beret.c8313b.solid" },
];
export const DEFAULT_LOOK = decode(LOOKS[0].code)!;
