import {
  AlertTriangle,
  ArrowUpRight,
  BarChart3,
  Bell,
  CheckCircle2,
  Clock3,
  Gauge,
  LifeBuoy,
  Loader2,
  MessageSquareText,
  Radar,
  ShieldCheck,
  Sparkles,
  Users
} from "lucide-react";
import { useMemo, useState } from "react";
import { createRoot } from "react-dom/client";
import "./styles.css";

const examples = [
  {
    title: "Enterprise renewal risk",
    complaint:
      "Our team has had three outages this month and your support team keeps sending generic replies. We are an enterprise customer with a renewal next quarter, and our CEO is asking whether we should cancel and move to a competitor."
  },
  {
    title: "Billing escalation",
    complaint:
      "We were charged twice for the annual invoice and nobody has explained the refund timeline. Finance is frustrated, the contract owner is unhappy, and this is blocking expansion discussions."
  },
  {
    title: "Implementation delay",
    complaint:
      "The migration has taken longer than promised and our admins are confused by the setup steps. We need clearer onboarding, a named owner, and a realistic go-live plan."
  }
];

const fallbackResult = {
  severity: "High",
  rootCause: "Product Reliability",
  churnRisk: "Elevated - executive intervention recommended",
  recommendedAction:
    "Route to VP Customer Success, schedule an executive save call within 24 hours, and assign a named owner for daily updates.",
  executiveSummary:
    "The account is signaling material dissatisfaction and credible cancellation risk. Treat this as a revenue-retention event with clear ownership, fast acknowledgement, and a concrete recovery plan.",
  confidence: 92
};

function normalizeResult(apiResult) {
  return {
    severity: apiResult.severity,
    rootCause: apiResult.rootCause,
    churnRisk: apiResult.churnRisk,
    recommendedAction: apiResult.recommendedAction,
    executiveSummary: apiResult.summary || apiResult.executiveSummary,
    confidence: apiResult.confidence
  };
}

function App() {
  const [complaint, setComplaint] = useState(examples[0].complaint);
  const [result, setResult] = useState(fallbackResult);
  const [status, setStatus] = useState("idle");
  const [error, setError] = useState("");

  const severityClass = `severity-${result.severity.toLowerCase()}`;
  const wordCount = useMemo(() => complaint.trim().split(/\s+/).filter(Boolean).length, [complaint]);

  async function analyzeComplaint() {
    setStatus("loading");
    setError("");

    try {
      const response = await fetch("/api/analyze", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ complaint })
      });

      const payload = await response.json();

      if (!response.ok) {
        throw new Error(payload.error || "Unable to analyze this escalation.");
      }

      setResult(normalizeResult(payload));
      setStatus("success");
    } catch (apiError) {
      setError(apiError.message);
      setStatus("error");
    }
  }

  return (
    <main className="app-shell">
      <aside className="sidebar">
        <div className="brand-lockup">
          <div className="brand-mark">
            <Radar size={20} />
          </div>
          <div>
            <strong>EscalateAI</strong>
            <span>Customer escalation manager</span>
          </div>
        </div>

        <nav className="nav-list" aria-label="Primary">
          <a className="nav-item active" href="#analyzer">
            <MessageSquareText size={18} />
            Analyzer
          </a>
          <a className="nav-item" href="#accounts">
            <Users size={18} />
            Accounts
          </a>
          <a className="nav-item" href="#risk">
            <Gauge size={18} />
            Risk Signals
          </a>
          <a className="nav-item" href="#playbooks">
            <LifeBuoy size={18} />
            Playbooks
          </a>
        </nav>

        <div className="sidebar-panel">
          <span>Pipeline at risk</span>
          <strong>$482K</strong>
          <p>Across 9 active escalations</p>
        </div>
      </aside>

      <section className="workspace">
        <header className="topbar">
          <div>
            <span className="eyebrow">Command center</span>
            <h1>Customer Escalation Intelligence</h1>
          </div>
          <div className="topbar-actions">
            <button className="icon-button" aria-label="Notifications">
              <Bell size={18} />
            </button>
            <button className="secondary-button">
              <Clock3 size={17} />
              View queue
            </button>
          </div>
        </header>

        <section className="metric-strip" aria-label="Escalation overview">
          <Metric label="Open escalations" value="24" trend="+7 this week" icon={<AlertTriangle size={19} />} />
          <Metric label="Avg. response SLA" value="3.2h" trend="42% faster" icon={<Clock3 size={19} />} />
          <Metric label="Saved ARR" value="$1.8M" trend="Quarter to date" icon={<BarChart3 size={19} />} />
          <Metric label="Executive ready" value="91%" trend="Summary coverage" icon={<ShieldCheck size={19} />} />
        </section>

        <section className="analysis-layout" id="analyzer">
          <div className="input-panel">
            <div className="panel-heading">
              <div>
                <span className="eyebrow">Complaint intake</span>
                <h2>Paste the customer message</h2>
              </div>
              <span className="word-count">{wordCount} words</span>
            </div>

            <textarea
              value={complaint}
              onChange={(event) => setComplaint(event.target.value)}
              placeholder="Paste a customer complaint, support ticket, Slack escalation, or renewal risk note..."
            />

            <div className="example-row" aria-label="Sample complaints">
              {examples.map((example) => (
                <button key={example.title} onClick={() => setComplaint(example.complaint)} type="button">
                  {example.title}
                </button>
              ))}
            </div>

            {error ? <p className="error-message">{error}</p> : null}

            <div className="action-row">
              <button className="primary-button" onClick={analyzeComplaint} disabled={status === "loading"}>
                {status === "loading" ? <Loader2 className="spin" size={18} /> : <Sparkles size={18} />}
                Analyze escalation
              </button>
              <span>Mock AI output from the local API route</span>
            </div>
          </div>

          <div className="results-panel">
            <div className="panel-heading">
              <div>
                <span className="eyebrow">AI assessment</span>
                <h2>Escalation brief</h2>
              </div>
              <span className={`severity-badge ${severityClass}`}>{result.severity}</span>
            </div>

            <div className="severity-card">
              <div>
                <span>Severity Score</span>
                <strong>{result.severity}</strong>
              </div>
              <div
                className="confidence-ring"
                style={{ "--confidence": `${Math.max(0, Math.min(result.confidence, 100))}%` }}
              >
                <span>{result.confidence}%</span>
              </div>
            </div>

            <div className="result-grid">
              <ResultItem label="Root Cause Classification" value={result.rootCause} />
              <ResultItem label="Customer Churn Risk" value={result.churnRisk} />
            </div>

            <div className="brief-block">
              <span>Recommended Action</span>
              <p>{result.recommendedAction}</p>
            </div>

            <div className="brief-block summary">
              <span>Executive Summary</span>
              <p>{result.executiveSummary}</p>
            </div>

            <div className="handoff-card">
              <CheckCircle2 size={18} />
              <div>
                <strong>Ready for leadership review</strong>
                <span>Brief includes cause, risk, owner motion, and next-best action.</span>
              </div>
              <ArrowUpRight size={18} />
            </div>
          </div>
        </section>
      </section>
    </main>
  );
}

function Metric({ label, value, trend, icon }) {
  return (
    <article className="metric-card">
      <div className="metric-icon">{icon}</div>
      <span>{label}</span>
      <strong>{value}</strong>
      <small>{trend}</small>
    </article>
  );
}

function ResultItem({ label, value }) {
  return (
    <article className="result-item">
      <span>{label}</span>
      <strong>{value}</strong>
    </article>
  );
}

createRoot(document.getElementById("root")).render(<App />);
