import Link from "next/link";
import { Doll } from "@/components/Doll";
import { CutOut } from "@/components/Garment";
import { Hero } from "@/components/Hero";
import { LOOKS, decode } from "@/lib/outfit";
import { FABRICS, FABRIC_LABEL } from "@/lib/wardrobe";
import "./landing.css";

const FABRIC_COLORS = ["#c8313b", "#2f3b52", "#2e6b57", "#8c3b4a", "#e2643b"];

export default function Landing() {
  return (
    <main className="landing">
      <Hero />

      <section className="looks">
        <h2>Start from a finished look</h2>
        <p>Open one in the studio and change whatever you want.</p>
        <ul>
          {LOOKS.map(({ name, code }) => (
            <li key={name}>
              <Link href={`/studio?look=${encodeURIComponent(code)}`}>
                <Doll outfit={decode(code)!} scenery view="30 -15 340 790" />
                <span>{name}</span>
              </Link>
            </li>
          ))}
        </ul>
      </section>

      <section className="fabrics-band">
        <div>
          <h2>One dress, five fabrics</h2>
          <p>Every piece of clothing comes in solid, stripe, gingham, polka dot and floral, in any colour you pick.</p>
        </div>
        <ul>
          {FABRICS.map((f, i) => (
            <li key={f}><CutOut worn={{ id: "sundress", color: FABRIC_COLORS[i], fabric: f }} /><span>{FABRIC_LABEL[f]}</span></li>
          ))}
        </ul>
      </section>

      <section className="closing">
        <h2>Can&rsquo;t decide? Shuffle.</h2>
        <p>Lock the pieces you love and let the studio pick the rest from colours that go together.</p>
        <Link className="cta" href="/studio">Start dressing</Link>
      </section>
    </main>
  );
}
