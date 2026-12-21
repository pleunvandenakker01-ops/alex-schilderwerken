// lib/google-reviews.ts
//
// Eén databron voor de reviewsectie.
// Zolang GOOGLE_PLACE_ID / GOOGLE_PLACES_API_KEY niet gezet zijn, valt hij terug
// op data/reviews.json. Zet je beide env vars, dan schakelt hij automatisch over
// op de live Google-reviews. Geen codewijziging nodig.

import fallback from "@/data/reviews.json";

export type Review = {
  author: string;
  place: string | null;
  photo: string | null;
  reviewUrl: string | null;
  rating: number;
  text: string;
  when: string;
};

export type ReviewData = {
  source: "google" | "eigen";
  rating: number | null;
  total: number | null;
  mapsUrl: string | null;
  reviews: Review[];
};

// Publiek Google-profiel van Alex Schilderwerken. Wordt gebruikt voor de
// "Bekijk alle reviews op Google"-knop en als terugval wanneer de Places API
// zelf geen googleMapsUri meegeeft.
export const GOOGLE_REVIEWS_URL = "https://maps.app.goo.gl/cbJNWTjHwDQLhgVL7";

const PLACE_ID = process.env.GOOGLE_PLACE_ID;
const API_KEY = process.env.GOOGLE_PLACES_API_KEY;

export async function getReviews(): Promise<ReviewData> {
  if (!PLACE_ID || !API_KEY) return fallbackData();

  try {
    const res = await fetch(
      `https://places.googleapis.com/v1/places/${PLACE_ID}?languageCode=nl&regionCode=NL`,
      {
        headers: {
          "X-Goog-Api-Key": API_KEY,
          "X-Goog-FieldMask": "rating,userRatingCount,googleMapsUri,reviews",
        },
        // 1x per 24 uur verversen. Nieuwe reviews staan binnen een dag op de site
        // en je zit op ~30 API-calls per maand — ruim binnen de gratis laag.
        next: { revalidate: 86400 },
      }
    );

    if (!res.ok) {
      console.error("Places API gaf status", res.status);
      return fallbackData();
    }

    const data = await res.json();

    const reviews: Review[] = (data.reviews ?? [])
      .map((r: any): Review => ({
        author: r.authorAttribution?.displayName ?? "Google-gebruiker",
        place: null,
        photo: r.authorAttribution?.photoUri ?? null,
        reviewUrl: r.googleMapsUri ?? null,
        rating: r.rating ?? 5,
        text: (r.originalText?.text ?? r.text?.text ?? "").trim(),
        when: r.relativePublishTimeDescription ?? "",
      }))
      .filter((r: Review) => r.text.length > 0);

    // Geen reviews met tekst terug? Dan liever de eigen citaten dan een lege sectie.
    if (reviews.length === 0) return fallbackData();

    return {
      source: "google",
      rating: data.rating ?? null,
      total: data.userRatingCount ?? null,
      mapsUrl: data.googleMapsUri ?? null,
      reviews,
    };
  } catch (err) {
    console.error("Places API onbereikbaar:", err);
    return fallbackData();
  }
}

function fallbackData(): ReviewData {
  return {
    source: "eigen",
    rating: null,
    total: null,
    mapsUrl: null,
    reviews: fallback as Review[],
  };
}

// ---------------------------------------------------------------------------
// Pages Router? Dan werkt `next: { revalidate }` niet. Haal die optie weg en
// roep getReviews() aan vanuit getStaticProps:
//
//   export async function getStaticProps() {
//     return { props: { data: await getReviews() }, revalidate: 86400 };
//   }
// ---------------------------------------------------------------------------
