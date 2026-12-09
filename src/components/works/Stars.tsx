import type { CSSProperties } from "react";
import styles from "./works.module.css";

/** Complexity meter 1..5, drawn as five square lamps. */
export default function Stars({ value, label }: { value: number; label?: string }) {
  return (
    <span
      className={styles.stars}
      role="img"
      title={`${label ?? "Complexity"}: ${value}/5`}
      aria-label={`${label ?? "Complexity"} ${value} of 5`}
    >
      {Array.from({ length: 5 }, (_, i) => (
        <span
          key={i}
          className={`${styles.pip} ${i < value ? styles.pipOn : ""}`}
          style={{ "--i": i } as CSSProperties}
          aria-hidden="true"
        />
      ))}
    </span>
  );
}
