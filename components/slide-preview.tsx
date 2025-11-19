import { useState } from "react";
import type { SlideSection } from "@/lib/types";
import styles from "./slide-preview.module.css";

interface SlidePreviewProps {
  slide: SlideSection;
  index: number;
}

export function SlidePreview({ slide, index }: SlidePreviewProps) {
  const [showNotes, setShowNotes] = useState(false);

  return (
    <article className={styles.card}>
      <span className={styles.index}>Slide {index + 1}</span>
      <header>
        <p className={styles.layout}>{slide.layout}</p>
        <h3 className={styles.title}>{slide.title}</h3>
      </header>
      <ul className={styles.bullets}>
        {slide.bullets.map((bullet, bulletIndex) => (
          <li key={bulletIndex}>{bullet}</li>
        ))}
      </ul>
      <button
        type="button"
        className={styles.notesToggle}
        onClick={() => setShowNotes((prev) => !prev)}
      >
        {showNotes ? "Hide speaker notes" : "Show speaker notes"}
      </button>
      {showNotes && <p className={styles.notes}>{slide.speakerNotes}</p>}
    </article>
  );
}
