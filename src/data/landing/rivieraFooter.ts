/* ============================================================
   RIVIERA BEAUTY (SYDNEY): FOOTER DATA
   Endereço, telefone, horários e redes conforme o perfil do salão no Fresha.
   ============================================================ */

import { FRESHA_ALL_SERVICES_URL } from "./freshaLinks";

export const SALON_TIMEZONE = "Australia/Sydney";

/** Horário por dia da semana (0 = domingo), em minutos desde a meia-noite. null = fechado */
export const OPENING_HOURS: ({ open: number; close: number } | null)[] = [
  null,
  null,
  { open: 570, close: 1140 },
  { open: 570, close: 1140 },
  { open: 570, close: 1140 },
  { open: 570, close: 1140 },
  { open: 510, close: 1020 },
];

/** days: dias da semana de cada linha (0 = domingo), para destacar a de hoje */
export const HOURS_LABELS = [
  { label: "Tuesday to Friday", time: "9:30 am to 7 pm", days: [2, 3, 4, 5] },
  { label: "Saturday", time: "8:30 am to 5 pm", days: [6] },
  { label: "Sunday and Monday", time: "Closed", days: [0, 1] },
];

export const SALON = {
  addressLines: ["633 Princes Highway", "Rockdale NSW 2216"],
  mapsUrl:
    "https://www.google.com/maps/search/?api=1&query=Riviera+Beauty+633+Princes+Highway+Rockdale+NSW+2216",
  phoneLabel: "+61 498 575 777",
  phoneHref: "tel:+61498575777",
  instagramUrl: "https://www.instagram.com/rivierabeautyaustralia/",
};

export type SocialId = "instagram" | "facebook" | "tiktok" | "fresha" | "whatsapp";

export const SOCIAL_LINKS: { id: SocialId; label: string; href: string }[] = [
  { id: "instagram", label: "Instagram", href: SALON.instagramUrl },
  { id: "facebook", label: "Facebook", href: "https://www.facebook.com/rivierabeauty.au" },
  { id: "tiktok", label: "TikTok", href: "https://www.tiktok.com/@rivierabeautyaustralia" },
  { id: "fresha", label: "Fresha", href: FRESHA_ALL_SERVICES_URL },
  // Mesmo número do telefone do salão
  { id: "whatsapp", label: "WhatsApp", href: "https://wa.me/61498575777" },
];

/** Conteúdo editável do banner: para trocar foto, texto ou botão, basta mudar aqui */
export interface FooterBanner {
  image: string;
  /** Ponto da foto que fica sempre visível no recorte (CSS object-position) */
  imagePosition: string;
  imagePositionMobile: string;
  /** Use \n para escolher onde a linha quebra */
  title: string;
  ctaLabel: string;
  ctaHref: string;
}

export const FOOTER_BANNER: FooterBanner = {
  image: "/img/footer-banner.webp",
  imagePosition: "50% 40%",
  imagePositionMobile: "34% 40%",
  title: "Fall in love with\nyour hair again",
  ctaLabel: "Book Appointment",
  ctaHref: FRESHA_ALL_SERVICES_URL,
};
