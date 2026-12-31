"use client";

import React, { useEffect, useMemo, useState } from "react";
import dynamic from "next/dynamic";
import { SiteContentProvider, useSiteContent } from "@/components/landing/SiteContentProvider";
import type { SiteOverrides } from "@/data/landing/siteContent";
import { PreviewLayer } from "./PreviewLayer";
import { PreviewPage, PreviewState, ToPreview, listen, send } from "./protocol";
import "@/styles/painel/previa.css";

interface PageProps {
  children: React.ReactNode;
}

/* A camada da prévia entra junto com a página: ela só começa com o site já montado */
const PAGES: Record<PreviewPage, React.ComponentType<PageProps>> = {
  site: dynamic<PageProps>(
    async () => {
      const [{ HomeHeroClient }, { revealPage }] = await Promise.all([
        import("@/components/landing/HomeHeroClient"),
        import("@/lib/animations/preloaderReveal"),
      ]);
      // Aqui o site já começa à mostra, sem a abertura com o logo
      revealPage();
      return function SitePage({ children }: PageProps) {
        return (
          <>
            <HomeHeroClient />
            {children}
          </>
        );
      };
    },
    { ssr: false },
  ),
  links: dynamic<PageProps>(
    async () => {
      const { LinksPage } = await import("@/components/links/LinksPage");
      return function BioPage({ children }: PageProps) {
        const { links } = useSiteContent();
        // O mapa vem do Google: espera a pessoa parar de escrever o endereço
        const address = useSettled(links.address, 700);
        return (
          <>
            <LinksPage content={{ ...links, address }} />
            {children}
          </>
        );
      };
    },
    { ssr: false },
  ),
};

function useSettled<Value>(value: Value, ms: number): Value {
  const [settled, setSettled] = useState(value);
  const key = JSON.stringify(value);
  useEffect(() => {
    const timer = window.setTimeout(() => setSettled(JSON.parse(key) as Value), ms);
    return () => window.clearTimeout(timer);
  }, [key, ms]);
  return settled;
}

interface PreviewRootProps {
  page: PreviewPage;
  /** O que está no ar. O que a pessoa está escrevendo chega pelo painel e entra por cima */
  published: SiteOverrides;
}

export function PreviewRoot({ page, published }: PreviewRootProps) {
  const [state, setState] = useState<PreviewState | null>(null);

  useEffect(() => {
    const stop = listen<ToPreview>(
      () => window.parent,
      (message) => {
        if (message.type !== "state") return;
        setState((current) => ({ ...current, ...message.state }) as PreviewState);
      },
    );
    send(window.parent, { type: "hello" });
    return stop;
  }, []);

  const values = state?.values;
  const overrides = useMemo(() => ({ ...published, ...values }), [published, values]);
  if (!state) return null;

  const Page = PAGES[page];
  return (
    <SiteContentProvider overrides={overrides}>
      <Page>
        <PreviewLayer page={page} state={state} />
      </Page>
    </SiteContentProvider>
  );
}
