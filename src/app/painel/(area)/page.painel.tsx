import { VisualEditor } from "@/components/painel/VisualEditor";
import { requireAccount } from "@/lib/painel/auth";
import { editorSections, getContent } from "@/lib/painel/content";

interface EditorPageProps {
  searchParams: Promise<{ secao?: string | string[] }>;
}

export default async function EditorPage({ searchParams }: EditorPageProps) {
  const [account, content, { secao }] = await Promise.all([
    requireAccount(),
    getContent(),
    searchParams,
  ]);
  const sections = editorSections(account, content);
  const first = sections.find(({ id }) => id === secao) ?? sections[0];

  if (!first) {
    return (
      <header className="rv-painel-head">
        <div>
          <h1>Nada liberado por enquanto</h1>
          <p>
            Quando o administrador liberar algum item do site para você alterar, ele aparece aqui.
          </p>
        </div>
      </header>
    );
  }
  return (
    <VisualEditor
      sections={sections}
      isAdmin={account.role === "admin"}
      startAt={first.anchor}
    />
  );
}
