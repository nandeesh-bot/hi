import { useEffect, useRef, useState } from "react";

const trustStatsFallback = [
  { num: "92%", label: "tasks auto-resolved" },
  { num: "3.1h", label: "average time saved daily" },
  { num: "48", label: "countries using Atlas" },
];

const fallbackStats = {
  auto_resolved: "92%",
  hours_saved: "3.1h",
  footprint: "48",
};

const timelineFallback = [
  { time: "08:00", title: "Inbox sweep", desc: "18 emails summarized; 6 tasks surfaced." },
  { time: "09:30", title: "Standup shifted", desc: "Moved to 10:00 after flight delay." },
  { time: "11:00", title: "Deep work block", desc: "Atlas muted notifications for 90 minutes.", highlight: true },
  { time: "15:15", title: "Investor reply drafted", desc: "Awaiting your quick approval to send." },
  { time: "18:30", title: "Wrap + recap", desc: "2 wins logged, 1 follow-up queued for Monday." },
];

const triageItems = [
  {
    title: "Re: Q2 budget",
    desc: "Drafted a concise reply that keeps scope tight.",
    cta: "Approve",
  },
  {
    title: "Calendar: dental",
    desc: "Moved to Wednesday 2:15 PM; ride share scheduled.",
    cta: "Undo",
    ghost: true,
  },
  {
    title: "Follow-up: Sarah",
    desc: "Set a reminder to check back in 3 days.",
    cta: "Mark done",
  },
];

const steps = [
  {
    num: "01",
    title: "Connect",
    desc: "Secure OAuth to Gmail/Outlook and Google/Microsoft calendars. Tokens encrypted at rest.",
  },
  {
    num: "02",
    title: "Learn",
    desc: "Atlas observes tone, working hours, and meeting styles; vector memory keeps preferences close.",
  },
  {
    num: "03",
    title: "Act",
    desc: "Every action carries a trace and undo link. You can set thresholds for autonomy.",
  },
];

const plans = [
  {
    label: "Starter",
    pillClass: "ghost",
    price: "$19",
    desc: "Per month, billed monthly.",
    perks: [
      "Inbox + calendar sync",
      "Daily plan + summaries",
      "Voice notes (90 sec)",
      "Approval mode default",
    ],
    button: "Begin trial",
    ghost: true,
  },
  {
    label: "Pro",
    pillClass: "green",
    price: "$39",
    desc: "Per month, billed monthly.",
    perks: [
      "Auto-send for trusted threads",
      "Advanced time-blocking",
      "Voice streaming < 400 ms",
      "Priority support",
    ],
    button: "Get Pro",
    featured: true,
  },
  {
    label: "Team",
    pillClass: "amber",
    price: "Custom",
    desc: "For teams who live in their inbox.",
    perks: [
      "Shared inboxes & escalation",
      "Role-based policies",
      "Audit log export",
      "SLA + dedicated CSM",
    ],
    button: "Talk to us",
    ghost: true,
  },
];

function App() {
  const navRef = useRef(null);
  const waveRef = useRef(null);
  const [planData, setPlanData] = useState({
    blocks: timelineFallback,
    stats: fallbackStats,
    date: "",
    voice_prompt: "",
  });
  const [error, setError] = useState("");

  useEffect(() => {
    const navEl = navRef.current;
    const handleScroll = () => {
      if (!navEl) return;
      navEl.style.boxShadow =
        window.scrollY > 12 ? "0 10px 35px rgba(0,0,0,0.35)" : "none";
    };

    handleScroll();
    window.addEventListener("scroll", handleScroll);
    return () => window.removeEventListener("scroll", handleScroll);
  }, []);

  useEffect(() => {
    const bars = waveRef.current?.querySelectorAll("span");
    if (!bars) return;

    const pulse = () => {
      bars.forEach((bar, idx) => {
        const delay = Math.random() * 500 + idx * 40;
        bar.style.animationDelay = `${delay}ms`;
      });
    };

    pulse();
    const interval = setInterval(pulse, 2200);
    return () => clearInterval(interval);
  }, []);

  useEffect(() => {
    const loadPlan = async () => {
      try {
        const res = await fetch("/api/plan", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            date: new Date().toISOString(),
            timezone: Intl.DateTimeFormat().resolvedOptions().timeZone,
          }),
        });
        if (!res.ok) throw new Error(`Status ${res.status}`);
        const json = await res.json();
        setPlanData({
          blocks: json.blocks || timelineFallback,
          stats: json.stats || fallbackStats,
          date: json.date || "",
          voice_prompt: json.voice_prompt || "",
        });
      } catch (e) {
        setError("Backend unreachable; showing a sample day.");
        setPlanData((prev) => ({ ...prev, blocks: timelineFallback }));
      }
    };
    loadPlan();
  }, []);

  const smoothScroll = (event, id) => {
    event.preventDefault();
    const target = document.getElementById(id);
    if (target) target.scrollIntoView({ behavior: "smooth" });
  };

  const pressEffect = (event) => {
    event.currentTarget.classList.add("pressed");
    setTimeout(() => event.currentTarget.classList.remove("pressed"), 140);
  };

  return (
    <div className="page">
      <header className="nav" ref={navRef}>
        <div className="brand">
          <div className="logo-circle" />
          <span>Atlas</span>
        </div>
        <nav className="links">
          {["product", "workflow", "voice", "pricing"].map((id) => (
            <a key={id} href={`#${id}`} onClick={(e) => smoothScroll(e, id)}>
              {id === "product"
                ? "Product"
                : id === "workflow"
                ? "Workflow"
                : id === "voice"
                ? "Voice"
                : "Plans"}
            </a>
          ))}
        </nav>
        <div className="actions">
          <button className="ghost" onClick={pressEffect}>
            Sign in
          </button>
          <button className="solid" onClick={pressEffect}>
            Get early access
          </button>
        </div>
      </header>

      <main>
        <section className="hero">
          <div className="hero__copy">
            <p className="eyebrow">AI Personal Life Assistant</p>
            <h1>Atlas runs your day while you focus on living it.</h1>
            <p className="lede">
              Automatic email triage, calendar moves, and voice-first nudges
              that keep you on track. Built for founders, operators, and anyone
              whose inbox never sleeps.
            </p>
            <div className="hero__cta">
              <button className="solid" onClick={pressEffect}>
                Start with 14 days free
              </button>
              <button className="ghost" onClick={pressEffect}>
                Watch 60s demo
              </button>
            </div>
            <div className="trust">
              {(planData.stats ? [
                { num: planData.stats.auto_resolved, label: "tasks auto-resolved" },
                { num: planData.stats.hours_saved, label: "average time saved daily" },
                { num: planData.stats.footprint, label: "countries using Atlas" },
              ] : trustStatsFallback).map((stat) => (
                <div key={stat.label}>
                  <span className="num">{stat.num}</span>
                  <span className="label">{stat.label}</span>
                </div>
              ))}
            </div>
            {error && <p className="body" style={{ color: "#ffb347", marginTop: 8 }}>{error}</p>}
          </div>
          <div className="hero__panel">
            <div className="glass card stack">
              <header>
                <div className="pill green">Live plan</div>
                <span>{planData.date || "Today"}</span>
              </header>
              <div className="timeline">
                {planData.blocks.map((item) => (
                  <div
                    key={item.time}
                    className={`event ${item.highlight ? "highlight" : ""}`}
                  >
                    <div className={`dot ${item.highlight ? "pulse" : ""}`} />
                    <div>
                      <p className="time">{item.time}</p>
                      <p className="title">{item.title}</p>
                      <p className="desc">{item.desc}</p>
                    </div>
                  </div>
                ))}
              </div>
            </div>
            <div className="glass card callout">
              <div>
                <p className="pill amber">Voice-ready</p>
                <p className="title">
                  {planData.voice_prompt || '"Atlas, move my coffee to after the client call."'}
                </p>
                <p className="desc">
                  Streaming speech-to-intent responds in under 400 ms.
                </p>
              </div>
              <button className="chip" onClick={pressEffect}>
                Try a live whisper
              </button>
            </div>
          </div>
        </section>

        <section id="product" className="section grid two">
          <div>
            <p className="eyebrow">What it handles</p>
            <h2>Emails, calendars, reminders—coordinated without micro-managing.</h2>
            <p className="body">
              Atlas watches your inbox and calendars, drafts replies, books
              meetings, and builds daily plans with breathing room. You decide
              the guardrails; Atlas learns your pace, tone, and priorities over
              time.
            </p>
            <div className="list">
              <Feature
                title="Inbox distillation"
                desc="Summaries, urgency tags, and ready-to-send drafts."
              />
              <Feature
                title="Calendar choreography"
                desc="Reschedules on conflicts, adds buffers, and respects focus hours."
              />
              <Feature
                title="Habit-aware nudges"
                desc="Morning rundown, midday check, and evening debrief built from your routines."
              />
            </div>
          </div>
          <div className="glass panel">
            <div className="panel__header">
              <span className="pill green">Auto-triage</span>
              <span className="pill ghost">Live</span>
            </div>
            <ul className="triage">
              {triageItems.map((item) => (
                <li key={item.title}>
                  <div>
                    <p className="title">{item.title}</p>
                    <p className="desc">{item.desc}</p>
                  </div>
                  <button
                    className={`chip ${item.ghost ? "ghost" : ""}`}
                    onClick={pressEffect}
                  >
                    {item.cta}
                  </button>
                </li>
              ))}
            </ul>
          </div>
        </section>

        <section id="workflow" className="section workflow">
          <div className="header">
            <p className="eyebrow">How it works</p>
            <h2>Designed for speed, safety, and your preferences.</h2>
            <p className="body">
              Atlas never ships an email or reschedules without your rules.
              Choose confirm-all, confirm-high-risk, or fully automatic for
              trusted senders.
            </p>
          </div>
          <div className="steps">
            {steps.map((step) => (
              <div className="step" key={step.num}>
                <span className="step-num">{step.num}</span>
                <h3>{step.title}</h3>
                <p>{step.desc}</p>
              </div>
            ))}
          </div>
        </section>

        <section id="voice" className="section grid two">
          <div className="glass callout stacked">
            <p className="eyebrow">Voice interaction</p>
            <h2>Hands-free clarity, sub-second response.</h2>
            <p className="body">
              Tap-to-talk or wake phrase; streaming STT routes to intent models,
              returns crisp TTS. Great in the car, during workouts, or between
              meetings.
            </p>
            <div className="chips">
              <span className="chip">Wake word: "Hey Atlas"</span>
              <span className="chip ghost">Latency target: &lt; 400 ms</span>
              <span className="chip">Speaker handoff aware</span>
            </div>
          </div>
          <div className="glass panel voice-panel">
            <div className="wave" ref={waveRef}>
              <span />
              <span />
              <span />
              <span />
              <span />
            </div>
            <div className="voice-script">
              <p className="prompt">
                You: "Atlas, move my dentist to next Wednesday morning and send a
                polite note."
              </p>
              <p className="reply">
                Atlas: "Rescheduled to 9:40 AM Wednesday and emailed the clinic.
                Want me to set a 30 minute travel reminder?"
              </p>
            </div>
            <button className="solid" onClick={pressEffect}>
              Preview a live session
            </button>
          </div>
        </section>

        <section id="pricing" className="section pricing">
          <div className="header">
            <p className="eyebrow">Plans</p>
            <h2>Start free, scale to your pace.</h2>
            <p className="body">No credit card required for the trial. Switch or cancel anytime.</p>
          </div>
          <div className="plans">
            {plans.map((plan) => (
              <div
                key={plan.label}
                className={`plan ${plan.featured ? "featured" : ""}`}
              >
                <p className={`pill ${plan.pillClass}`}>{plan.label}</p>
                <h3>{plan.price}</h3>
                <p className="desc">{plan.desc}</p>
                <ul>
                  {plan.perks.map((perk) => (
                    <li key={perk}>{perk}</li>
                  ))}
                </ul>
                <button
                  className={`solid ${plan.ghost ? "ghost" : ""}`}
                  onClick={pressEffect}
                >
                  {plan.button}
                </button>
              </div>
            ))}
          </div>
        </section>
      </main>

      <footer className="footer">
        <div>
          <div className="brand">
            <div className="logo-circle" />
            <span>Atlas</span>
          </div>
          <p className="body">
            Atlas keeps your day moving: inbox to schedule to action, guided by your preferences.
          </p>
        </div>
        <div className="footer__links">
          <a href="#">Security</a>
          <a href="#">Docs</a>
          <a href="#">Status</a>
          <a href="#">Contact</a>
        </div>
        <div className="footer__cta">
          <p className="body">Ready for your first automated day?</p>
          <button className="solid" onClick={pressEffect}>
            Join the waitlist
          </button>
        </div>
      </footer>
    </div>
  );
}

function Feature({ title, desc }) {
  return (
    <div className="bullet">
      <span className="icon">✓</span>
      <div>
        <p className="title">{title}</p>
        <p className="desc">{desc}</p>
      </div>
    </div>
  );
}

export default App;
