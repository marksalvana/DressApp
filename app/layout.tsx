import type { Metadata, Viewport } from "next";
import { Gabarito } from "next/font/google";
import { SITE } from "@/lib/site";
import "./globals.css";

const gabarito = Gabarito({ subsets: ["latin"], variable: "--font" });

export const metadata: Metadata = {
  title: { default: `${SITE.name}: a paper doll dress up studio`, template: `%s | ${SITE.name}` },
  description: SITE.description,
  openGraph: { title: SITE.name, description: SITE.description, type: "website" },
};
export const viewport: Viewport = { themeColor: "#1b5e4f" };

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return <html lang="en" className={gabarito.variable}><body>{children}</body></html>;
}
