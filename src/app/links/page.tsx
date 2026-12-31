import { cache } from "react";
import type { Metadata, Viewport } from "next";
import { LinksPage } from "@/components/links/LinksPage";
import { applyOverrides } from "@/data/landing/siteContent";
import { getSiteOverrides } from "@/lib/painel/content";

/* Página de links da bio do Instagram. Nenhuma parte do site aponta para cá
   e o Google não mostra: só chega quem tem o endereço. */

// Mesmo prazo da página inicial
export const revalidate = 10;

export const viewport: Viewport = { themeColor: "#3e3729" };

const getLinks = cache(async () => applyOverrides(await getSiteOverrides()).links);

export async function generateMetadata(): Promise<Metadata> {
  const { name, bio } = await getLinks();
  const title = `${name} | Riviera Beauty`;
  return {
    title,
    description: bio,
    robots: { index: false, follow: false },
    openGraph: { title, description: bio, type: "website" },
    twitter: { card: "summary", title, description: bio },
  };
}

export default async function BioLinksPage() {
  return <LinksPage content={await getLinks()} />;
}
