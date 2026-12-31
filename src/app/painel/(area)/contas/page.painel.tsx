import { AccountsManager } from "@/components/painel/AccountsManager";
import { requireAdmin } from "@/lib/painel/auth";
import { readDoc } from "@/lib/painel/store";

export default async function AccountsPage() {
  const admin = await requireAdmin();
  const accounts = await readDoc("accounts");
  return (
    <AccountsManager
      // Só o que a tela mostra: a senha guardada nunca sai do servidor
      accounts={accounts.map((account) => ({
        id: account.id,
        name: account.name,
        username: account.username,
        isAdmin: account.role === "admin",
        isSelf: account.id === admin.id,
        mustChangePassword: account.mustChangePassword,
        lastLoginAt: account.lastLoginAt,
      }))}
    />
  );
}
