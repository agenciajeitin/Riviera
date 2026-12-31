"use client";

import React, { createContext, useContext, useMemo } from "react";
import {
  DEFAULT_SITE_CONTENT,
  SiteContent,
  SiteOverrides,
  applyOverrides,
} from "@/data/landing/siteContent";

const SiteContentContext = createContext<SiteContent>(DEFAULT_SITE_CONTENT);

interface SiteContentProviderProps {
  /** Só o que foi alterado no painel: o conteúdo padrão já está no código da página */
  overrides: SiteOverrides;
  children: React.ReactNode;
}

export function SiteContentProvider({ overrides, children }: SiteContentProviderProps) {
  const content = useMemo(() => applyOverrides(overrides), [overrides]);
  return <SiteContentContext.Provider value={content}>{children}</SiteContentContext.Provider>;
}

/** Textos, links e fotos da landing, já com as alterações do painel */
export function useSiteContent(): SiteContent {
  return useContext(SiteContentContext);
}
