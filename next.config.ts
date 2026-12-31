import path from "node:path";
import type { NextConfig } from "next";

const isStaticExport = process.env.STATIC_EXPORT === "true";

const nextConfig: NextConfig = {
  ...(isStaticExport ? { output: "export" } : {}),
  // Os arquivos .painel.tsx e .painel.ts são as rotas do painel de alteração (/painel).
  // Elas precisam de um servidor, então a exportação em HTML não as enxerga.
  pageExtensions: isStaticExport ? ["tsx", "ts"] : ["painel.tsx", "painel.ts", "tsx", "ts"],
  // Contas e alterações do painel ficam fora do pacote gerado no build
  outputFileTracingExcludes: { "*": [".dados/**"] },
  // Fotos enviadas pelo painel (o limite padrão é 1 MB)
  experimental: { serverActions: { bodySizeLimit: "4mb" } },
  trailingSlash: false,
  outputFileTracingRoot: path.join(__dirname),
  images: isStaticExport
    ? { unoptimized: true }
    : {
        formats: ["image/avif", "image/webp"],
      },
  ...(isStaticExport
    ? {}
    : {
        async headers() {
          return [
            {
              source: "/(.*)",
              headers: [
                { key: "X-Content-Type-Options", value: "nosniff" },
                { key: "X-Frame-Options", value: "DENY" },
                {
                  key: "Referrer-Policy",
                  value: "strict-origin-when-cross-origin",
                },
                {
                  key: "Permissions-Policy",
                  value: "camera=(), microphone=(), geolocation=()",
                },
              ],
            },
            {
              // A prévia do painel é o site aberto em um quadro, só dentro do próprio painel
              source: "/painel/previa/:pagina",
              headers: [{ key: "X-Frame-Options", value: "SAMEORIGIN" }],
            },
          ];
        },
      }),
  devIndicators: false,
  reactStrictMode: true,
};

export default nextConfig;
