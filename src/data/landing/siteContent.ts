/* ============================================================
   RIVIERA BEAUTY (SYDNEY): CONTEÚDO EDITÁVEL DO SITE
   Valor padrão de tudo que o painel (/painel) consegue alterar.
   O painel guarda só o que mudou; o restante continua vindo daqui
   e dos arquivos de dados. A lista de campos do painel fica em
   src/data/painel/editableFields.ts.
   ============================================================ */

import { FRESHA_ALL_SERVICES_URL } from "./freshaLinks";
import { GALLERY_COLUMNS, GALLERY_COPY } from "./rivieraGallery";
import { GOOGLE_REVIEWS_SUMMARY } from "./rivieraReviews";
import { RIVIERA_SPECIALISTS } from "./rivieraTeam";

export interface SitePhoto {
  src: string;
  alt: string;
}

export interface SiteStackCard {
  eyebrow: string;
  summary: string;
  photo: SitePhoto;
}

export interface SiteSpecialist {
  name: string;
  role: string;
  headline: string;
  tags: string[];
  photo: SitePhoto;
  instagramUrl: string;
}

export interface SiteLink {
  label: string;
  /** Endereço completo, tel:, mailto: ou uma página do próprio site ("/") */
  url: string;
}

export interface SiteContent {
  header: { cta: string };
  hero: { title: string[]; subtitle: string[]; scroll: string; cards: SiteStackCard[] };
  about: {
    intro: string[];
    badge: string;
    welcome: string[];
    storyTitle: string[];
    story: string[];
  };
  services: { title: string[]; cta: string; fresha: string; cards: SiteStackCard[] };
  team: { title: string[]; hint: string; people: SiteSpecialist[] };
  gallery: {
    word: string;
    caption: string;
    open: string;
    close: string;
    /** Coluna a coluna, de cima para baixo, na ordem de GALLERY_COLUMNS */
    photos: SitePhoto[];
  };
  reviews: {
    /** O logo do Google entra entre as duas partes */
    eyebrow: string[];
    headline: string[];
    rating: string;
    total: string;
    cta: string;
  };
  /** Página que abre pela bio do Instagram (/links) */
  links: {
    photo: SitePhoto;
    name: string;
    bio: string;
    /** O primeiro aparece em destaque */
    items: SiteLink[];
    visitTitle: string;
    /** O mapa e a rota são montados com este endereço */
    address: string[];
    directions: string;
  };
}

export const DEFAULT_SITE_CONTENT: SiteContent = {
  header: { cta: "Book Appointment" },
  hero: {
    title: ["Wake up with", "straight hair,", "ready for everyday", "life in Sydney."],
    subtitle: [
      "Personalised Nanoplastia and smoothing treatments built",
      "for Sydney's coastal humidity and full calendars.",
    ],
    scroll: "Scroll to discover",
    cards: [
      {
        eyebrow: "NANOPLASTIA",
        summary: "Organic smoothing for 100% straight, frizz-free hair even air-dried.",
        photo: { src: "/img/edited-4-1-1-a9598d.png", alt: "Nanoplastia smoothing ritual" },
      },
      {
        eyebrow: "HUMIDITY SHIELD",
        summary: "Custom formulas built to hold sleekness through Sydney's coastal air.",
        photo: {
          src: "/img/cosmetic-oil-transparent-bottle-with-stone-2-1-a9599a.png",
          alt: "Botanical smoothing serum",
        },
      },
      {
        eyebrow: "EFFORTLESS ROUTINE",
        summary: "Wash, dry naturally, and step out with glossy, salon-smooth hair.",
        photo: {
          src: "/img/woman-getting-back-massage-from-masseur-1-1-1-a95998.png",
          alt: "Riviera Beauty wellness experience",
        },
      },
    ],
  },
  about: {
    intro: ["More than seven years", "of experience", "specialising in hair", "transformations."],
    badge: "Top 5 Salons in Australia",
    welcome: ["Welcome to", "Riviera Beauty"],
    storyTitle: ["Crafted with", "genuine care", "every visit."],
    story: [
      "What began in a small home garage has grown into one of Sydney's leading destinations for Nanoplasty and professional hair-smoothing treatments, today, our highly trained team is known for delivering personalised care, premium Brazilian treatments and consistently beautiful results. We are proud to offer our exclusive 100% straight result guarantee for Nanoplasty.",
      "With more than 450 five-star Google reviews and recognition among Australia's Top 5 salons, our reputation has been built on trust, expertise and genuine care for every client who walks through our doors.",
      "At Riviera Beauty, we don't simply straighten hair. We help women save time, feel confident and fall in love with their hair again.",
    ],
  },
  services: {
    title: ["Wash, dry naturally", "and walk out the door."],
    cta: "Discover Your Treatment",
    fresha: "Open Fresha",
    cards: [
      {
        eyebrow: "GROUP BOOKING",
        summary: "Book treatments together with friends or family in one session.",
        photo: {
          src: "/img/edited-4-1-1-a9598d.png",
          alt: "Group booking treatments at Riviera Beauty",
        },
      },
      {
        eyebrow: "GIFT CARD",
        summary: "Give a Riviera Beauty ritual with instant digital delivery.",
        photo: {
          src: "/img/cosmetic-oil-transparent-bottle-with-stone-2-1-a9599a.png",
          alt: "Riviera Beauty digital gift card",
        },
      },
    ],
  },
  team: {
    title: ["Meet our", "Specialists"],
    hint: "Scroll to meet the team",
    people: RIVIERA_SPECIALISTS.map(({ name, role, headline, tags, photo, instagramUrl }) => ({
      name,
      role,
      headline,
      tags,
      photo: { src: photo, alt: name },
      instagramUrl,
    })),
  },
  gallery: { ...GALLERY_COPY, photos: GALLERY_COLUMNS.flat() },
  reviews: {
    eyebrow: GOOGLE_REVIEWS_SUMMARY.eyebrow,
    headline: [...GOOGLE_REVIEWS_SUMMARY.headlineLines],
    rating: GOOGLE_REVIEWS_SUMMARY.rating,
    total: GOOGLE_REVIEWS_SUMMARY.totalCount,
    cta: "Read all reviews on Google",
  },
  links: {
    photo: { src: "/img/team/roberta.jpg", alt: "Roberta Castro" },
    name: "Roberta Castro",
    bio: "Founder of Riviera Beauty. Nanoplastia and hair smoothing in Sydney.",
    items: [
      { label: "Book your appointment", url: FRESHA_ALL_SERVICES_URL },
      { label: "Message us on WhatsApp", url: "https://wa.me/61498575777" },
      { label: "Visit our website", url: "/" },
      { label: "Read our Google reviews", url: GOOGLE_REVIEWS_SUMMARY.googleUrl },
      { label: "Follow us on TikTok", url: "https://www.tiktok.com/@rivierabeautyaustralia" },
      { label: "Follow us on Facebook", url: "https://www.facebook.com/rivierabeauty.au" },
    ],
    visitTitle: "Visit the salon",
    address: ["633 Princes Highway", "Rockdale NSW 2216"],
    directions: "Get directions",
  },
};

/** Alterações feitas no painel: caminho do campo (ex.: "hero.title") e o novo valor */
export type SiteOverrides = Record<string, unknown>;

type Node = Record<string, unknown>;

/** Lê um caminho do conteúdo, ex.: "team.people.0.name" */
export function readPath(content: SiteContent, path: string): unknown {
  return path
    .split(".")
    .reduce<unknown>(
      (node, key) =>
        node !== null && typeof node === "object" && Object.hasOwn(node, key)
          ? (node as Node)[key]
          : undefined,
      content,
    );
}

/** Conteúdo final do site: o padrão com as alterações do painel por cima */
export function applyOverrides(overrides: SiteOverrides): SiteContent {
  const paths = Object.keys(overrides);
  if (paths.length === 0) return DEFAULT_SITE_CONTENT;

  const content = structuredClone(DEFAULT_SITE_CONTENT);
  for (const path of paths) {
    // Só troca o que já existe no padrão
    if (readPath(content, path) === undefined) continue;
    const cut = path.lastIndexOf(".");
    const parent = readPath(content, path.slice(0, cut)) as Node;
    parent[path.slice(cut + 1)] = overrides[path];
  }
  return content;
}
