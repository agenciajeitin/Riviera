import { redirect } from "next/navigation";
import { signOut } from "@/app/painel/actions";
import { OwnPasswordForm } from "@/components/painel/AccessForms";
import { getCurrentAccount } from "@/lib/painel/auth";

/** Primeiro acesso, ou senha redefinida: nada mais do painel abre antes de criar a própria senha */
export default async function OwnPasswordPage() {
  const account = await getCurrentAccount();
  if (!account) redirect("/painel/entrar");
  if (!account.mustChangePassword) redirect("/painel");

  return (
    <>
      <h1>Crie a sua senha</h1>
      <p>Olá, {account.name}. A senha que você recebeu é provisória. Escolha uma só sua.</p>
      <OwnPasswordForm username={account.username} />
      <form action={signOut}>
        <button type="submit" className="rv-painel-quiet">
          Entrar com outra conta
        </button>
      </form>
    </>
  );
}
