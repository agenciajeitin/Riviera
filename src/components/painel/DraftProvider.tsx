"use client";

import React, {
  createContext,
  startTransition,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
  useTransition,
} from "react";
import { publish } from "@/app/painel/actions";
import type { FieldValue } from "@/data/painel/editableFields";
import type { EditorField } from "@/lib/painel/content";
import { checkValue, isSameValue } from "@/lib/painel/fieldValues";

/* O rascunho fica acima das páginas: a pessoa pode passar por várias seções
   e publicar tudo de uma vez, sem perder o que já mudou. */

export interface DraftTarget {
  field: EditorField;
  sectionId: string;
  sectionTitle: string;
}

export interface DraftEntry extends DraftTarget {
  value: FieldValue;
}

/** Recebe o valor mais recente do campo: uma foto que demora a chegar não apaga outra trocada no meio tempo */
export type FieldUpdate = (current: FieldValue) => FieldValue;

type DraftStatus = "idle" | "published" | "expired" | "failed";

interface DraftContextValue {
  entries: ReadonlyMap<string, DraftEntry>;
  errors: Record<string, string>;
  /** Muda a cada publicação recusada, para a tela levar até o primeiro erro */
  errorRound: number;
  status: DraftStatus;
  publishing: boolean;
  change: (target: DraftTarget, update: FieldUpdate) => void;
  discard: () => void;
  publishAll: () => void;
  setStatus: (status: DraftStatus) => void;
}

const DraftContext = createContext<DraftContextValue | null>(null);

const NO_ENTRIES: ReadonlyMap<string, DraftEntry> = new Map();

export function DraftProvider({ children }: { children: React.ReactNode }) {
  const [entries, setEntries] = useState(NO_ENTRIES);
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [errorRound, setErrorRound] = useState(0);
  const [status, setStatus] = useState<DraftStatus>("idle");
  const [publishing, startPublishing] = useTransition();

  const change = useCallback((target: DraftTarget, update: FieldUpdate) => {
    const { path, value: published } = target.field;
    setEntries((current) => {
      const value = update(current.get(path)?.value ?? published);
      const next = new Map(current);
      // Voltou ao que já está no ar: não há o que publicar
      if (isSameValue(value, published)) next.delete(path);
      else next.set(path, { ...target, value });
      return next;
    });
    setErrors((current) => {
      if (!(path in current)) return current;
      const { [path]: _, ...rest } = current;
      return rest;
    });
    setStatus("idle");
  }, []);

  const discard = useCallback(() => {
    setEntries(NO_ENTRIES);
    setErrors({});
    setStatus("idle");
  }, []);

  const publishAll = useCallback(() => {
    const refuse = (found: Record<string, string>) => {
      setErrors(found);
      setErrorRound((round) => round + 1);
    };

    const found: Record<string, string> = {};
    for (const [path, { field, value }] of entries) {
      const result = checkValue(field, value);
      if (result.error !== undefined) found[path] = result.error;
    }
    setStatus("idle");
    if (Object.keys(found).length > 0) return refuse(found);

    setErrors({});
    startPublishing(async () => {
      const result = await publish([...entries].map(([path, entry]) => [path, entry.value])).catch(
        () => null,
      );
      startTransition(() => {
        if (result?.expired) return setStatus("expired");
        if (result?.errors) return refuse(result.errors);
        if (!result?.ok) return setStatus("failed");
        // O que foi mudado enquanto publicava continua no rascunho
        setEntries(
          (current) =>
            new Map([...current].filter(([path, { value }]) => entries.get(path)?.value !== value)),
        );
        setStatus("published");
      });
    });
  }, [entries]);

  // Fechar ou recarregar a aba com alterações pede confirmação
  const hasDraft = entries.size > 0;
  useEffect(() => {
    if (!hasDraft) return;
    const warn = (event: BeforeUnloadEvent) => event.preventDefault();
    window.addEventListener("beforeunload", warn);
    return () => window.removeEventListener("beforeunload", warn);
  }, [hasDraft]);

  // O aviso de publicado sai sozinho
  useEffect(() => {
    if (status !== "published") return;
    const timer = window.setTimeout(() => setStatus("idle"), 7000);
    return () => window.clearTimeout(timer);
  }, [status]);

  const value = useMemo(
    () => ({
      entries,
      errors,
      errorRound,
      status,
      publishing,
      change,
      discard,
      publishAll,
      setStatus,
    }),
    [entries, errors, errorRound, status, publishing, change, discard, publishAll],
  );
  return <DraftContext.Provider value={value}>{children}</DraftContext.Provider>;
}

export function useDraft(): DraftContextValue {
  const context = useContext(DraftContext);
  if (!context) throw new Error("useDraft precisa estar dentro de DraftProvider");
  return context;
}
