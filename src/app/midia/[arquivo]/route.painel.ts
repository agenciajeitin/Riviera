import { MEDIA_FILE } from "@/lib/painel/fieldValues";
import { readMedia } from "@/lib/painel/store";

const TYPES: Record<string, string> = { webp: "image/webp", jpg: "image/jpeg", png: "image/png" };

/** Fotos enviadas pelo painel. O nome vem do conteúdo, então o navegador pode guardar para sempre */
export async function GET(_: Request, { params }: { params: Promise<{ arquivo: string }> }) {
  const { arquivo } = await params;
  const bytes = MEDIA_FILE.test(arquivo) ? await readMedia(arquivo) : null;
  if (!bytes) return new Response("Foto não encontrada", { status: 404 });
  return new Response(bytes, {
    headers: {
      "Content-Type": TYPES[arquivo.split(".")[1]],
      "Cache-Control": "public, max-age=31536000, immutable",
    },
  });
}
