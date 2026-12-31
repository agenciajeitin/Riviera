import type { Metadata } from "next";
import "@/styles/painel/painel.css";

/* ============================================================
   PAINEL DE ALTERAÇÃO DO SITE (/painel)
   As rotas usam a extensão .painel.tsx, ligada em next.config.ts: a exportação
   em HTML não tem servidor, então o painel fica de fora dela.
   ============================================================ */

const TITLE = "Painel da Riviera Beauty";
const DESCRIPTION = "Área restrita para atualizar o site.";

export const metadata: Metadata = {
  title: TITLE,
  description: DESCRIPTION,
  robots: { index: false, follow: false },
  openGraph: { title: TITLE, description: DESCRIPTION, type: "website" },
  twitter: { card: "summary", title: TITLE, description: DESCRIPTION },
};

// Nada daqui pode ser gerado no build: tudo depende de quem está usando
export const dynamic = "force-dynamic";

export default function PainelLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className="rv-painel" lang="pt-BR">
      {children}
    </div>
  );
}
