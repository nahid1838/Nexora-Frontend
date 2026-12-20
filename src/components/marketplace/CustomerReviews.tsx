import type { HighlightsProps } from "./getHighlights";
import styles from "./MarketplaceHighlights.module.css";
import cards from "./CustomerReviews.module.css";

const previewLength = 110;

export async function CustomerReviews({ highlightsPromise }: HighlightsProps) {
  const reviews = (await highlightsPromise)?.reviews;
  if (!Array.isArray(reviews)) {
    return (
      <div id="reviews" className={styles.error} role="status">
        <p>Customer reviews are unavailable right now.</p>
        <form action="/#reviews"><button>Try again</button></form>
      </div>
    );
  }

  return (
    <div className={styles.highlights}>
      <section id="reviews" aria-labelledby="reviews-title">
        <div className={styles.heading}>
          <h2 id="reviews-title">Customer <span>Reviews</span></h2>
        </div>
        {reviews.length ? (
          <ul className={styles.products + " " + cards.grid}>
            {reviews.map(({ id, reviewer, product, rating, comment }) => (
              <li key={id} className={cards.card}>
                <span className={cards.rating} role="img" aria-label={rating + " out of 5 stars"}>
                  {"★".repeat(rating)}{"☆".repeat(5 - rating)}
                </span>
                <blockquote>
                  {comment.length > previewLength ? (
                    <details>
                      <summary>
                        <span className={cards.preview}>{Array.from(comment).slice(0, previewLength).join("").trimEnd()}… </span>
                        <span className={cards.more}>Read more</span>
                        <span className={cards.less}>Show less</span>
                      </summary>
                      {comment}
                    </details>
                  ) : comment}
                </blockquote>
                <div className={cards.author}>
                  <strong>{reviewer}</strong>
                  <span>Verified purchase</span>
                  <p>{product}</p>
                </div>
              </li>
            ))}
          </ul>
        ) : <p className={styles.empty}>Reviews will appear here when verified buyers share their feedback.</p>}
      </section>
    </div>
  );
}
