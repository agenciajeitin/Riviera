/* ============================================================
   RIVIERA BEAUTY (SYDNEY) — REAL GOOGLE REVIEWS DATA
   Place ID oficial: ChIJUbMNuaWxEmsRibuBAEud3So
   Apenas avaliações 5 estrelas de perfis com foto real no Google,
   com título contextual baseado no assunto de cada comentário.
   ============================================================ */

export interface GoogleReviewItem {
  id: string;
  author: string;
  avatarUrl: string;
  avatarBg?: string;
  rating: 5;
  /** Título curto contextual baseado no que o comentário fala (tratamento, equipe, salão) */
  topic: string;
  quote: string;
  /** Slot visual na composição flutuante (1..8) */
  slot: 1 | 2 | 3 | 4 | 5 | 6 | 7 | 8;
}

export const RIVIERA_GOOGLE_PLACE_ID = "ChIJUbMNuaWxEmsRibuBAEud3So";

export const GOOGLE_REVIEWS_SUMMARY = {
  rating: "5.0",
  totalCount: "457+",
  /** O logo do Google entra entre as duas partes */
  eyebrow: ["Riviera Beauty’s", "Reviews"],
  headlineLines: ["What our clients", "say about us..."] as const,
  googleUrl: "https://maps.google.com/?cid=3088797864902638473",
};

/** Infere automaticamente o assunto curto (tratamento, equipe ou espaço) a partir do comentário */
export function inferReviewTopic(text: string): string {
  const t = text.toLowerCase();
  if (t.includes("botox")) return "Hair Botox";
  if (t.includes("keratin")) return "Brazilian Keratin";
  if (t.includes("recovery") || t.includes("repair") || t.includes("damaged")) {
    return "Hair Recovery";
  }
  if (t.includes("extension") || t.includes("tape")) return "Tape Extensions";
  if (t.includes("nano") && t.includes("frizz")) return "Frizz-Free Nanoplasty";
  if (t.includes("nano")) return "Nanoplasty";
  if (t.includes("roberta") || t.includes("jessica")) return "Roberta & Team";
  if (t.includes("salon") || t.includes("place") || t.includes("home") || t.includes("tea")) {
    return "Salon & Hospitality";
  }
  if (t.includes("staff") || t.includes("girls") || t.includes("team")) {
    return "Team & Service";
  }
  return "Client Experience";
}

/** 8 avaliações reais 5 estrelas de clientes da Riviera com foto real de perfil no Google */
export const RIVIERA_GOOGLE_REVIEWS: GoogleReviewItem[] = [
  {
    id: "g-rev-84",
    author: "Thais Silva",
    avatarUrl:
      "https://lh3.googleusercontent.com/a-/ALV-UjWiF2wpb1OLyafuwKE9GEYdGcBSUERSzVrrIZI0juM-QBS_Q5c=s128-c0x00000000-cc-rp-mo",
    avatarBg: "#1a73e8",
    rating: 5,
    topic: "Nanoplasty",
    quote:
      "I highly recommend the Nanoplasty treatment. This is my second time and I’m very happy with the result, also the staff is amazing!!! Thank you so much 🩵",
    slot: 1,
  },
  {
    id: "g-rev-80",
    author: "Frederique Christine",
    avatarUrl:
      "https://lh3.googleusercontent.com/a-/ALV-UjXySr3xBAVXf6FF-bPciOAqinIlDF9eCfRLZU8PSp2D-SZoqKE=s128-c0x00000000-cc-rp-mo",
    avatarBg: "#188038",
    rating: 5,
    topic: "Hair Botox",
    quote:
      "Just had a hair botox treatment here and I am absolutely in love with the results! My hair is incredibly shiny and feels so much stronger. The service was fantastic, and they even brought out little treats like tea, coffee, and biscuits. Highly recommend!",
    slot: 2,
  },
  {
    id: "g-rev-76",
    author: "Leah Rigon",
    avatarUrl:
      "https://lh3.googleusercontent.com/a-/ALV-UjXExrLjEuDsew5uWQdvatvFV09XuC5vyaov6CEldx-6_fOsZEU=s128-c0x00000000-cc-rp-mo",
    avatarBg: "#d93025",
    rating: 5,
    topic: "Signature Nanoplasty",
    quote:
      "The best nanoplasty in Sydney. If you have had your hair done in Brazil, this is the next best thing. All the girls are welcoming and it’s a great experience. The only place I get my hair done now.",
    slot: 3,
  },
  {
    id: "g-rev-65",
    author: "Michelle Ann Perez",
    avatarUrl:
      "https://lh3.googleusercontent.com/a-/ALV-UjVLJxwm_CEy3ADMU7UCKZYKPInswgBEJx6g95CeREpfiepKQk-_=s128-c0x00000000-cc-rp-mo",
    avatarBg: "#9334e6",
    rating: 5,
    topic: "Roberta & Team",
    quote:
      "Staffs are very accommodating and welcoming. They are very careful and professional as well. They answered all my questions. Thank you to Ms Roberta and team.",
    slot: 4,
  },
  {
    id: "g-rev-63",
    author: "Maiara Teixeira",
    avatarUrl:
      "https://lh3.googleusercontent.com/a-/ALV-UjWVC8zyuojFjNihFMBA3MBWZqwmc5y67g3Jm8F5ObjCYa0hj-eg6w=s128-c0x00000000-cc-rp-mo",
    avatarBg: "#c26401",
    rating: 5,
    topic: "Full Nanoplasty",
    quote:
      "I discovered Riviera Beauty through some friends, and I absolutely loved my experience! My hair is SUPER hard to deal with but the Nanoplasty treatment worked so well. It straightened my hair beautifully and left it all shiny. Plus, the girls there are so sweet!",
    slot: 5,
  },
  {
    id: "g-rev-62",
    author: "Reanah Samarasinha",
    avatarUrl:
      "https://lh3.googleusercontent.com/a-/ALV-UjUDFyrDfxgJY2btjvw0c39nSImln02WkRIcPYx_RM1RlhwLvmK2=s128-c0x00000000-cc-rp-mo",
    avatarBg: "#007b83",
    rating: 5,
    topic: "Brazilian Keratin",
    quote:
      "Amazing, friendly and excellent service. The treatment is the only Keratin treatment that I will ever get and it does not damage my hair but leaves it amazingly tame for months and months.",
    slot: 6,
  },
  {
    id: "g-rev-60",
    author: "Prava Sen",
    avatarUrl:
      "https://lh3.googleusercontent.com/a-/ALV-UjW5i9tljrDJPhqegPpQIIIoAfhTOYHZqM41KQz4AKwR9zPcHTqC=s128-c0x00000000-cc-rp-mo",
    avatarBg: "#c5221f",
    rating: 5,
    topic: "Frizz-Free Nanoplasty",
    quote:
      "I did Nanoplasty treatment for my very very frizzy hair. They did a very good job. Very professional service yet very friendly. I loved my hair after first wash. Superb ❤️",
    slot: 7,
  },
  {
    id: "g-rev-83",
    author: "Karen Arias Sánchez",
    avatarUrl:
      "https://lh3.googleusercontent.com/a-/ALV-UjUneFNWcr9G__UaRzs8ZYCybQKPO0e81APSAAQTv3zUIX0yRPUD7g=s128-c0x00000000-cc-rp-mo-ba2",
    avatarBg: "#3f51b5",
    rating: 5,
    topic: "Salon & Hospitality",
    quote:
      "My experience was wonderful. Besides the amazing results on my hair, the products didn’t have a strong smell and didn’t irritate my scalp. The warm and kind treatment from both the staff and the owner was exceptional. They made me feel right at home.",
    slot: 8,
  },
];
