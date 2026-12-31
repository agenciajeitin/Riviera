import { ChangePasswordForm } from "@/components/painel/AccessForms";
import { requireAccount } from "@/lib/painel/auth";

export default async function PasswordPage() {
  const account = await requireAccount();
  return (
    <>
      <header className="rv-painel-head">
        <div>
          <h1>Minha senha</h1>
          <p>
            Usuário: <strong>{account.username}</strong>
          </p>
        </div>
      </header>
      <ChangePasswordForm username={account.username} />
    </>
  );
}
