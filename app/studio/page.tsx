import type { Metadata } from "next";
import { Studio } from "@/components/Studio";

export const metadata: Metadata = { title: "Studio" };

export default async function StudioPage({ searchParams }: { searchParams: Promise<{ look?: string | string[] }> }) {
  const { look } = await searchParams;
  return <Studio sharedLook={typeof look === "string" ? look : null} />;
}
