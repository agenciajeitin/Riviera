"use client";

import React, { useEffect, useMemo, useRef, useState } from "react";
import {
  AlertCircle,
  ArrowLeft,
  ArrowRight,
  Check,
  ChevronDown,
  ChevronUp,
  Clock,
  Plus,
  RotateCcw,
  Search,
  Sparkles,
  Star,
  X,
} from "lucide-react";
import {
  CONSULTATION_GOALS,
  ConsultationAnswers,
  ConsultationGoalId,
  FRESHA_ALL_SERVICES_URL,
  HAIR_LENGTH_OPTIONS,
  HAIR_TYPE_OPTIONS,
  HairLengthId,
  HairTypeId,
  RESTRICTION_OPTIONS,
  RIVIERA_SERVICES,
  RestrictionId,
  RivieraServiceItem,
  buildFreshaMultiBookingUrl,
  getRecommendedServices,
} from "@/data/landing/rivieraServices";
import { InteractiveWindow } from "./InteractiveWindow";
import { AfroVisualMode, HairLengthMannequin } from "./HairLengthMannequin";
import { FreshaLogoSvg } from "@/components/landing/ui/FreshaLogoSvg";

const DIRECTORY_FILTERS = [
  { id: "all", label: "All (31)" },
  { id: "nanoplasty", label: "Nanoplasty" },
  { id: "keratin", label: "Brazilian Keratin" },
  { id: "botox", label: "Hair Botox" },
  { id: "frizz-control", label: "Frizz Control" },
  { id: "recovery", label: "Repair & Care" },
  { id: "haircut", label: "Haircut & Blowdry" },
  { id: "extensions", label: "Tape Extensions" },
  { id: "wash", label: "Pre / After Wash" },
] as const;

type DirectoryFilterId = (typeof DIRECTORY_FILTERS)[number]["id"];

const AUTOCOMPLETE_PRIORITY_TERMS = [
  "Nanoplasty",
  "Nanoplasty Full Application",
  "Nanoplasty Touch-Up",
  "Afro Nanoplasty",
  "Brazilian Keratin",
  "Hair Botox",
  "Frizz Control",
  "Extreme Recovery",
  "Marine Protein",
  "3-Week Recovery Plan",
  "Haircut",
  "Blowdry",
  "Tape Extensions",
  "Pre-Care Wash",
  "After-Care Wash",
  "Fringe Nanoplasty",
];

const SEARCH_INTENT_CATEGORIES: Array<{
  triggers: string[];
  categories: RivieraServiceItem["categorySlug"][];
}> = [
  {
    triggers: ["straight", "straighten", "alisamento", "liso", "progressiva", "organic", "nano", "sleek", "air"],
    categories: ["nanoplasty", "touch-up", "afro-nanoplasty"],
  },
  {
    triggers: ["keratin", "queratina", "smooth", "smoothing", "volume", "soft", "softer"],
    categories: ["keratin", "botox", "frizz-control"],
  },
  {
    triggers: ["botox", "shine", "brilho", "gloss", "hidrat", "mask", "nutrition"],
    categories: ["botox", "recovery", "keratin"],
  },
  {
    triggers: ["frizz", "humidity", "umidade", "curl", "curly", "wave", "wavy", "cacho", "ondulado"],
    categories: ["frizz-control", "keratin", "botox"],
  },
  {
    triggers: ["damage", "damaged", "bleach", "bleached", "blonde", "loiro", "descolorido", "dry", "repair", "recover", "recovery", "reconstruct", "protein", "marine", "broken", "ressecado", "quebrado"],
    categories: ["recovery", "botox"],
  },
  {
    triggers: ["cut", "haircut", "trim", "corte", "fringe", "franja", "bangs", "layers"],
    categories: ["haircut", "blowdry"],
  },
  {
    triggers: ["blow", "blowdry", "escova", "style", "styling", "finish", "event"],
    categories: ["blowdry", "haircut"],
  },
  {
    triggers: ["extension", "extensions", "tape", "mega", "megahair", "install", "removal", "move"],
    categories: ["extensions"],
  },
  {
    triggers: ["afro", "coarse", "crespo", "coily", "kinky", "thick", "dense"],
    categories: ["afro-nanoplasty", "nanoplasty"],
  },
  {
    triggers: ["touch", "retouch", "root", "roots", "raiz", "manutencao", "maintenance", "returning"],
    categories: ["touch-up", "extensions"],
  },
  {
    triggers: ["wash", "lavagem", "shampoo", "detox", "pre", "after", "post", "cleanse"],
    categories: ["wash"],
  },
];

const RELATED_CATEGORY_MAP: Record<
  RivieraServiceItem["categorySlug"],
  RivieraServiceItem["categorySlug"][]
> = {
  nanoplasty: ["touch-up", "keratin", "wash"],
  "touch-up": ["nanoplasty", "wash", "botox"],
  "afro-nanoplasty": ["nanoplasty", "recovery", "wash"],
  keratin: ["botox", "frizz-control", "nanoplasty"],
  botox: ["keratin", "recovery", "frizz-control"],
  "frizz-control": ["keratin", "botox", "nanoplasty"],
  recovery: ["botox", "wash", "haircut"],
  haircut: ["blowdry", "recovery"],
  blowdry: ["haircut", "frizz-control"],
  extensions: ["haircut", "blowdry"],
  wash: ["nanoplasty", "recovery"],
};

function normalizeSearchText(str: string): string {
  return str
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase()
    .trim();
}

function editDistance(a: string, b: string): number {
  if (a === b) return 0;
  if (!a.length) return b.length;
  if (!b.length) return a.length;
  if (Math.abs(a.length - b.length) > 2) return 3;

  const prev = Array.from({ length: b.length + 1 }, (_, i) => i);
  const curr = new Array<number>(b.length + 1);

  for (let i = 1; i <= a.length; i++) {
    curr[0] = i;
    for (let j = 1; j <= b.length; j++) {
      const cost = a[i - 1] === b[j - 1] ? 0 : 1;
      curr[j] = Math.min(prev[j] + 1, curr[j - 1] + 1, prev[j - 1] + cost);
    }
    for (let j = 0; j <= b.length; j++) {
      prev[j] = curr[j];
    }
  }
  return prev[b.length];
}

const ALL_AUTOCOMPLETE_CANDIDATES: string[] = Array.from(
  new Set([
    ...AUTOCOMPLETE_PRIORITY_TERMS,
    ...RIVIERA_SERVICES.map((s) => s.shortName),
    ...RIVIERA_SERVICES.map((s) => s.name),
    ...RIVIERA_SERVICES.map((s) => s.category),
  ])
);

interface ServicePairingItem {
  service: RivieraServiceItem;
  reason: string;
}

const SERVICE_BY_ID = new Map(RIVIERA_SERVICES.map((s) => [s.id, s]));

/** Retorna complementos ("batata frita & refri") e alternativas semelhantes para os serviços selecionados */
function getSmartPairingsForSelection(selectedServices: RivieraServiceItem[]): {
  addTogether: ServicePairingItem[];
  similarOptions: ServicePairingItem[];
} {
  if (selectedServices.length === 0) {
    return { addTogether: [], similarOptions: [] };
  }

  const selectedIds = new Set(selectedServices.map((s) => s.id));
  const primary = selectedServices[0];

  const addCandidates: Array<{ id: string; reason: string }> = [];
  const similarCandidates: Array<{ id: string; reason: string }> = [];

  for (const svc of selectedServices) {
    switch (svc.categorySlug) {
      case "nanoplasty":
      case "touch-up":
      case "afro-nanoplasty":
        addCandidates.push(
          { id: "treatment-trim", reason: "Exclusive trim while in treatment" },
          { id: "pre-wash", reason: "Arriving without freshly washed hair" },
          { id: "after-wash", reason: "First post-treatment wash & silk finish" },
          { id: "extreme-recovery", reason: "Extra marine-protein protection" }
        );
        if (svc.id === "full-nanoplasty") {
          similarCandidates.push(
            { id: "touchup-nanoplasty", reason: "Returning client (< 8 mo)? Save AU$ 100+" },
            { id: "brazilian-keratin", reason: "Softer smoothing with natural gradual fade" },
            { id: "hair-botox", reason: "Mirror shine & volume control" }
          );
        } else if (svc.id === "touchup-nanoplasty") {
          similarCandidates.push(
            { id: "full-nanoplasty", reason: "Full root-to-tip application" },
            { id: "brazilian-keratin", reason: "Softer smoothing alternative" },
            { id: "hair-botox", reason: "Shine & softness boost" }
          );
        } else {
          similarCandidates.push(
            { id: "brazilian-keratin-afro", reason: "Softer volume & frizz control for Afro hair" },
            { id: "botox-afro-mid-back", reason: "Deep nourishment & shine without full straightening" },
            { id: "full-nanoplasty", reason: "Standard hair texture option" }
          );
        }
        break;

      case "keratin":
        addCandidates.push(
          { id: "treatment-trim", reason: "Exclusive trim while in treatment" },
          { id: "pre-wash", reason: "Pre-session clarifying wash" },
          { id: "after-wash", reason: "Post-treatment salon wash" },
          { id: "extreme-recovery", reason: "Boost strength for fragile strands" }
        );
        similarCandidates.push(
          { id: "full-nanoplasty", reason: "Upgrade to 100% straight guarantee" },
          { id: "hair-botox", reason: "Lighter anti-frizz & shine boost" },
          { id: "frizz-mid-back", reason: "Keep natural curls with zero frizz" }
        );
        break;

      case "botox":
        addCandidates.push(
          { id: "treatment-trim", reason: "Fresh ends trim during your visit" },
          { id: "pre-wash", reason: "Pre-treatment wash" },
          { id: "extreme-recovery", reason: "Deep marine-protein rescue" },
          { id: "blowdry-midback", reason: "Polished salon blowdry finish" }
        );
        similarCandidates.push(
          { id: "brazilian-keratin", reason: "Longer-lasting smoothing (3–4 months)" },
          { id: "full-nanoplasty", reason: "100% straight organic finish" },
          { id: "frizz-mid-back", reason: "Gentle frizz control without straightening" }
        );
        break;

      case "frizz-control":
        addCandidates.push(
          { id: "treatment-trim", reason: "Refresh ends during your session" },
          { id: "pre-wash", reason: "Pre-treatment wash" },
          { id: "blowdry-midback", reason: "Sleek salon styling finish" },
          { id: "extreme-recovery", reason: "Add deep hydration & repair" }
        );
        similarCandidates.push(
          { id: "hair-botox", reason: "Longer-lasting shine & smoothness" },
          { id: "brazilian-keratin", reason: "3–4 months volume & frizz reduction" },
          { id: "full-nanoplasty", reason: "Permanent straight air-dry finish" }
        );
        break;

      case "recovery":
        addCandidates.push(
          { id: "treatment-trim", reason: "Remove split ends to lock in repair" },
          { id: "blowdry-midback", reason: "Leave with a glossy blowdry" },
          {
            id: svc.id === "extreme-recovery" ? "hair-care-program" : "extreme-recovery",
            reason:
              svc.id === "extreme-recovery"
                ? "Complete 3-week restoration ritual"
                : "Single intensive marine-protein session",
          },
          { id: "frizz-mid-back", reason: "Gentle frizz shield for fragile hair" }
        );
        similarCandidates.push(
          { id: "hair-botox", reason: "Seal softness & gloss once restored" },
          { id: "haircut-blowdry-midback", reason: "Fresh cut + blowdry refresh" }
        );
        break;

      case "haircut":
        addCandidates.push(
          { id: "extreme-recovery", reason: "Add deep marine-protein repair" },
          { id: "frizz-mid-back", reason: "Add 4-week anti-frizz shield" },
          { id: "hair-botox", reason: "Add glossy Hair Botox treatment" },
          { id: "blowdry-midback", reason: "Finish with a signature blowdry" }
        );
        similarCandidates.push(
          { id: "haircut-blowdry-midback", reason: "Haircut + Blowdry combo" },
          { id: "hair-care-program", reason: "3-Week hair care restoration" }
        );
        break;

      case "blowdry":
        addCandidates.push(
          { id: "haircut-basic", reason: "Pair with a precision haircut" },
          { id: "extreme-recovery", reason: "Deep nourishment before styling" },
          { id: "frizz-mid-back", reason: "Keep blowdry humidity-proof" }
        );
        similarCandidates.push(
          { id: "haircut-blowdry-midback", reason: "Haircut + Blowdry bundle" },
          { id: "hair-botox", reason: "Longer-lasting sleekness" }
        );
        break;

      case "extensions":
        addCandidates.push(
          {
            id:
              svc.id === "tape-extensions-retape"
                ? "tape-extensions-removal"
                : "tape-extensions-retape",
            reason:
              svc.id === "tape-extensions-retape"
                ? "Need old tapes removed first?"
                : "Ready for fresh re-tape & install?",
          },
          { id: "treatment-trim", reason: "Blend extensions naturally with a trim" },
          { id: "extreme-recovery", reason: "Strengthen natural hair between move-ups" },
          { id: "blowdry-long", reason: "Glossy finished styling" }
        );
        similarCandidates.push(
          { id: "hair-botox", reason: "Silky softness & shine" },
          { id: "full-nanoplasty", reason: "Smooth roots to blend with tape-ins" }
        );
        break;

      case "wash":
        addCandidates.push(
          { id: "full-nanoplasty", reason: "Most popular treatment to pair" },
          { id: "touchup-nanoplasty", reason: "Returning client root touch-up" },
          { id: "brazilian-keratin", reason: "Brazilian smoothing ritual" },
          { id: "treatment-trim", reason: "Quick ends trim add-on" }
        );
        similarCandidates.push(
          { id: svc.id === "pre-wash" ? "after-wash" : "pre-wash", reason: "Companion wash service" },
          { id: "blowdry-midback", reason: "Wash + styled salon blowdry" }
        );
        break;
    }
  }

  const dedupe = (list: Array<{ id: string; reason: string }>, exclude: Set<string>, limit: number) => {
    const seen = new Set(exclude);
    const out: ServicePairingItem[] = [];
    for (const item of list) {
      if (seen.has(item.id)) continue;
      const found = SERVICE_BY_ID.get(item.id);
      if (!found) continue;
      seen.add(item.id);
      out.push({ service: found, reason: item.reason });
      if (out.length >= limit) break;
    }
    return out;
  };

  const addTogether = dedupe(addCandidates, selectedIds, 4);
  const excludeForSimilar = new Set([
    ...selectedIds,
    ...addTogether.map((x) => x.service.id),
    primary.id,
  ]);
  const similarOptions = dedupe(similarCandidates, excludeForSimilar, 3);

  return { addTogether, similarOptions };
}

function getDefaultSvForService(svc: RivieraServiceItem): string {
  return (
    svc.directOfferItems ??
    svc.variants?.find((v) => v.variantOfferItems)?.variantOfferItems ??
    svc.offerItemId
  );
}

function buildSelectedFreshaUrl(
  selectedServices: RivieraServiceItem[],
  selectedVariants: Record<string, string>
): string {
  if (selectedServices.length === 0) return FRESHA_ALL_SERVICES_URL;
  const svIds = selectedServices.map(
    (s) => selectedVariants[s.id] ?? getDefaultSvForService(s)
  );
  return buildFreshaMultiBookingUrl(svIds);
}

function HairTextureArt({ type }: { type: HairTypeId }) {
  if (type === "regular-thin") {
    return (
      <svg viewBox="0 0 200 54" width="160" height="44" fill="none" aria-hidden="true">
        <path
          d="M12 16 C 58 10, 142 22, 188 15"
          stroke="currentColor"
          strokeWidth="1.5"
          strokeLinecap="round"
        />
        <path
          d="M12 28 C 58 22, 142 34, 188 27"
          stroke="currentColor"
          strokeWidth="1.5"
          strokeLinecap="round"
          opacity="0.7"
        />
        <path
          d="M12 40 C 58 34, 142 46, 188 39"
          stroke="currentColor"
          strokeWidth="1.5"
          strokeLinecap="round"
          opacity="0.45"
        />
      </svg>
    );
  }
  if (type === "regular-thick") {
    return (
      <svg viewBox="0 0 200 54" width="160" height="44" fill="none" aria-hidden="true">
        <path
          d="M10 15 Q 35 6, 60 15 T 110 15 T 160 15 T 190 15"
          stroke="currentColor"
          strokeWidth="2.3"
          strokeLinecap="round"
        />
        <path
          d="M10 28 Q 35 19, 60 28 T 110 28 T 160 28 T 190 28"
          stroke="currentColor"
          strokeWidth="2.3"
          strokeLinecap="round"
          opacity="0.75"
        />
        <path
          d="M10 41 Q 35 32, 60 41 T 110 41 T 160 41 T 190 41"
          stroke="currentColor"
          strokeWidth="2.3"
          strokeLinecap="round"
          opacity="0.5"
        />
      </svg>
    );
  }
  return (
    <svg viewBox="0 0 200 54" width="160" height="44" fill="none" aria-hidden="true">
      <path
        d="M12 16 c 6 -9, 14 -9, 20 0 s 14 9, 20 0 s 14 -9, 20 0 s 14 9, 20 0 s 14 -9, 20 0 s 14 9, 20 0 s 14 -9, 20 0 s 14 9, 18 0"
        stroke="currentColor"
        strokeWidth="2.4"
        strokeLinecap="round"
      />
      <path
        d="M12 31 c 6 -9, 14 -9, 20 0 s 14 9, 20 0 s 14 -9, 20 0 s 14 9, 20 0 s 14 -9, 20 0 s 14 9, 20 0 s 14 -9, 20 0 s 14 9, 18 0"
        stroke="currentColor"
        strokeWidth="2.4"
        strokeLinecap="round"
        opacity="0.75"
      />
      <path
        d="M12 44 c 6 -8, 14 -8, 20 0 s 14 8, 20 0 s 14 -8, 20 0 s 14 8, 20 0 s 14 -8, 20 0 s 14 8, 20 0 s 14 -8, 20 0 s 14 8, 18 0"
        stroke="currentColor"
        strokeWidth="2.1"
        strokeLinecap="round"
        opacity="0.45"
      />
    </svg>
  );
}

export interface ServiceConsultationWindowProps {
  isOpen: boolean;
  onClose: () => void;
}

export function ServiceConsultationWindow({
  isOpen,
  onClose,
}: ServiceConsultationWindowProps) {
  const [step, setStep] = useState<1 | 2 | 3 | 4 | 5>(1);
  const [searchQuery, setSearchQuery] = useState("");
  const [searchOpen, setSearchOpen] = useState(false);
  const searchInputRef = useRef<HTMLInputElement | null>(null);
  const [directoryCategory, setDirectoryCategory] = useState<DirectoryFilterId>("all");
  const [selectedServiceIds, setSelectedServiceIds] = useState<string[]>([]);
  const [selectedVariants, setSelectedVariants] = useState<Record<string, string>>({});
  const [cartExpanded, setCartExpanded] = useState(true);
  const lastAutoPrimaryRef = useRef<string | null>(null);
  const [hoveredGoalIdx, setHoveredGoalIdx] = useState<number | null>(null);
  const [hoveredLength, setHoveredLength] = useState<HairLengthId | null>(null);
  const [afroMode, setAfroMode] = useState<AfroVisualMode>("down");

  const expandedGoalIdx = hoveredGoalIdx ?? 0;

  const selectedServices = useMemo(
    () =>
      selectedServiceIds
        .map((id) => SERVICE_BY_ID.get(id))
        .filter((s): s is RivieraServiceItem => Boolean(s)),
    [selectedServiceIds]
  );

  const { addTogether, similarOptions } = useMemo(
    () => getSmartPairingsForSelection(selectedServices),
    [selectedServices]
  );

  const getSelectedPriceAud = (svc: RivieraServiceItem): number => {
    const chosenSv = selectedVariants[svc.id];
    if (chosenSv && svc.variants) {
      const matched = svc.variants.find((v) => v.variantOfferItems === chosenSv);
      if (matched) return matched.priceAud;
    }
    return svc.startingPriceAud;
  };

  const selectedTotalAud = useMemo(
    () => selectedServices.reduce((sum, s) => sum + getSelectedPriceAud(s), 0),
    [selectedServices, selectedVariants]
  );

  const toggleServiceSelection = (id: string, preferredVariantSv?: string) => {
    const alreadySelected = selectedServiceIds.includes(id);
    if (alreadySelected) {
      if (lastAutoPrimaryRef.current === id) {
        lastAutoPrimaryRef.current = null;
      }
      setSelectedServiceIds((prev) => prev.filter((item) => item !== id));
      return;
    }
    if (preferredVariantSv) {
      setSelectedVariants((prev) => ({
        ...prev,
        [id]: preferredVariantSv,
      }));
    }
    setCartExpanded(true);
    setSelectedServiceIds((prev) => (prev.includes(id) ? prev : [...prev, id]));
  };

  const replacePrimaryService = (id: string, preferredVariantSv?: string) => {
    lastAutoPrimaryRef.current = null;
    if (preferredVariantSv) {
      setSelectedVariants((prev) => ({
        ...prev,
        [id]: preferredVariantSv,
      }));
    }
    setCartExpanded(true);
    setSelectedServiceIds((prev) => {
      if (prev.includes(id)) return prev;
      if (prev.length === 0) return [id];
      return [id, ...prev.slice(1)];
    });
  };

  const [answers, setAnswers] = useState<ConsultationAnswers>({
    goal: null,
    hairType: null,
    length: null,
    returningNanoplasty: false,
    restrictions: [],
  });

  const isSearching = searchQuery.trim().length > 0;
  const isSearchExpanded = searchOpen || isSearching;
  const effectiveView: "guided" | "directory" = isSearchExpanded ? "directory" : "guided";

  useEffect(() => {
    if (searchOpen) {
      const raf = window.requestAnimationFrame(() => {
        searchInputRef.current?.focus();
      });
      return () => window.cancelAnimationFrame(raf);
    }
  }, [searchOpen]);

  // Autocomplete inline dentro do campo de busca (completa o texto digitado no placeholder)
  const inlineCompletion = useMemo(() => {
    const raw = searchQuery;
    if (!raw.trim()) return null;
    const trimmedStart = raw.replace(/^\s+/, "");
    const normalizePrefix = (v: string) =>
      v
        .normalize("NFD")
        .replace(/[\u0300-\u036f]/g, "")
        .toLowerCase();
    const qNorm = normalizePrefix(trimmedStart);
    if (!qNorm) return null;

    const match = ALL_AUTOCOMPLETE_CANDIDATES.find((candidate) => {
      const cNorm = normalizePrefix(candidate);
      return cNorm.startsWith(qNorm) && cNorm.length > qNorm.length;
    });

    if (!match) return null;
    const suffix = match.slice(qNorm.length);
    return {
      fullText: trimmedStart + suffix,
      suffix,
    };
  }, [searchQuery]);

  // Busca inteligente: resultados diretos + sugestões relacionadas / tolerantes a erros de digitação
  const { directMatches, suggestedMatches } = useMemo(() => {
    const matchesCategory = (svc: RivieraServiceItem) => {
      if (directoryCategory === "all") return true;
      if (directoryCategory === "nanoplasty") {
        return (
          svc.categorySlug === "nanoplasty" ||
          svc.categorySlug === "touch-up" ||
          svc.categorySlug === "afro-nanoplasty"
        );
      }
      if (directoryCategory === "haircut") {
        return svc.categorySlug === "haircut" || svc.categorySlug === "blowdry";
      }
      return svc.categorySlug === directoryCategory;
    };

    const qNorm = normalizeSearchText(searchQuery);
    if (!qNorm) {
      return {
        directMatches: RIVIERA_SERVICES.filter(matchesCategory),
        suggestedMatches: [] as RivieraServiceItem[],
      };
    }

    const tokens = qNorm.split(/\s+/).filter(Boolean);
    const directScored: Array<{ svc: RivieraServiceItem; score: number }> = [];
    const fuzzyScored: Array<{ svc: RivieraServiceItem; score: number }> = [];

    // Identifica categorias por intenção / sinônimo (EN + PT)
    const intentCats = new Set<RivieraServiceItem["categorySlug"]>();
    for (const rule of SEARCH_INTENT_CATEGORIES) {
      const hit = tokens.some((tok) =>
        rule.triggers.some(
          (trig) =>
            trig.startsWith(tok) ||
            tok.startsWith(trig) ||
            (tok.length >= 4 && editDistance(tok, trig) <= 1)
        )
      );
      if (hit) {
        rule.categories.forEach((c) => intentCats.add(c));
      }
    }

    for (const svc of RIVIERA_SERVICES) {
      if (!matchesCategory(svc)) continue;

      const nameNorm = normalizeSearchText(svc.name);
      const shortNorm = normalizeSearchText(svc.shortName);
      const catNorm = normalizeSearchText(svc.category);
      const kwNorm = normalizeSearchText(svc.keywords.join(" "));
      const sumNorm = normalizeSearchText(svc.summary);
      const fullHaystack = `${nameNorm} ${shortNorm} ${catNorm} ${kwNorm} ${sumNorm}`;

      let directScore = 0;
      if (shortNorm.startsWith(qNorm) || nameNorm.startsWith(qNorm)) {
        directScore += 100;
      } else if (shortNorm.includes(qNorm) || nameNorm.includes(qNorm)) {
        directScore += 75;
      } else if (catNorm.includes(qNorm)) {
        directScore += 55;
      } else if (tokens.every((t) => fullHaystack.includes(t))) {
        directScore += 45;
      } else if (fullHaystack.includes(qNorm)) {
        directScore += 35;
      }

      if (directScore > 0) {
        directScored.push({ svc, score: directScore });
        continue;
      }

      // Pontuação fuzzy (erros de digitação, prefixos parciais ou intenção)
      let fuzzyScore = 0;
      const words = `${nameNorm} ${shortNorm} ${catNorm} ${kwNorm}`
        .split(/[^a-z0-9]+/)
        .filter((w) => w.length >= 3);

      for (const tok of tokens) {
        if (tok.length < 2) continue;
        if (words.some((w) => w.startsWith(tok))) {
          fuzzyScore += 30;
          continue;
        }
        if (tok.length >= 3) {
          const maxDist = tok.length >= 6 ? 2 : 1;
          let bestDist = 99;
          for (const w of words) {
            const d = editDistance(tok, w.slice(0, Math.max(tok.length, w.length)));
            const dExact = editDistance(tok, w);
            const minD = Math.min(d, dExact);
            if (minD < bestDist) bestDist = minD;
          }
          if (bestDist <= maxDist) {
            fuzzyScore += bestDist === 1 ? 26 : 16;
          }
        }
      }

      if (intentCats.has(svc.categorySlug)) {
        fuzzyScore += 22;
      }

      if (fuzzyScore >= 16) {
        fuzzyScored.push({ svc, score: fuzzyScore });
      }
    }

    directScored.sort((a, b) => b.score - a.score);
    const directList = directScored.map((item) => item.svc);
    const directIds = new Set(directList.map((s) => s.id));

    // Se já houve resultados diretos, também adiciona sugestões de categorias relacionadas
    if (directList.length > 0 && fuzzyScored.length < 4) {
      const topCat = directList[0].categorySlug;
      const relatedCats = RELATED_CATEGORY_MAP[topCat] ?? [];
      for (const relCat of relatedCats) {
        const candidate = RIVIERA_SERVICES.find(
          (s) =>
            s.categorySlug === relCat &&
            !directIds.has(s.id) &&
            !fuzzyScored.some((f) => f.svc.id === s.id)
        );
        if (candidate) {
          fuzzyScored.push({ svc: candidate, score: 12 });
        }
      }
    }

    fuzzyScored.sort((a, b) => b.score - a.score);
    const suggestedList = fuzzyScored
      .filter((item) => !directIds.has(item.svc.id))
      .slice(0, 4)
      .map((item) => item.svc);

    return {
      directMatches: directList,
      suggestedMatches: suggestedList,
    };
  }, [searchQuery, directoryCategory]);

  const getLengthPricePreview = (lenId: HairLengthId): string | null => {
    if (!answers.goal || !answers.hairType) return null;
    const preview = getRecommendedServices({
      ...answers,
      length: lenId,
    });
    return preview.primary.displayPrice;
  };

  const recommendation = useMemo(() => {
    if (step !== 5 && !answers.goal) return null;
    return getRecommendedServices(answers);
  }, [answers, step]);

  const handleSelectGoal = (goalId: ConsultationGoalId) => {
    const allowsFringeAndReturning = goalId === "straight" || goalId === "smooth";
    setHoveredGoalIdx(null);
    setAnswers((prev) => ({
      ...prev,
      goal: goalId,
      returningNanoplasty: allowsFringeAndReturning ? prev.returningNanoplasty : false,
      length:
        !allowsFringeAndReturning && prev.length === "fringe" ? null : prev.length,
    }));
    setStep(2);
  };

  const handleSelectHairType = (typeId: HairTypeId) => {
    setAnswers((prev) => ({
      ...prev,
      hairType: typeId,
      length:
        typeId === "coarse-afro" && prev.length === "fringe" ? "shoulder" : prev.length,
    }));
    setStep(3);
  };

  const handleSelectLength = (lenId: HairLengthId) => {
    setHoveredLength(null);
    setAnswers((prev) => ({ ...prev, length: lenId }));
    setStep(4);
  };

  const toggleRestriction = (id: RestrictionId) => {
    setAnswers((prev) => ({
      ...prev,
      restrictions: prev.restrictions.includes(id)
        ? prev.restrictions.filter((item) => item !== id)
        : [...prev.restrictions, id],
    }));
  };

  const enterStep5 = () => {
    const rec = getRecommendedServices(answers);
    const primaryId = rec.primary.service.id;
    const primaryVariantSv = rec.primary.matchedVariant?.variantOfferItems;

    if (selectedServiceIds.length === 0) {
      lastAutoPrimaryRef.current = primaryId;
      setSelectedServiceIds([primaryId]);
      setCartExpanded(false);
    } else if (
      lastAutoPrimaryRef.current &&
      selectedServiceIds.includes(lastAutoPrimaryRef.current)
    ) {
      const oldPrimary = lastAutoPrimaryRef.current;
      lastAutoPrimaryRef.current = primaryId;
      setSelectedServiceIds((prev) =>
        Array.from(new Set(prev.map((id) => (id === oldPrimary ? primaryId : id))))
      );
    }

    if (primaryVariantSv) {
      setSelectedVariants((prev) => ({
        ...prev,
        [primaryId]: primaryVariantSv,
      }));
    }

    setStep(5);
  };

  const resetConsultation = () => {
    setAnswers({
      goal: null,
      hairType: null,
      length: null,
      returningNanoplasty: false,
      restrictions: [],
    });
    setSelectedServiceIds([]);
    setSelectedVariants({});
    setHoveredLength(null);
    setHoveredGoalIdx(null);
    setAfroMode("down");
    lastAutoPrimaryRef.current = null;
    setStep(1);
    setSearchQuery("");
  };

  const selectedGoalObj = CONSULTATION_GOALS.find((g) => g.id === answers.goal);
  const selectedTypeObj = HAIR_TYPE_OPTIONS.find((t) => t.id === answers.hairType);
  const selectedLengthObj = HAIR_LENGTH_OPTIONS.find((l) => l.id === answers.length);

  const availableLengths = HAIR_LENGTH_OPTIONS.filter((opt) => {
    if (opt.id !== "fringe") return true;
    return (
      answers.hairType !== "coarse-afro" &&
      (answers.goal === "straight" || answers.goal === "smooth")
    );
  });

  const activeSilhouetteLength: HairLengthId =
    hoveredLength ?? answers.length ?? "mid-back";

  const stepsMeta = [
    {
      num: 1 as const,
      label: "Your Goal",
      done: step > 1 && Boolean(answers.goal),
      unlocked: true,
      detail: selectedGoalObj?.title,
    },
    {
      num: 2 as const,
      label: "Hair Type",
      done: step > 2 && Boolean(answers.hairType),
      unlocked: Boolean(answers.goal),
      detail: selectedTypeObj?.label.split("—")[0]?.trim(),
    },
    {
      num: 3 as const,
      label: "Length",
      done: step > 3 && Boolean(answers.length),
      unlocked: Boolean(answers.hairType),
      detail: selectedLengthObj?.shortLabel,
    },
    {
      num: 4 as const,
      label: "Hair Notes",
      done: step > 4,
      unlocked: Boolean(answers.length),
      detail: answers.returningNanoplasty ? "Returning client" : undefined,
    },
    {
      num: 5 as const,
      label: "Your Match",
      done: false,
      unlocked: Boolean(answers.length),
      detail: undefined,
    },
  ];

  return (
    <InteractiveWindow
      isOpen={isOpen}
      onClose={onClose}
      title="Riviera Beauty — Service Consultation"
      showCloseButton={false}
    >
      <div
        className={`rv-services__window-content${
          effectiveView === "guided" && step === 1 ? " is-fit" : ""
        }`}
      >
        {/* ─── BARRA SUPERIOR: TÍTULO À ESQUERDA + BUSCA EXPANSÍVEL E OPEN FRESHA À DIREITA ─── */}
        <div className="rv-services__toolbar">
          <h2
            className="rv-services__bar-title"
            onClick={() => {
              if (isSearchExpanded) {
                setSearchQuery("");
                setSearchOpen(false);
              }
            }}
          >
            Discover Your Treatment
          </h2>

          <div className="rv-services__toolbar-actions">
            <div
              className={`rv-services__search-wrap${isSearchExpanded ? " is-open" : ""}`}
            >
              {!isSearchExpanded ? (
                <button
                  type="button"
                  className="rv-services__search-trigger"
                  onClick={() => {
                    setDirectoryCategory("all");
                    setSearchOpen(true);
                  }}
                  aria-label="Search services"
                  title="Search all services"
                >
                  <Search size={15} aria-hidden="true" />
                </button>
              ) : (
                <div className="rv-services__search-field">
                  <Search size={14} className="rv-services__search-icon" aria-hidden="true" />

                  {inlineCompletion && (
                    <div className="rv-services__search-ghost" aria-hidden="true">
                      <span className="rv-services__search-ghost-typed">{searchQuery}</span>
                      <span className="rv-services__search-ghost-rest">
                        {inlineCompletion.suffix}
                      </span>
                    </div>
                  )}

                  <input
                    ref={searchInputRef}
                    type="text"
                    autoComplete="off"
                    spellCheck={false}
                    value={searchQuery}
                    onChange={(e) => {
                      setSearchQuery(e.target.value);
                      if (e.target.value.trim() && directoryCategory !== "all") {
                        setDirectoryCategory("all");
                      }
                    }}
                    onKeyDown={(e) => {
                      if (
                        inlineCompletion &&
                        (e.key === "Tab" ||
                          (e.key === "ArrowRight" &&
                            e.currentTarget.selectionStart === searchQuery.length))
                      ) {
                        e.preventDefault();
                        setSearchQuery(inlineCompletion.fullText);
                        return;
                      }
                      if (e.key === "Escape") {
                        e.stopPropagation();
                        if (searchQuery) {
                          setSearchQuery("");
                        } else {
                          setSearchOpen(false);
                        }
                      }
                    }}
                    placeholder="Search any service (e.g. Nanoplasty, Keratin, Botox...)"
                    className={`rv-services__search-input${
                      inlineCompletion ? " has-autocomplete" : ""
                    }`}
                    aria-label="Search Riviera Beauty services by name"
                  />

                  {inlineCompletion && (
                    <button
                      type="button"
                      className="rv-services__search-tab"
                      onMouseDown={(e) => e.preventDefault()}
                      onClick={() => {
                        setSearchQuery(inlineCompletion.fullText);
                        searchInputRef.current?.focus();
                      }}
                      title="Complete suggestion (Tab)"
                    >
                      Tab
                    </button>
                  )}

                  <button
                    type="button"
                    className="rv-services__search-clear"
                    onMouseDown={(e) => e.preventDefault()}
                    onClick={() => {
                      if (searchQuery) {
                        setSearchQuery("");
                        searchInputRef.current?.focus();
                      } else {
                        setSearchOpen(false);
                      }
                    }}
                    aria-label={searchQuery ? "Clear search" : "Close search"}
                    title={searchQuery ? "Clear search" : "Back to step-by-step guide"}
                  >
                    <X size={12} />
                  </button>
                </div>
              )}
            </div>

            <a
              href={FRESHA_ALL_SERVICES_URL}
              target="_blank"
              rel="noopener noreferrer"
              className="rv-services__all-fresha"
              title="Open the complete Riviera Beauty menu on Fresha with nothing pre-selected"
            >
              <FreshaLogoSvg size={13} />
              <span>Open Fresha</span>
            </a>

            <button
              type="button"
              className="rv-services__icon-btn"
              onClick={onClose}
              aria-label="Close service consultation"
              title="Close (Esc)"
            >
              <X size={15} aria-hidden="true" />
            </button>
          </div>
        </div>

        {/* ─── MODO 1: CONSULTA STEP-BY-STEP ─── */}
        {effectiveView === "guided" && (
          <>
            <nav className="rv-stepper" aria-label="Consultation progress">
              {stepsMeta.map((item) => {
                const isActive = step === item.num;

                if (isActive) {
                  return (
                    <button
                      key={item.num}
                      type="button"
                      className="rv-stepper__active"
                      aria-current="step"
                    >
                      <span className="rv-stepper__num">{item.num}</span>
                      <span>{item.label}</span>
                    </button>
                  );
                }

                if (item.done) {
                  return (
                    <button
                      key={item.num}
                      type="button"
                      className="rv-stepper__check"
                      onClick={() => setStep(item.num)}
                      title={item.detail ? `${item.label} · ${item.detail}` : item.label}
                      aria-label={`Return to ${item.label}${item.detail ? `: ${item.detail}` : ""}`}
                    >
                      <Check size={14} strokeWidth={2.5} aria-hidden="true" />
                    </button>
                  );
                }

                return (
                  <button
                    key={item.num}
                    type="button"
                    disabled={!item.unlocked}
                    className={`rv-stepper__upcoming${item.unlocked ? " is-unlocked" : ""}`}
                    onClick={() => {
                      if (!item.unlocked) return;
                      if (item.num === 5) {
                        enterStep5();
                      } else {
                        setStep(item.num);
                      }
                    }}
                  >
                    <span className="rv-stepper__num rv-stepper__num--muted">{item.num}</span>
                    <span>{item.label}</span>
                  </button>
                );
              })}
            </nav>

            {step === 1 && (
              <div key="step-1" className="rv-stage">
                <div className="rv-stage__top">
                  <h3 className="rv-stage__question">
                    What does your hair need most right now?
                  </h3>
                </div>

                <div
                  className="rv-goals-accordion"
                  onMouseLeave={() => setHoveredGoalIdx(null)}
                >
                  {CONSULTATION_GOALS.map((goal, idx) => {
                    const isExpanded = expandedGoalIdx === idx;
                    return (
                      <button
                        key={goal.id}
                        type="button"
                        onMouseEnter={() => setHoveredGoalIdx(idx)}
                        onFocus={() => setHoveredGoalIdx(idx)}
                        onClick={() => handleSelectGoal(goal.id)}
                        className={`rv-goal-card${isExpanded ? " is-expanded" : ""}${
                          answers.goal === goal.id ? " is-selected" : ""
                        }`}
                      >
                        <img
                          src={goal.image}
                          alt={goal.title}
                          className="rv-goal-card__img"
                          style={{ objectPosition: goal.imagePosition ?? "center" }}
                        />
                        <div className="rv-goal-card__scrim" aria-hidden="true" />

                        <span className="rv-goal-card__top-arrow" aria-hidden="true">
                          <ArrowRight size={17} />
                        </span>

                        <span className="rv-goal-card__collapsed-title" aria-hidden={isExpanded}>
                          {goal.collapsedLines.map((line) => (
                            <span key={line} className="rv-goal-card__collapsed-line">
                              {line}
                            </span>
                          ))}
                        </span>

                        <div className="rv-goal-card__body">
                          <span className="rv-goal-card__eyebrow">{goal.eyebrow}</span>
                          <h4 className="rv-goal-card__question">{goal.question}</h4>
                          <span className="rv-goal-card__outcome">{goal.outcome}</span>
                        </div>
                      </button>
                    );
                  })}
                </div>
              </div>
            )}

            {step === 2 && (
              <div key="step-2" className="rv-stage">
                <div className="rv-stage__top">
                  <h3 className="rv-stage__question">
                    How would you describe your natural hair type?
                  </h3>
                </div>

                <div className="rv-type-grid">
                  {HAIR_TYPE_OPTIONS.map((opt) => (
                    <button
                      key={opt.id}
                      type="button"
                      onClick={() => handleSelectHairType(opt.id)}
                      className={`rv-type-card${answers.hairType === opt.id ? " is-selected" : ""}`}
                    >
                      <div className="rv-type-card__art">
                        <HairTextureArt type={opt.id} />
                      </div>
                      <span className="rv-type-card__badge">{opt.badge}</span>
                      <h4 className="rv-type-card__title">{opt.label}</h4>
                      <p className="rv-type-card__sub">{opt.subtitle}</p>
                      <p className="rv-type-card__detail">{opt.detail}</p>
                    </button>
                  ))}
                </div>

                <div className="rv-stage__footer">
                  <button type="button" className="rv-btn-secondary" onClick={() => setStep(1)}>
                    <ArrowLeft size={15} />
                    <span>Back to Goal</span>
                  </button>
                </div>
              </div>
            )}

            {step === 3 && (
              <div key="step-3" className="rv-stage">
                <div className="rv-stage__top">
                  <h3 className="rv-stage__question">Where does your hair currently reach?</h3>
                </div>

                <div className="rv-length-layout">
                  <HairLengthMannequin
                    activeLength={activeSilhouetteLength}
                    hairType={answers.hairType}
                    afroMode={afroMode}
                    onChangeAfroMode={setAfroMode}
                  />

                  <div className="rv-length-list">
                    {availableLengths.map((opt) => {
                      const previewPrice = getLengthPricePreview(opt.id);
                      return (
                        <button
                          key={opt.id}
                          type="button"
                          onMouseEnter={() => setHoveredLength(opt.id)}
                          onMouseLeave={() => setHoveredLength(null)}
                          onFocus={() => setHoveredLength(opt.id)}
                          onBlur={() => setHoveredLength(null)}
                          onClick={() => handleSelectLength(opt.id)}
                          className={`rv-length-btn${
                            answers.length === opt.id ? " is-selected" : ""
                          }`}
                        >
                          <div>
                            <span className="rv-length-btn__name">{opt.label}</span>
                            <span className="rv-length-btn__hint">{opt.hint}</span>
                          </div>
                          {previewPrice && (
                            <span className="rv-length-btn__price">{previewPrice}</span>
                          )}
                        </button>
                      );
                    })}
                  </div>
                </div>

                <div className="rv-stage__footer">
                  <button type="button" className="rv-btn-secondary" onClick={() => setStep(2)}>
                    <ArrowLeft size={15} />
                    <span>Back to Hair Type</span>
                  </button>
                </div>
              </div>
            )}

            {step === 4 && (
              <div key="step-4" className="rv-stage">
                <div className="rv-stage__top">
                  <h3 className="rv-stage__question">
                    Any important details before we match your ritual?
                  </h3>
                </div>

                <div className="rv-notes-grid">
                  {(answers.goal === "straight" || answers.goal === "smooth") && (
                    <div>
                      <h4 className="rv-notes-block__title">
                        Have you had a Nanoplasty at Riviera Beauty within the last 8 months?
                      </h4>
                      <div className="rv-returning-row">
                        <button
                          type="button"
                          onClick={() =>
                            setAnswers((prev) => ({ ...prev, returningNanoplasty: false }))
                          }
                          className={`rv-choice-card${
                            answers.returningNanoplasty === false ? " is-selected" : ""
                          }`}
                        >
                          <div className="rv-choice-card__head">
                            <span>No — First time (or over 8 months ago)</span>
                            {answers.returningNanoplasty === false && <Check size={16} />}
                          </div>
                          <p className="rv-choice-card__desc">
                            Matches Full Application for complete root-to-tip transformation.
                          </p>
                        </button>

                        <button
                          type="button"
                          onClick={() =>
                            setAnswers((prev) => ({ ...prev, returningNanoplasty: true }))
                          }
                          className={`rv-choice-card${
                            answers.returningNanoplasty === true ? " is-selected" : ""
                          }`}
                        >
                          <div className="rv-choice-card__head">
                            <span>Yes — Returning Riviera client (within 8 months)</span>
                            {answers.returningNanoplasty === true && <Check size={16} />}
                          </div>
                          <p className="rv-choice-card__desc">
                            Unlocks exclusive Touch-Up Nanoplasty pricing (saves AU$ 100+).
                          </p>
                        </button>
                      </div>
                    </div>
                  )}

                  <div>
                    <h4 className="rv-notes-block__title">
                      Select any hair conditions or preferences that apply{" "}
                      <span style={{ opacity: 0.55, fontSize: "0.75em" }}>(optional)</span>
                    </h4>
                    <div className="rv-restrictions-grid">
                      {RESTRICTION_OPTIONS.map((opt) => {
                        const checked = answers.restrictions.includes(opt.id);
                        return (
                          <button
                            key={opt.id}
                            type="button"
                            onClick={() => toggleRestriction(opt.id)}
                            className={`rv-choice-card${checked ? " is-selected" : ""}`}
                          >
                            <div className="rv-choice-card__head">
                              <span>{opt.label}</span>
                              {checked && <Check size={16} />}
                            </div>
                            <p className="rv-choice-card__desc">{opt.description}</p>
                          </button>
                        );
                      })}
                    </div>
                  </div>
                </div>

                <div className="rv-stage__footer">
                  <button type="button" className="rv-btn-secondary" onClick={() => setStep(3)}>
                    <ArrowLeft size={15} />
                    <span>Back to Length</span>
                  </button>

                  <button type="button" className="rv-btn-primary" onClick={enterStep5}>
                    <span>See My Personalised Treatments</span>
                    <ArrowRight size={16} />
                  </button>
                </div>
              </div>
            )}

            {step === 5 && recommendation && (
              <div
                key="step-5"
                className={`rv-stage${selectedServices.length > 0 ? " has-floating-cart" : ""}`}
              >
                <div className="rv-results-summary">
                  <div className="rv-results-pills">
                    {selectedGoalObj && (
                      <span className="rv-results-pill">{selectedGoalObj.title}</span>
                    )}
                    {selectedTypeObj && (
                      <span className="rv-results-pill">{selectedTypeObj.label}</span>
                    )}
                    {selectedLengthObj && (
                      <span className="rv-results-pill">{selectedLengthObj.label}</span>
                    )}
                    {answers.returningNanoplasty && (
                      <span className="rv-results-pill">Returning Client (&lt; 8 mo)</span>
                    )}
                    {answers.restrictions.includes("want-addons") && (
                      <span className="rv-results-pill">Add-ons Unlocked</span>
                    )}
                  </div>

                  <button
                    type="button"
                    className="rv-btn-secondary"
                    onClick={resetConsultation}
                  >
                    <RotateCcw size={13} />
                    <span>Start Over</span>
                  </button>
                </div>

                {recommendation.restrictionCallouts.map((msg) => (
                  <div key={msg} className="rv-callout-banner">
                    <AlertCircle size={18} style={{ flexShrink: 0, marginTop: 2 }} />
                    <span>{msg}</span>
                  </div>
                ))}

                <article className="rv-best-card">
                  <div className="rv-best-card__media">
                    <img
                      src={recommendation.primary.service.image}
                      alt={recommendation.primary.service.name}
                      className="rv-best-card__img"
                    />
                    {recommendation.primary.service.rating && (
                      <span className="rv-best-card__rating">
                        <Star size={13} fill="#e2cda8" color="#e2cda8" />
                        {recommendation.primary.service.rating.score} (
                        {recommendation.primary.service.rating.count} reviews)
                      </span>
                    )}
                  </div>

                  <div className="rv-best-card__content">
                    <span className="rv-best-card__badge">{recommendation.primary.badge}</span>
                    <h3 className="rv-best-card__title">
                      {recommendation.primary.service.name}
                    </h3>
                    <p className="rv-best-card__reason">{recommendation.primary.reason}</p>

                    <div className="rv-matched-box">
                      <div>
                        <span className="rv-matched-box__label">Matched for your hair</span>
                        <span className="rv-matched-box__option">
                          {recommendation.primary.matchedVariant?.label ??
                            selectedLengthObj?.label ??
                            "Standard Session"}
                        </span>
                      </div>

                      <div className="rv-matched-box__meta">
                        <span className="rv-matched-box__price">
                          {recommendation.primary.displayPrice}
                        </span>
                        <span className="rv-matched-box__dur">
                          <Clock
                            size={13}
                            style={{ display: "inline", verticalAlign: "-2px", marginRight: 4 }}
                          />
                          {recommendation.primary.displayDuration}
                        </span>
                      </div>
                    </div>

                    <ul className="rv-best-card__highlights">
                      {recommendation.primary.service.highlights.map((h) => (
                        <li key={h}>
                          <Check size={14} color="#e2cda8" />
                          <span>{h}</span>
                        </li>
                      ))}
                    </ul>

                    {(() => {
                      const primarySelected = selectedServiceIds.includes(
                        recommendation.primary.service.id
                      );
                      const primarySv = recommendation.primary.matchedVariant?.variantOfferItems;
                      const bookHref = primarySelected
                        ? buildSelectedFreshaUrl(selectedServices, selectedVariants)
                        : recommendation.primary.bookingUrl;
                      const bookLabel = primarySelected
                        ? selectedServices.length > 1
                          ? `Book All ${selectedServices.length} on Fresha`
                          : "Book on Fresha"
                        : "Book this treatment on Fresha";

                      return (
                        <div className="rv-best-card__cta-row">
                          <div className="rv-best-card__cta-buttons">
                            <button
                              type="button"
                              onClick={() =>
                                toggleServiceSelection(
                                  recommendation.primary.service.id,
                                  primarySv
                                )
                              }
                              className={`rv-best-card__select-btn${
                                primarySelected ? " is-selected" : ""
                              }`}
                            >
                              {primarySelected ? (
                                <>
                                  <Check size={13} aria-hidden="true" />
                                  <span>Selected in Session</span>
                                </>
                              ) : (
                                <>
                                  <Plus size={13} aria-hidden="true" />
                                  <span>Add to Session</span>
                                </>
                              )}
                            </button>

                            <a
                              href={bookHref}
                              target="_blank"
                              rel="noopener noreferrer"
                              className="rv-fresha-cta"
                            >
                              <FreshaLogoSvg size={12} />
                              <span>{bookLabel}</span>
                              <ArrowRight size={13} aria-hidden="true" />
                            </a>
                          </div>

                          <span className="rv-fresha-hint">
                            Select or combine treatments below — your choices open pre-selected on Fresha.
                          </span>
                        </div>
                      );
                    })()}

                    {recommendation.primary.extraNotes.map((note) => (
                      <p key={note} className="rv-best-card__note">
                        Note: {note}
                      </p>
                    ))}
                  </div>
                </article>

                <h4 className="rv-subhead">Other great options for your hair</h4>
                <div className="rv-alt-grid">
                  {recommendation.alternatives.map((alt) => {
                    const isSelected = selectedServiceIds.includes(alt.service.id);
                    const altSv = alt.matchedVariant?.variantOfferItems;
                    return (
                      <article
                        key={alt.service.id}
                        className={`rv-alt-card${isSelected ? " is-selected" : ""}`}
                      >
                        <div>
                          <span className="rv-alt-card__badge">{alt.badge}</span>
                          <h5 className="rv-alt-card__title">{alt.service.shortName}</h5>
                          <p className="rv-alt-card__reason">{alt.reason}</p>
                        </div>

                        <div style={{ display: "flex", flexDirection: "column", gap: 10 }}>
                          <div className="rv-alt-card__price-row">
                            <span className="rv-alt-card__price">{alt.displayPrice}</span>
                            <span className="rv-alt-card__dur">
                              {alt.matchedVariant ? `${alt.matchedVariant.label} · ` : ""}
                              {alt.displayDuration}
                            </span>
                          </div>

                          <button
                            type="button"
                            onClick={() => toggleServiceSelection(alt.service.id, altSv)}
                            className={`rv-alt-card__cta${isSelected ? " is-selected" : ""}`}
                          >
                            {isSelected ? (
                              <>
                                <Check size={13} aria-hidden="true" />
                                <span>Selected · Remove</span>
                              </>
                            ) : (
                              <>
                                <Plus size={13} aria-hidden="true" />
                                <span>Add to Session</span>
                              </>
                            )}
                          </button>
                        </div>
                      </article>
                    );
                  })}
                </div>

                <h4 className="rv-subhead">Exclusive treatment add-ons</h4>
                <div className="rv-addons-strip">
                  {recommendation.addons.map((addon) => {
                    const isSelected = selectedServiceIds.includes(addon.id);
                    return (
                      <button
                        key={addon.id}
                        type="button"
                        onClick={() => toggleServiceSelection(addon.id)}
                        className={`rv-addon-item${isSelected ? " is-selected" : ""}`}
                      >
                        <div style={{ textAlign: "left" }}>
                          <span className="rv-addon-item__name">{addon.shortName}</span>
                          <span className="rv-addon-item__meta">
                            AU$ {addon.startingPriceAud} · {addon.durationSummary}
                          </span>
                        </div>
                        <span
                          className={`rv-directory__select-pill${isSelected ? " is-selected" : ""}`}
                        >
                          {isSelected ? (
                            <>
                              <Check size={12} aria-hidden="true" />
                              <span>Selected</span>
                            </>
                          ) : (
                            <>
                              <Plus size={12} aria-hidden="true" />
                              <span>Add</span>
                            </>
                          )}
                        </span>
                      </button>
                    );
                  })}
                </div>

                <div className="rv-stage__footer">
                  <button type="button" className="rv-btn-secondary" onClick={() => setStep(4)}>
                    <ArrowLeft size={15} />
                    <span>Adjust Answers</span>
                  </button>

                  <a
                    href={FRESHA_ALL_SERVICES_URL}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="rv-btn-secondary"
                    style={{ textDecoration: "none" }}
                  >
                    <FreshaLogoSvg size={12} />
                    <span>Open full Fresha menu</span>
                  </a>
                </div>
              </div>
            )}
          </>
        )}

        {/* ─── MODO 2: BUSCA INSTANTÂNEA / DIRETÓRIO DE TODOS OS 31 SERVIÇOS ─── */}
        {effectiveView === "directory" && (
          <div className="rv-stage">
            <div className="rv-stage__top">
              <h3 className="rv-stage__question">
                {isSearching
                  ? `Results for “${searchQuery.trim()}”`
                  : "Browse every Riviera Beauty service"}
              </h3>
            </div>

            <div className="rv-directory__chips">
              {DIRECTORY_FILTERS.map((cat) => (
                <button
                  key={cat.id}
                  type="button"
                  onClick={() => setDirectoryCategory(cat.id)}
                  className={`rv-directory__chip${
                    directoryCategory === cat.id ? " is-active" : ""
                  }`}
                >
                  {cat.label}
                </button>
              ))}
            </div>

            {directMatches.length > 0 && (
              <div
                className={`rv-directory__list${
                  selectedServices.length > 0 ? " has-floating-cart" : ""
                }`}
              >
                {directMatches.map((svc) => {
                  const isSelected = selectedServiceIds.includes(svc.id);
                  return (
                    <div
                      key={svc.id}
                      role="button"
                      tabIndex={0}
                      onClick={() => toggleServiceSelection(svc.id)}
                      onKeyDown={(e) => {
                        if (e.key === "Enter" || e.key === " ") {
                          e.preventDefault();
                          toggleServiceSelection(svc.id);
                        }
                      }}
                      className={`rv-directory__item${isSelected ? " is-selected" : ""}`}
                    >
                      <div>
                        <h4 className="rv-directory__name">{svc.name}</h4>
                        <span className="rv-directory__meta">
                          {svc.hasVariants ? "From " : ""}AU$ {svc.startingPriceAud} ·{" "}
                          {svc.durationSummary}
                          {svc.longevity ? ` · ${svc.longevity}` : ""}
                        </span>
                      </div>

                      <div className="rv-directory__actions">
                        <span className={`rv-directory__select-pill${isSelected ? " is-selected" : ""}`}>
                          {isSelected ? (
                            <>
                              <Check size={12} aria-hidden="true" />
                              <span>Selected</span>
                            </>
                          ) : (
                            <>
                              <Plus size={12} aria-hidden="true" />
                              <span>Select</span>
                            </>
                          )}
                        </span>
                      </div>
                    </div>
                  );
                })}
              </div>
            )}

            {isSearching && suggestedMatches.length > 0 && (
              <div className="rv-directory__suggestions">
                <div className="rv-directory__suggestions-head">
                  <Sparkles size={13} aria-hidden="true" />
                  <span>
                    {directMatches.length === 0
                      ? "Could this be what you're looking for?"
                      : "Related treatments you might be looking for"}
                  </span>
                </div>

                <div className="rv-directory__list">
                  {suggestedMatches.map((svc) => {
                    const isSelected = selectedServiceIds.includes(svc.id);
                    return (
                      <div
                        key={svc.id}
                        role="button"
                        tabIndex={0}
                        onClick={() => toggleServiceSelection(svc.id)}
                        onKeyDown={(e) => {
                          if (e.key === "Enter" || e.key === " ") {
                            e.preventDefault();
                            toggleServiceSelection(svc.id);
                          }
                        }}
                        className={`rv-directory__item rv-directory__item--suggested${
                          isSelected ? " is-selected" : ""
                        }`}
                      >
                        <div>
                          <h4 className="rv-directory__name">{svc.name}</h4>
                          <span className="rv-directory__meta">
                            {svc.hasVariants ? "From " : ""}AU$ {svc.startingPriceAud} ·{" "}
                            {svc.durationSummary}
                            {svc.longevity ? ` · ${svc.longevity}` : ""}
                          </span>
                        </div>

                        <div className="rv-directory__actions">
                          <span
                            className={`rv-directory__select-pill${isSelected ? " is-selected" : ""}`}
                          >
                            {isSelected ? (
                              <>
                                <Check size={12} aria-hidden="true" />
                                <span>Selected</span>
                              </>
                            ) : (
                              <>
                                <Plus size={12} aria-hidden="true" />
                                <span>Select</span>
                              </>
                            )}
                          </span>
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>
            )}

            {directMatches.length === 0 && suggestedMatches.length === 0 && (
              <div style={{ padding: "36px 0", textAlign: "center" }}>
                <p style={{ margin: "0 0 16px", opacity: 0.72 }}>
                  No services matched “{searchQuery}”. Try searching for Nanoplasty, Keratin,
                  Botox, Frizz, Recovery, Haircut or Blowdry.
                </p>
                <a
                  href={FRESHA_ALL_SERVICES_URL}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="rv-btn-primary"
                >
                  <FreshaLogoSvg size={12} />
                  <span>Open Fresha</span>
                </a>
              </div>
            )}

            <div className="rv-stage__footer">
              <button
                type="button"
                className="rv-btn-secondary"
                onClick={() => {
                  setSearchQuery("");
                  setSearchOpen(false);
                }}
              >
                <Sparkles size={13} />
                <span>Discover Your Treatment</span>
              </button>

              <a
                href={FRESHA_ALL_SERVICES_URL}
                target="_blank"
                rel="noopener noreferrer"
                className="rv-btn-primary"
              >
                <FreshaLogoSvg size={12} />
                <span>View All Services on Fresha</span>
              </a>
            </div>
          </div>
        )}

        {/* BOXZINHO FLUTUANTE COMPARTILHADO (BUSCA + PASSO 5) COM SERVIÇOS SELECIONADOS + COMPLEMENTOS + FRESHA */}
        {selectedServices.length > 0 &&
          (effectiveView === "directory" || step === 5) && (
            <aside
              className={`rv-cart-box${cartExpanded ? " is-open" : ""}`}
              aria-label="Selected services"
            >
              <div className="rv-cart-box__header">
                <button
                  type="button"
                  className="rv-cart-box__toggle"
                  onClick={() => setCartExpanded((v) => !v)}
                  aria-expanded={cartExpanded}
                >
                  <span className="rv-cart-box__badge">{selectedServices.length}</span>
                  <div className="rv-cart-box__title-wrap">
                    <span className="rv-cart-box__title">Selected Treatments</span>
                    <span className="rv-cart-box__total">Est. from AU$ {selectedTotalAud}</span>
                  </div>
                  {cartExpanded ? <ChevronDown size={15} /> : <ChevronUp size={15} />}
                </button>

                <button
                  type="button"
                  className="rv-cart-box__clear"
                  onClick={() => {
                    lastAutoPrimaryRef.current = null;
                    setSelectedServiceIds([]);
                    setSelectedVariants({});
                  }}
                >
                  Clear
                </button>
              </div>

              {cartExpanded && (
                <div className="rv-cart-box__body" data-lenis-prevent>
                  <div className="rv-cart-box__list">
                    {selectedServices.map((svc) => {
                      const chosenSv = selectedVariants[svc.id] ?? getDefaultSvForService(svc);
                      const itemPrice = getSelectedPriceAud(svc);
                      return (
                        <div key={svc.id} className="rv-cart-item">
                          <div className="rv-cart-item__main">
                            <span className="rv-cart-item__name">{svc.shortName}</span>
                            <span className="rv-cart-item__price">AU$ {itemPrice}</span>
                            <button
                              type="button"
                              className="rv-cart-item__remove"
                              onClick={() => toggleServiceSelection(svc.id)}
                              aria-label={`Remove ${svc.shortName}`}
                            >
                              <X size={11} />
                            </button>
                          </div>

                          {svc.variants && svc.variants.length > 1 && (
                            <select
                              className="rv-cart-item__select"
                              value={chosenSv}
                              aria-label={`Choose option for ${svc.shortName}`}
                              onChange={(e) =>
                                setSelectedVariants((prev) => ({
                                  ...prev,
                                  [svc.id]: e.target.value,
                                }))
                              }
                            >
                              {svc.variants.map((v) => (
                                <option
                                  key={v.variantOfferItems ?? v.label}
                                  value={v.variantOfferItems ?? svc.offerItemId}
                                >
                                  {v.label} · AU$ {v.priceAud}
                                </option>
                              ))}
                            </select>
                          )}
                        </div>
                      );
                    })}
                  </div>

                  {addTogether.length > 0 && (
                    <div className="rv-cart-section">
                      <span className="rv-cart-section__head">
                        <Sparkles size={11} aria-hidden="true" />
                        <span>Add together</span>
                      </span>
                      <div className="rv-cart-pairings">
                        {addTogether.map(({ service, reason }) => (
                          <button
                            key={service.id}
                            type="button"
                            className="rv-cart-pair"
                            onClick={() => toggleServiceSelection(service.id)}
                          >
                            <div className="rv-cart-pair__info">
                              <span className="rv-cart-pair__name">{service.shortName}</span>
                              <span className="rv-cart-pair__reason">
                                {reason} · AU$ {service.startingPriceAud}
                              </span>
                            </div>
                            <span className="rv-cart-pair__add">
                              <Plus size={11} aria-hidden="true" />
                              <span>Add</span>
                            </span>
                          </button>
                        ))}
                      </div>
                    </div>
                  )}

                  {similarOptions.length > 0 && (
                    <div className="rv-cart-section">
                      <span className="rv-cart-section__head">
                        <span>Similar treatments</span>
                      </span>
                      <div className="rv-cart-pairings">
                        {similarOptions.map(({ service, reason }) => (
                          <div key={service.id} className="rv-cart-pair rv-cart-pair--static">
                            <div className="rv-cart-pair__info">
                              <span className="rv-cart-pair__name">{service.shortName}</span>
                              <span className="rv-cart-pair__reason">
                                {reason} · AU$ {service.startingPriceAud}
                              </span>
                            </div>
                            <div className="rv-cart-pair__btns">
                              <button
                                type="button"
                                className="rv-cart-pair__switch"
                                onClick={() => replacePrimaryService(service.id)}
                              >
                                Switch
                              </button>
                              <button
                                type="button"
                                className="rv-cart-pair__add"
                                onClick={() => toggleServiceSelection(service.id)}
                              >
                                <Plus size={11} aria-hidden="true" />
                              </button>
                            </div>
                          </div>
                        ))}
                      </div>
                    </div>
                  )}
                </div>
              )}

              <div className="rv-cart-box__footer">
                <a
                  href={buildSelectedFreshaUrl(selectedServices, selectedVariants)}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="rv-cart-box__cta"
                >
                  <FreshaLogoSvg size={12} />
                  <span>
                    {selectedServices.length === 1
                      ? "Book Selected on Fresha"
                      : `Book All ${selectedServices.length} on Fresha`}
                  </span>
                  <ArrowRight size={13} aria-hidden="true" />
                </a>
              </div>
            </aside>
          )}
      </div>
    </InteractiveWindow>
  );
}
