"use client";

import React from "react";
import { useDraft } from "./DraftProvider";
import { PainelButton } from "./ui";

/** Aparece quando há algo para publicar ou algo a dizer sobre a última publicação */
export function PublishBar({ anchor }: { anchor: string }) {
  const { entries, errors, status, publishing, discard, publishAll } = useDraft();
  const count = entries.size;
  const wrong = Object.keys(errors).length;

  let message: React.ReactNode = (
    <>
      <strong>{count}</strong> {count === 1 ? "alteração" : "alterações"} para publicar
    </>
  );
  if (wrong > 0) {
    message = `Ajuste ${wrong === 1 ? "1 item" : `${wrong} itens`} para publicar.`;
  } else if (status === "expired") {
    message = (
      <>
        Seu acesso expirou.{" "}
        <a href="/painel/entrar" target="_blank">
          Entre de novo em outra aba
        </a>{" "}
        e depois continue aqui.
      </>
    );
  } else if (status === "failed") {
    message = "Não deu para salvar. Confira a internet e tente de novo.";
  } else if (status === "published" && count === 0) {
    message = (
      <>
        Publicado. O site já está atualizado.{" "}
        <a href={`/${anchor}`} target="_blank">
          Ver no site
        </a>
      </>
    );
  }

  const visible = count > 0 || status !== "idle";
  return (
    <div
      className="rv-painel-publish"
      data-visible={visible || undefined}
      data-tone={status === "published" && count === 0 ? "done" : undefined}
      inert={!visible}
    >
      <div>
        <p role="status">{visible ? message : null}</p>
        {count > 0 ? (
          <div className="rv-painel-publish__actions">
            <PainelButton look="quiet" onClick={discard} disabled={publishing}>
              Descartar
            </PainelButton>
            <PainelButton onClick={publishAll} busyLabel={publishing && "Publicando..."}>
              Publicar no site
            </PainelButton>
          </div>
        ) : null}
      </div>
    </div>
  );
}
