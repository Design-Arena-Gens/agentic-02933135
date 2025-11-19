import styles from "./agent-timeline.module.css";

export type TimelineStatus = "idle" | "active" | "done";

export interface TimelineStep {
  id: string;
  title: string;
  description: string;
  status: TimelineStatus;
}

export function AgentTimeline({ steps }: { steps: TimelineStep[] }) {
  return (
    <ul className={styles.timeline}>
      {steps.map((step) => {
        const markerClass =
          step.status === "done"
            ? styles.markerDone
            : step.status === "active"
            ? styles.markerActive
            : "";
        const stepClass =
          step.status === "done"
            ? styles.stepDone
            : step.status === "active"
            ? styles.stepActive
            : "";

        return (
          <li key={step.id} className={`${styles.step} ${stepClass}`}>
            <span className={`${styles.marker} ${markerClass}`} aria-hidden />
            <div className={styles.content}>
              <h4 className={styles.title}>{step.title}</h4>
              <p className={styles.description}>{step.description}</p>
            </div>
          </li>
        );
      })}
    </ul>
  );
}
