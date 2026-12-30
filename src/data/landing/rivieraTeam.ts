/* ============================================================
   RIVIERA BEAUTY (SYDNEY) — PROFESSIONALS / SPECIALISTS DATA
   Dados isolados da seção de profissionais (edite nomes, cargos,
   especialidades, links e avaliações do Fresha diretamente aqui)
   ============================================================ */

import { SALON } from "./rivieraFooter";
import { FRESHA_ALL_SERVICES_URL } from "./rivieraServices";

export interface TeamFreshaReview {
  id: string;
  author: string;
  treatment: string;
  quote: string;
  rating: number;
  /** Texto relativo exibido no rodapé, como no Fresha (ex.: "5 months ago") */
  timeAgo: string;
}

export interface TeamSpecialist {
  id: string;
  indexLabel: string;
  name: string;
  shortName: string;
  role: string;
  photo: string;
  photoPosition?: string;
  heroBg: string;
  freshaUrl: string;
  /** Perfil do salão até termos o de cada especialista */
  instagramUrl: string;
  freshaRating: string;
  /** Frase curta de destaque do card (ideal: até 50 caracteres) */
  headline: string;
  /** Até 3 etiquetas curtas, para caberem em uma linha */
  tags: string[];
  reviews: TeamFreshaReview[];
}

export const TEAM_GROUP_PHOTO = "/img/team/professionals-group.webp";
/** Mesmo enquadramento da foto do grupo, só com as 3 especialistas (fundo transparente) */
export const TEAM_GROUP_CUTOUT = "/img/team/professionals-group-cutout.webp";

export const RIVIERA_SPECIALISTS: TeamSpecialist[] = [
  {
    id: "roberta-castro",
    indexLabel: "01",
    name: "Roberta Castro",
    shortName: "Roberta",
    role: "Founder & Master Specialist",
    photo: "/img/team/roberta.jpg",
    photoPosition: "50% 14%",
    heroBg: "#5e5136",
    freshaUrl: FRESHA_ALL_SERVICES_URL,
    instagramUrl: SALON.instagramUrl,
    freshaRating: "5.0",
    headline: "Organic nanoplasty, tailored to coastal humidity",
    tags: ["7+ years", "Custom diagnosis", "100% straight"],
    reviews: [
      {
        id: "rob-1",
        author: "Deanne Chapman C",
        treatment: "Touch-Up Nanoplasty (Exclusive for Riviera Beauty clients)",
        quote:
          "I love coming in to see you girls. I always leave feeling fantastic and ready for the day. Thank you all so much.",
        rating: 5,
        timeAgo: "5 months ago",
      },
      {
        id: "rob-2",
        author: "Jessica T.",
        treatment: "Nanoplasty Touch-Up",
        quote:
          "So attentive and detail-oriented from diagnosis to aftercare. Easily the best smoothing experience I have ever had.",
        rating: 5,
        timeAgo: "3 months ago",
      },
      {
        id: "rob-3",
        author: "Camila R.",
        treatment: "Coarse / Afro Nanoplasty",
        quote:
          "My hair feels healthier, softer and shinier than ever. Roberta takes her time to guarantee a flawless finish.",
        rating: 5,
        timeAgo: "2 months ago",
      },
    ],
  },
  {
    id: "specialist-2",
    indexLabel: "02",
    name: "Mariana Silva",
    shortName: "Mariana",
    role: "Senior Smoothing Specialist",
    photo: "/img/team/mariana-silva.jpg",
    photoPosition: "50% 12%",
    heroBg: "#7b6a57",
    freshaUrl: FRESHA_ALL_SERVICES_URL,
    instagramUrl: SALON.instagramUrl,
    freshaRating: "5.0",
    headline: "Glass-like shine, with softness and natural movement",
    tags: ["Keratin", "Hair Botox", "Frizz control"],
    reviews: [
      {
        id: "mar-1",
        author: "Emily W.",
        treatment: "Keratin Smoothing",
        quote:
          "Super gentle hands and explained every single step of the treatment. My morning routine dropped from 40 minutes to 5.",
        rating: 5,
        timeAgo: "4 months ago",
      },
      {
        id: "mar-2",
        author: "Hannah L.",
        treatment: "Hair Botox",
        quote:
          "Brought my bleached hair back to life with incredible gloss and zero heaviness. Warm, welcoming energy the whole visit.",
        rating: 5,
        timeAgo: "1 month ago",
      },
      {
        id: "mar-3",
        author: "Chloe D.",
        treatment: "Full Nanoplasty",
        quote:
          "Perfectionist in the best way! Every section was treated with so much care and the final result exceeded expectations.",
        rating: 5,
        timeAgo: "6 months ago",
      },
    ],
  },
  {
    id: "specialist-3",
    indexLabel: "03",
    name: "Larissa Mendes",
    shortName: "Larissa",
    role: "Nanoplasty & Hair Repair Specialist",
    photo: "/img/team/larissa-mendes.jpg",
    photoPosition: "50% 10%",
    heroBg: "#82725e",
    freshaUrl: FRESHA_ALL_SERVICES_URL,
    instagramUrl: SALON.instagramUrl,
    freshaRating: "5.0",
    headline: "Strength and mirror shine for sensitive hair",
    tags: ["Deep repair", "Marine protein", "Blonde-safe"],
    reviews: [
      {
        id: "lar-1",
        author: "Olivia K.",
        treatment: "Deep Recovery Ritual",
        quote:
          "My hair was dry from years of colouring and now feels like silk. She knew exactly which formula my strands needed.",
        rating: 5,
        timeAgo: "3 weeks ago",
      },
      {
        id: "lar-2",
        author: "Bianca P.",
        treatment: "Nanoplasty & Trim",
        quote:
          "So calm, patient and thorough. Four months later my hair is still effortlessly sleek every time I step out of the shower.",
        rating: 5,
        timeAgo: "2 months ago",
      },
      {
        id: "lar-3",
        author: "Natalie G.",
        treatment: "Frizz Control",
        quote:
          "Left feeling confident and genuinely cared for. The whole team makes Riviera Beauty feel like a peaceful retreat.",
        rating: 5,
        timeAgo: "5 months ago",
      },
    ],
  },
];
