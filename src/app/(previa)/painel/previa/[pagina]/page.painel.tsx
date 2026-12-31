import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { PreviewRoot } from "@/components/painel/preview/PreviewRoot";
import { requireAccount } from "@/lib/painel/auth";
import { getSiteOverrides } from "@/lib/painel/content";

/* Prévia do painel: o próprio site, aberto em um quadro dentro do editor.
   Fica fora de app/painel para não herdar o visual do painel, mas no mesmo endereço,
   porque o acesso (cookie) só vale em /painel. */

export const metadata: Metadata = { robots: { index: false, follow: false } };

export const dynamic = "force-dynamic";

interface PreviewPageProps {
  params: Promise<{ pagina: string }>;
}

export default async function PreviewRoute({ params }: PreviewPageProps) {
  const [{ pagina }] = await Promise.all([params, requireAccount()]);
  if (pagina !== "site" && pagina !== "links") notFound();
  return <PreviewRoot page={pagina} published={await getSiteOverrides()} />;
}
