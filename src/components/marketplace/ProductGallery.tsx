"use client";

import { useState } from "react";
import { ProductCover } from "./ProductPreview";
import styles from "./ProductGallery.module.css";

export function ProductGallery({ images, name }: { images: string[]; name: string }) {
  const [selected, setSelected] = useState(0);
  return (
    <section className={styles.gallery} aria-label="Product previews">
      <div className={styles.stage} aria-live="polite">
        <ProductCover key={images[selected]} src={images[selected]} alt={name + " preview " + (selected + 1)}
          sizes="(max-width: 850px) 92vw, (max-width: 1400px) 55vw, 760px" />
      </div>
      {images.length > 1 && (
        <div className={styles.thumbnails}>
          {images.map((image, index) => (
            <button key={image} type="button" aria-pressed={selected === index} onClick={() => setSelected(index)}
              aria-label={"Show preview " + (index + 1) + " of " + images.length}>
              <ProductCover src={image} sizes="96px" />
            </button>
          ))}
        </div>
      )}
    </section>
  );
}
