"use client";

import { FormEvent, useState } from "react";
import type { CoachPlan, Level } from "@/lib/coach";

type CoachResponse = { mode: "ai" | "demo"; plan: CoachPlan };

const examples = ["JavaScript promises", "React state", "SQL joins"];

export default function Home() {
  const [topic, setTopic] = useState("");
  const [minutes, setMinutes] = useState(45);
  const [level, setLevel] = useState<Level>("beginner");
  const [feedback, setFeedback] = useState("");
  const [result, setResult] = useState<CoachResponse | null>(null);
  const [pending, setPending] = useState(false);
  const [error, setError] = useState("");

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setPending(true);
    setError("");
    try {
      const response = await fetch("/api/coach", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ topic, minutes, level, feedback: feedback || undefined, previousPlan: feedback ? result?.plan : undefined }),
      });
      const body = await response.json();
      if (!response.ok) throw new Error(body.error || "Something went wrong.");
      setResult(body as CoachResponse);
      setFeedback("");
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : "Something went wrong.");
    } finally {
      setPending(false);
    }
  }

  return (
    <main className="shell">
      <header className="topbar">
        <div className="brand"><span className="brand-mark">✳</span><span>STUDY<span className="brand-accent">SPRINT</span></span></div>
        <span className="top-tag">BOOTCAMP COACH · BETA</span>
      </header>

      <section className="hero">
        <div className="eyebrow"><span className="eyebrow-line" /> MAKE YOUR NEXT HOUR COUNT</div>
        <h1>Less planning.<br /><em>More learning.</em></h1>
        <p className="hero-copy">Tell your study coach what you want to learn. Get a focused plan you can start right now.</p>
      </section>

      <div className="workspace">
        <section className="form-card" aria-labelledby="form-title">
          <div className="card-heading"><span className="section-number">01 / YOUR SESSION</span><h2 id="form-title">Set your focus</h2></div>
          <form onSubmit={submit}>
            <label htmlFor="topic">What are you learning?</label>
            <input id="topic" name="topic" value={topic} onChange={(event) => setTopic(event.target.value)} placeholder="e.g. JavaScript promises" maxLength={120} required />
            <div className="suggestions" aria-label="Example topics">
              {examples.map((example) => <button type="button" key={example} onClick={() => setTopic(example)}>{example}</button>)}
            </div>

            <div className="form-row">
              <div className="field"><label htmlFor="minutes">Time available</label><div className="select-wrap"><select id="minutes" value={minutes} onChange={(event) => setMinutes(Number(event.target.value))}><option value={15}>15 minutes</option><option value={30}>30 minutes</option><option value={45}>45 minutes</option><option value={60}>60 minutes</option><option value={90}>90 minutes</option><option value={120}>120 minutes</option></select></div></div>
              <div className="field"><label htmlFor="level">Your level</label><div className="select-wrap"><select id="level" value={level} onChange={(event) => setLevel(event.target.value as Level)}><option value="beginner">Beginner</option><option value="intermediate">Intermediate</option><option value="advanced">Advanced</option></select></div></div>
            </div>

            {result && <div className="refine-field"><label htmlFor="feedback">Want to adjust the plan?</label><textarea id="feedback" value={feedback} onChange={(event) => setFeedback(event.target.value)} placeholder="e.g. Make it more hands-on" maxLength={240} rows={3} /><span className="field-hint">Optional. Add a note, then generate again.</span></div>}

            {error && <p className="error" role="alert">{error}</p>}
            <button className="primary-button" type="submit" disabled={pending || !topic.trim()}><span>{pending ? "Making your plan…" : result ? "Update my plan" : "Build my study plan"}</span><span aria-hidden="true">↗</span></button>
          </form>
          <div className="card-footer"><span className="status-dot" /> A small goal is a great place to start.</div>
        </section>

        <section className={`plan-card ${result ? "has-plan" : ""}`} aria-live="polite" aria-labelledby="plan-title">
          <div className="card-heading"><span className="section-number">02 / YOUR PLAN</span><h2 id="plan-title">{result ? result.plan.headline : "Ready when you are"}</h2></div>
          {result ? <>
            <div className="plan-meta"><span className={`mode-tag ${result.mode}`}>{result.mode === "demo" ? "DEMO PLAN" : "AI PLAN"}</span><span>{minutes} MIN · {level.toUpperCase()}</span></div>
            {result.mode === "demo" && <p className="demo-note">This sample plan uses a built-in template. Add an OpenAI API key for personalized coaching.</p>}
            <p className="plan-summary">{result.plan.summary}</p>
            <div className="steps">{result.plan.steps.map((step, index) => <div className="step" key={`${index}-${step.title}`}><div className="step-index">0{index + 1}</div><div className="step-body"><div className="step-top"><h3>{step.title}</h3><span>{step.minutes} MIN</span></div><p>{step.action}</p></div></div>)}</div>
            <div className="plan-extra"><span className="extra-label">TRY THIS</span><p>{result.plan.exercise}</p></div>
            <div className="plan-extra"><span className="extra-label">CHECK YOUR UNDERSTANDING</span><p>{result.plan.checkQuestion}</p></div>
            <div className="next-move"><span>YOUR FIRST MOVE</span><p>{result.plan.nextMove}</p></div>
          </> : <div className="empty-state"><div className="empty-illustration"><span>✳</span><i /><i /><i /></div><p>Your plan will appear here.<br />Choose a topic to begin.</p></div>}
        </section>
      </div>

      <footer className="footer"><span>STUDYSPRINT © 2026</span><span>FOCUS → PRACTICE → PROGRESS</span></footer>
    </main>
  );
}
