import { redirect } from "next/navigation";
import { FirstAdminForm } from "@/components/painel/AccessForms";
import { hasAdmin, hasSetupKey, needsSetupKey } from "@/lib/painel/auth";
import { isStoreReady } from "@/lib/painel/store";

/** Abre só enquanto não existe nenhum administrador */
export default async function FirstAdminPage() {
  if (!(await isStoreReady()) || (await hasAdmin())) redirect("/painel/entrar");

  if (needsSetupKey() && !hasSetupKey()) {
    return (
      <>
        <h1>Falta uma configuração</h1>
        <p>
          Para criar o primeiro administrador, defina a variável <code>PAINEL_CHAVE</code> no servidor
          e volte aqui com essa chave.
        </p>
      </>
    );
  }

  return (
    <>
      <h1>Criar o administrador</h1>
      <p>
        Esta conta altera tudo no site, escolhe o que a cliente pode mudar e cria as outras contas.
      </p>
      <FirstAdminForm askKey={needsSetupKey()} />
    </>
  );
}
