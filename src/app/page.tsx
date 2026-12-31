import { HomeHeroClient } from "@/components/landing/HomeHeroClient";
import { SiteContentProvider } from "@/components/landing/SiteContentProvider";
import { getSiteOverrides } from "@/lib/painel/content";

export const metadata = {
  title: "Riviera Beauty & Wellness",
  description: "Riviera Beauty & Wellness — relaxamento, estética e bem-estar.",
};

// Publicar no painel atualiza a página na hora. Este prazo (em segundos) cobre o deploy:
// o build pode rodar em uma máquina que não tem as alterações da cliente.
export const revalidate = 10;

export default async function HomePage() {
  return (
    <SiteContentProvider overrides={await getSiteOverrides()}>
      <HomeHeroClient />
    </SiteContentProvider>
  );
}
