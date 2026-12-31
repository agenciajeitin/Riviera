import { UploadResult, uploadPhoto } from "@/app/painel/actions";

const MAX_SIDE = 1600;
const SMALL_SIDE = 600;

const toBlob = (canvas: HTMLCanvasElement, type: string, quality: number) =>
  new Promise<Blob | null>((resolve) => canvas.toBlob(resolve, type, quality));

/** Reduz a foto no próprio navegador: vai mais rápido e o site continua leve */
async function shrink(file: File): Promise<{ blob: Blob; small: boolean } | null> {
  const url = URL.createObjectURL(file);
  try {
    const image = new Image();
    image.src = url;
    await image.decode();
    const { naturalWidth: width, naturalHeight: height } = image;
    if (!width || !height) return null;

    const scale = Math.min(1, MAX_SIDE / Math.max(width, height));
    const canvas = document.createElement("canvas");
    canvas.width = Math.round(width * scale);
    canvas.height = Math.round(height * scale);
    const context = canvas.getContext("2d");
    if (!context) return null;
    context.imageSmoothingQuality = "high";
    context.drawImage(image, 0, 0, canvas.width, canvas.height);

    let blob = await toBlob(canvas, "image/webp", 0.84);
    if (blob?.type !== "image/webp") {
      // Navegador que não gera WebP: vai em JPEG, com fundo branco onde era transparente
      context.globalCompositeOperation = "destination-over";
      context.fillStyle = "#ffffff";
      context.fillRect(0, 0, canvas.width, canvas.height);
      blob = await toBlob(canvas, "image/jpeg", 0.86);
    }
    return blob && { blob, small: Math.min(width, height) < SMALL_SIDE };
  } catch {
    return null;
  } finally {
    URL.revokeObjectURL(url);
  }
}

/** Espera a foto nova carregar: a troca acontece de uma vez, sem piscar a antiga */
async function preload(src: string): Promise<void> {
  const image = new Image();
  image.src = src;
  await image.decode().catch(() => {});
}

export async function sendPhoto(
  path: string,
  file: File,
): Promise<UploadResult & { small?: boolean }> {
  const photo = await shrink(file);
  if (!photo) return { error: "Esse arquivo não abriu como foto. Use JPG, PNG ou WebP." };
  const form = new FormData();
  form.set("photo", photo.blob, "foto");
  try {
    const result = await uploadPhoto(path, form);
    if (result.src) await preload(result.src);
    return { ...result, small: photo.small };
  } catch {
    return { error: "A foto não chegou. Confira a internet e tente de novo." };
  }
}
