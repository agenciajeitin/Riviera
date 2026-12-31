"use client";

import React, { useId, useRef, useState } from "react";
import { ImageUp } from "lucide-react";
import { GALLERY_COLUMNS } from "@/data/landing/rivieraGallery";
import type { SitePhoto } from "@/data/landing/siteContent";
import { PHOTO_ALT_MAX, isSameValue } from "@/lib/painel/fieldValues";
import { useDraft } from "./DraftProvider";
import type { FieldControlProps } from "./TextControls";
import { sendPhoto } from "./photoUpload";
import { PainelButton } from "./ui";

export function PhotoControl({ field, value: photo, onChange }: FieldControlProps<SitePhoto>) {
  const { path, ratio, round, autoAlt } = field;
  const { setStatus } = useDraft();
  const picker = useRef<HTMLInputElement | null>(null);
  const altId = useId();
  const [sending, setSending] = useState(false);
  const [note, setNote] = useState<{ text: string; isError: boolean } | null>(null);

  const pick = async (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    // Permite escolher o mesmo arquivo de novo depois de um erro
    event.target.value = "";
    if (!file) return;
    setNote(null);
    setSending(true);
    const result = await sendPhoto(path, file);
    setSending(false);
    if (result.expired) return setStatus("expired");
    if (!result.src) return setNote({ text: result.error ?? "A foto não chegou.", isError: true });
    // A descrição antiga não serve para a foto nova
    const { src } = result;
    onChange(() => ({ src, alt: autoAlt ? photo.alt : "" }));
    if (result.small) {
      setNote({ text: "Essa foto é pequena e pode perder nitidez no site.", isError: false });
    }
  };

  return (
    <div className="rv-painel-photo">
      <div
        className="rv-painel-photo__frame"
        style={{ aspectRatio: ratio }}
        data-round={round || undefined}
        data-sending={sending || undefined}
      >
        <img src={photo.src} alt={photo.alt} />
      </div>
      <PainelButton
        look="secondary"
        busyLabel={sending && "Enviando..."}
        onClick={() => picker.current?.click()}
      >
        <ImageUp size={15} aria-hidden="true" />
        Trocar foto
      </PainelButton>
      <input
        ref={picker}
        type="file"
        accept="image/jpeg,image/png,image/webp"
        hidden
        onChange={pick}
      />
      {note ? (
        <p
          className={note.isError ? "rv-painel-error" : "rv-painel-help"}
          role={note.isError ? "alert" : "status"}
        >
          {note.text}
        </p>
      ) : null}
      {autoAlt ? null : (
        <div className="rv-painel-control">
          <label htmlFor={altId}>Descrição da foto</label>
          <input
            id={altId}
            className="rv-painel-input"
            type="text"
            lang="en"
            autoComplete="off"
            maxLength={PHOTO_ALT_MAX}
            value={photo.alt}
            aria-describedby={`${altId}-help`}
            onChange={(event) => {
              const alt = event.target.value;
              onChange((current) => ({ ...(current as SitePhoto), alt }));
            }}
          />
          <p id={`${altId}-help`} className="rv-painel-help">
            Uma frase curta em inglês. Ajuda quem usa leitor de tela e a busca do Google.
          </p>
        </div>
      )}
    </div>
  );
}

/* ---------- Galeria ---------- */

const COLUMNS = GALLERY_COLUMNS.length;
const ROWS = GALLERY_COLUMNS[0].length;

/** O conteúdo guarda as fotos por coluna; aqui elas aparecem por linha, como no mosaico do site */
const MOSAIC_ORDER = Array.from({ length: COLUMNS * ROWS }, (_, position) => {
  const row = Math.floor(position / COLUMNS);
  const column = position % COLUMNS;
  return column * ROWS + row;
});

/** Número da foto como a pessoa conta: da esquerda para a direita, linha por linha */
export const photoName = (index: number) => `Foto ${MOSAIC_ORDER.indexOf(index) + 1}`;

/** Todas as fotos. Tocar em uma abre só ela, com a mesma edição das outras fotos do site */
export function PhotosControl(props: FieldControlProps<SitePhoto[]>) {
  const { field, value: photos, onIndex, inputId, labelId, notesId } = props;
  const published = field.value as SitePhoto[];

  return (
    <ul className="rv-painel-mosaic" aria-labelledby={labelId} aria-describedby={notesId}>
      {MOSAIC_ORDER.map((index) => (
        <li key={index}>
          <button
            id={`${inputId}-${index}`}
            type="button"
            style={{ aspectRatio: field.ratio }}
            aria-label={`${photoName(index)}: ${photos[index].alt || "sem descrição"}`}
            onClick={() => onIndex(index)}
          >
            <img src={photos[index].src} alt="" loading="lazy" decoding="async" />
            {isSameValue(photos[index], published[index]) ? null : <span>Trocada</span>}
          </button>
        </li>
      ))}
    </ul>
  );
}
