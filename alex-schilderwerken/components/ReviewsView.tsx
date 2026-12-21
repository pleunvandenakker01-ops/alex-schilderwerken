"use client";

// components/ReviewsView.tsx
// Client component — de reviewsectie als vloeiende marquee-slider.
// De data komt als prop binnen vanuit de server component Reviews.tsx (getReviews()),
// dus uit data/reviews.json en straks uit de Google Places API.
// De teksten komen uit de NL/EN-schakelaar.

import AnimatedSection from "@/components/ui/AnimatedSection";
import { useLanguage } from "@/contexts/LanguageContext";
import { GOOGLE_REVIEWS_URL } from "@/lib/google-reviews";
import type { ReviewData, Review } from "@/lib/google-reviews";

export default function ReviewsView({ data }: { data: ReviewData }) {
  const { t } = useLanguage();
  if (data.reviews.length === 0) return null;

  // De marquee schuift precies -50%, dus de rij moet exact twee keer dezelfde
  // set bevatten. De tweede set is puur decoratief → aria-hidden.
  const track = [...data.reviews, ...data.reviews];

  return (
    <section className="py-28 bg-background border-t border-border overflow-hidden">
      <div className="max-w-7xl mx-auto px-6 lg:px-8">
        <AnimatedSection className="mb-14">
          <span className="text-accent text-xs font-semibold tracking-[0.2em] uppercase block mb-3">
            {t.reviews.eyebrow}
          </span>
          <h2
            id="reviews-titel"
            className="font-display text-4xl lg:text-5xl xl:text-6xl font-bold text-foreground leading-none"
          >
            {t.reviews.title}
          </h2>

          {data.source === "google" && data.rating && (
            <a
              href={data.mapsUrl ?? GOOGLE_REVIEWS_URL}
              target="_blank"
              rel="noopener noreferrer"
              className="mt-5 inline-flex items-center gap-3 text-sm text-muted hover:text-foreground transition-colors duration-300"
            >
              <Stars rating={Math.round(data.rating)} suffix={t.reviews.starsSuffix} />
              <span>
                {data.rating.toFixed(1)} {t.reviews.onGoogle}
                {data.total
                  ? ` · ${data.total} ${
                      data.total === 1 ? t.reviews.reviewSingular : t.reviews.reviewPlural
                    }`
                  : ""}
              </span>
            </a>
          )}
        </AnimatedSection>
      </div>

      {/* Marquee — vloeiende slider, pauzeert wanneer je erover hovert */}
      <div className="group relative select-none" aria-labelledby="reviews-titel">
        <div className="absolute left-0 top-0 bottom-0 w-16 sm:w-32 z-10 bg-gradient-to-r from-background to-transparent pointer-events-none" />
        <div className="absolute right-0 top-0 bottom-0 w-16 sm:w-32 z-10 bg-gradient-to-l from-background to-transparent pointer-events-none" />

        <ul className="flex w-max gap-4 animate-marquee group-hover:[animation-play-state:paused]">
          {track.map((review, i) => (
            <li
              key={`${review.reviewUrl ?? review.author}-${i}`}
              className="w-[320px] sm:w-[380px] flex-shrink-0"
              aria-hidden={i >= data.reviews.length ? true : undefined}
            >
              <Card
                review={review}
                isGoogle={data.source === "google"}
                starsSuffix={t.reviews.starsSuffix}
                viewOnGoogle={t.reviews.viewOnGoogle}
              />
            </li>
          ))}
        </ul>
      </div>

      <div className="max-w-7xl mx-auto px-6 lg:px-8">
        <div className="mt-14 flex justify-center">
          <a
            href={GOOGLE_REVIEWS_URL}
            target="_blank"
            rel="noopener noreferrer"
            className="group/cta inline-flex items-center gap-2 border border-border hover:border-accent/50 text-muted hover:text-foreground px-6 py-3 text-sm font-semibold rounded-sm transition-all duration-500"
          >
            {t.reviews.allOnGoogle}
            <svg
              className="w-4 h-4 group-hover/cta:translate-x-1 transition-transform duration-300"
              fill="none"
              viewBox="0 0 24 24"
              stroke="currentColor"
              strokeWidth={2}
            >
              <path strokeLinecap="round" strokeLinejoin="round" d="M17 8l4 4m0 0l-4 4m4-4H3" />
            </svg>
          </a>
        </div>
      </div>
    </section>
  );
}

function Card({
  review,
  isGoogle,
  starsSuffix,
  viewOnGoogle,
}: {
  review: Review;
  isGoogle: boolean;
  starsSuffix: string;
  viewOnGoogle: string;
}) {
  const classes =
    "flex flex-col gap-4 h-full w-full p-7 rounded-sm bg-card border border-border border-t-2 border-t-accent transition-all duration-500 hover:border-accent/50 hover:shadow-glow-md";

  const body = (
    <>
      <Stars rating={review.rating} suffix={starsSuffix} />

      <p className="flex-1 text-sm leading-relaxed text-muted">{review.text}</p>

      <footer className="flex items-center gap-3 pt-4 border-t border-border">
        {review.photo ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img
            src={review.photo}
            alt=""
            width={40}
            height={40}
            loading="lazy"
            className="w-10 h-10 rounded-full object-cover flex-shrink-0"
          />
        ) : (
          <span
            aria-hidden="true"
            className="w-10 h-10 rounded-full flex-shrink-0 grid place-items-center bg-accent/15 text-accent font-semibold"
          >
            {review.author.charAt(0)}
          </span>
        )}
        <span className="min-w-0">
          <strong className="block text-sm font-semibold text-foreground truncate">
            {review.author}
          </strong>
          {(review.place || review.when) && (
            <span className="block text-xs text-muted/70">{review.place ?? review.when}</span>
          )}
        </span>
      </footer>
    </>
  );

  if (isGoogle && review.reviewUrl) {
    return (
      <a
        href={review.reviewUrl}
        target="_blank"
        rel="noopener noreferrer"
        className={`${classes} no-underline`}
      >
        {body}
        <span className="sr-only">{viewOnGoogle}</span>
      </a>
    );
  }

  return <div className={classes}>{body}</div>;
}

function Stars({ rating, suffix }: { rating: number; suffix: string }) {
  return (
    <span className="inline-flex gap-0.5" aria-label={`${rating} ${suffix}`}>
      {Array.from({ length: 5 }, (_, i) => (
        <svg
          key={i}
          viewBox="0 0 20 20"
          width={14}
          height={14}
          aria-hidden="true"
          className={i < rating ? "fill-accent" : "fill-border"}
        >
          <path d="M10 1.6l2.5 5.4 5.9.7-4.4 4 1.2 5.8L10 14.6 4.8 17.5 6 11.7 1.6 7.7l5.9-.7z" />
        </svg>
      ))}
    </span>
  );
}
