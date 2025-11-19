"use client";

import { useCallback, useMemo, useState, type ChangeEvent } from "react";
import { generatePresentation } from "@/lib/generate-presentation";
import type { PresentationInput, PresentationPlan } from "@/lib/types";
import { AgentTimeline, type TimelineStep } from "./agent-timeline";
import { SlidePreview } from "./slide-preview";
import styles from "./presentation-agent.module.css";

const pipelineTemplate: Omit<TimelineStep, "status">[] = [
  {
    id: "discover",
    title: "Discover the brief",
    description: "Digest the topic, objective and audience nuances.",
  },
  {
    id: "architect",
    title: "Architect storyline",
    description: "Sequence the slides and craft the narrative spine.",
  },
  {
    id: "design",
    title: "Design slide content",
    description: "Generate titles, bullets and notes aligned to the tone.",
  },
  {
    id: "polish",
    title: "Polish and package",
    description: "Surface takeaways, CTA and export-ready markdown.",
  },
];

const defaultForm: PresentationInput = {
  topic: "AI-assisted Transformation Playbook",
  objective: "Align stakeholders on the transformation roadmap and spark commitment to pilot initiatives.",
  audience: "Executive leadership and department champions",
  durationMinutes: 30,
  tone: "visionary",
  keyPoints: `Set the vision for AI leverage within the company
Identify priority use cases that deliver measurable value
Define guardrails and responsible AI principles
Outline the 90-day pilot plan and resource needs
Clarify success metrics and operating cadence`,
  slideCount: 10,
  callToAction: "",
  visualStyle: "sleek",
};

function toMarkdown(plan: PresentationPlan): string {
  const lines: string[] = [
    `# ${plan.headline}`,
    ``,
    `_${plan.subtitle}_`,
    ``,
    `> Insight: ${plan.insight}`,
    ``,
  ];

  plan.slides.forEach((slide, index) => {
    lines.push(`## Slide ${index + 1}: ${slide.title}`);
    lines.push(`Layout: ${slide.layout}`);
    lines.push("");
    slide.bullets.forEach((bullet) => {
      lines.push(`- ${bullet}`);
    });
    lines.push("");
    lines.push(`**Speaker Notes**`);
    lines.push(slide.speakerNotes);
    lines.push("");
  });

  return lines.join("\n");
}

function delay(ms: number) {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

export function PresentationAgent() {
  const [form, setForm] = useState<PresentationInput>(defaultForm);
  const [timeline, setTimeline] = useState<TimelineStep[]>(
    pipelineTemplate.map((step, index) => ({
      ...step,
      status: index === 0 ? "active" : "idle",
    }))
  );
  const [plan, setPlan] = useState<PresentationPlan | null>(null);
  const [isGenerating, setIsGenerating] = useState(false);
  const [copyStatus, setCopyStatus] = useState<"idle" | "copied" | "error">("idle");

  const planMarkdown = useMemo(() => (plan ? toMarkdown(plan) : ""), [plan]);

  const handleChange =
    <Field extends keyof PresentationInput>(field: Field) =>
    (event: ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) => {
      const value =
        event.target.type === "number"
          ? Number(event.target.value)
          : event.target.value;
      setForm((previous) => ({
        ...previous,
        [field]: value,
      }));
    };

  const handleGenerate = useCallback(async () => {
    setIsGenerating(true);
    setCopyStatus("idle");
    setTimeline(
      pipelineTemplate.map((step, index) => ({
        ...step,
        status: index === 0 ? "active" : "idle",
      }))
    );

    const generatedPlan = generatePresentation(form);

    for (let i = 0; i < pipelineTemplate.length; i++) {
      setTimeline(
        pipelineTemplate.map((step, index) => ({
          ...step,
          status:
            index < i ? "done" : index === i ? "active" : ("idle" as TimelineStep["status"]),
        }))
      );
      await delay(380 + i * 140);
    }

    setTimeline(
      pipelineTemplate.map((step) => ({
        ...step,
        status: "done",
      }))
    );

    setPlan(generatedPlan);
    setIsGenerating(false);
  }, [form]);

  const handleCopy = useCallback(async () => {
    if (!planMarkdown) return;
    try {
      await navigator.clipboard.writeText(planMarkdown);
      setCopyStatus("copied");
      setTimeout(() => setCopyStatus("idle"), 2600);
    } catch (error) {
      console.error(error);
      setCopyStatus("error");
      setTimeout(() => setCopyStatus("idle"), 2600);
    }
  }, [planMarkdown]);

  const handleDownload = useCallback(() => {
    if (!planMarkdown) return;
    const blob = new Blob([planMarkdown], { type: "text/markdown" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = `${(plan?.headline ?? "presentation").replace(/\s+/g, "-").toLowerCase()}.md`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
  }, [planMarkdown, plan]);

  return (
    <main className={styles.outer}>
      <section className={`${styles.panel} ${styles.heading}`}>
        <h1>Decksmith Agent</h1>
        <p>
          Feed the agent a brief and it will craft a structured, persuasive presentation
          complete with storyline, slide content, and speaker notes. Tune tone, pacing, and
          visual direction before exporting.
        </p>
      </section>

      <div className={styles.grid}>
        <section className={styles.panel}>
          <form
            className={styles.form}
            onSubmit={(event) => {
              event.preventDefault();
              if (!isGenerating) {
                void handleGenerate();
              }
            }}
          >
            <div className={styles.field}>
              <label className={styles.label} htmlFor="topic">
                Topic
              </label>
              <input
                id="topic"
                className={styles.input}
                value={form.topic}
                onChange={handleChange("topic")}
                placeholder="e.g. Modernizing onboarding for remote teams"
                required
              />
            </div>

            <div className={styles.field}>
              <label className={styles.label} htmlFor="objective">
                Objective
              </label>
              <textarea
                id="objective"
                className={styles.textarea}
                value={form.objective}
                onChange={handleChange("objective")}
                placeholder="Why are you presenting? What does success look like?"
                required
              />
            </div>

            <div className={styles.field}>
              <label className={styles.label} htmlFor="audience">
                Audience
              </label>
              <input
                id="audience"
                className={styles.input}
                value={form.audience}
                onChange={handleChange("audience")}
                placeholder="Who will see this deck?"
                required
              />
            </div>

            <div className={styles.field}>
              <label className={styles.label} htmlFor="keyPoints">
                Must-cover points
              </label>
              <textarea
                id="keyPoints"
                className={styles.textarea}
                value={form.keyPoints}
                onChange={handleChange("keyPoints")}
                placeholder="Add each point on a new line or prefix with bullets."
                required
              />
              <p className={styles.hint}>
                Include facts, objections, data sources, or stories you want woven into the
                narrative. One idea per line works best.
              </p>
            </div>

            <div className={styles.field}>
              <label className={styles.label} htmlFor="tone">
                Narrative tone
              </label>
              <select
                id="tone"
                className={styles.select}
                value={form.tone}
                onChange={handleChange("tone")}
              >
                <option value="visionary">Visionary</option>
                <option value="analytical">Analytical</option>
                <option value="motivational">Motivational</option>
                <option value="practical">Practical</option>
              </select>
            </div>

            <div className={styles.field}>
              <label className={styles.label} htmlFor="visualStyle">
                Visual direction
              </label>
              <select
                id="visualStyle"
                className={styles.select}
                value={form.visualStyle}
                onChange={handleChange("visualStyle")}
              >
                <option value="sleek">Sleek & premium</option>
                <option value="minimal">Minimal & white space heavy</option>
                <option value="playful">Playful & high energy</option>
                <option value="bold">Bold & high contrast</option>
              </select>
            </div>

            <div className={styles.field}>
              <label className={styles.label} htmlFor="duration">
                Session duration & slide count
              </label>
              <div className={styles.rangeWrapper}>
                <input
                  id="duration"
                  type="number"
                  min={10}
                  max={120}
                  step={5}
                  className={styles.input}
                  value={form.durationMinutes}
                  onChange={handleChange("durationMinutes")}
                  style={{ maxWidth: "120px" }}
                />
                <input
                  type="range"
                  min={5}
                  max={18}
                  value={form.slideCount}
                  onChange={handleChange("slideCount")}
                  className={styles.range}
                />
                <span className={styles.rangeValue}>{form.slideCount} slides</span>
              </div>
              <p className={styles.hint}>
                The agent balances narrative density and pacing for the requested duration.
              </p>
            </div>

            <div className={styles.field}>
              <label className={styles.label} htmlFor="cta">
                Call to action (optional)
              </label>
              <input
                id="cta"
                className={styles.input}
                value={form.callToAction ?? ""}
                onChange={handleChange("callToAction")}
                placeholder="e.g. Approve the pilot budget and assign a sponsor"
              />
            </div>

            <div className={styles.actions}>
              <button
                type="submit"
                className={styles.primaryButton}
                disabled={isGenerating}
              >
                {isGenerating ? "Assembling narrative..." : "Generate presentation"}
              </button>
              {plan && (
                <>
                  <button
                    type="button"
                    className={styles.secondaryButton}
                    onClick={handleCopy}
                  >
                    {copyStatus === "copied"
                      ? "Copied ✓"
                      : copyStatus === "error"
                      ? "Clipboard blocked"
                      : "Copy markdown"}
                  </button>
                  <button
                    type="button"
                    className={styles.secondaryButton}
                    onClick={handleDownload}
                  >
                    Download .md
                  </button>
                </>
              )}
            </div>
            <p className={styles.supportText}>
              Need to tweak anything? Adjust the fields above and regenerate; the agent will
              refresh the outline instantly.
            </p>
          </form>
        </section>

        <section className={styles.summary}>
          <div className={styles.timelineCard}>
            <div className={styles.timelineHeader}>
              <span>Agent workflow</span>
              {isGenerating ? <span>Running…</span> : plan ? <span>Ready</span> : <span>Idle</span>}
            </div>
            <AgentTimeline steps={timeline} />
          </div>

          {plan ? (
            <>
              <div className={styles.planHeader}>
                <h2>{plan.headline}</h2>
                <p className={styles.planMeta}>{plan.subtitle}</p>
                <p className={styles.planInsight}>{plan.insight}</p>
              </div>
              <div>
                <div className={styles.utilityBar}>
                  <span className={styles.supportText}>
                    {plan.slides.length} slide outline generated. Refine copy directly from the cards
                    or export the markdown.
                  </span>
                </div>
                <div className={styles.slidesGrid}>
                  {plan.slides.map((slide, index) => (
                    <SlidePreview key={`${slide.title}-${index}`} slide={slide} index={index} />
                  ))}
                </div>
              </div>
            </>
          ) : (
            <div className={styles.noPlan}>
              <h3>Ready when you are</h3>
              <p>
                Add the brief on the left. The agent will translate it into a presentation blueprint
                with slide-by-slide guidance.
              </p>
            </div>
          )}
        </section>
      </div>
    </main>
  );
}
