import { NextResponse } from "next/server";
import {
  GOOGLE_REVIEWS_SUMMARY,
  GoogleReviewItem,
  RIVIERA_GOOGLE_PLACE_ID,
  RIVIERA_GOOGLE_REVIEWS,
  inferReviewTopic,
} from "@/data/landing/rivieraReviews";

export const revalidate = 21600; // Revalida a cada 6 horas

interface LegacyPlaceReview {
  author_name?: string;
  profile_photo_url?: string;
  rating?: number;
  text?: string;
  time?: number;
}

interface LegacyPlaceDetailsResponse {
  status?: string;
  result?: {
    rating?: number;
    user_ratings_total?: number;
    url?: string;
    reviews?: LegacyPlaceReview[];
  };
}

const AVATAR_TONES = [
  "#1a73e8",
  "#188038",
  "#d93025",
  "#9334e6",
  "#c26401",
  "#007b83",
  "#c5221f",
  "#3f51b5",
];

function resolvePlaceId(): string {
  return process.env.GOOGLE_PLACE_ID?.trim() || RIVIERA_GOOGLE_PLACE_ID;
}

/** No Google, avatares com '/a-/' são fotos reais enviadas pelo usuário; '/a/' são letras padrão */
function hasRealGooglePhoto(url?: string): boolean {
  return Boolean(url && url.includes("/a-/"));
}

async function fetchSortedReviews(
  placeId: string,
  apiKey: string,
  sort: "most_relevant" | "newest"
): Promise<LegacyPlaceDetailsResponse | null> {
  const url =
    "https://maps.googleapis.com/maps/api/place/details/json?" +
    new URLSearchParams({
      place_id: placeId,
      fields: "rating,user_ratings_total,url,reviews",
      reviews_sort: sort,
      reviews_no_translations: "true",
      language: "en",
      key: apiKey,
    }).toString();

  const res = await fetch(url, { next: { revalidate: 21600 } });
  if (!res.ok) return null;
  return (await res.json()) as LegacyPlaceDetailsResponse;
}

export async function GET() {
  const apiKey = process.env.GOOGLE_PLACES_API_KEY?.trim();

  if (!apiKey) {
    return NextResponse.json(
      {
        source: "fallback",
        rating: GOOGLE_REVIEWS_SUMMARY.rating,
        totalCount: GOOGLE_REVIEWS_SUMMARY.totalCount,
        googleUrl: GOOGLE_REVIEWS_SUMMARY.googleUrl,
        reviews: RIVIERA_GOOGLE_REVIEWS,
      },
      {
        headers: {
          "Cache-Control": "public, s-maxage=3600, stale-while-revalidate=86400",
        },
      }
    );
  }

  try {
    const placeId = resolvePlaceId();

    const [relevantRes, newestRes] = await Promise.all([
      fetchSortedReviews(placeId, apiKey, "most_relevant"),
      fetchSortedReviews(placeId, apiKey, "newest"),
    ]);

    const primaryResult =
      relevantRes?.status === "OK"
        ? relevantRes.result
        : newestRes?.status === "OK"
          ? newestRes.result
          : null;

    if (!primaryResult) {
      throw new Error("Google Places API returned non-OK status");
    }

    const combinedRaw = [
      ...(relevantRes?.result?.reviews ?? []),
      ...(newestRes?.result?.reviews ?? []),
    ];

    // Filtra ESTRITAMENTE avaliações 5★ com texto e FOTO REAL de perfil no Google (/a-/)
    const seen = new Set<string>();
    const withRealPhotos: GoogleReviewItem[] = [];

    for (const rev of combinedRaw) {
      const text = rev.text?.trim();
      const author = rev.author_name?.trim();
      const photo = rev.profile_photo_url?.trim();
      if (!text || !author || rev.rating !== 5) continue;
      if (!hasRealGooglePhoto(photo)) continue;

      const key = author.toLowerCase();
      if (seen.has(key)) continue;
      seen.add(key);

      withRealPhotos.push({
        id: `google-live-${rev.time ?? withRealPhotos.length}-${withRealPhotos.length}`,
        author,
        avatarUrl: photo!,
        avatarBg: AVATAR_TONES[withRealPhotos.length % AVATAR_TONES.length],
        rating: 5,
        topic: inferReviewTopic(text),
        quote: text,
        slot: ((withRealPhotos.length % 8) + 1) as GoogleReviewItem["slot"],
      });
    }

    // Completa até 8 slots com as avaliações reais de perfis com foto curadas (sem duplicar autor)
    for (const curated of RIVIERA_GOOGLE_REVIEWS) {
      if (withRealPhotos.length >= 8) break;
      const key = curated.author.toLowerCase();
      if (seen.has(key)) continue;
      seen.add(key);
      withRealPhotos.push({
        ...curated,
        slot: ((withRealPhotos.length % 8) + 1) as GoogleReviewItem["slot"],
      });
    }

    const liveRating =
      typeof primaryResult.rating === "number"
        ? primaryResult.rating.toFixed(1)
        : GOOGLE_REVIEWS_SUMMARY.rating;

    const liveTotal =
      typeof primaryResult.user_ratings_total === "number"
        ? `${primaryResult.user_ratings_total}+`
        : GOOGLE_REVIEWS_SUMMARY.totalCount;

    return NextResponse.json(
      {
        source: "google",
        rating: liveRating,
        totalCount: liveTotal,
        googleUrl: primaryResult.url || GOOGLE_REVIEWS_SUMMARY.googleUrl,
        reviews: withRealPhotos.slice(0, 8),
      },
      {
        headers: {
          "Cache-Control": "public, s-maxage=21600, stale-while-revalidate=86400",
        },
      }
    );
  } catch {
    return NextResponse.json(
      {
        source: "fallback",
        rating: GOOGLE_REVIEWS_SUMMARY.rating,
        totalCount: GOOGLE_REVIEWS_SUMMARY.totalCount,
        googleUrl: GOOGLE_REVIEWS_SUMMARY.googleUrl,
        reviews: RIVIERA_GOOGLE_REVIEWS,
      },
      {
        headers: {
          "Cache-Control": "public, s-maxage=1800, stale-while-revalidate=86400",
        },
      }
    );
  }
}
