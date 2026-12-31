"use client";

import { useEffect } from "react";
import { PainelButton } from "@/components/painel/ui";

interface PainelErrorProps {
  error: Error;
  reset: () => void;
}

export default function PainelError({ error, reset }: PainelErrorProps) {
  useEffect(() => console.error(error), [error]);
  return (
    <main className="rv-painel-main">
      <header className="rv-painel-head">
        <div>
          <h1>O painel não abriu</h1>
          <p>O site continua no ar. Tente de novo; se repetir, avise quem cuida do site.</p>
        </div>
      </header>
      <PainelButton onClick={reset}>Tentar de novo</PainelButton>
    </main>
  );
}
