"use client";

import Link from "next/link";
import { useState } from "react";
import { decode, encode, takeOff, wear, type Worn } from "@/lib/outfit";
import { SITE } from "@/lib/site";
import { byId } from "@/lib/wardrobe";
import { Doll } from "./Doll";
import { CutOut } from "./Garment";

const START = decode("3.bun.0.mat.1~tee.f7f7f2.stripe~jeans.4a6f9c.solid~sneakers.f7f7f2.solid")!;
const SHEET: Worn[] = [
  { id: "trench", color: "#c6a779", fabric: "solid" },
  { id: "sundress", color: "#f0c53c", fabric: "gingham" },
  { id: "beret", color: "#c8313b", fabric: "solid" },
  { id: "pleated", color: "#f3b6c4", fabric: "solid" },
  { id: "puffer", color: "#e2643b", fabric: "solid" },
  { id: "handbag", color: "#f0c53c", fabric: "solid" },
];

export function Hero() {
  const [outfit, setOutfit] = useState(START);
  return (
    <section className="hero">
      <div className="hero-copy">
        <p className="wordmark">{SITE.name}</p>
        <h1>Try it on paper first.</h1>
        <p>A paper doll, a full wardrobe and every colour you like. Mix pieces until the outfit works, then save it or send it to a friend.</p>
        <Link className="cta" href={`/studio?look=${encodeURIComponent(encode(outfit))}`}>Open the studio</Link>
      </div>
      <div className="sheet">
        <Doll outfit={outfit} animate className="sheet-doll" />
        {SHEET.map((w, i) => {
          const slot = byId.get(w.id)!.slot;
          const on = outfit.items[slot]?.id === w.id;
          return (
            <button key={w.id} className={`scrap scrap-${i}`} aria-pressed={on} aria-label={`Try on the ${byId.get(w.id)!.name.toLowerCase()}`}
              onClick={() => setOutfit(on ? takeOff(outfit, slot) : wear(outfit, w))}>
              <CutOut worn={w} />
            </button>
          );
        })}
      </div>
    </section>
  );
}
