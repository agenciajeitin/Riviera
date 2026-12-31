import { redirect } from "next/navigation";
import { SignInForm } from "@/components/painel/AccessForms";
import { getCurrentAccount, hasAdmin } from "@/lib/painel/auth";
import { isStoreReady } from "@/lib/painel/store";

export default async function SignInPage() {
  if (!(await isStoreReady())) {
    return (
      <>
        <h1>Falta uma configuração</h1>
        <p>
          O painel ainda não tem onde guardar os dados neste servidor. Defina a variável{" "}
          <code>PAINEL_DADOS_DIR</code> com uma pasta que continue existindo entre um deploy e outro. O
          site segue no ar normalmente.
        </p>
      </>
    );
  }
  if (await getCurrentAccount()) redirect("/painel");
  if (!(await hasAdmin())) redirect("/painel/comecar");

  return (
    <>
      <h1>Painel da Riviera</h1>
      <p>Entre com o usuário e a senha que você recebeu.</p>
      <SignInForm />
    </>
  );
}
