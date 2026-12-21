// components/Reviews.tsx
// Server component — draait op de server, dus de API key komt nooit in de browser.
// De data wordt hier opgehaald en doorgegeven aan ReviewsView, dat de NL/EN-teksten
// via de taalschakelaar rendert (net als de andere secties).
// Gebruik: <Reviews /> op de plek waar nu de oude reviewsectie staat.

import { getReviews } from "@/lib/google-reviews";
import ReviewsView from "./ReviewsView";

export default async function Reviews() {
  const data = await getReviews();
  return <ReviewsView data={data} />;
}
