import type { Metadata, ResolvingMetadata } from "next";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import { ExploreScreen } from "@/features/explore/explore-screen";
import { RINCONES, rinconBridges, rinconBySlug, rinconSummaries } from "@/lib/explore/rincones";

export function generateStaticParams() {
  return RINCONES.map((r) => ({ slug: r.slug }));
}

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }, parent: ResolvingMetadata): Promise<Metadata> {
  const rincon = rinconBySlug((await params).slug);
  if (!rincon) return { title: "Explorar · Líneas" };
  // Next reemplaza openGraph entero: se extiende el del layout para no perder la imagen ni el nombre del sitio.
  const { openGraph } = await parent;
  return {
    title: `${rincon.title} · Explorar · Líneas`,
    description: rincon.intro,
    openGraph: { ...openGraph, title: rincon.title, description: rincon.intro },
  };
}

export default function Page({ params }: { params: Promise<{ slug: string }> }) {
  return (
    <Suspense>
      <RinconPage params={params} />
    </Suspense>
  );
}

async function RinconPage({ params }: { params: Promise<{ slug: string }> }) {
  const rincon = rinconBySlug((await params).slug);
  if (!rincon) notFound();
  const list = rinconSummaries().map(({ slug, title, group }) => ({ slug, title, group }));
  return <ExploreScreen key={rincon.slug} rincon={rincon} list={list} bridges={rinconBridges(rincon)} />;
}
