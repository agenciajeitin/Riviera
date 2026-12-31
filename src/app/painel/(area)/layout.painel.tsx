import { DraftProvider } from "@/components/painel/DraftProvider";
import { PainelShell } from "@/components/painel/PainelShell";
import { requireAccount } from "@/lib/painel/auth";

export default async function AreaLayout({ children }: { children: React.ReactNode }) {
  const account = await requireAccount();
  return (
    <DraftProvider>
      <PainelShell name={account.name} isAdmin={account.role === "admin"}>
        {children}
      </PainelShell>
    </DraftProvider>
  );
}
