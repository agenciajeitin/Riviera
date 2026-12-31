"use client";

import React, { useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { ArrowUpRight, Menu, X } from "lucide-react";
import { signOut } from "@/app/painel/actions";
import { RivieraLogoSvg } from "@/components/landing/ui/RivieraLogoSvg";
import { useDraft } from "./DraftProvider";

interface PainelShellProps {
  name: string;
  isAdmin: boolean;
  children: React.ReactNode;
}

export function PainelShell({ name, isAdmin, children }: PainelShellProps) {
  const pathname = usePathname();
  const { entries } = useDraft();
  const [open, setOpen] = useState(false);
  const hasDraft = entries.size > 0;

  const link = (href: string) => ({
    href,
    "aria-current": pathname === href ? ("page" as const) : undefined,
    onClick: () => setOpen(false),
  });

  const confirmSignOut = (event: React.FormEvent) => {
    if (!hasDraft) return;
    if (!window.confirm("Há alterações que ainda não foram publicadas. Sair mesmo assim?")) {
      event.preventDefault();
    }
  };

  return (
    <>
      <a href="#conteudo" className="rv-painel-skip">
        Ir para o conteúdo
      </a>

      <header className="rv-painel-bar" data-open={open || undefined}>
        <Link href="/painel" className="rv-painel-bar__logo" aria-label="Painel da Riviera Beauty">
          <RivieraLogoSvg />
        </Link>
        <button
          type="button"
          className="rv-painel-bar__toggle"
          aria-expanded={open}
          aria-controls="menu-painel"
          onClick={() => setOpen((current) => !current)}
        >
          {open ? <X size={16} aria-hidden="true" /> : <Menu size={16} aria-hidden="true" />}
          {open ? "Fechar" : "Menu"}
        </button>

        <nav id="menu-painel" className="rv-painel-bar__menu" aria-label="Painel">
          <Link {...link("/painel")}>
            Editar o site
            {hasDraft && pathname !== "/painel" ? (
              <span className="rv-painel-dot" title="Alterações para publicar">
                <span className="sr-only">(alterações para publicar)</span>
              </span>
            ) : null}
          </Link>
          {isAdmin ? <Link {...link("/painel/contas")}>Contas</Link> : null}
          <Link {...link("/painel/senha")}>Minha senha</Link>
          <a href="/" target="_blank">
            Ver o site
            <ArrowUpRight size={14} aria-hidden="true" />
          </a>
          <p>
            {name}
            <span>{isAdmin ? "Administrador" : "Cliente"}</span>
          </p>
          <form action={signOut} onSubmit={confirmSignOut}>
            <button type="submit">Sair</button>
          </form>
        </nav>
      </header>

      <main id="conteudo" className="rv-painel-main" tabIndex={-1}>
        {children}
      </main>
    </>
  );
}
