/* ============================================================
   RIVIERA BEAUTY (SYDNEY) — COMPLETE FRESHA SERVICE CATALOG
   & STEP-BY-STEP CONSULTATION MATCHING ENGINE
   All 31 unique services mapped to live Fresha offerItemId / offerItems
   ============================================================ */

import {
  FRESHA_PID,
  FRESHA_VENUE_SLUG,
  FRESHA_ALL_SERVICES_URL,
} from "./freshaLinks";

export { FRESHA_PID, FRESHA_VENUE_SLUG, FRESHA_ALL_SERVICES_URL };

/** Builds a Fresha deep-link that pre-selects the service (or exact variant when sv: is known) */
export function buildFreshaBookingUrl(
  offerItemId: string,
  variantOfferItems?: string
): string {
  if (variantOfferItems) {
    return `https://www.fresha.com/a/${FRESHA_VENUE_SLUG}/booking?offerItems=${encodeURIComponent(
      variantOfferItems
    )}&pId=${FRESHA_PID}`;
  }
  return `https://www.fresha.com/a/${FRESHA_VENUE_SLUG}/booking?offerItemId=${encodeURIComponent(
    offerItemId
  )}&pId=${FRESHA_PID}`;
}

/** Builds a Fresha deep-link that pre-selects MULTIPLE services/variants together in the Fresha cart */
export function buildFreshaMultiBookingUrl(svIds: string[]): string {
  const unique = Array.from(new Set(svIds.filter(Boolean)));
  if (unique.length === 0) return FRESHA_ALL_SERVICES_URL;
  return `https://www.fresha.com/a/${FRESHA_VENUE_SLUG}/booking?offerItems=${encodeURIComponent(
    unique.join(",")
  )}&pId=${FRESHA_PID}`;
}

export type ConsultationGoalId =
  | "straight"
  | "smooth"
  | "frizz-only"
  | "repair"
  | "styling";

export type HairTypeId = "regular-thin" | "regular-thick" | "coarse-afro";

export type HairLengthId =
  | "fringe"
  | "shoulder"
  | "shoulder-blades"
  | "mid-back"
  | "waist"
  | "lower-back"
  | "tail-bone";

export type RestrictionId =
  | "bleached-damaged"
  | "tape-extensions"
  | "high-density"
  | "want-addons";

export interface ConsultationAnswers {
  goal: ConsultationGoalId | null;
  hairType: HairTypeId | null;
  length: HairLengthId | null;
  returningNanoplasty: boolean | null;
  restrictions: RestrictionId[];
}

export interface ServiceVariantOption {
  label: string;
  length?: HairLengthId | "addon";
  thickness?: "thin" | "thick" | "any";
  duration: string;
  priceAud: number;
  isFromPrice?: boolean;
  /** Verified direct variant cart ID (sv:...) when known */
  variantOfferItems?: string;
}

export interface RivieraServiceItem {
  id: string;
  name: string;
  shortName: string;
  category: string;
  categorySlug:
    | "nanoplasty"
    | "touch-up"
    | "afro-nanoplasty"
    | "keratin"
    | "botox"
    | "frizz-control"
    | "recovery"
    | "haircut"
    | "blowdry"
    | "extensions"
    | "wash";
  offerItemId: string;
  /** Verified direct sv:... parameter for instant cart add */
  directOfferItems?: string;
  hasVariants: boolean;
  /** Real starting treatment price (excluding the $40 density add-on line) */
  startingPriceAud: number;
  durationSummary: string;
  longevity?: string;
  rating?: { score: string; count: number };
  summary: string;
  highlights: string[];
  notice?: string;
  image: string;
  hairTypes: HairTypeId[];
  keywords: string[];
  variants?: ServiceVariantOption[];
}

export interface GoalOption {
  id: ConsultationGoalId;
  eyebrow: string;
  question: string;
  title: string;
  collapsedLines: [string, string, string];
  outcome: string;
  image: string;
  imagePosition?: string;
}

export const CONSULTATION_GOALS: GoalOption[] = [
  {
    id: "straight",
    eyebrow: "100% STRAIGHT GUARANTEE",
    question: "Want 100% straight, glossy hair even when air-dried?",
    title: "Signature Nanoplasty",
    collapsedLines: ["Signature", "Nanoplasty", "Treatment"],
    outcome: "Lasts 6–8 months · Air-dry & walk out",
    image: "/img/about-founder.jpg",
    imagePosition: "62% 20%",
  },
  {
    id: "smooth",
    eyebrow: "SOFTER & LESS VOLUME",
    question: "Looking to smooth frizz and soften volume without permanent straightening?",
    title: "Brazilian Keratin & Hair Botox",
    collapsedLines: ["Brazilian", "Keratin &", "Hair Botox"],
    outcome: "Gradual natural fade · 3–4 months",
    image: "/img/showreel/flow-prompt-1.jpg",
    imagePosition: "center center",
  },
  {
    id: "frizz-only",
    eyebrow: "KEEP NATURAL TEXTURE",
    question: "Love your natural curls or waves — just want zero unwanted frizz?",
    title: "Frizz Control Treatment",
    collapsedLines: ["Frizz", "Control", "Treatment"],
    outcome: "Does not straighten · Up to 4 weeks",
    image: "/img/image-1-a9599e.png",
    imagePosition: "center 35%",
  },
  {
    id: "repair",
    eyebrow: "DEEP RECONSTRUCTION",
    question: "Is your hair dry, fragile or chemically over-processed and needing rescue?",
    title: "Extreme Recovery & Care Plan",
    collapsedLines: ["Extreme", "Recovery &", "Care Plan"],
    outcome: "Marine Protein & 3-Week restoration",
    image: "/img/image-4-a9599d.png",
    imagePosition: "center center",
  },
  {
    id: "styling",
    eyebrow: "CUT, BLOWDRY & EXTENSIONS",
    question: "Looking for a precision cut, sleek blow-dry or tape-in extension care?",
    title: "Styling & Tape Extensions",
    collapsedLines: ["Styling", "& Tape", "Extensions"],
    outcome: "Salon finish · Maintenance & removal",
    image: "/img/image-6-a9594d.png",
    imagePosition: "center center",
  },
];

export interface HairTypeOption {
  id: HairTypeId;
  label: string;
  subtitle: string;
  detail: string;
  badge: string;
}

export const HAIR_TYPE_OPTIONS: HairTypeOption[] = [
  {
    id: "regular-thin",
    label: "Fine to Medium — Thin",
    subtitle: "Lighter density & finer individual strands",
    detail: "Dries fairly quickly; prone to coastal humidity fluff or frizz.",
    badge: "3.5 – 4h smoothing",
  },
  {
    id: "regular-thick",
    label: "Medium to Thick",
    subtitle: "Fuller volume, wavy or denser strands",
    detail: "Requires thorough sectioning and richer botanical product coverage.",
    badge: "3.5 – 4h smoothing",
  },
  {
    id: "coarse-afro",
    label: "Coarse, Curly or Afro-Textured",
    subtitle: "Tightly coiled, very thick or resistant strands",
    detail: "Performed with our dedicated 4.5–6h technique. Early-day booking recommended.",
    badge: "4.5 – 6h specialist",
  },
];

export interface HairLengthOption {
  id: HairLengthId;
  label: string;
  shortLabel: string;
  hint: string;
  /** Vertical percentage marker along the SVG hair silhouette (0–100) */
  yPercent: number;
}

export const HAIR_LENGTH_OPTIONS: HairLengthOption[] = [
  {
    id: "fringe",
    label: "Fringe Only",
    shortLabel: "Fringe",
    hint: "Front bang / hairline smoothing only",
    yPercent: 21,
  },
  {
    id: "shoulder",
    label: "Shoulder Length",
    shortLabel: "Shoulder",
    hint: "Reaches the collarbone or top of shoulders",
    yPercent: 34,
  },
  {
    id: "shoulder-blades",
    label: "Shoulder Blades",
    shortLabel: "Shoulder Blades",
    hint: "Past the shoulders to upper back",
    yPercent: 46,
  },
  {
    id: "mid-back",
    label: "Mid Back",
    shortLabel: "Mid Back",
    hint: "Bra-strap / middle of the back",
    yPercent: 58,
  },
  {
    id: "waist",
    label: "Waist Length",
    shortLabel: "Waist",
    hint: "Reaches the natural waistline",
    yPercent: 71,
  },
  {
    id: "lower-back",
    label: "Lower Back",
    shortLabel: "Lower Back",
    hint: "Below waist to lower back",
    yPercent: 83,
  },
  {
    id: "tail-bone",
    label: "Tail Bone / Extra Long",
    shortLabel: "Tail Bone",
    hint: "Reaches the hip / tailbone area",
    yPercent: 93,
  },
];

export interface RestrictionOption {
  id: RestrictionId;
  label: string;
  description: string;
}

export const RESTRICTION_OPTIONS: RestrictionOption[] = [
  {
    id: "bleached-damaged",
    label: "Bleached or chemically over-processed hair",
    description:
      "We’ll include gentle restorative treatments (Extreme Recovery / Hair Botox) alongside smoothing.",
  },
  {
    id: "tape-extensions",
    label: "Currently wearing tape-in hair extensions",
    description:
      "Smoothing treatments require safe tape removal first; new extensions require an in-person colour match.",
  },
  {
    id: "high-density",
    label: "Very high density / extra heavy hair volume",
    description:
      "A transparent AU$ 40–$100 salon volume fee (or AU$ 50 on Coarse/Afro & Blowdry) may apply.",
  },
  {
    id: "want-addons",
    label: "Interested in treatment add-ons (After Wash / Trim)",
    description:
      "Unlocks exclusive pricing on Pre-Wash (AU$ 25), After Wash (AU$ 45) & Treatment Trim (AU$ 60).",
  },
];

/* ============================================================
   COMPLETE CATALOG — ALL 31 UNIQUE FRESHA SERVICES
   ============================================================ */
export const RIVIERA_SERVICES: RivieraServiceItem[] = [
  // ─── 1. NANOPLASTY (REGULAR) ───
  {
    id: "full-nanoplasty",
    name: "Full Nanoplasty Application",
    shortName: "Full Nanoplasty",
    category: "Nanoplasty Treatment",
    categorySlug: "nanoplasty",
    offerItemId: "s:24912215",
    directOfferItems: "sv:28464821",
    hasVariants: true,
    startingPriceAud: 400,
    durationSummary: "3h 30min – 4h",
    longevity: "6 – 8 months",
    rating: { score: "4.8", count: 26 },
    summary:
      "Our signature organic amino-acid & protein straightening ritual with our exclusive 100% straight result guarantee — even when air-dried.",
    highlights: [
      "100% straight result guarantee",
      "Wash, air-dry naturally & step out frizz-free",
      "Recommended for new clients or visits over 8 months ago",
    ],
    notice:
      "An additional AU$ 40–$100 fee may apply for very high hair density/volume.",
    image: "/img/about-founder.jpg",
    hairTypes: ["regular-thin", "regular-thick"],
    keywords: [
      "nanoplasty",
      "nanoplastia",
      "straight",
      "straightening",
      "alisamento",
      "full application",
      "fringe",
      "gloss",
    ],
    variants: [
      { label: "Fringe", length: "fringe", thickness: "any", duration: "1h 30min", priceAud: 135, isFromPrice: true, variantOfferItems: "sv:28464820" },
      { label: "Shoulder Length - Thin Hair", length: "shoulder", thickness: "thin", duration: "3h 30min", priceAud: 400, isFromPrice: true, variantOfferItems: "sv:28464821" },
      { label: "Shoulder Length - Thick Hair", length: "shoulder", thickness: "thick", duration: "3h 30min", priceAud: 420, isFromPrice: true, variantOfferItems: "sv:28464822" },
      { label: "Shoulder Blades - Thin Hair", length: "shoulder-blades", thickness: "thin", duration: "3h 30min", priceAud: 440, isFromPrice: true, variantOfferItems: "sv:28464823" },
      { label: "Shoulder Blades - Thick Hair", length: "shoulder-blades", thickness: "thick", duration: "4h", priceAud: 460, isFromPrice: true, variantOfferItems: "sv:28464824" },
      { label: "Mid Back - Thin Hair", length: "mid-back", thickness: "thin", duration: "4h", priceAud: 480, isFromPrice: true, variantOfferItems: "sv:28464825" },
      {
        label: "Mid Back - Thick Hair",
        length: "mid-back",
        thickness: "thick",
        duration: "4h",
        priceAud: 500,
        isFromPrice: true,
        variantOfferItems: "sv:28464826",
      },
      { label: "Waist Length - Thin Hair", length: "waist", thickness: "thin", duration: "4h", priceAud: 520, isFromPrice: true, variantOfferItems: "sv:28464827" },
      { label: "Waist Length - Thick Hair", length: "waist", thickness: "thick", duration: "4h", priceAud: 550, isFromPrice: true, variantOfferItems: "sv:28464828" },
      { label: "Lower Back - Thin Hair", length: "lower-back", thickness: "thin", duration: "4h", priceAud: 580, isFromPrice: true, variantOfferItems: "sv:28464829" },
      { label: "Lower Back - Thick Hair", length: "lower-back", thickness: "thick", duration: "4h", priceAud: 600, isFromPrice: true, variantOfferItems: "sv:28464830" },
      { label: "Tail Bone - Thin Hair", length: "tail-bone", thickness: "thin", duration: "4h", priceAud: 650, isFromPrice: true, variantOfferItems: "sv:28464831" },
      { label: "Tail Bone - Thick Hair", length: "tail-bone", thickness: "thick", duration: "4h", priceAud: 690, isFromPrice: true, variantOfferItems: "sv:28464832" },
    ],
  },

  // ─── 2. TOUCH-UP NANOPLASTY (REGULAR) ───
  {
    id: "touchup-nanoplasty",
    name: "Touch-Up Nanoplasty (Exclusive for Riviera Beauty clients)",
    shortName: "Touch-Up Nanoplasty",
    category: "Touch-Up Nanoplasty",
    categorySlug: "touch-up",
    offerItemId: "s:13104306",
    directOfferItems: "sv:15167330",
    hasVariants: true,
    startingPriceAud: 300,
    durationSummary: "3h 30min – 4h",
    longevity: "6 – 8 months",
    rating: { score: "4.9", count: 337 },
    summary:
      "Root & maintenance Nanoplasty exclusively for returning Riviera Beauty clients within 8 months of their last Nanoplasty.",
    highlights: [
      "Saves AU$ 100+ compared to a Full Application",
      "Rated 4.9★ across 337 returning client reviews",
      "Keeps regrowth sleek, glossy & humidity-proof",
    ],
    notice:
      "Existing Riviera Beauty clients only — valid within 8 months of your previous Nanoplasty. After 8 months, a Full Application is required. Extra AU$ 40–$100 may apply for high density.",
    image: "/img/about-founder.jpg",
    hairTypes: ["regular-thin", "regular-thick"],
    keywords: [
      "touch-up",
      "touch up",
      "retouch",
      "retoque",
      "nanoplasty",
      "returning",
      "maintenance",
      "fringe",
    ],
    variants: [
      { label: "Fringe", length: "fringe", thickness: "any", duration: "1h 30min", priceAud: 120, isFromPrice: true, variantOfferItems: "sv:15492806" },
      { label: "Shoulder Length - Thin Hair", length: "shoulder", thickness: "thin", duration: "3h 30min", priceAud: 300, isFromPrice: true, variantOfferItems: "sv:15167330" },
      { label: "Shoulder Length - Thick Hair", length: "shoulder", thickness: "thick", duration: "3h 30min", priceAud: 320, isFromPrice: true, variantOfferItems: "sv:15167331" },
      { label: "Shoulder Blades - Thin Hair", length: "shoulder-blades", thickness: "thin", duration: "3h 30min", priceAud: 340, isFromPrice: true, variantOfferItems: "sv:15167334" },
      { label: "Shoulder Blades - Thick Hair", length: "shoulder-blades", thickness: "thick", duration: "4h", priceAud: 360, isFromPrice: true, variantOfferItems: "sv:15167335" },
      { label: "Mid Back - Thin Hair", length: "mid-back", thickness: "thin", duration: "4h", priceAud: 380, isFromPrice: true, variantOfferItems: "sv:15167336" },
      { label: "Mid Back - Thick Hair", length: "mid-back", thickness: "thick", duration: "4h", priceAud: 400, isFromPrice: true, variantOfferItems: "sv:15167337" },
      { label: "Waist Length - Thin Hair", length: "waist", thickness: "thin", duration: "4h", priceAud: 420, isFromPrice: true, variantOfferItems: "sv:15167338" },
      { label: "Waist Length - Thick Hair", length: "waist", thickness: "thick", duration: "4h", priceAud: 450, isFromPrice: true, variantOfferItems: "sv:15167339" },
      { label: "Lower Back - Thin Hair", length: "lower-back", thickness: "thin", duration: "4h", priceAud: 480, isFromPrice: true, variantOfferItems: "sv:15167340" },
      { label: "Lower Back - Thick Hair", length: "lower-back", thickness: "thick", duration: "4h", priceAud: 500, isFromPrice: true, variantOfferItems: "sv:15167341" },
      { label: "Tail Bone - Thin Hair", length: "tail-bone", thickness: "thin", duration: "4h", priceAud: 530, isFromPrice: true, variantOfferItems: "sv:15167342" },
      { label: "Tail Bone - Thick Hair", length: "tail-bone", thickness: "thick", duration: "4h", priceAud: 560, isFromPrice: true, variantOfferItems: "sv:15167343" },
    ],
  },

  // ─── 3. NANOPLASTY COARSE / AFRO (FULL & TOUCH-UP) ───
  {
    id: "full-nanoplasty-afro",
    name: "Full Nanoplasty — Coarse / Afro Hair",
    shortName: "Full Nanoplasty (Coarse/Afro)",
    category: "Nanoplasty for Afro / Coarse Hair",
    categorySlug: "afro-nanoplasty",
    offerItemId: "s:25032578",
    directOfferItems: "sv:28599982",
    hasVariants: true,
    startingPriceAud: 650,
    durationSummary: "4h 30min – 6h",
    longevity: "6 – 8 months",
    summary:
      "Specialised deep-penetration Nanoplasty tailored for coarse, tightly coiled and Afro-textured hair — delivering sleekness, shine and effortless manageability while protecting fibre integrity.",
    highlights: [
      "Tailored specifically for coarse & Afro textures",
      "100% straight guarantee with healthy shine",
      "Minimum 4.5–6h dedicated specialist session",
    ],
    notice:
      "Please book early in the day (minimum 6h recommended). An extra AU$ 50 fee applies for high volume. For hair longer than Lower Back, please contact the salon for a personalised quote.",
    image: "/img/about-founder.jpg",
    hairTypes: ["coarse-afro"],
    keywords: ["afro", "coarse", "curly", "coily", "crespo", "nanoplasty", "full"],
    variants: [
      { label: "Shoulder Length", length: "shoulder", thickness: "any", duration: "4h 30min", priceAud: 650, isFromPrice: true, variantOfferItems: "sv:28599982" },
      { label: "Shoulder Blades", length: "shoulder-blades", thickness: "any", duration: "4h 30min", priceAud: 690, isFromPrice: true, variantOfferItems: "sv:28599983" },
      { label: "Mid Back", length: "mid-back", thickness: "any", duration: "5h", priceAud: 750, isFromPrice: true, variantOfferItems: "sv:28599984" },
      { label: "Waist Length", length: "waist", thickness: "any", duration: "6h", priceAud: 830, isFromPrice: true, variantOfferItems: "sv:28599985" },
      { label: "Lower Back", length: "lower-back", thickness: "any", duration: "6h", priceAud: 890, isFromPrice: true, variantOfferItems: "sv:28599986" },
    ],
  },
  {
    id: "touchup-nanoplasty-afro",
    name: "Touch-Up Nanoplasty — Coarse / Afro Hair",
    shortName: "Touch-Up Nanoplasty (Coarse/Afro)",
    category: "Nanoplasty for Afro / Coarse Hair",
    categorySlug: "afro-nanoplasty",
    offerItemId: "s:13150260",
    directOfferItems: "sv:15219355",
    hasVariants: true,
    startingPriceAud: 550,
    durationSummary: "4h 30min – 5h",
    longevity: "6 – 8 months",
    rating: { score: "5.0", count: 15 },
    summary:
      "Maintenance Nanoplasty for returning Riviera Beauty Coarse/Afro clients within 8 months of their last session.",
    highlights: [
      "Rated 5.0★ by returning Coarse/Afro clients",
      "Saves AU$ 100 compared to Full Coarse/Afro application",
      "Maintains smooth roots & frizz-free gloss",
    ],
    notice:
      "Existing Riviera Beauty clients only (within 8 months). Book early in the day; AU$ 40–$100 density fee may apply.",
    image: "/img/about-founder.jpg",
    hairTypes: ["coarse-afro"],
    keywords: ["afro", "coarse", "touch-up", "touch up", "nanoplasty", "returning"],
    variants: [
      { label: "Shoulder Length", length: "shoulder", thickness: "any", duration: "4h 30min", priceAud: 550, isFromPrice: true, variantOfferItems: "sv:15219355" },
      { label: "Shoulder Blades", length: "shoulder-blades", thickness: "any", duration: "4h 30min", priceAud: 590, isFromPrice: true, variantOfferItems: "sv:15219357" },
      { label: "Mid Back", length: "mid-back", thickness: "any", duration: "5h", priceAud: 650, isFromPrice: true, variantOfferItems: "sv:15219358" },
      { label: "Waist Length", length: "waist", thickness: "any", duration: "5h", priceAud: 730, isFromPrice: true, variantOfferItems: "sv:15219359" },
      { label: "Lower Back", length: "lower-back", thickness: "any", duration: "5h", priceAud: 790, isFromPrice: true, variantOfferItems: "sv:15219361" },
    ],
  },

  // ─── 4. BRAZILIAN KERATIN (REGULAR & COARSE/AFRO) ───
  {
    id: "brazilian-keratin",
    name: "Brazilian Keratin Treatment — Full Application",
    shortName: "Brazilian Keratin",
    category: "Brazilian Keratin Treatment",
    categorySlug: "keratin",
    offerItemId: "s:25555468",
    directOfferItems: "sv:29277399",
    hasVariants: true,
    startingPriceAud: 350,
    durationSummary: "3h 30min – 4h",
    longevity: "Approx. 4 months",
    summary:
      "Temporary Brazilian smoothing ritual that tames frizz and reduces unwanted volume while leaving hair softer, shinier and easier to style — gradually washing out over ~4 months.",
    highlights: [
      "Temporary smoothing that fades out naturally",
      "Reduces frizz & volume with mirror-like softness",
      "Tailored to your desired level of sleekness",
    ],
    notice:
      "An additional fee from AU$ 40 may apply based on hair thickness and extra time required.",
    image: "/img/showreel/flow-prompt-1.jpg",
    hairTypes: ["regular-thin", "regular-thick"],
    keywords: ["keratin", "brazilian", "progressiva", "smoothing", "volume", "frizz", "fringe"],
    variants: [
      { label: "Fringe", length: "fringe", thickness: "any", duration: "1h 30min", priceAud: 135, isFromPrice: true, variantOfferItems: "sv:29277398" },
      { label: "Shoulder Length - Thin Hair", length: "shoulder", thickness: "thin", duration: "3h 30min", priceAud: 350, isFromPrice: true, variantOfferItems: "sv:29277399" },
      { label: "Shoulder Length - Thick Hair", length: "shoulder", thickness: "thick", duration: "3h 30min", priceAud: 370, isFromPrice: true, variantOfferItems: "sv:29277400" },
      { label: "Shoulder Blades - Thin Hair", length: "shoulder-blades", thickness: "thin", duration: "3h 30min", priceAud: 390, isFromPrice: true, variantOfferItems: "sv:29277401" },
      { label: "Shoulder Blades - Thick Hair", length: "shoulder-blades", thickness: "thick", duration: "4h", priceAud: 410, isFromPrice: true, variantOfferItems: "sv:29277402" },
      { label: "Mid Back - Thin Hair", length: "mid-back", thickness: "thin", duration: "4h", priceAud: 430, isFromPrice: true, variantOfferItems: "sv:29277403" },
      { label: "Mid Back - Thick Hair", length: "mid-back", thickness: "thick", duration: "4h", priceAud: 450, isFromPrice: true, variantOfferItems: "sv:29277404" },
      { label: "Waist Length - Thin Hair", length: "waist", thickness: "thin", duration: "4h", priceAud: 470, isFromPrice: true, variantOfferItems: "sv:29277405" },
      { label: "Waist Length - Thick Hair", length: "waist", thickness: "thick", duration: "4h", priceAud: 500, isFromPrice: true, variantOfferItems: "sv:29277406" },
      { label: "Lower Back - Thin Hair", length: "lower-back", thickness: "thin", duration: "4h", priceAud: 530, isFromPrice: true, variantOfferItems: "sv:29277407" },
      { label: "Lower Back - Thick Hair", length: "lower-back", thickness: "thick", duration: "4h", priceAud: 550, isFromPrice: true, variantOfferItems: "sv:29277408" },
      { label: "Tail Bone - Thin Hair", length: "tail-bone", thickness: "thin", duration: "4h", priceAud: 620, isFromPrice: true, variantOfferItems: "sv:29277409" },
      { label: "Tail Bone - Thick Hair", length: "tail-bone", thickness: "thick", duration: "4h", priceAud: 650, isFromPrice: true, variantOfferItems: "sv:29277410" },
    ],
  },
  {
    id: "brazilian-keratin-afro",
    name: "Brazilian Keratin Treatment — Coarse / Afro Hair",
    shortName: "Brazilian Keratin (Coarse/Afro)",
    category: "Brazilian Keratin Treatment",
    categorySlug: "keratin",
    offerItemId: "s:25555546",
    directOfferItems: "sv:29277553",
    hasVariants: true,
    startingPriceAud: 500,
    durationSummary: "3h 30min – 4h",
    longevity: "Approx. 4 months",
    summary:
      "Specialised Brazilian Keratin smoothing for coarse and Afro-textured hair to tame frizz, soften volume and make daily styling dramatically easier.",
    highlights: [
      "Formulated & applied for coarse / Afro textures",
      "Gradual wash-out over ~4 months",
      "Enhances softness, shine & manageability",
    ],
    notice:
      "Additional cost from AU$ 40 may apply for high hair density.",
    image: "/img/showreel/flow-prompt-1.jpg",
    hairTypes: ["coarse-afro"],
    keywords: ["keratin", "brazilian", "afro", "coarse", "smoothing", "volume"],
    variants: [
      { label: "Shoulder Length", length: "shoulder", thickness: "any", duration: "3h 30min", priceAud: 500, isFromPrice: true, variantOfferItems: "sv:29277553" },
      { label: "Shoulder Blades", length: "shoulder-blades", thickness: "any", duration: "4h", priceAud: 550, isFromPrice: true, variantOfferItems: "sv:29277554" },
      { label: "Mid Back", length: "mid-back", thickness: "any", duration: "4h", priceAud: 600, isFromPrice: true, variantOfferItems: "sv:29277555" },
      { label: "Waist Length", length: "waist", thickness: "any", duration: "4h", priceAud: 650, isFromPrice: true, variantOfferItems: "sv:29277556" },
      { label: "Lower Back", length: "lower-back", thickness: "any", duration: "4h", priceAud: 730, isFromPrice: true, variantOfferItems: "sv:29277557" },
      { label: "Tail Bone", length: "tail-bone", thickness: "any", duration: "4h", priceAud: 790, isFromPrice: true, variantOfferItems: "sv:29277558" },
    ],
  },

  // ─── 5. HAIR BOTOX (REGULAR + 5 AFRO LENGTH SERVICES) ───
  {
    id: "hair-botox",
    name: "Hair Botox",
    shortName: "Hair Botox",
    category: "Hair Botox",
    categorySlug: "botox",
    offerItemId: "s:13104348",
    directOfferItems: "sv:15167390",
    hasVariants: true,
    startingPriceAud: 240,
    durationSummary: "2h 15min – 4h",
    longevity: "2 – 3 months",
    rating: { score: "5.0", count: 21 },
    summary:
      "Deep-conditioning, restorative smoothing treatment that repairs damaged fibres, eliminates frizz and restores silkiness & shine without harsh straightening.",
    highlights: [
      "Rated 5.0★ by 21 Riviera clients",
      "Ideal for dry, frizzy or chemically stressed hair",
      "Deep nourishment + softer, sleeker finish",
    ],
    notice:
      "An additional AU$ 40–$100 fee applies for very high hair density.",
    image: "/img/image-4-a9599d.png",
    hairTypes: ["regular-thin", "regular-thick"],
    keywords: ["botox", "hair botox", "repair", "frizz", "gloss", "shine", "restorative"],
    variants: [
      { label: "Shoulder Length - Thin Hair", length: "shoulder", thickness: "thin", duration: "2h 15min", priceAud: 240, isFromPrice: true, variantOfferItems: "sv:15167390" },
      { label: "Shoulder Length - Thick Hair", length: "shoulder", thickness: "thick", duration: "2h 15min", priceAud: 260, isFromPrice: true, variantOfferItems: "sv:15167391" },
      { label: "Shoulder Blades - Thin Hair", length: "shoulder-blades", thickness: "thin", duration: "2h 30min", priceAud: 280, isFromPrice: true, variantOfferItems: "sv:15167394" },
      { label: "Shoulder Blades - Thick Hair", length: "shoulder-blades", thickness: "thick", duration: "2h 45min", priceAud: 300, isFromPrice: true, variantOfferItems: "sv:15167395" },
      { label: "Mid Back - Thin Hair", length: "mid-back", thickness: "thin", duration: "3h 30min", priceAud: 320, isFromPrice: true, variantOfferItems: "sv:15167396" },
      { label: "Mid Back - Thick Hair", length: "mid-back", thickness: "thick", duration: "4h", priceAud: 340, isFromPrice: true, variantOfferItems: "sv:15167397" },
      { label: "Waist Length - Thin Hair", length: "waist", thickness: "thin", duration: "4h", priceAud: 360, isFromPrice: true, variantOfferItems: "sv:15167398" },
      { label: "Waist Length - Thick Hair", length: "waist", thickness: "thick", duration: "4h", priceAud: 380, isFromPrice: true, variantOfferItems: "sv:15167399" },
      { label: "Lower Back - Thin Hair", length: "lower-back", thickness: "thin", duration: "4h", priceAud: 400, isFromPrice: true, variantOfferItems: "sv:15167400" },
      { label: "Lower Back - Thick Hair", length: "lower-back", thickness: "thick", duration: "4h", priceAud: 420, isFromPrice: true, variantOfferItems: "sv:15167401" },
      { label: "Tail Bone - Thin Hair", length: "tail-bone", thickness: "thin", duration: "4h", priceAud: 440, isFromPrice: true, variantOfferItems: "sv:15167402" },
      { label: "Tail Bone - Thick Hair", length: "tail-bone", thickness: "thick", duration: "4h", priceAud: 460, isFromPrice: true, variantOfferItems: "sv:15167403" },
    ],
  },
  {
    id: "botox-afro-shoulder",
    name: "Hair Botox Coarse/Afro — Shoulder Length",
    shortName: "Hair Botox Afro (Shoulder)",
    category: "Hair Botox",
    categorySlug: "botox",
    offerItemId: "s:23403818",
    directOfferItems: "sv:26784581",
    hasVariants: false,
    startingPriceAud: 400,
    durationSummary: "3h 15min",
    longevity: "2 – 3 months",
    summary: "Intensive restorative Hair Botox tailored for Shoulder-length Coarse/Afro hair.",
    highlights: ["Pre-selected directly into Fresha cart", "Deep nutrition & frizz control for Afro/Coarse textures"],
    image: "/img/image-4-a9599d.png",
    hairTypes: ["coarse-afro"],
    keywords: ["botox", "afro", "coarse", "shoulder"],
  },
  {
    id: "botox-afro-shoulder-blades",
    name: "Hair Botox Coarse/Afro — Shoulder Blades",
    shortName: "Hair Botox Afro (Shoulder Blades)",
    category: "Hair Botox",
    categorySlug: "botox",
    offerItemId: "s:23403816",
    directOfferItems: "sv:26784579",
    hasVariants: false,
    startingPriceAud: 440,
    durationSummary: "3h 30min",
    longevity: "2 – 3 months",
    summary: "Intensive restorative Hair Botox tailored for Shoulder-Blades length Coarse/Afro hair.",
    highlights: ["Pre-selected directly into Fresha cart", "Deep nutrition & frizz control for Afro/Coarse textures"],
    image: "/img/image-4-a9599d.png",
    hairTypes: ["coarse-afro"],
    keywords: ["botox", "afro", "coarse", "shoulder blades"],
  },
  {
    id: "botox-afro-mid-back",
    name: "Hair Botox Coarse/Afro — Mid Back",
    shortName: "Hair Botox Afro (Mid Back)",
    category: "Hair Botox",
    categorySlug: "botox",
    offerItemId: "s:23403806",
    directOfferItems: "sv:26784569",
    hasVariants: false,
    startingPriceAud: 480,
    durationSummary: "3h 45min",
    longevity: "2 – 3 months",
    summary: "Intensive restorative Hair Botox tailored for Mid-Back length Coarse/Afro hair.",
    highlights: ["Pre-selected directly into Fresha cart", "Deep nutrition & frizz control for Afro/Coarse textures"],
    image: "/img/image-4-a9599d.png",
    hairTypes: ["coarse-afro"],
    keywords: ["botox", "afro", "coarse", "mid back", "middle back"],
  },
  {
    id: "botox-afro-waist",
    name: "Hair Botox Coarse/Afro — Waist Length",
    shortName: "Hair Botox Afro (Waist)",
    category: "Hair Botox",
    categorySlug: "botox",
    offerItemId: "s:23403791",
    directOfferItems: "sv:26784551",
    hasVariants: false,
    startingPriceAud: 520,
    durationSummary: "3h 45min",
    longevity: "2 – 3 months",
    summary: "Intensive restorative Hair Botox tailored for Waist-length Coarse/Afro hair.",
    highlights: ["Pre-selected directly into Fresha cart", "Deep nutrition & frizz control for Afro/Coarse textures"],
    image: "/img/image-4-a9599d.png",
    hairTypes: ["coarse-afro"],
    keywords: ["botox", "afro", "coarse", "waist"],
  },
  {
    id: "botox-afro-lower-back",
    name: "Hair Botox Coarse/Afro — Lower Back",
    shortName: "Hair Botox Afro (Lower Back)",
    category: "Hair Botox",
    categorySlug: "botox",
    offerItemId: "s:23403753",
    directOfferItems: "sv:26784506",
    hasVariants: false,
    startingPriceAud: 560,
    durationSummary: "4h",
    longevity: "2 – 3 months",
    summary: "Intensive restorative Hair Botox tailored for Lower-Back length Coarse/Afro hair.",
    highlights: ["Pre-selected directly into Fresha cart", "Deep nutrition & frizz control for Afro/Coarse textures"],
    image: "/img/image-4-a9599d.png",
    hairTypes: ["coarse-afro"],
    keywords: ["botox", "afro", "coarse", "lower back"],
  },

  // ─── 6. FRIZZ CONTROL (DOES NOT STRAIGHTEN) ───
  {
    id: "frizz-short",
    name: "Anti-Frizz Treatment — Short Hair (Until Shoulder)",
    shortName: "Frizz Control (Short / Shoulder)",
    category: "Frizz Control (Does Not Straighten)",
    categorySlug: "frizz-control",
    offerItemId: "s:25033602",
    directOfferItems: "sv:28601055",
    hasVariants: false,
    startingPriceAud: 200,
    durationSummary: "1h 30min",
    longevity: "Up to 4 weeks",
    summary:
      "Reduces unwanted frizz while preserving 100% of your natural curl, wave and volume. Leaves hair smoother, shinier and effortless to manage.",
    highlights: [
      "Does NOT straighten or reduce natural volume",
      "Lasts up to 4 weeks",
      "Pre-selected straight into Fresha cart",
    ],
    notice: "An additional AU$ 40 applies for very thick or high-density hair.",
    image: "/img/image-1-a9599e.png",
    hairTypes: ["regular-thin", "regular-thick", "coarse-afro"],
    keywords: ["frizz", "anti-frizz", "curls", "cachos", "natural texture", "short", "shoulder"],
  },
  {
    id: "frizz-shoulder-blades",
    name: "Anti-Frizz Treatment — Shoulder Blades",
    shortName: "Frizz Control (Shoulder Blades)",
    category: "Frizz Control (Does Not Straighten)",
    categorySlug: "frizz-control",
    offerItemId: "s:25033614",
    directOfferItems: "sv:28601067",
    hasVariants: false,
    startingPriceAud: 250,
    durationSummary: "2h",
    longevity: "Up to 4 weeks",
    summary:
      "Reduces unwanted frizz while keeping your natural texture and volume completely intact for up to 4 weeks.",
    highlights: [
      "Does NOT straighten or reduce natural volume",
      "Lasts up to 4 weeks",
      "Pre-selected straight into Fresha cart",
    ],
    notice: "An additional AU$ 40 applies for very thick or high-density hair.",
    image: "/img/image-1-a9599e.png",
    hairTypes: ["regular-thin", "regular-thick", "coarse-afro"],
    keywords: ["frizz", "anti-frizz", "curls", "shoulder blades"],
  },
  {
    id: "frizz-mid-back",
    name: "Anti-Frizz Treatment — Mid Back",
    shortName: "Frizz Control (Mid Back+)",
    category: "Frizz Control (Does Not Straighten)",
    categorySlug: "frizz-control",
    offerItemId: "s:25033629",
    directOfferItems: "sv:28601084",
    hasVariants: false,
    startingPriceAud: 300,
    durationSummary: "2h 45min",
    longevity: "Up to 4 weeks",
    summary:
      "Tames unwanted frizz on longer hair while keeping your natural waves, curls and body untouched.",
    highlights: [
      "Does NOT straighten or reduce natural volume",
      "Lasts up to 4 weeks",
      "Pre-selected straight into Fresha cart",
    ],
    notice: "An additional AU$ 40 applies for very thick or high-density hair.",
    image: "/img/image-1-a9599e.png",
    hairTypes: ["regular-thin", "regular-thick", "coarse-afro"],
    keywords: ["frizz", "anti-frizz", "curls", "mid back", "long"],
  },

  // ─── 7. EXTREME RECOVERY & HAIR CARE PROGRAM ───
  {
    id: "extreme-recovery",
    name: "Extreme Recovery Hair Treatment",
    shortName: "Extreme Recovery",
    category: "Extreme Recovery Hair Treatment",
    categorySlug: "recovery",
    offerItemId: "s:13058955",
    directOfferItems: "sv:15115417",
    hasVariants: true,
    startingPriceAud: 130,
    durationSummary: "1h – 2h 30min",
    longevity: "Recommended monthly",
    summary:
      "Intensive Marine Protein Complex reconstruction designed to rescue severely damaged, bleached or chemically over-processed hair from within.",
    highlights: [
      "High-intensity Marine Protein Complex (up to 100× more keratin)",
      "Deep internal fibre repair, strength & resilience",
      "Ideal for bleached or over-processed strands",
    ],
    image: "/img/image-4-a9599d.png",
    hairTypes: ["regular-thin", "regular-thick", "coarse-afro"],
    keywords: ["recovery", "extreme", "repair", "damaged", "bleached", "marine protein", "reconstrucao"],
    variants: [
      { label: "Shoulder Length", length: "shoulder", thickness: "any", duration: "1h", priceAud: 130, isFromPrice: true, variantOfferItems: "sv:15115417" },
      { label: "Shoulder Blades", length: "shoulder-blades", thickness: "any", duration: "1h 20min", priceAud: 160, isFromPrice: true, variantOfferItems: "sv:15167280" },
      { label: "Mid Back", length: "mid-back", thickness: "any", duration: "1h 45min", priceAud: 190, isFromPrice: true, variantOfferItems: "sv:26049708" },
      { label: "Waist Length", length: "waist", thickness: "any", duration: "1h 55min", priceAud: 220, isFromPrice: true, variantOfferItems: "sv:15167278" },
      { label: "Lower Back", length: "lower-back", thickness: "any", duration: "2h", priceAud: 250, isFromPrice: true, variantOfferItems: "sv:15167277" },
      { label: "Tail Bone", length: "tail-bone", thickness: "any", duration: "2h 30min", priceAud: 280, isFromPrice: true, variantOfferItems: "sv:15167276" },
    ],
  },
  {
    id: "hair-care-program",
    name: "Hair Care Program (3-Week Plan)",
    shortName: "3-Week Hair Care Program",
    category: "Hair Treatments",
    categorySlug: "recovery",
    offerItemId: "s:17013147",
    directOfferItems: "sv:19626702",
    hasVariants: false,
    startingPriceAud: 120,
    durationSummary: "1h 30min",
    longevity: "3-week personalised cycle",
    summary:
      "Complete 3-week personalised hair schedule alternating Week 1 Reconstruction, Week 2 Hydration and Week 3 Nutrition for lasting strength and mirror shine.",
    highlights: [
      "Week 1 Reconstruction · Week 2 Hydration · Week 3 Nutrition",
      "Prevents dryness, breakage & dullness",
      "Pre-selected straight into Fresha cart",
    ],
    image: "/img/edited-5-1-a95983.png",
    hairTypes: ["regular-thin", "regular-thick", "coarse-afro"],
    keywords: ["hair care", "program", "cronograma", "hydration", "nutrition", "reconstruction", "treatment"],
  },

  // ─── 8. HAIRCUTS ───
  {
    id: "haircut-basic",
    name: "Haircut (Wash + Dry Off Included)",
    shortName: "Haircut",
    category: "Haircut",
    categorySlug: "haircut",
    offerItemId: "s:13391671",
    directOfferItems: "sv:15492565",
    hasVariants: false,
    startingPriceAud: 100,
    durationSummary: "1h",
    summary: "Tailored precision haircut including professional salon wash and dry-off.",
    highlights: ["Includes wash + dry off", "Pre-selected straight into Fresha cart"],
    image: "/img/hero-site.jpg",
    hairTypes: ["regular-thin", "regular-thick", "coarse-afro"],
    keywords: ["haircut", "cut", "corte", "wash", "trim"],
  },
  {
    id: "haircut-blowdry-shoulder",
    name: "Haircut + Blowdry — Shoulder Hair",
    shortName: "Haircut + Blowdry (Shoulder)",
    category: "Haircut",
    categorySlug: "haircut",
    offerItemId: "s:23151281",
    directOfferItems: "sv:26504299",
    hasVariants: false,
    startingPriceAud: 125,
    durationSummary: "1h 40min",
    summary: "Precision cut finished with a glossy salon blow-dry for Shoulder-length hair.",
    highlights: ["Includes wash, cut & signature blow-dry", "Hot styling tool add-on +AU$ 15"],
    image: "/img/image-6-a9594d.png",
    hairTypes: ["regular-thin", "regular-thick", "coarse-afro"],
    keywords: ["haircut", "blowdry", "shoulder", "corte", "escova"],
  },
  {
    id: "haircut-blowdry-midback",
    name: "Haircut + Blowdry — Mid Back Hair",
    shortName: "Haircut + Blowdry (Mid Back)",
    category: "Haircut",
    categorySlug: "haircut",
    offerItemId: "s:23151283",
    directOfferItems: "sv:26504303",
    hasVariants: false,
    startingPriceAud: 140,
    durationSummary: "1h 55min",
    summary: "Precision cut finished with a smooth salon blow-dry for Mid-Back length hair.",
    highlights: ["Includes wash, cut & signature blow-dry", "Hot styling tool add-on +AU$ 15"],
    image: "/img/image-6-a9594d.png",
    hairTypes: ["regular-thin", "regular-thick", "coarse-afro"],
    keywords: ["haircut", "blowdry", "mid back", "corte", "escova"],
  },
  {
    id: "haircut-blowdry-long",
    name: "Haircut + Blowdry — Long Hair",
    shortName: "Haircut + Blowdry (Long)",
    category: "Haircut",
    categorySlug: "haircut",
    offerItemId: "s:23151299",
    directOfferItems: "sv:26504320",
    hasVariants: false,
    startingPriceAud: 155,
    durationSummary: "2h 15min",
    summary: "Precision cut finished with a sleek salon blow-dry for Waist / Long hair.",
    highlights: ["Includes wash, cut & signature blow-dry", "Hot styling tool add-on +AU$ 15"],
    image: "/img/image-6-a9594d.png",
    hairTypes: ["regular-thin", "regular-thick", "coarse-afro"],
    keywords: ["haircut", "blowdry", "long", "waist", "corte", "escova"],
  },
  {
    id: "haircut-blowdry-extralong",
    name: "Haircut + Blowdry — Extra Long Hair",
    shortName: "Haircut + Blowdry (Extra Long)",
    category: "Haircut",
    categorySlug: "haircut",
    offerItemId: "s:23151309",
    directOfferItems: "sv:26504332",
    hasVariants: false,
    startingPriceAud: 165,
    durationSummary: "2h 30min",
    summary: "Precision cut finished with a glossy salon blow-dry for Lower Back / Tailbone hair.",
    highlights: ["Includes wash, cut & signature blow-dry", "Hot styling tool add-on +AU$ 15"],
    image: "/img/image-6-a9594d.png",
    hairTypes: ["regular-thin", "regular-thick", "coarse-afro"],
    keywords: ["haircut", "blowdry", "extra long", "lower back", "tail bone"],
  },

  // ─── 9. BLOWDRY ───
  {
    id: "blowdry-shoulder",
    name: "Blowdry — Shoulder",
    shortName: "Blowdry (Shoulder)",
    category: "Blowdry",
    categorySlug: "blowdry",
    offerItemId: "s:23151323",
    directOfferItems: "sv:26504348",
    hasVariants: false,
    startingPriceAud: 90,
    durationSummary: "55min",
    summary: "Polished, glossy salon blow-dry for Shoulder-length hair.",
    highlights: ["Hot styling tool add-on +AU$ 15", "Pre-selected straight into Fresha cart"],
    notice: "A AU$ 50 surcharge applies for Afro or coarse hair.",
    image: "/img/image-6-a9594d.png",
    hairTypes: ["regular-thin", "regular-thick", "coarse-afro"],
    keywords: ["blowdry", "blow dry", "escova", "styling", "shoulder"],
  },
  {
    id: "blowdry-midback",
    name: "Blowdry — Mid Back",
    shortName: "Blowdry (Mid Back)",
    category: "Blowdry",
    categorySlug: "blowdry",
    offerItemId: "s:23151325",
    directOfferItems: "sv:26504350",
    hasVariants: false,
    startingPriceAud: 115,
    durationSummary: "1h 05min",
    summary: "Polished, glossy salon blow-dry for Mid-Back length hair.",
    highlights: ["Hot styling tool add-on +AU$ 15", "Pre-selected straight into Fresha cart"],
    notice: "A AU$ 50 surcharge applies for Afro or coarse hair.",
    image: "/img/image-6-a9594d.png",
    hairTypes: ["regular-thin", "regular-thick", "coarse-afro"],
    keywords: ["blowdry", "blow dry", "escova", "mid back"],
  },
  {
    id: "blowdry-long",
    name: "Blowdry — Long",
    shortName: "Blowdry (Long)",
    category: "Blowdry",
    categorySlug: "blowdry",
    offerItemId: "s:23151331",
    directOfferItems: "sv:26504356",
    hasVariants: false,
    startingPriceAud: 125,
    durationSummary: "1h 20min",
    summary: "Polished, glossy salon blow-dry for Long / Waist-length hair.",
    highlights: ["Hot styling tool add-on +AU$ 15", "Pre-selected straight into Fresha cart"],
    notice: "A AU$ 50 surcharge applies for Afro or coarse hair.",
    image: "/img/image-6-a9594d.png",
    hairTypes: ["regular-thin", "regular-thick", "coarse-afro"],
    keywords: ["blowdry", "blow dry", "escova", "long", "waist"],
  },
  {
    id: "blowdry-extralong",
    name: "Blowdry — Extra Long",
    shortName: "Blowdry (Extra Long)",
    category: "Blowdry",
    categorySlug: "blowdry",
    offerItemId: "s:23151345",
    directOfferItems: "sv:26504371",
    hasVariants: false,
    startingPriceAud: 135,
    durationSummary: "1h 40min",
    summary: "Polished, glossy salon blow-dry for Extra-Long hair.",
    highlights: ["Hot styling tool add-on +AU$ 15", "Pre-selected straight into Fresha cart"],
    notice: "A AU$ 50 surcharge applies for Afro or coarse hair.",
    image: "/img/image-6-a9594d.png",
    hairTypes: ["regular-thin", "regular-thick", "coarse-afro"],
    keywords: ["blowdry", "blow dry", "escova", "extra long"],
  },

  // ─── 10. TAPE EXTENSIONS ───
  {
    id: "tape-extensions-retape",
    name: "Tape Hair Extensions — Re-tape & Full Sets",
    shortName: "Tape Extensions (Re-tape & Sets)",
    category: "Tape Extensions",
    categorySlug: "extensions",
    offerItemId: "s:13118529",
    directOfferItems: "sv:15200975",
    hasVariants: true,
    startingPriceAud: 300,
    durationSummary: "1h – 3h",
    summary:
      "Professional tape-in hair extension re-taping and 21.5\" / 25\" packet sets (Half Head, Full Head & 1.5 Heads), including wash, blow-dry & styling.",
    highlights: [
      "Re-tape (AU$ 300–$900) & 21.5\" / 25\" sets (AU$ 350–$1,200)",
      "Price includes wash, blow-dry or styling",
      "Removal booked separately if needed",
    ],
    notice:
      "An in-person consultation is required before booking new extensions to colour-match and order your hair.",
    image: "/img/hero-site.jpg",
    hairTypes: ["regular-thin", "regular-thick", "coarse-afro"],
    keywords: ["extensions", "tape", "retape", "mega hair", "packet", "21.5", "25 inch"],
    variants: [
      { label: "Retape - Half Head (1 Packet)", thickness: "any", duration: "2h", priceAud: 300, isFromPrice: true, variantOfferItems: "sv:15200975" },
      { label: "Retape - Full Head (2 Packets)", thickness: "any", duration: "2h", priceAud: 600, isFromPrice: true, variantOfferItems: "sv:15200974" },
      { label: "Retape - 1.5 Heads (3 Packets)", thickness: "any", duration: "3h", priceAud: 900, isFromPrice: true, variantOfferItems: "sv:15200973" },
      { label: "New Set - Half Head (1 Packet) · 21.5\"", thickness: "any", duration: "1h", priceAud: 350, isFromPrice: true, variantOfferItems: "sv:15183527" },
      { label: "New Set - Full Head (2 Packets) · 21.5\"", thickness: "any", duration: "1h 30min", priceAud: 700, isFromPrice: true, variantOfferItems: "sv:15200979" },
      { label: "New Set - 1.5 Heads (3 Packets) · 21.5\"", thickness: "any", duration: "2h", priceAud: 1050, isFromPrice: true, variantOfferItems: "sv:15200977" },
      { label: "New Set - Half Head (1 Packet) · 25\"", thickness: "any", duration: "1h", priceAud: 400, isFromPrice: true, variantOfferItems: "sv:15200980" },
      { label: "New Set - Full Head (2 Packets) · 25\"", thickness: "any", duration: "1h 30min", priceAud: 800, isFromPrice: true, variantOfferItems: "sv:15200978" },
      { label: "New Set - 1.5 Heads (3 Packets) · 25\"", thickness: "any", duration: "2h", priceAud: 1200, isFromPrice: true, variantOfferItems: "sv:15200976" },
    ],
  },
  {
    id: "tape-extensions-removal",
    name: "Tape Hair Extension Removal",
    shortName: "Tape Extension Removal",
    category: "Tape Extensions",
    categorySlug: "extensions",
    offerItemId: "s:22068542",
    directOfferItems: "sv:25287573",
    hasVariants: false,
    startingPriceAud: 150,
    durationSummary: "1h 30min",
    summary:
      "Gentle, safe removal of tape-in extensions including wash, blow-dry and styling.",
    highlights: [
      "Safe tape-in removal + wash, blow-dry & styling",
      "Required before Nanoplasty or Keratin if wearing tapes",
      "Pre-selected straight into Fresha cart",
    ],
    notice: "Removal only (does not include re-taping or new extensions).",
    image: "/img/hero-site.jpg",
    hairTypes: ["regular-thin", "regular-thick", "coarse-afro"],
    keywords: ["removal", "tape", "extensions", "retirada"],
  },

  // ─── 11. EXCLUSIVE IN-TREATMENT ADD-ONS ───
  {
    id: "after-wash",
    name: "After Wash (Post-Treatment Wash)",
    shortName: "After Wash",
    category: "Pre & Post-Treatment Hair Wash",
    categorySlug: "wash",
    offerItemId: "s:22744421",
    directOfferItems: "sv:26049645",
    hasVariants: false,
    startingPriceAud: 45,
    durationSummary: "30min",
    summary:
      "Post-treatment hair wash with professional shampoo, mask, conditioner and finger-dry finish.",
    highlights: ["Exclusive for Nanoplasty, Keratin & Botox clients", "Pre-selected straight into Fresha cart"],
    image: "/img/cosmetic-oil-transparent-bottle-with-stone-2-1-a9599a.png",
    hairTypes: ["regular-thin", "regular-thick", "coarse-afro"],
    keywords: ["after wash", "wash", "post-treatment", "lavagem", "addon"],
  },
  {
    id: "pre-wash",
    name: "Pre - Hair Wash",
    shortName: "Pre-Hair Wash",
    category: "Pre & Post-Treatment Hair Wash",
    categorySlug: "wash",
    offerItemId: "s:26559954",
    directOfferItems: "sv:30535625",
    hasVariants: false,
    startingPriceAud: 25,
    durationSummary: "15min",
    summary:
      "Deep clarifying pre-wash exclusively for clients undergoing Nanoplasty, Brazilian Keratin or Hair Botox.",
    highlights: ["Exclusive for clients in treatment", "Pre-selected straight into Fresha cart"],
    image: "/img/cosmetic-oil-transparent-bottle-with-stone-2-1-a9599a.png",
    hairTypes: ["regular-thin", "regular-thick", "coarse-afro"],
    keywords: ["pre wash", "pre-hair wash", "wash", "lavagem", "addon"],
  },
  {
    id: "treatment-trim",
    name: "Haircut Trim — Exclusive Clients in Treatment",
    shortName: "Treatment Trim",
    category: "Haircut",
    categorySlug: "haircut",
    offerItemId: "s:13118165",
    directOfferItems: "sv:15183122",
    hasVariants: false,
    startingPriceAud: 60,
    durationSummary: "25min",
    summary:
      "Clean end-trim with exclusive pricing for clients currently undergoing Nanoplasty or Hair Botox.",
    highlights: ["Exclusive treatment pricing (AU$ 60)", "Pre-selected straight into Fresha cart"],
    notice: "Exclusive pricing for clients currently undergoing Nanoplasty or Botox treatments.",
    image: "/img/hero-site.jpg",
    hairTypes: ["regular-thin", "regular-thick", "coarse-afro"],
    keywords: ["trim", "haircut", "pontas", "treatment", "exclusive", "addon"],
  },
];

/* ============================================================
   HELPER: MATCH EXACT VARIANT FOR A GIVEN SERVICE + ANSWERS
   ============================================================ */
export interface MatchedRecommendation {
  service: RivieraServiceItem;
  badge: string;
  reason: string;
  matchedVariant?: ServiceVariantOption;
  displayPrice: string;
  displayDuration: string;
  bookingUrl: string;
  bookingHint: string;
  extraNotes: string[];
}

function findBestVariant(
  service: RivieraServiceItem,
  length: HairLengthId,
  hairType: HairTypeId
): ServiceVariantOption | undefined {
  if (!service.variants || service.variants.length === 0) return undefined;

  // Services with non-length variants (e.g. Tape Extensions packet counts) shouldn't be guessed from hair length
  const hasLengthVariants = service.variants.some(
    (v) => v.length && v.length !== "addon"
  );
  if (!hasLengthVariants) return undefined;

  const thickness: "thin" | "thick" | "any" =
    hairType === "regular-thin"
      ? "thin"
      : hairType === "regular-thick"
        ? "thick"
        : "any";

  // 1. Exact length + thickness
  const exact = service.variants.find(
    (v) =>
      v.length === length &&
      (v.thickness === thickness || v.thickness === "any" || thickness === "any")
  );
  if (exact) return exact;

  // 2. Fallback length order (e.g. Tail Bone on Afro -> Lower Back, or Fringe -> Shoulder)
  const fallbackMap: Record<HairLengthId, HairLengthId[]> = {
    fringe: ["fringe", "shoulder"],
    shoulder: ["shoulder", "shoulder-blades"],
    "shoulder-blades": ["shoulder-blades", "shoulder", "mid-back"],
    "mid-back": ["mid-back", "shoulder-blades", "waist"],
    waist: ["waist", "mid-back", "lower-back"],
    "lower-back": ["lower-back", "waist", "mid-back"],
    "tail-bone": ["tail-bone", "lower-back", "waist"],
  };

  for (const candidateLen of fallbackMap[length]) {
    const match = service.variants.find(
      (v) =>
        v.length === candidateLen &&
        (v.thickness === thickness || v.thickness === "any" || thickness === "any")
    );
    if (match) return match;
  }

  return service.variants[0];
}

function pickServiceById(id: string): RivieraServiceItem {
  const found = RIVIERA_SERVICES.find((s) => s.id === id);
  if (!found) throw new Error(`Unknown service id: ${id}`);
  return found;
}

function buildRecommendation(
  service: RivieraServiceItem,
  badge: string,
  reason: string,
  answers: ConsultationAnswers
): MatchedRecommendation {
  const length = answers.length ?? "mid-back";
  const hairType = answers.hairType ?? "regular-thick";
  const matchedVariant = findBestVariant(service, length, hairType);

  const priceNum = matchedVariant?.priceAud ?? service.startingPriceAud;
  const isFrom = matchedVariant?.isFromPrice ?? service.hasVariants;
  const displayPrice = `${isFrom ? "From " : ""}AU$ ${priceNum}`;
  const displayDuration = matchedVariant?.duration ?? service.durationSummary;

  const variantOfferItems = matchedVariant?.variantOfferItems ?? service.directOfferItems;
  const bookingUrl = buildFreshaBookingUrl(service.offerItemId, variantOfferItems);

  const bookingHint = variantOfferItems || !service.hasVariants
    ? "Opens Fresha with this exact option already in your cart"
    : matchedVariant
      ? `Opens Fresha directly on ${service.shortName} — select “${matchedVariant.label}”`
      : `Opens Fresha directly on ${service.shortName}`;

  const extraNotes: string[] = [];
  if (service.notice) extraNotes.push(service.notice);

  if (
    hairType === "coarse-afro" &&
    length === "tail-bone" &&
    (service.id === "full-nanoplasty-afro" || service.id === "touchup-nanoplasty-afro")
  ) {
    extraNotes.push(
      "For Coarse/Afro hair longer than Lower Back, please contact the salon for a personalised quote."
    );
  }
  if (answers.restrictions.includes("high-density") && !service.notice?.includes("density")) {
    extraNotes.push(
      "High hair density noted: an extra AU$ 40–$100 volume fee may apply during assessment."
    );
  }

  return {
    service,
    badge,
    reason,
    matchedVariant,
    displayPrice,
    displayDuration,
    bookingUrl,
    bookingHint,
    extraNotes,
  };
}

export interface ConsultationMatchOutput {
  primary: MatchedRecommendation;
  alternatives: MatchedRecommendation[];
  addons: RivieraServiceItem[];
  restrictionCallouts: string[];
}

export function getRecommendedServices(
  answers: ConsultationAnswers
): ConsultationMatchOutput {
  const goal = answers.goal ?? "straight";
  const hairType = answers.hairType ?? "regular-thick";
  const length = answers.length ?? "mid-back";
  const isAfro = hairType === "coarse-afro";
  const isReturning = answers.returningNanoplasty === true;
  const isDamaged = answers.restrictions.includes("bleached-damaged");
  const hasTapes = answers.restrictions.includes("tape-extensions");
  const wantsAddons = answers.restrictions.includes("want-addons");

  const restrictionCallouts: string[] = [];
  if (hasTapes && goal !== "styling") {
    restrictionCallouts.push(
      "Wearing tape-in extensions? Book Tape Hair Extension Removal first so we can treat your natural strands evenly."
    );
  }
  if (isDamaged && (goal === "straight" || goal === "smooth")) {
    if (goal === "smooth" && length === "fringe" && !isAfro) {
      restrictionCallouts.push(
        "Hair Botox starts from Shoulder length upwards — for Fringe Only on chemically treated hair, we matched Brazilian Keratin (Fringe) and listed Hair Botox below if you’d like full-head restoration."
      );
    } else {
      restrictionCallouts.push(
        "Bleached or over-processed hair noted: we’ve included Extreme Recovery / Hair Botox below as a gentler or restorative pre-care option."
      );
    }
  }
  if (isAfro && (goal === "straight" || goal === "smooth")) {
    restrictionCallouts.push(
      "Coarse / Afro specialist note: please book an early morning time slot (dedicated 4.5–6h session)."
    );
  }
  if (wantsAddons) {
    restrictionCallouts.push(
      "Exclusive treatment add-ons unlocked below: combine Pre-Wash (AU$ 25), After Wash (AU$ 45) or Treatment Trim (AU$ 60) straight into your session before booking."
    );
  }

  const pickBotoxAfroByLength = () => {
    if (length === "shoulder" || length === "fringe") return pickServiceById("botox-afro-shoulder");
    if (length === "shoulder-blades") return pickServiceById("botox-afro-shoulder-blades");
    if (length === "mid-back") return pickServiceById("botox-afro-mid-back");
    if (length === "waist") return pickServiceById("botox-afro-waist");
    return pickServiceById("botox-afro-lower-back");
  };

  const pickFrizzByLength = () => {
    if (length === "shoulder" || length === "fringe") return pickServiceById("frizz-short");
    if (length === "shoulder-blades") return pickServiceById("frizz-shoulder-blades");
    return pickServiceById("frizz-mid-back");
  };

  const pickHaircutBlowdryByLength = () => {
    if (length === "shoulder" || length === "fringe" || length === "shoulder-blades") {
      return pickServiceById("haircut-blowdry-shoulder");
    }
    if (length === "mid-back") return pickServiceById("haircut-blowdry-midback");
    if (length === "waist") return pickServiceById("haircut-blowdry-long");
    return pickServiceById("haircut-blowdry-extralong");
  };

  const pickBlowdryByLength = () => {
    if (length === "shoulder" || length === "fringe" || length === "shoulder-blades") {
      return pickServiceById("blowdry-shoulder");
    }
    if (length === "mid-back") return pickServiceById("blowdry-midback");
    if (length === "waist") return pickServiceById("blowdry-long");
    return pickServiceById("blowdry-extralong");
  };

  let primary: MatchedRecommendation;
  const alternatives: MatchedRecommendation[] = [];

  if (goal === "straight") {
    if (isAfro) {
      primary = buildRecommendation(
        pickServiceById(isReturning ? "touchup-nanoplasty-afro" : "full-nanoplasty-afro"),
        isReturning ? "Best Match · Returning Client" : "Best Match · 100% Straight Guarantee",
        isReturning
          ? "Tailored Coarse/Afro Touch-Up for returning Riviera clients within 8 months — keeps roots sleek while saving AU$ 100."
          : "Our specialist Coarse/Afro Nanoplasty delivers sleek, glossy, air-dry straightness lasting 6–8 months.",
        answers
      );
      alternatives.push(
        buildRecommendation(
          pickServiceById("brazilian-keratin-afro"),
          "Softer Alternative",
          "Prefer gradual 4-month smoothing with softened volume instead of full straightening?",
          answers
        ),
        buildRecommendation(
          pickBotoxAfroByLength(),
          isDamaged ? "Gentler Restorative Option" : "Deep Nourishment",
          "Repairs fibre integrity and tames frizz while keeping hair supple and deeply hydrated.",
          answers
        )
      );
    } else {
      primary = buildRecommendation(
        pickServiceById(isReturning ? "touchup-nanoplasty" : "full-nanoplasty"),
        isReturning ? "Best Match · Returning Client" : "Best Match · 100% Straight Guarantee",
        isReturning
          ? "Exclusive Touch-Up pricing for returning Riviera clients within 8 months — saves AU$ 100+ while keeping your 100% straight finish."
          : "Our signature Full Nanoplasty gives you glossy, frizz-free, 100% straight hair even air-dried through Sydney’s humidity.",
        answers
      );
      alternatives.push(
        buildRecommendation(
          pickServiceById("brazilian-keratin"),
          "Temporary Alternative (~4 mo)",
          "Want smoother, lighter hair that washes out gradually rather than permanent straightening?",
          answers
        ),
        buildRecommendation(
          pickServiceById(isDamaged ? "extreme-recovery" : "hair-botox"),
          isDamaged ? "Recommended Pre-Care" : "Restorative Glow",
          isDamaged
            ? "Rebuilds chemically stressed bonds with Marine Protein before or alongside smoothing."
            : "Deep conditioning anti-frizz gloss for extra softness without full straightening.",
          answers
        )
      );
    }
  } else if (goal === "smooth") {
    if (isAfro) {
      primary = buildRecommendation(
        pickServiceById("brazilian-keratin-afro"),
        "Best Match · Smooth & Manageable",
        "Tames frizz and softens volume on Coarse/Afro hair for ~4 months with a natural, touchable finish.",
        answers
      );
      alternatives.push(
        buildRecommendation(
          pickBotoxAfroByLength(),
          "More Nourishing · Less Straightening",
          "Focuses on deep hydration, shine and frizz reduction for dry or stressed curls.",
          answers
        ),
        buildRecommendation(
          pickServiceById(isReturning ? "touchup-nanoplasty-afro" : "full-nanoplasty-afro"),
          "Longer Lasting (6–8 mo)",
          "Upgrade to Nanoplasty if you’d like 100% air-dry straightness that lasts twice as long.",
          answers
        )
      );
    } else {
      const useBotoxAsPrimary = isDamaged && length !== "fringe";
      primary = buildRecommendation(
        pickServiceById(useBotoxAsPrimary ? "hair-botox" : "brazilian-keratin"),
        useBotoxAsPrimary
          ? "Best Match · Gentle Smoothing & Repair"
          : "Best Match · Smooth & Less Volume",
        useBotoxAsPrimary
          ? "Because your hair is bleached or chemically processed, Hair Botox restores fibre strength while taming frizz."
          : "Our Brazilian Keratin reduces frizz and volume for ~4 months with effortless daily styling and gradual fade.",
        answers
      );
      alternatives.push(
        buildRecommendation(
          pickServiceById(useBotoxAsPrimary ? "brazilian-keratin" : "hair-botox"),
          useBotoxAsPrimary ? "Stronger Smoothing (~4 mo)" : "Deep Repair & Gloss",
          useBotoxAsPrimary
            ? "Temporary Brazilian smoothing if your strands are strong enough for light heat sealing."
            : "Intensive conditioning & frizz reduction rated 5.0★ — lighter and gentler than Keratin.",
          answers
        ),
        buildRecommendation(
          pickServiceById(isReturning ? "touchup-nanoplasty" : "full-nanoplasty"),
          "Upgrade · 100% Straight (6–8 mo)",
          "Choose Signature Nanoplasty if you want guaranteed 100% straightness even air-dried.",
          answers
        )
      );
    }
  } else if (goal === "frizz-only") {
    primary = buildRecommendation(
      pickFrizzByLength(),
      "Best Match · Keeps Natural Texture",
      "Eliminates unwanted frizz for up to 4 weeks without straightening or flattening your natural waves or curls.",
      answers
    );
    alternatives.push(
      buildRecommendation(
        isAfro ? pickBotoxAfroByLength() : pickServiceById("hair-botox"),
        "Longer-Lasting Anti-Frizz (2–3 mo)",
        "Deep restorative treatment for extra shine and softness with gentle curl relaxation.",
        answers
      ),
      buildRecommendation(
        pickServiceById("hair-care-program"),
        "3-Week Salon Care Plan",
        "Alternates Reconstruction, Hydration & Nutrition over 3 weeks to lock moisture into frizz-prone curls.",
        answers
      )
    );
  } else if (goal === "repair") {
    primary = buildRecommendation(
      pickServiceById("extreme-recovery"),
      "Best Match · Intensive Reconstruction",
      "Infused with high-intensity Marine Protein Complex (up to 100× more keratin) to rescue fragile or over-processed strands.",
      answers
    );
    alternatives.push(
      buildRecommendation(
        pickServiceById("hair-care-program"),
        "3-Week Complete Plan · AU$ 120",
        "Structured 3-week personalised salon protocol covering Reconstruction, Hydration and Nutrition.",
        answers
      ),
      buildRecommendation(
        isAfro ? pickBotoxAfroByLength() : pickServiceById("hair-botox"),
        "Repair + Sleek Finish",
        "Combines deep conditioning repair with lasting frizz control and mirror-like shine.",
        answers
      )
    );
  } else {
    // styling: cut, blowdry & extensions
    if (hasTapes) {
      primary = buildRecommendation(
        pickServiceById("tape-extensions-removal"),
        "Best Match · Tape Extension Care",
        "Safe professional tape-in removal including salon wash, blow-dry and styling.",
        answers
      );
      alternatives.push(
        buildRecommendation(
          pickServiceById("tape-extensions-retape"),
          "Re-tape & New Extension Sets",
          "Re-taping or 21.5\" / 25\" extension sets (wash, blow-dry & styling included).",
          answers
        ),
        buildRecommendation(
          pickHaircutBlowdryByLength(),
          "Fresh Cut & Salon Blow-Dry",
          "Tailored haircut and glossy blow-dry matched to your hair length.",
          answers
        )
      );
    } else {
      primary = buildRecommendation(
        pickHaircutBlowdryByLength(),
        "Best Match · Cut & Signature Finish",
        "Tailored haircut paired with our glossy salon blow-dry calibrated for your exact length.",
        answers
      );
      alternatives.push(
        buildRecommendation(
          pickBlowdryByLength(),
          "Blow-Dry Only",
          "Sleek, polished blow-dry matched to your hair length (hot tool add-on +AU$ 15).",
          answers
        ),
        buildRecommendation(
          pickServiceById("haircut-basic"),
          "Haircut + Dry Off · AU$ 100",
          "Precision haircut including professional wash and natural dry-off.",
          answers
        ),
        buildRecommendation(
          pickServiceById("tape-extensions-retape"),
          "Tape Extensions",
          "Re-tape maintenance or 21.5\" / 25\" packet sets (in-person colour match required).",
          answers
        )
      );
    }
  }

  // If user flagged tape extensions on a smoothing/repair goal, also surface Tape Removal right in alternatives
  if (hasTapes && goal !== "styling") {
    alternatives.unshift(
      buildRecommendation(
        pickServiceById("tape-extensions-removal"),
        "Step Before Treatment",
        "Safe removal of your current tape-in extensions (with wash & blow-dry) before your smoothing appointment.",
        answers
      )
    );
  }

  const addons = [
    pickServiceById("after-wash"),
    pickServiceById("treatment-trim"),
    pickServiceById("pre-wash"),
  ];

  return {
    primary,
    alternatives: alternatives.slice(0, 3),
    addons,
    restrictionCallouts,
  };
}
