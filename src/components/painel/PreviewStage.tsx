"use client";

import React, {
  useCallback,
  useEffect,
  useImperativeHandle,
  useLayoutEffect,
  useRef,
  useState,
} from "react";
import { Monitor, MonitorSmartphone, Smartphone } from "lucide-react";
import { FromPreview, PreviewPage, PreviewState, ToPreview, listen, send } from "./preview/protocol";
import { PainelButton } from "./ui";

type DeviceKind = "computer" | "phone";
type View = DeviceKind | "both";

/* Tamanho real da página em cada aparelho. A altura se ajusta ao espaço que houver */
const DEVICES: Record<
  DeviceKind,
  { label: string; onDevice: string; width: number; minHeight: number; maxHeight: number }
> = {
  computer: {
    label: "Computador",
    onDevice: "no computador",
    width: 1440,
    minHeight: 760,
    maxHeight: 960,
  },
  phone: { label: "Celular", onDevice: "no celular", width: 390, minHeight: 700, maxHeight: 844 },
};

const KINDS: DeviceKind[] = ["computer", "phone"];

const VIEWS: { view: View; label: string; Icon: typeof Monitor }[] = [
  { view: "both", label: "Computador e celular", Icon: MonitorSmartphone },
  { view: "computer", label: "Só o computador", Icon: Monitor },
  { view: "phone", label: "Só o celular", Icon: Smartphone },
];

const GAP = 28;
const CAPTION = 34;
/** Parte da largura que fica com o celular: ele sai só um pouco mais alto que o computador */
const PHONE_SHARE = 0.265;
/** Abaixo disso as duas telas lado a lado ficariam pequenas demais */
const BOTH_MIN_WIDTH = 700;
const SLOW_MS = 20000;

interface Size {
  width: number;
  height: number;
}

interface Fit extends Size {
  scale: number;
}

/** Tamanho de cada tela no espaço que houver: sozinha ou ao lado da outra */
function fitDevices(stage: Size): Record<"alone" | "pair", Record<DeviceKind, Fit>> {
  const room = Math.max(160, stage.height - CAPTION);
  const fit = (kind: DeviceKind, width: number): Fit => {
    const device = DEVICES[kind];
    const scale = Math.min(1, room / device.minHeight, width / device.width);
    const height = Math.min(device.maxHeight, Math.floor(room / scale));
    return { scale, width: device.width, height };
  };
  const phone = fit("phone", stage.width * PHONE_SHARE);
  const computer = fit("computer", stage.width - GAP - phone.width * phone.scale);
  return {
    alone: { computer: fit("computer", stage.width), phone: fit("phone", stage.width) },
    pair: { computer, phone },
  };
}

export interface PreviewStageHandle {
  /** Leva as duas telas ao começo de uma seção */
  visit: (anchor: string) => void;
}

interface PreviewStageProps {
  ref: React.Ref<PreviewStageHandle>;
  page: PreviewPage;
  /** Seção que está na tela */
  anchor: string;
  preview: Omit<PreviewState, "scale">;
  /** Abas das seções, na mesma linha da escolha do aparelho */
  children: React.ReactNode;
  onPick: (selection: PreviewState["selected"]) => void;
  onHover: (selection: PreviewState["hovered"]) => void;
  /** A pessoa rolou a página até outra seção */
  onArrive: (anchor: string) => void;
}

export function PreviewStage(props: PreviewStageProps) {
  const { ref, page, anchor, preview, children, onPick, onHover, onArrive } = props;
  const floor = useRef<HTMLDivElement | null>(null);
  const posts = useRef(new Map<DeviceKind, (message: ToPreview) => void>());
  const [stage, setStage] = useState<Size | null>(null);
  const [chosenView, setView] = useState<View>("both");
  const [opened, setOpened] = useState<DeviceKind[]>([]);

  useLayoutEffect(() => {
    const element = floor.current;
    if (!element) return;
    const watcher = new ResizeObserver(([{ contentRect }]) =>
      setStage({ width: contentRect.width, height: contentRect.height }),
    );
    watcher.observe(element);
    return () => watcher.disconnect();
  }, []);

  useImperativeHandle(
    ref,
    () => ({
      visit: (target) => posts.current.forEach((post) => post({ type: "visit", anchor: target })),
    }),
    [],
  );

  const connect = useCallback((kind: DeviceKind, post: ((message: ToPreview) => void) | null) => {
    if (post) posts.current.set(kind, post);
    else posts.current.delete(kind);
  }, []);

  const receive = (kind: DeviceKind, message: FromPreview) => {
    if (message.type === "pick") onPick(message.selection);
    if (message.type === "hover") onHover(message.selection);
    if (message.type !== "scroll") return;
    // Quem não está sendo rolado acompanha
    posts.current.forEach((post, other) => {
      if (other !== kind) {
        post({ type: "follow", anchor: message.anchor, progress: message.progress });
      }
    });
    if (message.current !== anchor) onArrive(message.current);
  };

  const fitsBoth = stage === null || stage.width >= BOTH_MIN_WIDTH;
  const view = chosenView === "both" && !fitsBoth ? "phone" : chosenView;
  const isShown = (kind: DeviceKind) => view === "both" || view === kind;
  const fits = stage && fitDevices(stage);

  const chooseView = (next: View) => {
    // A tela que sai de vista continua aberta: voltar para ela é imediato
    setOpened((current) => KINDS.filter((kind) => current.includes(kind) || isShown(kind)));
    setView(next);
  };

  return (
    <section className="rv-painel-stage" aria-label="Prévia do site">
      <div className="rv-painel-stage__bar">
        {children}
        <div className="rv-painel-views" role="group" aria-label="Aparelho da prévia">
          {VIEWS.filter((item) => fitsBoth || item.view !== "both").map(({ view: option, label, Icon }) => (
            <button
              key={option}
              type="button"
              aria-pressed={view === option}
              aria-label={label}
              title={label}
              onClick={() => chooseView(option)}
            >
              <Icon size={18} strokeWidth={1.75} aria-hidden="true" />
            </button>
          ))}
        </div>
      </div>

      <div ref={floor} className="rv-painel-stage__floor">
        {fits
          ? KINDS.filter((kind) => isShown(kind) || opened.includes(kind)).map((kind) => (
              <Device
                key={`${kind}-${page}`}
                kind={kind}
                fit={fits[view === kind || !fitsBoth ? "alone" : "pair"][kind]}
                hidden={!isShown(kind)}
                page={page}
                anchor={anchor}
                preview={preview}
                connect={connect}
                onMessage={receive}
              />
            ))
          : null}
      </div>
    </section>
  );
}

/* ---------- Uma tela ---------- */

interface DeviceProps {
  kind: DeviceKind;
  fit: Fit;
  hidden: boolean;
  page: PreviewPage;
  anchor: string;
  preview: Omit<PreviewState, "scale">;
  connect: (kind: DeviceKind, post: ((message: ToPreview) => void) | null) => void;
  onMessage: (kind: DeviceKind, message: FromPreview) => void;
}

function Device(props: DeviceProps) {
  const { kind, fit, hidden, page, anchor, preview, connect, onMessage } = props;
  const { scale, width, height } = fit;
  const { label, onDevice } = DEVICES[kind];
  const { values, editable, released, selected, hovered, mode, hints } = preview;
  const frame = useRef<HTMLIFrameElement | null>(null);
  const isConnected = useRef(false);
  const [loading, setLoading] = useState<"wait" | "slow" | "done">("wait");
  const [attempt, setAttempt] = useState(0);
  const [absent, setAbsent] = useState<string | null>(null);

  const post = useCallback((message: ToPreview) => {
    if (isConnected.current) send(frame.current?.contentWindow, message);
  }, []);

  const latest = useRef({ preview, scale, anchor, onMessage });
  useLayoutEffect(() => {
    latest.current = { preview, scale, anchor, onMessage };
  });

  useEffect(() => {
    const stop = listen<FromPreview>(
      () => frame.current?.contentWindow,
      (message) => {
        const now = latest.current;
        if (message.type === "hello") {
          isConnected.current = true;
          setLoading("wait");
          post({ type: "state", state: { ...now.preview, scale: now.scale } });
        } else if (message.type === "ready") {
          if (!now.preview.selected) post({ type: "visit", anchor: now.anchor });
          setLoading("done");
        } else if (message.type === "absent") {
          setAbsent(message.path);
        } else {
          now.onMessage(kind, message);
        }
      },
    );
    connect(kind, post);
    return () => {
      stop();
      connect(kind, null);
      isConnected.current = false;
    };
  }, [kind, connect, post]);

  // Cada parte vai só quando muda: a cada letra digitada segue apenas o texto
  useEffect(() => post({ type: "state", state: { values } }), [post, values]);
  useEffect(
    () => post({ type: "state", state: { editable, released, mode, hints } }),
    [post, editable, released, mode, hints],
  );
  useEffect(() => {
    setAbsent(null);
    post({ type: "state", state: { selected } });
  }, [post, selected]);
  useEffect(() => post({ type: "state", state: { hovered } }), [post, hovered]);
  useEffect(() => post({ type: "state", state: { scale } }), [post, scale]);

  useEffect(() => {
    if (loading !== "wait") return;
    const timer = window.setTimeout(() => setLoading("slow"), SLOW_MS);
    return () => window.clearTimeout(timer);
  }, [loading, attempt]);

  const retry = () => {
    isConnected.current = false;
    setLoading("wait");
    setAttempt((current) => current + 1);
  };

  return (
    <figure
      className="rv-painel-device"
      data-kind={kind}
      data-hidden={hidden || undefined}
      inert={hidden}
      style={{ width: width * scale, "--rvp-scale": scale } as React.CSSProperties}
    >
      <div className="rv-painel-device__screen" style={{ height: height * scale }}>
        <iframe
          key={attempt}
          ref={frame}
          src={`/painel/previa/${page}`}
          title={`Prévia ${onDevice}`}
          // Pelo teclado e no leitor de tela, os itens são escolhidos na lista ao lado
          tabIndex={-1}
          style={{ width, height, transform: `scale(${scale})` }}
        />
        {loading === "done" ? null : (
          <div className="rv-painel-device__wait" role="status">
            {loading === "wait" ? (
              "Abrindo o site..."
            ) : (
              <>
                <p>A prévia está demorando. Você já pode alterar pela lista.</p>
                <PainelButton look="secondary" onClick={retry}>
                  Tentar de novo
                </PainelButton>
              </>
            )}
          </div>
        )}
      </div>
      <figcaption>
        {label}
        {absent && absent === selected?.path ? (
          <strong role="status">Este item não aparece {onDevice}.</strong>
        ) : null}
      </figcaption>
    </figure>
  );
}
