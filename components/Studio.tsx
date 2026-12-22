"use client";

import { Download, Link2, Lock, LockOpen, Redo2, Shuffle, Trash2, Undo2, X, Heart } from "lucide-react";
import Link from "next/link";
import { useCallback, useEffect, useReducer, useRef, useState } from "react";
import { DEFAULT_LOOK, decode, encode, shuffle, takeOff, wear, type Outfit } from "@/lib/outfit";
import { SITE } from "@/lib/site";
import { BACKDROPS, COLORS, FABRICS, FABRIC_LABEL, HAIRS, HAIR_COLORS, HAIR_LABEL, PRINTABLE, SKINS, SLOTS, WARDROBE, byId, type Backdrop, type Slot } from "@/lib/wardrobe";
import { Doll } from "./Doll";
import { CutOut, FabricPattern } from "./Garment";
import "./studio.css";

const DRAFT_KEY = "dressapp:draft";
const LOOKS_KEY = "dressapp:looks";

type History = { past: Outfit[]; now: Outfit; future: Outfit[]; tag?: string };
type Action = { type: "set"; outfit: Outfit; tag?: string } | { type: "load"; outfit: Outfit } | { type: "undo" } | { type: "redo" };

function reducer(h: History, a: Action): History {
  switch (a.type) {
    case "load": return { past: [], now: a.outfit, future: [] };
    // Dragging the colour picker fires many changes. Tagged ones collapse into a single undo step.
    case "set": return a.tag && a.tag === h.tag
      ? { ...h, now: a.outfit, future: [] }
      : { past: [...h.past.slice(-49), h.now], now: a.outfit, future: [], tag: a.tag };
    case "undo": return h.past.length ? { past: h.past.slice(0, -1), now: h.past.at(-1)!, future: [h.now, ...h.future] } : h;
    case "redo": return h.future.length ? { past: [...h.past, h.now], now: h.future[0], future: h.future.slice(1) } : h;
  }
}

function read(key: string) { try { return localStorage.getItem(key); } catch { return null; } }
function write(key: string, value: string) { try { localStorage.setItem(key, value); return true; } catch { return false; } }

type Tab = Slot | "doll" | "saved";
const TABS: { id: Tab; label: string }[] = [{ id: "doll", label: "Doll" }, ...SLOTS, { id: "saved", label: "Saved" }];

export function Studio({ sharedLook }: { sharedLook: string | null }) {
  const [h, dispatch] = useReducer(reducer, null, () => ({ past: [], now: (sharedLook && decode(sharedLook)) || DEFAULT_LOOK, future: [] }));
  const outfit = h.now;
  const [tab, setTab] = useState<Tab>("top");
  const [locked, setLocked] = useState<ReadonlySet<Slot>>(new Set());
  const [saved, setSaved] = useState<string[]>([]);
  const [ready, setReady] = useState(false);
  const [toast, setToast] = useState("");
  const stage = useRef<SVGSVGElement>(null);

  const set = useCallback((o: Outfit, tag?: string) => dispatch({ type: "set", outfit: o, tag }), []);

  useEffect(() => {
    const draft = !sharedLook && decode(read(DRAFT_KEY) ?? "");
    if (draft) dispatch({ type: "load", outfit: draft });
    try {
      const list: unknown = JSON.parse(read(LOOKS_KEY) ?? "[]");
      if (Array.isArray(list)) setSaved(list.filter((c): c is string => typeof c === "string" && !!decode(c)));
    } catch { /* unreadable list: start empty */ }
    // Drop ?look= so a refresh keeps the edits made since opening the link.
    if (sharedLook) window.history.replaceState(null, "", window.location.pathname);
    setReady(true);
  }, [sharedLook]);

  useEffect(() => { if (ready) write(DRAFT_KEY, encode(outfit)); }, [outfit, ready]);
  useEffect(() => { if (!toast) return; const t = setTimeout(() => setToast(""), 2600); return () => clearTimeout(t); }, [toast]);
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (!(e.metaKey || e.ctrlKey) || e.key.toLowerCase() !== "z") return;
      e.preventDefault();
      dispatch({ type: e.shiftKey ? "redo" : "undo" });
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, []);

  function updateSaved(next: string[], message: string) {
    setSaved(next);
    setToast(write(LOOKS_KEY, JSON.stringify(next)) ? message : "This browser is blocking storage, so the look won't be kept after you leave");
  }
  function save() {
    const code = encode(outfit);
    if (saved.includes(code)) return setToast("You already saved this look");
    updateSaved([code, ...saved], "Look saved");
  }
  async function share() {
    const url = `${window.location.origin}/studio?look=${encodeURIComponent(encode(outfit))}`;
    try { await navigator.clipboard.writeText(url); setToast("Link copied"); }
    catch { window.prompt("Copy this link to share the look:", url); }
  }
  async function download() {
    try {
      const svg = stage.current!.cloneNode(true) as SVGSVGElement;
      svg.setAttribute("viewBox", "-60 -25 520 820");
      svg.setAttribute("width", "1040");
      svg.setAttribute("height", "1640");
      const img = new Image();
      img.src = `data:image/svg+xml;charset=utf-8,${encodeURIComponent(new XMLSerializer().serializeToString(svg))}`;
      await img.decode();
      const canvas = document.createElement("canvas");
      canvas.width = 1040; canvas.height = 1640;
      canvas.getContext("2d")!.drawImage(img, 0, 0);
      const blob = await new Promise<Blob>((ok, no) => canvas.toBlob((b) => (b ? ok(b) : no(new Error("empty image"))), "image/png"));
      const a = document.createElement("a");
      a.href = URL.createObjectURL(blob);
      a.download = `${SITE.name.toLowerCase()}-look.png`;
      a.click();
      setTimeout(() => URL.revokeObjectURL(a.href), 1000);
      setToast("Picture downloaded");
    } catch { setToast("The picture couldn't be made. Try again, or share a link instead"); }
  }

  const slot = tab === "doll" || tab === "saved" ? null : tab;
  const worn = slot ? outfit.items[slot] : undefined;
  const toggleLock = (s: Slot) => setLocked((old) => { const next = new Set(old); if (!next.delete(s)) next.add(s); return next; });

  return (
    <main className="studio">
      <section className="stage" aria-label="Your outfit" style={{ background: BACKDROPS[outfit.backdrop].color }}>
        <Doll ref={stage} outfit={outfit} scenery animate view="50 0 300 775" className="stage-doll" />
        <Link href="/" className="brand">{SITE.name}</Link>
        <div className="tools" role="toolbar" aria-label="Outfit tools">
          <button onClick={() => dispatch({ type: "undo" })} disabled={!h.past.length} aria-label="Undo" title="Undo"><Undo2 /></button>
          <button onClick={() => dispatch({ type: "redo" })} disabled={!h.future.length} aria-label="Redo" title="Redo"><Redo2 /></button>
          <button className="shuffle" onClick={() => set(shuffle(outfit, locked))}><Shuffle />Shuffle</button>
          <button onClick={save} aria-label="Save look" title="Save look"><Heart /></button>
          <button onClick={share} aria-label="Copy share link" title="Copy share link"><Link2 /></button>
          <button onClick={download} aria-label="Download picture" title="Download picture"><Download /></button>
        </div>
        <p className="toast" role="status" data-show={!!toast}>{toast}</p>
      </section>

      <section className="wardrobe" aria-label="Wardrobe">
        <nav className="tabs" aria-label="Wardrobe sections">
          {TABS.map((t) => (
            <button key={t.id} aria-pressed={tab === t.id} onClick={() => setTab(t.id)}>
              {t.label}
              {t.id === "saved" && saved.length > 0 && <span className="count">{saved.length}</span>}
              {locked.has(t.id as Slot) && <Lock aria-label="locked" />}
              {t.id in outfit.items && !locked.has(t.id as Slot) && <i aria-hidden="true" />}
            </button>
          ))}
        </nav>

        <div className="panel" key={tab}>
          {slot && (
            <>
              <div className="rack">
                {WARDROBE.filter((g) => g.slot === slot).map((g) => {
                  const on = worn?.id === g.id;
                  return (
                    <button key={g.id} className="piece" aria-pressed={on}
                      onClick={() => set(on ? takeOff(outfit, slot) : wear(outfit, { id: g.id, color: g.color, fabric: "solid" }))}>
                      <CutOut worn={on ? worn : { id: g.id, color: g.color, fabric: "solid" }} />
                      <span>{g.name}</span>
                    </button>
                  );
                })}
              </div>

              <div className="fitting">
                <div className="fitting-head">
                  <h2>{worn ? byId.get(worn.id)!.name : "Pick a piece to colour it"}</h2>
                  <button aria-pressed={locked.has(slot)} onClick={() => toggleLock(slot)} title="Shuffle leaves locked sections alone">
                    {locked.has(slot) ? <Lock /> : <LockOpen />}{locked.has(slot) ? "Locked" : "Lock"}
                  </button>
                  {worn && <button onClick={() => set(takeOff(outfit, slot))}><X />Take off</button>}
                </div>
                {worn && (
                  <>
                    <div className="swatches" role="group" aria-label="Colour">
                      {COLORS.map(([hex, name]) => (
                        <button key={hex} className="swatch" style={{ background: hex }} aria-label={name} title={name} aria-pressed={worn.color === hex}
                          onClick={() => set(wearSame(outfit, slot, { color: hex }))} />
                      ))}
                      <label className="swatch custom" title="Any colour">
                        <input type="color" aria-label="Any colour" value={worn.color} onChange={(e) => set(wearSame(outfit, slot, { color: e.target.value }), `color-${worn.id}`)} />
                      </label>
                    </div>
                    {PRINTABLE.includes(slot) && (
                      <div className="fabrics" role="group" aria-label="Fabric">
                        {FABRICS.map((f) => (
                          <button key={f} aria-pressed={worn.fabric === f} onClick={() => set(wearSame(outfit, slot, { fabric: f }))}>
                            <svg viewBox="0 0 60 34" aria-hidden="true"><defs><FabricPattern id={`sw-${f}`} fabric={f} color={worn.color} /></defs><rect width="60" height="34" fill={worn.color} /><rect width="60" height="34" fill={`url(#sw-${f})`} /></svg>
                            {FABRIC_LABEL[f]}
                          </button>
                        ))}
                      </div>
                    )}
                    {(slot === "top" || slot === "bottom") && outfit.items.top && outfit.items.bottom && (
                      <label className="check"><input type="checkbox" checked={outfit.tuck} onChange={(e) => set({ ...outfit, tuck: e.target.checked })} />Tuck the top in</label>
                    )}
                  </>
                )}
              </div>
            </>
          )}

          {tab === "doll" && (
            <div className="doll-options">
              <h2>Skin</h2>
              <div className="swatches">{SKINS.map((c, i) => <button key={c} className="swatch" style={{ background: c }} aria-label={`Skin tone ${i + 1}`} aria-pressed={outfit.skin === i} onClick={() => set({ ...outfit, skin: i })} />)}</div>
              <h2>Hair</h2>
              <div className="rack">
                {HAIRS.map((hair) => (
                  <button key={hair} className="piece" aria-pressed={outfit.hair === hair} onClick={() => set({ ...outfit, hair })}>
                    <Doll outfit={{ ...outfit, hair, items: {} }} view="125 5 150 170" role="presentation" aria-label={undefined} aria-hidden="true" />
                    <span>{HAIR_LABEL[hair]}</span>
                  </button>
                ))}
              </div>
              <div className="swatches">{HAIR_COLORS.map((c, i) => <button key={c} className="swatch" style={{ background: c }} aria-label={`Hair colour ${i + 1}`} aria-pressed={outfit.hairColor === i} onClick={() => set({ ...outfit, hairColor: i })} />)}</div>
              <h2>Background</h2>
              <div className="fabrics">
                {(Object.keys(BACKDROPS) as Backdrop[]).map((b) => (
                  <button key={b} aria-pressed={outfit.backdrop === b} onClick={() => set({ ...outfit, backdrop: b })}>
                    <svg viewBox="0 0 60 34" aria-hidden="true"><rect width="60" height="34" fill={BACKDROPS[b].color} /></svg>{BACKDROPS[b].label}
                  </button>
                ))}
              </div>
            </div>
          )}

          {tab === "saved" && (saved.length ? (
            <div className="rack saved">
              {saved.map((code, i) => {
                const look = decode(code)!;
                return (
                  <div className="look" key={code}>
                    <button className="piece" aria-label={`Wear saved look ${i + 1}`} onClick={() => set(look)}><Doll outfit={look} scenery /></button>
                    <button className="bin" aria-label={`Delete saved look ${i + 1}`} onClick={() => updateSaved(saved.filter((c) => c !== code), "Look deleted")}><Trash2 /></button>
                  </div>
                );
              })}
            </div>
          ) : (
            <div className="empty"><h2>No saved looks yet</h2><p>Tap the heart under the doll and the look will be kept here, on this device.</p><button onClick={save}><Heart />Save this look</button></div>
          ))}
        </div>
      </section>
    </main>
  );
}

/** Change colour or fabric without re-running the "what replaces what" rules. */
function wearSame(o: Outfit, slot: Slot, change: { color?: string; fabric?: (typeof FABRICS)[number] }): Outfit {
  return { ...o, items: { ...o.items, [slot]: { ...o.items[slot]!, ...change } } };
}
