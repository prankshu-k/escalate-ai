import express from "express";
import path from "node:path";
import { fileURLToPath } from "node:url";

const app = express();
const port = process.env.PORT || 8787;
const dirname = path.dirname(fileURLToPath(import.meta.url));
const clientDist = path.resolve(dirname, "../dist");

app.use(express.json({ limit: "1mb" }));

const rootCauseMap = [
  {
    label: "Product Reliability",
    keywords: ["down", "outage", "crash", "broken", "bug", "error", "incident"]
  },
  {
    label: "Billing and Contract Friction",
    keywords: ["billing", "invoice", "charged", "refund", "contract", "renewal"]
  },
  {
    label: "Support Experience",
    keywords: ["support", "ignored", "ticket", "response", "agent", "unanswered"]
  },
  {
    label: "Onboarding and Adoption",
    keywords: ["setup", "onboarding", "training", "confusing", "migration", "implementation"]
  },
  {
    label: "Missing Enterprise Capability",
    keywords: ["sso", "security", "audit", "integration", "api", "permission"]
  }
];

function classifyComplaint(complaint) {
  const normalized = complaint.toLowerCase();
  const matchedCause =
    rootCauseMap.find((cause) => cause.keywords.some((keyword) => normalized.includes(keyword))) ||
    rootCauseMap[2];

  const highSignals = ["cancel", "churn", "legal", "breach", "ceo", "angry", "unacceptable", "enterprise"];
  const mediumSignals = ["frustrated", "delay", "blocked", "urgent", "renewal", "unhappy", "missing"];

  const highScore = highSignals.filter((signal) => normalized.includes(signal)).length;
  const mediumScore = mediumSignals.filter((signal) => normalized.includes(signal)).length;
  const lengthSignal = complaint.length > 420 ? 1 : 0;

  if (highScore >= 2 || normalized.includes("cancel")) {
    return {
      severity: "High",
      churnRisk: "Elevated - executive intervention recommended",
      rootCause: matchedCause.label,
      recommendedAction:
        "Route to VP Customer Success, schedule an executive save call within 24 hours, and assign a named owner for daily updates.",
      summary:
        "The account is signaling material dissatisfaction and a credible cancellation risk. The escalation should be handled as a revenue-retention event with clear ownership, fast acknowledgement, and a concrete recovery plan."
    };
  }

  if (mediumScore + lengthSignal >= 2) {
    return {
      severity: "Medium",
      churnRisk: "Moderate - monitor closely this week",
      rootCause: matchedCause.label,
      recommendedAction:
        "Assign a senior CSM, acknowledge the issue today, document a resolution timeline, and follow up with success criteria.",
      summary:
        "The customer is frustrated but still appears recoverable. A structured response, credible timeline, and visible ownership should reduce escalation pressure."
    };
  }

  return {
    severity: "Low",
    churnRisk: "Low - standard customer success follow-up",
    rootCause: matchedCause.label,
    recommendedAction:
      "Respond through the existing support motion, confirm the customer goal, and capture the concern for trend analysis.",
    summary:
      "The complaint reflects a manageable service issue. It should be resolved through normal support workflows while preserving context for future account health scoring."
  };
}

app.get("/api/health", (_request, response) => {
  response.json({ ok: true, service: "EscalateAI API" });
});

app.post("/api/analyze", (request, response) => {
  const complaint = String(request.body?.complaint || "").trim();

  if (complaint.length < 20) {
    return response.status(400).json({
      error: "Please provide a fuller customer complaint before analysis."
    });
  }

  const result = classifyComplaint(complaint);

  response.json({
    ...result,
    analyzedAt: new Date().toISOString(),
    confidence: result.severity === "High" ? 92 : result.severity === "Medium" ? 84 : 78
  });
});

app.use(express.static(clientDist));

app.get("*", (_request, response) => {
  response.sendFile(path.join(clientDist, "index.html"));
});

app.listen(port, () => {
  console.log(`EscalateAI API running on http://localhost:${port}`);
});
