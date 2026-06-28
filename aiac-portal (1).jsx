import { useState, useEffect, useRef } from "react";

// ─── Design tokens ───────────────────────────────────────────────────────────
// Palette: deep navy authority + electric teal accent + warm off-white canvas
// Typography: Inter for body/UI data; system mono for scores
// Signature: animated competency radial rings that fill on mount
const COLORS = {
  navy: "#0D1B2A",
  navyMid: "#1A2E44",
  navyLight: "#243B55",
  teal: "#00C9A7",
  tealDim: "#00A88D",
  tealGhost: "rgba(0,201,167,0.12)",
  amber: "#F5A623",
  rose: "#E05263",
  white: "#FFFFFF",
  offWhite: "#F5F7FA",
  muted: "#8A9BB2",
  border: "#2A3F56",
  cardBg: "#162130",
};

// ─── Data (empty — no assessments created yet) ────────────────────────────────
const MOCK_ASSESSMENTS = [];
const MOCK_CANDIDATES = [];
const MOCK_REPORT = null;

// ─── Helpers ─────────────────────────────────────────────────────────────────
function levelColor(score) {
  if (score >= 85) return COLORS.teal;
  if (score >= 70) return "#4EA8DE";
  if (score >= 50) return COLORS.amber;
  return COLORS.rose;
}

function levelLabel(score) {
  if (score >= 85) return "Exceeds";
  if (score >= 70) return "Fully Meets";
  if (score >= 50) return "Partially Meets";
  return "Does Not Meet";
}

function statusColor(s) {
  if (s === "Completed") return COLORS.teal;
  if (s === "In Progress") return COLORS.amber;
  return COLORS.muted;
}

// ─── Radial score ring ────────────────────────────────────────────────────────
function ScoreRing({ score, size = 80, stroke = 7, label, color }) {
  const [animated, setAnimated] = useState(0);
  const r = (size - stroke) / 2;
  const circ = 2 * Math.PI * r;
  const fill = (animated / 100) * circ;

  useEffect(() => {
    const t = setTimeout(() => setAnimated(score), 100);
    return () => clearTimeout(t);
  }, [score]);

  const c = color || levelColor(score);
  return (
    <div style={{ display: "flex", flexDirection: "column", alignItems: "center", gap: 6 }}>
      <svg width={size} height={size} style={{ transform: "rotate(-90deg)" }}>
        <circle cx={size / 2} cy={size / 2} r={r} fill="none" stroke={COLORS.border} strokeWidth={stroke} />
        <circle
          cx={size / 2} cy={size / 2} r={r} fill="none"
          stroke={c} strokeWidth={stroke}
          strokeDasharray={`${fill} ${circ}`}
          strokeLinecap="round"
          style={{ transition: "stroke-dasharray 1.1s cubic-bezier(.4,0,.2,1)" }}
        />
        <text
          x="50%" y="50%" dominantBaseline="middle" textAnchor="middle"
          style={{ transform: "rotate(90deg)", transformOrigin: "50% 50%", fill: COLORS.white, fontSize: size * 0.22, fontWeight: 700, fontFamily: "monospace" }}
        >
          {score}%
        </text>
      </svg>
      {label && <span style={{ fontSize: 11, color: COLORS.muted, textAlign: "center", maxWidth: size + 20 }}>{label}</span>}
    </div>
  );
}

// ─── Stat widget ──────────────────────────────────────────────────────────────
function StatWidget({ label, value, sub, accent }) {
  return (
    <div style={{
      background: COLORS.cardBg, border: `1px solid ${COLORS.border}`, borderRadius: 12,
      padding: "20px 24px", flex: 1, minWidth: 160,
    }}>
      <div style={{ color: COLORS.muted, fontSize: 12, textTransform: "uppercase", letterSpacing: "0.08em", marginBottom: 8 }}>{label}</div>
      <div style={{ color: accent || COLORS.teal, fontSize: 36, fontWeight: 800, fontFamily: "monospace", lineHeight: 1 }}>{value}</div>
      {sub && <div style={{ color: COLORS.muted, fontSize: 12, marginTop: 6 }}>{sub}</div>}
    </div>
  );
}

// ─── Tag ─────────────────────────────────────────────────────────────────────
function Tag({ label, color }) {
  return (
    <span style={{
      display: "inline-block", padding: "3px 10px", borderRadius: 20,
      background: `${color || COLORS.teal}22`, color: color || COLORS.teal,
      fontSize: 11, fontWeight: 600, letterSpacing: "0.05em",
    }}>{label}</span>
  );
}

// ─── Sidebar ──────────────────────────────────────────────────────────────────
function Sidebar({ view, setView }) {
  const items = [
    { id: "dashboard", icon: "⊞", label: "Dashboard" },
    { id: "assessments", icon: "◈", label: "Assessments" },
    { id: "create", icon: "+", label: "Create Assessment" },
    { id: "team", icon: "⊙", label: "Team Members" },
    { id: "org", icon: "◻", label: "Organisation" },
    { id: "candidate", icon: "↗", label: "Candidate Demo" },
  ];
  return (
    <div style={{
      width: 220, background: COLORS.navy, borderRight: `1px solid ${COLORS.border}`,
      display: "flex", flexDirection: "column", height: "100vh", position: "fixed", top: 0, left: 0, zIndex: 100,
    }}>
      {/* Logo */}
      <div style={{ padding: "28px 24px 20px", borderBottom: `1px solid ${COLORS.border}` }}>
        <div style={{ color: COLORS.teal, fontWeight: 900, fontSize: 13, letterSpacing: "0.15em", textTransform: "uppercase" }}>AIAC</div>
        <div style={{ color: COLORS.white, fontWeight: 700, fontSize: 15, marginTop: 2 }}>Assessment Center</div>
        <div style={{ color: COLORS.muted, fontSize: 11, marginTop: 2 }}>Azerconnect Group</div>
      </div>
      {/* Nav */}
      <nav style={{ flex: 1, padding: "16px 12px" }}>
        {items.map(item => (
          <button key={item.id} onClick={() => setView(item.id)} style={{
            display: "flex", alignItems: "center", gap: 10, width: "100%",
            padding: "10px 12px", borderRadius: 8, border: "none", cursor: "pointer", marginBottom: 2,
            background: view === item.id ? COLORS.tealGhost : "transparent",
            color: view === item.id ? COLORS.teal : COLORS.muted,
            fontWeight: view === item.id ? 700 : 400, fontSize: 14, textAlign: "left",
            transition: "all 0.15s",
          }}>
            <span style={{ fontSize: 16, width: 20, textAlign: "center" }}>{item.icon}</span>
            {item.label}
          </button>
        ))}
      </nav>
      {/* User */}
      <div style={{ padding: "16px 20px", borderTop: `1px solid ${COLORS.border}` }}>
        <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
          <div style={{
            width: 32, height: 32, borderRadius: "50%",
            background: `linear-gradient(135deg, ${COLORS.teal}, ${COLORS.navyLight})`,
            display: "flex", alignItems: "center", justifyContent: "center",
            color: COLORS.white, fontWeight: 800, fontSize: 12,
          }}>HR</div>
          <div>
            <div style={{ color: COLORS.white, fontSize: 13, fontWeight: 600 }}>Admin HR</div>
            <div style={{ color: COLORS.muted, fontSize: 11 }}>hr@azerconnect.az</div>
          </div>
        </div>
      </div>
    </div>
  );
}

// ─── Dashboard ────────────────────────────────────────────────────────────────
function Dashboard({ setView, assessments }) {
  return (
    <div>
      <h1 style={{ color: COLORS.white, fontSize: 26, fontWeight: 800, marginBottom: 4 }}>Dashboard</h1>
      <p style={{ color: COLORS.muted, fontSize: 14, marginBottom: 28 }}>Welcome. Get started by creating your first assessment.</p>

      {/* Stat row */}
      <div style={{ display: "flex", gap: 16, flexWrap: "wrap", marginBottom: 28 }}>
        <StatWidget label="Total Assessments" value={assessments.length} sub={assessments.length === 0 ? "No assessments yet" : "All time"} />
        <StatWidget label="Active Assessments" value={assessments.length} sub={assessments.length === 0 ? "None running" : "Currently running"} accent={COLORS.amber} />
        <StatWidget label="Active Candidates" value={assessments.reduce((s,a)=>s+a.inProgress,0)} sub="In progress" accent="#4EA8DE" />
        <StatWidget label="Completion Rate" value={assessments.length === 0 ? "—" : assessments.reduce((s,a)=>s+a.completed,0) + "/" + assessments.reduce((s,a)=>s+a.invited,0)} sub="Completed / Invited" />
      </div>

      {/* Empty state or completion overview */}
      {assessments.length === 0 ? (
        <div style={{ background: COLORS.cardBg, border: `1px solid ${COLORS.border}`, borderRadius: 12, padding: 48, marginBottom: 24, textAlign: "center" }}>
          <div style={{ fontSize: 40, marginBottom: 16 }}>◈</div>
          <div style={{ color: COLORS.white, fontWeight: 700, fontSize: 16, marginBottom: 8 }}>No assessments yet</div>
          <div style={{ color: COLORS.muted, fontSize: 14, marginBottom: 24 }}>Create your first assessment to start inviting candidates and tracking progress.</div>
          <button onClick={() => setView("create")} style={{
            padding: "11px 28px", borderRadius: 8, border: "none",
            background: `linear-gradient(135deg, ${COLORS.teal}, ${COLORS.tealDim})`,
            color: COLORS.navy, fontWeight: 800, fontSize: 14, cursor: "pointer",
          }}>+ Create Assessment</button>
        </div>
      ) : (
        <div style={{ background: COLORS.cardBg, border: `1px solid ${COLORS.border}`, borderRadius: 12, padding: 24, marginBottom: 24 }}>
          <div style={{ color: COLORS.white, fontWeight: 700, marginBottom: 16 }}>Completion Overview</div>
          {assessments.map(a => {
            const pct = a.invited > 0 ? Math.round((a.completed / a.invited) * 100) : 0;
            return (
              <div key={a.id} style={{ marginBottom: 16 }}>
                <div style={{ display: "flex", justifyContent: "space-between", marginBottom: 6 }}>
                  <span style={{ color: COLORS.white, fontSize: 13 }}>{a.jobTitle || a.title}</span>
                  <span style={{ color: COLORS.teal, fontFamily: "monospace", fontWeight: 700 }}>{pct}%</span>
                </div>
                <div style={{ background: COLORS.border, borderRadius: 4, height: 6 }}>
                  <div style={{ background: `linear-gradient(90deg, ${COLORS.teal}, ${COLORS.tealDim})`, width: `${pct}%`, height: "100%", borderRadius: 4 }} />
                </div>
                <div style={{ display: "flex", gap: 16, marginTop: 6 }}>
                  <span style={{ color: COLORS.muted, fontSize: 11 }}>Invited: {a.invited}</span>
                  <span style={{ color: COLORS.amber, fontSize: 11 }}>In Progress: {a.inProgress}</span>
                  <span style={{ color: COLORS.teal, fontSize: 11 }}>Completed: {a.completed}</span>
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* Quick actions */}
      <div style={{ background: COLORS.cardBg, border: `1px solid ${COLORS.border}`, borderRadius: 12, padding: 24 }}>
        <div style={{ color: COLORS.white, fontWeight: 700, marginBottom: 16 }}>Quick Actions</div>
        <div style={{ display: "flex", gap: 12, flexWrap: "wrap" }}>
          {[
            { label: "Create Assessment", view: "create", accent: COLORS.teal },
            { label: "Manage Assessments", view: "assessments", accent: "#4EA8DE" },
            { label: "Team Members", view: "team", accent: COLORS.amber },
          ].map(btn => (
            <button key={btn.label} onClick={() => setView(btn.view)} style={{
              padding: "10px 20px", borderRadius: 8, border: `1px solid ${btn.accent}`,
              background: `${btn.accent}15`, color: btn.accent, fontWeight: 700, fontSize: 14,
              cursor: "pointer", transition: "all 0.15s",
            }}>{btn.label}</button>
          ))}
        </div>
      </div>
    </div>
  );
}

// ─── Assessment card with invite + delivery options ────────────────────────────
function AssessmentCard({ a, onInvite, onViewCandidates }) {
  const [email, setEmail] = useState("");
  const [expiry, setExpiry] = useState("");
  const [error, setError] = useState("");
  const [generating, setGenerating] = useState(false);
  const [modal, setModal] = useState(null); // { email, expiry, subject, body, link }
  const [copied, setCopied] = useState(""); // "link" | "email" | ""

  const assessmentLink = `https://aiac.azerconnect.az/assess/${a.id}`;

  const copyText = (text, key) => {
    navigator.clipboard.writeText(text).then(() => {
      setCopied(key);
      setTimeout(() => setCopied(""), 2500);
    });
  };

  const handleGenerate = async () => {
    setError("");
    if (!email.trim()) { setError("Please enter a candidate email address."); return; }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())) { setError("Please enter a valid email address."); return; }
    if (!expiry) { setError("Please set an expiry date."); return; }
    if (new Date(expiry) <= new Date()) { setError("Expiry date must be in the future."); return; }

    setGenerating(true);
    try {
      const res = await fetch("https://api.anthropic.com/v1/messages", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          model: "claude-sonnet-4-6",
          max_tokens: 1000,
          system: "You are an HR communications assistant for Azerconnect Group. Generate a professional, warm candidate assessment invitation email. Respond with JSON only — no markdown, no backticks. Schema: { subject: string, body: string } where body uses plain text and \\n for line breaks.",
          messages: [{ role: "user", content: `Assessment: ${a.title}\nJob Title: ${a.jobTitle || "the advertised position"}\nDepartment: ${a.department || "Azerconnect Group"}\nCandidate email: ${email.trim()}\nAssessment link: ${assessmentLink}\nLink expires: ${expiry}\n\nWrite a professional, encouraging invitation. Include the link and expiry date clearly in the body.` }]
        })
      });
      const data = await res.json();
      const raw = (data.content?.[0]?.text || "{}").replace(/```json|```/g, "").trim();
      const parsed = JSON.parse(raw);

      const invitation = {
        email: email.trim(), expiry,
        sentAt: new Date().toISOString(),
        subject: parsed.subject,
        body: parsed.body,
        link: assessmentLink,
        status: "Invited",
      };
      onInvite(a.id, invitation);
      setModal(invitation);
      setEmail(""); setExpiry("");
    } catch (err) {
      setError("Could not generate invitation. Please try again.");
    } finally {
      setGenerating(false);
    }
  };

  return (
    <>
      <div style={{ background: COLORS.cardBg, border: `1px solid ${COLORS.border}`, borderRadius: 14, padding: 24, marginBottom: 16 }}>
        {/* Header */}
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", flexWrap: "wrap", gap: 12, marginBottom: 20 }}>
          <div>
            <Tag label={a.title} />
            <div style={{ color: COLORS.white, fontSize: 18, fontWeight: 800, marginTop: 8 }}>{a.jobTitle || "—"}</div>
            <div style={{ color: COLORS.muted, fontSize: 13, marginTop: 2 }}>
              {[a.department, a.level, a.created ? `Created ${a.created}` : null].filter(Boolean).join(" · ")}
            </div>
          </div>
          <div style={{ display: "flex", gap: 20 }}>
            {[
              { label: "Invited", val: a.invited, c: COLORS.muted },
              { label: "In Progress", val: a.inProgress, c: COLORS.amber },
              { label: "Completed", val: a.completed, c: COLORS.teal },
            ].map(s => (
              <div key={s.label} style={{ textAlign: "center" }}>
                <div style={{ color: s.c, fontFamily: "monospace", fontWeight: 800, fontSize: 22 }}>{s.val}</div>
                <div style={{ color: COLORS.muted, fontSize: 11 }}>{s.label}</div>
              </div>
            ))}
          </div>
        </div>

        {/* Invite form */}
        <div style={{ borderTop: `1px solid ${COLORS.border}`, paddingTop: 18 }}>
          <div style={{ color: COLORS.muted, fontSize: 12, textTransform: "uppercase", letterSpacing: "0.07em", marginBottom: 10 }}>Invite Candidate</div>
          <div style={{ display: "flex", gap: 10, flexWrap: "wrap", alignItems: "flex-start" }}>
            <input
              value={email}
              onChange={e => { setEmail(e.target.value); setError(""); }}
              onKeyDown={e => e.key === "Enter" && handleGenerate()}
              placeholder="candidate@company.az"
              disabled={generating}
              style={{
                flex: 1, minWidth: 200, background: COLORS.navyMid,
                border: `1px solid ${error && !email ? COLORS.rose : COLORS.border}`,
                borderRadius: 8, padding: "9px 14px", color: COLORS.white, fontSize: 14, outline: "none",
                opacity: generating ? 0.6 : 1,
              }}
            />
            <input
              type="date"
              value={expiry}
              onChange={e => { setExpiry(e.target.value); setError(""); }}
              disabled={generating}
              style={{
                background: COLORS.navyMid,
                border: `1px solid ${error && !expiry ? COLORS.rose : COLORS.border}`,
                borderRadius: 8, padding: "9px 14px", color: COLORS.white, fontSize: 14, outline: "none",
                colorScheme: "dark", opacity: generating ? 0.6 : 1,
              }}
            />
            <button onClick={handleGenerate} disabled={generating} style={{
              padding: "9px 20px", borderRadius: 8, border: "none",
              background: generating ? COLORS.border : `linear-gradient(135deg, ${COLORS.teal}, ${COLORS.tealDim})`,
              color: generating ? COLORS.muted : COLORS.navy,
              fontWeight: 700, fontSize: 13, cursor: generating ? "not-allowed" : "pointer", whiteSpace: "nowrap", minWidth: 130,
            }}>
              {generating ? "Generating…" : "Generate Invite"}
            </button>
            <button onClick={onViewCandidates} style={{
              padding: "9px 18px", borderRadius: 8, border: `1px solid ${COLORS.border}`,
              background: "transparent", color: COLORS.muted, fontWeight: 600, fontSize: 13, cursor: "pointer", whiteSpace: "nowrap",
            }}>View Candidates →</button>
          </div>
          {error && <div style={{ color: COLORS.rose, fontSize: 12, marginTop: 8 }}>⚠ {error}</div>}
          {generating && <div style={{ color: COLORS.teal, fontSize: 12, marginTop: 8 }}>✦ Writing personalised invitation…</div>}
        </div>

        {/* Invitation history */}
        {a.invitations && a.invitations.length > 0 && (
          <div style={{ marginTop: 16, borderTop: `1px solid ${COLORS.border}`, paddingTop: 14 }}>
            <div style={{ color: COLORS.muted, fontSize: 12, textTransform: "uppercase", letterSpacing: "0.07em", marginBottom: 10 }}>
              Invitation History ({a.invitations.length})
            </div>
            {a.invitations.map((inv, i) => (
              <div key={i} style={{
                display: "flex", justifyContent: "space-between", alignItems: "center",
                padding: "9px 0", borderBottom: i < a.invitations.length - 1 ? `1px solid ${COLORS.border}` : "none",
                flexWrap: "wrap", gap: 8,
              }}>
                <span style={{ color: COLORS.white, fontSize: 13 }}>{inv.email}</span>
                <div style={{ display: "flex", gap: 10, alignItems: "center" }}>
                  <span style={{ color: COLORS.muted, fontSize: 11 }}>Expires {inv.expiry}</span>
                  <Tag label="Invited" color={COLORS.muted} />
                  <button onClick={() => setModal(inv)} style={{
                    background: "none", border: "none", color: COLORS.teal, fontSize: 11,
                    cursor: "pointer", textDecoration: "underline", padding: 0,
                  }}>Send options</button>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Delivery modal */}
      {modal && (
        <div style={{
          position: "fixed", inset: 0, background: "rgba(0,0,0,0.75)", zIndex: 1000,
          display: "flex", alignItems: "center", justifyContent: "center", padding: 24,
        }} onClick={() => setModal(null)}>
          <div style={{
            background: COLORS.navyMid, border: `1px solid ${COLORS.teal}44`, borderRadius: 16,
            padding: 0, maxWidth: 600, width: "100%", maxHeight: "88vh", overflowY: "auto",
          }} onClick={e => e.stopPropagation()}>

            {/* Modal header */}
            <div style={{ padding: "20px 28px", borderBottom: `1px solid ${COLORS.border}`, display: "flex", justifyContent: "space-between", alignItems: "center" }}>
              <div>
                <div style={{ color: COLORS.teal, fontSize: 11, textTransform: "uppercase", letterSpacing: "0.1em", marginBottom: 2 }}>Invitation Ready</div>
                <div style={{ color: COLORS.white, fontWeight: 700, fontSize: 15 }}>Send to {modal.email}</div>
              </div>
              <button onClick={() => setModal(null)} style={{ background: "none", border: "none", color: COLORS.muted, fontSize: 22, cursor: "pointer", lineHeight: 1 }}>✕</button>
            </div>

            <div style={{ padding: "24px 28px" }}>
              {/* Delivery options */}
              <div style={{ color: COLORS.muted, fontSize: 12, textTransform: "uppercase", letterSpacing: "0.07em", marginBottom: 12 }}>Delivery Options</div>
              <div style={{ display: "flex", gap: 10, flexWrap: "wrap", marginBottom: 24 }}>

                {/* Open in mail client */}
                <a
                  href={`mailto:${modal.email}?subject=${encodeURIComponent(modal.subject || "")}&body=${encodeURIComponent(modal.body || "")}`}
                  style={{
                    display: "flex", alignItems: "center", gap: 8,
                    padding: "10px 18px", borderRadius: 8,
                    background: `linear-gradient(135deg, ${COLORS.teal}, ${COLORS.tealDim})`,
                    color: COLORS.navy, fontWeight: 700, fontSize: 13,
                    textDecoration: "none", whiteSpace: "nowrap",
                  }}
                >
                  ✉ Open in Mail App
                </a>

                {/* Copy full email */}
                <button onClick={() => copyText(`To: ${modal.email}\nSubject: ${modal.subject}\n\n${modal.body}`, "email")} style={{
                  display: "flex", alignItems: "center", gap: 8,
                  padding: "10px 18px", borderRadius: 8,
                  border: `1px solid ${copied === "email" ? COLORS.teal : COLORS.border}`,
                  background: copied === "email" ? COLORS.tealGhost : "transparent",
                  color: copied === "email" ? COLORS.teal : COLORS.white,
                  fontWeight: 600, fontSize: 13, cursor: "pointer", whiteSpace: "nowrap",
                }}>
                  {copied === "email" ? "✓ Copied!" : "⎘ Copy Full Email"}
                </button>

                {/* Copy link only */}
                <button onClick={() => copyText(modal.link, "link")} style={{
                  display: "flex", alignItems: "center", gap: 8,
                  padding: "10px 18px", borderRadius: 8,
                  border: `1px solid ${copied === "link" ? COLORS.teal : COLORS.border}`,
                  background: copied === "link" ? COLORS.tealGhost : "transparent",
                  color: copied === "link" ? COLORS.teal : COLORS.muted,
                  fontWeight: 600, fontSize: 13, cursor: "pointer", whiteSpace: "nowrap",
                }}>
                  {copied === "link" ? "✓ Copied!" : "🔗 Copy Link Only"}
                </button>
              </div>

              {/* Link preview */}
              <div style={{ background: COLORS.navy, borderRadius: 8, padding: "10px 14px", marginBottom: 20, display: "flex", justifyContent: "space-between", alignItems: "center", gap: 10 }}>
                <span style={{ color: COLORS.teal, fontSize: 12, fontFamily: "monospace", wordBreak: "break-all" }}>{modal.link}</span>
                <span style={{ color: COLORS.muted, fontSize: 11, whiteSpace: "nowrap" }}>Expires {modal.expiry}</span>
              </div>

              {/* Email preview */}
              <div style={{ color: COLORS.muted, fontSize: 12, textTransform: "uppercase", letterSpacing: "0.07em", marginBottom: 12 }}>Email Preview</div>
              <div style={{ background: COLORS.navy, borderRadius: 10, padding: 20 }}>
                <div style={{ marginBottom: 10, paddingBottom: 10, borderBottom: `1px solid ${COLORS.border}` }}>
                  <span style={{ color: COLORS.muted, fontSize: 11 }}>SUBJECT  </span>
                  <span style={{ color: COLORS.white, fontSize: 13, fontWeight: 600 }}>{modal.subject}</span>
                </div>
                <div style={{ color: COLORS.white, fontSize: 13, lineHeight: 1.8, whiteSpace: "pre-wrap" }}>{modal.body}</div>
              </div>

              <div style={{ marginTop: 16, padding: "10px 14px", background: `${COLORS.amber}18`, border: `1px solid ${COLORS.amber}44`, borderRadius: 8 }}>
                <div style={{ color: COLORS.amber, fontSize: 12 }}>
                  ℹ No mail server is connected. Use "Open in Mail App" to send from your own email, or copy the link and share it directly with the candidate.
                </div>
              </div>
            </div>
          </div>
        </div>
      )}
    </>
  );
}

// ─── Assessments list ─────────────────────────────────────────────────────────
function AssessmentsList({ setView, setSelectedAss, assessments, onInvite }) {
  return (
    <div>
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 24 }}>
        <div>
          <h1 style={{ color: COLORS.white, fontSize: 26, fontWeight: 800, marginBottom: 4 }}>Assessments</h1>
          <p style={{ color: COLORS.muted, fontSize: 14 }}>Manage, invite, and monitor your active assessments.</p>
        </div>
        <button onClick={() => setView("create")} style={{
          padding: "10px 20px", borderRadius: 8, border: "none",
          background: `linear-gradient(135deg, ${COLORS.teal}, ${COLORS.tealDim})`,
          color: COLORS.navy, fontWeight: 800, fontSize: 14, cursor: "pointer",
        }}>+ Create New</button>
      </div>

      {assessments.length === 0 ? (
        <div style={{ background: COLORS.cardBg, border: `1px solid ${COLORS.border}`, borderRadius: 12, padding: 48, textAlign: "center" }}>
          <div style={{ fontSize: 40, marginBottom: 16 }}>◈</div>
          <div style={{ color: COLORS.white, fontWeight: 700, fontSize: 16, marginBottom: 8 }}>No assessments created yet</div>
          <div style={{ color: COLORS.muted, fontSize: 14, marginBottom: 24 }}>Use the Create Assessment wizard to set up your first assessment.</div>
          <button onClick={() => setView("create")} style={{
            padding: "11px 28px", borderRadius: 8, border: "none",
            background: `linear-gradient(135deg, ${COLORS.teal}, ${COLORS.tealDim})`,
            color: COLORS.navy, fontWeight: 800, fontSize: 14, cursor: "pointer",
          }}>+ Create Assessment</button>
        </div>
      ) : (
        assessments.map(a => (
          <AssessmentCard
            key={a.id}
            a={a}
            onInvite={onInvite}
            onViewCandidates={() => { setSelectedAss(a); setView("report-list"); }}
          />
        ))
      )}
    </div>
  );
}

// ─── Candidate Report List ────────────────────────────────────────────────────
function ReportList({ assessment, setView, setSelectedCandidate }) {
  const [filter, setFilter] = useState("All");
  const candidates = (assessment.invitations || []).map((inv, i) => ({
    id: i,
    email: inv.email,
    name: inv.email.split("@")[0].replace(/[._]/g, " ").replace(/\b\w/g, l => l.toUpperCase()),
    status: inv.status || "Invited",
    roleFit: inv.roleFit || null,
  }));
  const filtered = filter === "All" ? candidates : candidates.filter(c => c.status === filter);

  return (
    <div>
      <button onClick={() => setView("assessments")} style={{ background: "none", border: "none", color: COLORS.teal, fontSize: 14, cursor: "pointer", marginBottom: 16 }}>← Back to Assessments</button>
      <h1 style={{ color: COLORS.white, fontSize: 22, fontWeight: 800, marginBottom: 4 }}>{assessment.jobTitle}</h1>
      <p style={{ color: COLORS.muted, fontSize: 13, marginBottom: 20 }}>{assessment.department}</p>

      {/* Filters */}
      <div style={{ display: "flex", gap: 8, marginBottom: 20 }}>
        {["All", "Invited", "In Progress", "Completed"].map(f => (
          <button key={f} onClick={() => setFilter(f)} style={{
            padding: "7px 16px", borderRadius: 20, border: `1px solid ${filter === f ? COLORS.teal : COLORS.border}`,
            background: filter === f ? COLORS.tealGhost : "transparent",
            color: filter === f ? COLORS.teal : COLORS.muted,
            fontWeight: filter === f ? 700 : 400, fontSize: 13, cursor: "pointer",
          }}>{f} {f === "All" ? `(${candidates.length})` : `(${candidates.filter(c => c.status === f).length})`}</button>
        ))}
      </div>

      {candidates.length === 0 ? (
        <div style={{ background: COLORS.cardBg, border: `1px solid ${COLORS.border}`, borderRadius: 12, padding: 48, textAlign: "center" }}>
          <div style={{ fontSize: 36, marginBottom: 14 }}>⊙</div>
          <div style={{ color: COLORS.white, fontWeight: 700, marginBottom: 8 }}>No candidates invited yet</div>
          <div style={{ color: COLORS.muted, fontSize: 13, marginBottom: 20 }}>Go back to the assessment and send invitations to candidates.</div>
          <button onClick={() => setView("assessments")} style={{
            padding: "9px 20px", borderRadius: 8, border: "none",
            background: COLORS.teal, color: COLORS.navy, fontWeight: 700, fontSize: 13, cursor: "pointer",
          }}>← Back to Invite</button>
        </div>
      ) : (
        <div style={{ background: COLORS.cardBg, border: `1px solid ${COLORS.border}`, borderRadius: 12, overflow: "hidden" }}>
          <table style={{ width: "100%", borderCollapse: "collapse" }}>
            <thead>
              <tr style={{ borderBottom: `1px solid ${COLORS.border}` }}>
                {["Candidate", "Email", "Status", "Role Fit", "Action"].map(h => (
                  <th key={h} style={{ padding: "14px 20px", color: COLORS.muted, fontSize: 12, textTransform: "uppercase", letterSpacing: "0.07em", textAlign: "left", fontWeight: 600 }}>{h}</th>
                ))}
              </tr>
            </thead>
            <tbody>
              {filtered.length === 0 ? (
                <tr>
                  <td colSpan={5} style={{ padding: "28px 20px", textAlign: "center", color: COLORS.muted, fontSize: 13 }}>
                    No candidates with status "{filter}"
                  </td>
                </tr>
              ) : filtered.map((c, i) => (
                <tr key={c.id} style={{ borderBottom: i < filtered.length - 1 ? `1px solid ${COLORS.border}` : "none" }}>
                  <td style={{ padding: "16px 20px", color: COLORS.white, fontWeight: 600 }}>{c.name}</td>
                  <td style={{ padding: "16px 20px", color: COLORS.muted, fontSize: 13 }}>{c.email}</td>
                  <td style={{ padding: "16px 20px" }}><Tag label={c.status} color={statusColor(c.status)} /></td>
                  <td style={{ padding: "16px 20px", color: c.roleFit ? levelColor(c.roleFit) : COLORS.muted, fontFamily: "monospace", fontWeight: 700 }}>
                    {c.roleFit ? `${c.roleFit}%` : "—"}
                  </td>
                  <td style={{ padding: "16px 20px" }}>
                    {c.status === "Completed" && (
                      <button onClick={() => { setSelectedCandidate(c); setView("report"); }} style={{
                        background: COLORS.tealGhost, border: `1px solid ${COLORS.teal}`,
                        color: COLORS.teal, borderRadius: 6, padding: "6px 14px",
                        fontSize: 12, fontWeight: 700, cursor: "pointer",
                      }}>View Report 👁</button>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}

// ─── Individual Report ────────────────────────────────────────────────────────
function CandidateReport({ candidate, setView }) {
  const r = MOCK_REPORT;
  const core = r.competencies.filter(c => c.category === "Core");
  const leadership = r.competencies.filter(c => c.category === "Leadership");
  const functional = r.competencies.filter(c => c.category === "Functional");

  return (
    <div>
      <button onClick={() => setView("report-list")} style={{ background: "none", border: "none", color: COLORS.teal, fontSize: 14, cursor: "pointer", marginBottom: 16 }}>← Back to Candidates</button>

      {/* Header */}
      <div style={{ background: `linear-gradient(135deg, ${COLORS.navyMid}, ${COLORS.navyLight})`, border: `1px solid ${COLORS.border}`, borderRadius: 14, padding: "28px 32px", marginBottom: 24, display: "flex", justifyContent: "space-between", flexWrap: "wrap", gap: 20 }}>
        <div>
          <div style={{ color: COLORS.teal, fontSize: 12, letterSpacing: "0.1em", textTransform: "uppercase", marginBottom: 6 }}>Candidate Report</div>
          <div style={{ color: COLORS.white, fontSize: 26, fontWeight: 900 }}>{r.candidate.name}</div>
          <div style={{ color: COLORS.muted, fontSize: 14, marginTop: 4 }}>{r.candidate.role}</div>
          <div style={{ color: COLORS.muted, fontSize: 13, marginTop: 2 }}>{r.candidate.department} · {r.candidate.email}</div>
          <div style={{ marginTop: 12 }}>
            <Tag label={r.leadershipReadiness} color={COLORS.teal} />
          </div>
        </div>
        <div style={{ display: "flex", gap: 24, alignItems: "center" }}>
          <ScoreRing score={r.roleFit} size={90} label="Role Fit" />
          <ScoreRing score={r.validationScore} size={90} label="Validation" color="#4EA8DE" />
          <ScoreRing score={r.integrityScore} size={90} label="Integrity" color={COLORS.amber} />
        </div>
      </div>

      {/* Executive Summary */}
      <div style={{ background: COLORS.cardBg, border: `1px solid ${COLORS.border}`, borderRadius: 12, padding: 24, marginBottom: 20 }}>
        <div style={{ color: COLORS.teal, fontSize: 12, letterSpacing: "0.1em", textTransform: "uppercase", marginBottom: 10 }}>Executive Summary</div>
        <p style={{ color: COLORS.white, fontSize: 14, lineHeight: 1.7, margin: 0 }}>{r.executiveSummary}</p>
      </div>

      {/* Competency Scores */}
      {[
        { label: "Leadership Competencies", items: leadership },
        { label: "Core Competencies", items: core },
        { label: "Functional Competencies", items: functional },
      ].map(group => (
        <div key={group.label} style={{ background: COLORS.cardBg, border: `1px solid ${COLORS.border}`, borderRadius: 12, padding: 24, marginBottom: 20 }}>
          <div style={{ color: COLORS.muted, fontSize: 12, letterSpacing: "0.1em", textTransform: "uppercase", marginBottom: 16 }}>{group.label}</div>
          {group.items.map(comp => (
            <div key={comp.name} style={{ marginBottom: 14 }}>
              <div style={{ display: "flex", justifyContent: "space-between", marginBottom: 6 }}>
                <span style={{ color: COLORS.white, fontSize: 14, fontWeight: 600 }}>{comp.name}</span>
                <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
                  <Tag label={comp.level} color={levelColor(comp.score)} />
                  <span style={{ color: levelColor(comp.score), fontFamily: "monospace", fontWeight: 800, fontSize: 15, minWidth: 40, textAlign: "right" }}>{comp.score}%</span>
                </div>
              </div>
              <div style={{ background: COLORS.border, borderRadius: 4, height: 7 }}>
                <div style={{ background: `linear-gradient(90deg, ${levelColor(comp.score)}, ${levelColor(comp.score)}99)`, width: `${comp.score}%`, height: "100%", borderRadius: 4, transition: "width 1.2s ease" }} />
              </div>
            </div>
          ))}
        </div>
      ))}

      {/* Two-column: Strengths + Development */}
      <div style={{ display: "flex", gap: 16, marginBottom: 20, flexWrap: "wrap" }}>
        <div style={{ flex: 1, minWidth: 240, background: COLORS.cardBg, border: `1px solid ${COLORS.border}`, borderRadius: 12, padding: 24 }}>
          <div style={{ color: COLORS.teal, fontSize: 12, letterSpacing: "0.1em", textTransform: "uppercase", marginBottom: 14 }}>✓ Strengths</div>
          {r.strengths.map(s => (
            <div key={s} style={{ display: "flex", gap: 8, marginBottom: 10, alignItems: "flex-start" }}>
              <span style={{ color: COLORS.teal, marginTop: 1 }}>◆</span>
              <span style={{ color: COLORS.white, fontSize: 13, lineHeight: 1.5 }}>{s}</span>
            </div>
          ))}
        </div>
        <div style={{ flex: 1, minWidth: 240, background: COLORS.cardBg, border: `1px solid ${COLORS.border}`, borderRadius: 12, padding: 24 }}>
          <div style={{ color: COLORS.amber, fontSize: 12, letterSpacing: "0.1em", textTransform: "uppercase", marginBottom: 14 }}>↑ Development Areas</div>
          {r.developmentAreas.map(s => (
            <div key={s} style={{ display: "flex", gap: 8, marginBottom: 10, alignItems: "flex-start" }}>
              <span style={{ color: COLORS.amber, marginTop: 1 }}>◇</span>
              <span style={{ color: COLORS.white, fontSize: 13, lineHeight: 1.5 }}>{s}</span>
            </div>
          ))}
        </div>
      </div>

      {/* Risk + Recommendation + Gaps */}
      <div style={{ background: COLORS.cardBg, border: `1px solid ${COLORS.border}`, borderRadius: 12, padding: 24, marginBottom: 20 }}>
        <div style={{ color: COLORS.rose, fontSize: 12, letterSpacing: "0.1em", textTransform: "uppercase", marginBottom: 12 }}>⚠ Risk Indicators</div>
        {r.riskIndicators.map(ri => (
          <div key={ri} style={{ background: `${COLORS.rose}14`, border: `1px solid ${COLORS.rose}44`, borderRadius: 8, padding: "10px 14px", color: COLORS.white, fontSize: 13 }}>{ri}</div>
        ))}
      </div>

      <div style={{ background: COLORS.cardBg, border: `1px solid ${COLORS.border}`, borderRadius: 12, padding: 24, marginBottom: 20 }}>
        <div style={{ color: "#4EA8DE", fontSize: 12, letterSpacing: "0.1em", textTransform: "uppercase", marginBottom: 12 }}>Recommendation</div>
        <p style={{ color: COLORS.white, fontSize: 14, lineHeight: 1.7, margin: 0 }}>{r.recommendations}</p>
      </div>

      <div style={{ background: COLORS.cardBg, border: `1px solid ${COLORS.border}`, borderRadius: 12, padding: 24, marginBottom: 20 }}>
        <div style={{ color: COLORS.muted, fontSize: 12, letterSpacing: "0.1em", textTransform: "uppercase", marginBottom: 14 }}>Competency Gaps</div>
        <table style={{ width: "100%", borderCollapse: "collapse" }}>
          <thead>
            <tr style={{ borderBottom: `1px solid ${COLORS.border}` }}>
              {["Competency", "Current Level", "Required Level", "Delta"].map(h => (
                <th key={h} style={{ padding: "8px 12px", color: COLORS.muted, fontSize: 11, textAlign: "left", fontWeight: 600, textTransform: "uppercase", letterSpacing: "0.06em" }}>{h}</th>
              ))}
            </tr>
          </thead>
          <tbody>
            {r.gaps.map(g => (
              <tr key={g.competency}>
                <td style={{ padding: "10px 12px", color: COLORS.white, fontSize: 13 }}>{g.competency}</td>
                <td style={{ padding: "10px 12px" }}><Tag label={g.current} color={COLORS.amber} /></td>
                <td style={{ padding: "10px 12px" }}><Tag label={g.required} color={COLORS.teal} /></td>
                <td style={{ padding: "10px 12px", color: COLORS.rose, fontFamily: "monospace", fontWeight: 700 }}>{g.delta}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {/* Integrity */}
      <div style={{ background: COLORS.cardBg, border: `1px solid ${COLORS.border}`, borderRadius: 12, padding: 24 }}>
        <div style={{ color: COLORS.amber, fontSize: 12, letterSpacing: "0.1em", textTransform: "uppercase", marginBottom: 12 }}>Assessment Integrity</div>
        <div style={{ display: "flex", gap: 24, flexWrap: "wrap" }}>
          <div>
            <div style={{ color: COLORS.muted, fontSize: 11 }}>Tab-Switch Events</div>
            <div style={{ color: r.tabSwitches > 3 ? COLORS.rose : COLORS.teal, fontFamily: "monospace", fontWeight: 800, fontSize: 22 }}>{r.tabSwitches}</div>
          </div>
          <div>
            <div style={{ color: COLORS.muted, fontSize: 11 }}>Integrity Score</div>
            <div style={{ color: COLORS.amber, fontFamily: "monospace", fontWeight: 800, fontSize: 22 }}>{r.integrityScore}%</div>
          </div>
          <div style={{ flex: 1, color: COLORS.white, fontSize: 13, lineHeight: 1.6, paddingTop: 4 }}>
            One tab-switch event recorded at 14:23. Assessment integrity is within acceptable range. No significant anomalies detected.
          </div>
        </div>
      </div>
    </div>
  );
}

// ─── Create Assessment Wizard ─────────────────────────────────────────────────
function CreateAssessment({ setView, onCreated }) {
  const [step, setStep] = useState(1);
  const [form, setForm] = useState({ type: "", dept: "", level: "", title: "", jobFamily: "", cases: 2, competencies: [] });
  const [done, setDone] = useState(false);

  const COMPETENCIES = ["Strategic Thinking", "Change Leadership", "Stakeholder Management", "Decision Making", "Team Development", "Digital Acumen", "Communication", "Innovation"];
  const toggleComp = c => setForm(f => ({ ...f, competencies: f.competencies.includes(c) ? f.competencies.filter(x => x !== c) : [...f.competencies, c] }));

  if (done) return (
    <div style={{ display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", minHeight: 400, textAlign: "center" }}>
      <div style={{ fontSize: 48, marginBottom: 16 }}>✓</div>
      <div style={{ color: COLORS.teal, fontSize: 22, fontWeight: 900, marginBottom: 8 }}>Assessment Created Successfully</div>
      <div style={{ color: COLORS.muted, fontSize: 14, marginBottom: 24 }}>{form.title} Assessment has been created.</div>
      <div style={{ background: COLORS.cardBg, border: `1px solid ${COLORS.teal}`, borderRadius: 10, padding: "12px 24px", marginBottom: 24 }}>
        <div style={{ color: COLORS.muted, fontSize: 11, marginBottom: 4 }}>Assessment Link</div>
        <div style={{ color: COLORS.teal, fontSize: 13, fontFamily: "monospace" }}>https://aiac.azerconnect.az/assess/LBA-2025-003</div>
      </div>
      <button onClick={() => setView("assessments")} style={{ padding: "10px 24px", borderRadius: 8, border: "none", background: COLORS.teal, color: COLORS.navy, fontWeight: 800, cursor: "pointer" }}>Go to Assessments</button>
    </div>
  );

  const steps = ["Assessment Type", "Setup", "Configure", "Review"];

  return (
    <div>
      <h1 style={{ color: COLORS.white, fontSize: 22, fontWeight: 800, marginBottom: 24 }}>Create Assessment</h1>

      {/* Step indicator */}
      <div style={{ display: "flex", gap: 0, marginBottom: 32 }}>
        {steps.map((s, i) => (
          <div key={s} style={{ display: "flex", alignItems: "center", flex: 1 }}>
            <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
              <div style={{
                width: 28, height: 28, borderRadius: "50%", display: "flex", alignItems: "center", justifyContent: "center",
                background: step > i + 1 ? COLORS.teal : step === i + 1 ? COLORS.tealGhost : "transparent",
                border: `2px solid ${step >= i + 1 ? COLORS.teal : COLORS.border}`,
                color: step >= i + 1 ? COLORS.teal : COLORS.muted, fontWeight: 800, fontSize: 12,
              }}>{step > i + 1 ? "✓" : i + 1}</div>
              <span style={{ color: step === i + 1 ? COLORS.white : COLORS.muted, fontSize: 13, fontWeight: step === i + 1 ? 700 : 400 }}>{s}</span>
            </div>
            {i < steps.length - 1 && <div style={{ flex: 1, height: 1, background: COLORS.border, margin: "0 12px" }} />}
          </div>
        ))}
      </div>

      <div style={{ background: COLORS.cardBg, border: `1px solid ${COLORS.border}`, borderRadius: 14, padding: 32 }}>
        {/* Step 1 */}
        {step === 1 && (
          <div>
            <div style={{ color: COLORS.white, fontWeight: 700, fontSize: 16, marginBottom: 20 }}>Select Assessment Type</div>
            {["Leadership Behavioural Assessment", "CBI Interview with Avatar", "Technical Skills Assessment (Coming Soon)"].map(t => (
              <div key={t} onClick={() => t !== "Technical Skills Assessment (Coming Soon)" && setForm(f => ({ ...f, type: t }))} style={{
                padding: 20, borderRadius: 10, border: `2px solid ${form.type === t ? COLORS.teal : COLORS.border}`,
                background: form.type === t ? COLORS.tealGhost : "transparent",
                cursor: t.includes("Coming") ? "not-allowed" : "pointer", marginBottom: 12,
                opacity: t.includes("Coming") ? 0.45 : 1, transition: "all 0.15s",
              }}>
                <div style={{ color: COLORS.white, fontWeight: 700 }}>{t}</div>
              </div>
            ))}
          </div>
        )}

        {/* Step 2 */}
        {step === 2 && (
          <div>
            <div style={{ color: COLORS.white, fontWeight: 700, fontSize: 16, marginBottom: 20 }}>Assessment Setup</div>
            {[
              { label: "Function / Department", key: "dept", placeholder: "e.g. Technology" },
              { label: "Job Title", key: "title", placeholder: "e.g. Senior Manager — Digital Transformation" },
            ].map(f => (
              <div key={f.key} style={{ marginBottom: 16 }}>
                <label style={{ color: COLORS.muted, fontSize: 12, display: "block", marginBottom: 6, textTransform: "uppercase", letterSpacing: "0.07em" }}>{f.label}</label>
                <input value={form[f.key]} onChange={e => setForm(x => ({ ...x, [f.key]: e.target.value }))} placeholder={f.placeholder} style={{
                  width: "100%", background: COLORS.navyMid, border: `1px solid ${COLORS.border}`,
                  borderRadius: 8, padding: "10px 14px", color: COLORS.white, fontSize: 14, outline: "none", boxSizing: "border-box",
                }} />
              </div>
            ))}
            <div style={{ marginBottom: 16 }}>
              <label style={{ color: COLORS.muted, fontSize: 12, display: "block", marginBottom: 6, textTransform: "uppercase", letterSpacing: "0.07em" }}>Organisational Level</label>
              <select value={form.level} onChange={e => setForm(f => ({ ...f, level: e.target.value }))} style={{
                width: "100%", background: COLORS.navyMid, border: `1px solid ${COLORS.border}`,
                borderRadius: 8, padding: "10px 14px", color: COLORS.white, fontSize: 14, outline: "none",
              }}>
                <option value="">Select level...</option>
                {["Manager", "Senior Manager", "Director", "VP"].map(l => <option key={l} value={l}>{l}</option>)}
              </select>
            </div>
            <div>
              <label style={{ color: COLORS.muted, fontSize: 12, display: "block", marginBottom: 6, textTransform: "uppercase", letterSpacing: "0.07em" }}>Number of Business Cases</label>
              <div style={{ display: "flex", gap: 8 }}>
                {[1, 2, 3, 4].map(n => (
                  <button key={n} onClick={() => setForm(f => ({ ...f, cases: n }))} style={{
                    width: 48, height: 40, borderRadius: 8, border: `2px solid ${form.cases === n ? COLORS.teal : COLORS.border}`,
                    background: form.cases === n ? COLORS.tealGhost : "transparent",
                    color: form.cases === n ? COLORS.teal : COLORS.muted, fontWeight: 700, cursor: "pointer",
                  }}>{n}</button>
                ))}
              </div>
            </div>
          </div>
        )}

        {/* Step 3 */}
        {step === 3 && (
          <div>
            <div style={{ color: COLORS.white, fontWeight: 700, fontSize: 16, marginBottom: 6 }}>Configure Competencies</div>
            <div style={{ color: COLORS.muted, fontSize: 13, marginBottom: 20 }}>Select the competencies to assess. Situational questions will be included per proficiency level.</div>
            <div style={{ display: "flex", flexWrap: "wrap", gap: 10, marginBottom: 24 }}>
              {COMPETENCIES.map(c => (
                <button key={c} onClick={() => toggleComp(c)} style={{
                  padding: "9px 16px", borderRadius: 20, border: `2px solid ${form.competencies.includes(c) ? COLORS.teal : COLORS.border}`,
                  background: form.competencies.includes(c) ? COLORS.tealGhost : "transparent",
                  color: form.competencies.includes(c) ? COLORS.teal : COLORS.muted,
                  fontWeight: form.competencies.includes(c) ? 700 : 400, fontSize: 13, cursor: "pointer", transition: "all 0.15s",
                }}>{form.competencies.includes(c) ? "✓ " : ""}{c}</button>
              ))}
            </div>
            {form.competencies.length > 0 && (
              <div style={{ background: COLORS.navyMid, borderRadius: 10, padding: 16 }}>
                <div style={{ color: COLORS.muted, fontSize: 11, marginBottom: 10, textTransform: "uppercase", letterSpacing: "0.07em" }}>Selected: {form.competencies.length} competencies · Est. {form.competencies.length * 5} questions</div>
                {form.competencies.map(c => (
                  <div key={c} style={{ display: "flex", justifyContent: "space-between", padding: "8px 0", borderBottom: `1px solid ${COLORS.border}` }}>
                    <span style={{ color: COLORS.white, fontSize: 13 }}>{c}</span>
                    <div style={{ display: "flex", gap: 6 }}>
                      {["Basic", "Skilled", "Expert"].map(lvl => <Tag key={lvl} label={lvl} color={COLORS.muted} />)}
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}

        {/* Step 4 */}
        {step === 4 && (
          <div>
            <div style={{ color: COLORS.white, fontWeight: 700, fontSize: 16, marginBottom: 20 }}>Review Assessment</div>
            {[
              { label: "Type", val: form.type },
              { label: "Department", val: form.dept },
              { label: "Job Title", val: form.title },
              { label: "Organisational Level", val: form.level },
              { label: "Business Cases", val: form.cases },
              { label: "Competencies", val: form.competencies.length },
              { label: "Total Questions", val: form.competencies.length * 5 },
            ].map(r => (
              <div key={r.label} style={{ display: "flex", justifyContent: "space-between", padding: "12px 0", borderBottom: `1px solid ${COLORS.border}` }}>
                <span style={{ color: COLORS.muted, fontSize: 14 }}>{r.label}</span>
                <span style={{ color: COLORS.white, fontSize: 14, fontWeight: 600 }}>{r.val || "—"}</span>
              </div>
            ))}
          </div>
        )}

        {/* Navigation */}
        <div style={{ display: "flex", justifyContent: "space-between", marginTop: 28 }}>
          <button onClick={() => step > 1 ? setStep(s => s - 1) : setView("assessments")} style={{
            padding: "10px 20px", borderRadius: 8, border: `1px solid ${COLORS.border}`,
            background: "transparent", color: COLORS.muted, fontWeight: 600, cursor: "pointer", fontSize: 14,
          }}>← {step === 1 ? "Cancel" : "Back"}</button>
          <button onClick={() => step < 4 ? setStep(s => s + 1) : (() => {
              const newAssessment = {
                id: Date.now(),
                title: form.type || "Leadership Behavioural Assessment",
                department: form.dept,
                jobTitle: form.title,
                level: form.level,
                cases: form.cases,
                competencies: form.competencies,
                invited: 0,
                inProgress: 0,
                completed: 0,
                created: new Date().toISOString().slice(0, 10),
              };
              onCreated(newAssessment);
              setDone(true);
            })()} style={{
            padding: "10px 24px", borderRadius: 8, border: "none",
            background: `linear-gradient(135deg, ${COLORS.teal}, ${COLORS.tealDim})`,
            color: COLORS.navy, fontWeight: 800, cursor: "pointer", fontSize: 14,
          }}>{step === 4 ? "Create Assessment" : "Continue →"}</button>
        </div>
      </div>
    </div>
  );
}

// ─── Candidate Journey ────────────────────────────────────────────────────────
function CandidateJourney() {
  const [cStep, setCStep] = useState(0);
  const [otp, setOtp] = useState("");
  const [answers, setAnswers] = useState({});
  const [qIdx, setQIdx] = useState(0);
  const [timer, setTimer] = useState(45 * 60);
  const [reviewing, setReviewing] = useState(false);
  const [submitted, setSubmitted] = useState(false);
  const [saving, setSaving] = useState(false);

  const QUESTIONS = [
    "Describe a time when you led your team through a major organisational change. What was your approach and what was the outcome?",
    "How do you align diverse stakeholder expectations when launching a strategic initiative? Give a specific example.",
    "Describe a situation where you had to make a high-stakes decision with incomplete information. How did you proceed?",
    "Tell us about a time you identified a gap in your team's capability. What actions did you take?",
    "How do you ensure that strategic plans translate into operational results? Walk us through your process.",
  ];

  useEffect(() => {
    if (cStep === 3 && timer > 0 && !submitted) {
      const t = setInterval(() => setTimer(x => x - 1), 1000);
      return () => clearInterval(t);
    }
  }, [cStep, timer, submitted]);

  const fmt = s => `${String(Math.floor(s / 60)).padStart(2, "0")}:${String(s % 60).padStart(2, "0")}`;

  const handleSubmit = () => {
    setSaving(true);
    setTimeout(() => { setSaving(false); setSubmitted(true); setCStep(4); }, 2000);
  };

  // Welcome
  if (cStep === 0) return (
    <div style={{ maxWidth: 500, margin: "0 auto", textAlign: "center", paddingTop: 40 }}>
      <div style={{ color: COLORS.teal, fontSize: 48, marginBottom: 16 }}>◈</div>
      <h1 style={{ color: COLORS.white, fontSize: 28, fontWeight: 900, marginBottom: 8 }}>Start Your Assessment Journey</h1>
      <p style={{ color: COLORS.muted, fontSize: 14, lineHeight: 1.7, marginBottom: 28 }}>Welcome to the Azerconnect Group Leadership Assessment. This assessment is confidential and designed to understand your leadership approach and potential.</p>
      <button onClick={() => setCStep(1)} style={{
        padding: "14px 36px", borderRadius: 10, border: "none",
        background: `linear-gradient(135deg, ${COLORS.teal}, ${COLORS.tealDim})`,
        color: COLORS.navy, fontWeight: 900, fontSize: 16, cursor: "pointer",
      }}>Start →</button>
    </div>
  );

  // Email + OTP
  if (cStep === 1) return (
    <div style={{ maxWidth: 420, margin: "0 auto", paddingTop: 40 }}>
      <h2 style={{ color: COLORS.white, fontWeight: 800, fontSize: 20, marginBottom: 6 }}>Verify Your Identity</h2>
      <p style={{ color: COLORS.muted, fontSize: 14, marginBottom: 24 }}>Enter your email to receive a one-time verification code.</p>
      <input placeholder="your.email@azerconnect.az" style={{
        width: "100%", background: COLORS.cardBg, border: `1px solid ${COLORS.border}`,
        borderRadius: 8, padding: "12px 16px", color: COLORS.white, fontSize: 14, outline: "none",
        marginBottom: 12, boxSizing: "border-box",
      }} />
      <button onClick={() => setCStep(1.5)} style={{
        width: "100%", padding: 12, borderRadius: 8, border: "none",
        background: COLORS.teal, color: COLORS.navy, fontWeight: 800, fontSize: 14, cursor: "pointer", marginBottom: 20,
      }}>Send OTP Code</button>

      {cStep >= 1 && (
        <div>
          <div style={{ color: COLORS.muted, fontSize: 13, marginBottom: 10 }}>Enter OTP sent to your email:</div>
          <div style={{ display: "flex", gap: 8, marginBottom: 16 }}>
            {[0, 1, 2, 3, 4, 5].map(i => (
              <input key={i} maxLength={1} style={{
                width: 44, height: 52, textAlign: "center", background: COLORS.cardBg,
                border: `2px solid ${COLORS.border}`, borderRadius: 8, color: COLORS.white,
                fontSize: 20, fontWeight: 700, outline: "none",
              }} />
            ))}
          </div>
          <button onClick={() => setCStep(2)} style={{
            width: "100%", padding: 12, borderRadius: 8, border: "none",
            background: COLORS.teal, color: COLORS.navy, fontWeight: 800, fontSize: 14, cursor: "pointer",
          }}>Verify & Continue →</button>
        </div>
      )}
    </div>
  );

  // Instructions
  if (cStep === 2) return (
    <div style={{ maxWidth: 640, margin: "0 auto", paddingTop: 20 }}>
      <div style={{ background: COLORS.cardBg, border: `1px solid ${COLORS.border}`, borderRadius: 14, padding: 32, marginBottom: 20 }}>
        <div style={{ display: "flex", gap: 16, alignItems: "center", marginBottom: 20, padding: "14px 20px", background: COLORS.tealGhost, borderRadius: 10 }}>
          <div style={{ fontSize: 28 }}>👤</div>
          <div>
            <div style={{ color: COLORS.white, fontWeight: 800 }}>Nigar Aliyeva</div>
            <div style={{ color: COLORS.muted, fontSize: 13 }}>Senior Manager — Digital Transformation</div>
          </div>
        </div>

        <div style={{ color: COLORS.white, fontWeight: 700, fontSize: 16, marginBottom: 14 }}>Assessment Instructions</div>
        {[
          { icon: "📋", title: "Overview", desc: "5 scenario-based questions aligned to leadership competencies. Total time: 45 minutes." },
          { icon: "💻", title: "System Requirements", desc: "Stable internet connection required. Chrome or Firefox recommended." },
          { icon: "📵", title: "Assessment Rules", desc: "Do not switch browser tabs. Your screen activity is monitored throughout." },
          { icon: "✨", title: "Be Yourself", desc: "Answer honestly based on your real experience. There are no trick questions." },
        ].map(i => (
          <div key={i.title} style={{ display: "flex", gap: 14, marginBottom: 16 }}>
            <span style={{ fontSize: 20 }}>{i.icon}</span>
            <div>
              <div style={{ color: COLORS.white, fontWeight: 700, fontSize: 14 }}>{i.title}</div>
              <div style={{ color: COLORS.muted, fontSize: 13, lineHeight: 1.6 }}>{i.desc}</div>
            </div>
          </div>
        ))}
      </div>
      <button onClick={() => setCStep(3)} style={{
        width: "100%", padding: 14, borderRadius: 10, border: "none",
        background: `linear-gradient(135deg, ${COLORS.teal}, ${COLORS.tealDim})`,
        color: COLORS.navy, fontWeight: 900, fontSize: 15, cursor: "pointer",
      }}>Begin Assessment →</button>
    </div>
  );

  // Questions
  if (cStep === 3 && !reviewing && !submitted) return (
    <div style={{ maxWidth: 700, margin: "0 auto" }}>
      {/* HUD */}
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", background: COLORS.cardBg, border: `1px solid ${COLORS.border}`, borderRadius: 10, padding: "12px 20px", marginBottom: 24 }}>
        <span style={{ color: COLORS.muted, fontSize: 12 }}>Question {qIdx + 1} of {QUESTIONS.length}</span>
        <div style={{ display: "flex", gap: 20, alignItems: "center" }}>
          <div style={{ display: "flex", gap: 6, alignItems: "center" }}>
            <span style={{ width: 8, height: 8, borderRadius: "50%", background: COLORS.rose, display: "inline-block", animation: "pulse 1.5s infinite" }} />
            <span style={{ color: COLORS.rose, fontSize: 12, fontWeight: 600 }}>Recording</span>
          </div>
          <div style={{ color: timer < 300 ? COLORS.rose : COLORS.teal, fontFamily: "monospace", fontWeight: 800, fontSize: 16 }}>⏱ {fmt(timer)}</div>
          <div style={{ color: COLORS.teal, fontSize: 12 }}>📶 Excellent</div>
        </div>
      </div>

      {/* Progress dots */}
      <div style={{ display: "flex", gap: 6, marginBottom: 24 }}>
        {QUESTIONS.map((_, i) => (
          <div key={i} style={{
            flex: 1, height: 4, borderRadius: 2,
            background: i < qIdx ? COLORS.teal : i === qIdx ? COLORS.tealDim : COLORS.border,
            transition: "background 0.3s",
          }} />
        ))}
      </div>

      <div style={{ background: COLORS.cardBg, border: `1px solid ${COLORS.border}`, borderRadius: 14, padding: 28, marginBottom: 16 }}>
        <div style={{ color: COLORS.teal, fontSize: 11, letterSpacing: "0.1em", textTransform: "uppercase", marginBottom: 14 }}>Leadership Competency — Scenario Question</div>
        <p style={{ color: COLORS.white, fontSize: 16, fontWeight: 600, lineHeight: 1.7, marginBottom: 20 }}>{QUESTIONS[qIdx]}</p>
        <textarea
          value={answers[qIdx] || ""}
          onChange={e => setAnswers(a => ({ ...a, [qIdx]: e.target.value }))}
          placeholder="Describe your experience and approach in detail..."
          rows={8}
          style={{
            width: "100%", background: COLORS.navyMid, border: `1px solid ${COLORS.border}`,
            borderRadius: 8, padding: 16, color: COLORS.white, fontSize: 14, lineHeight: 1.7,
            resize: "vertical", outline: "none", boxSizing: "border-box",
          }}
        />
        <div style={{ color: COLORS.muted, fontSize: 11, marginTop: 8 }}>Recommended length: 150–300 words · Autosaved</div>
      </div>

      <div style={{ display: "flex", justifyContent: "space-between" }}>
        <button onClick={() => qIdx > 0 && setQIdx(i => i - 1)} disabled={qIdx === 0} style={{
          padding: "10px 20px", borderRadius: 8, border: `1px solid ${COLORS.border}`,
          background: "transparent", color: qIdx === 0 ? COLORS.border : COLORS.muted, cursor: qIdx === 0 ? "not-allowed" : "pointer", fontSize: 14,
        }}>← Previous</button>
        {qIdx < QUESTIONS.length - 1
          ? <button onClick={() => setQIdx(i => i + 1)} style={{ padding: "10px 24px", borderRadius: 8, border: "none", background: COLORS.teal, color: COLORS.navy, fontWeight: 800, cursor: "pointer", fontSize: 14 }}>Next →</button>
          : <button onClick={() => setReviewing(true)} style={{ padding: "10px 24px", borderRadius: 8, border: "none", background: COLORS.teal, color: COLORS.navy, fontWeight: 800, cursor: "pointer", fontSize: 14 }}>Review Answers →</button>
        }
      </div>
    </div>
  );

  // Review
  if (reviewing && !submitted) return (
    <div style={{ maxWidth: 640, margin: "0 auto" }}>
      <h2 style={{ color: COLORS.white, fontWeight: 800, fontSize: 20, marginBottom: 6 }}>Review Your Answers</h2>
      <p style={{ color: COLORS.muted, fontSize: 14, marginBottom: 20 }}>Check your responses before submitting.</p>
      {QUESTIONS.map((q, i) => (
        <div key={i} style={{ background: COLORS.cardBg, border: `1px solid ${answers[i] ? COLORS.teal : COLORS.rose}44`, borderRadius: 10, padding: 18, marginBottom: 12 }}>
          <div style={{ display: "flex", justifyContent: "space-between", marginBottom: 8 }}>
            <span style={{ color: COLORS.muted, fontSize: 12 }}>Q{i + 1}</span>
            <Tag label={answers[i] ? "Answered" : "Not Answered"} color={answers[i] ? COLORS.teal : COLORS.rose} />
          </div>
          <div style={{ color: COLORS.white, fontSize: 13, marginBottom: 8, lineHeight: 1.5 }}>{q}</div>
          {answers[i] && <div style={{ color: COLORS.muted, fontSize: 12, lineHeight: 1.6 }}>{answers[i].slice(0, 120)}...</div>}
          <button onClick={() => { setReviewing(false); setQIdx(i); }} style={{ marginTop: 8, background: "none", border: "none", color: COLORS.teal, fontSize: 12, cursor: "pointer" }}>Edit answer →</button>
        </div>
      ))}
      {saving ? (
        <div style={{ textAlign: "center", padding: 20, color: COLORS.muted }}>Please wait, saving responses...</div>
      ) : (
        <button onClick={handleSubmit} style={{
          width: "100%", padding: 14, borderRadius: 10, border: "none", marginTop: 8,
          background: `linear-gradient(135deg, ${COLORS.teal}, ${COLORS.tealDim})`,
          color: COLORS.navy, fontWeight: 900, fontSize: 15, cursor: "pointer",
        }}>Save Response & Submit</button>
      )}
    </div>
  );

  // Thank you
  if (cStep === 4) return (
    <div style={{ maxWidth: 500, margin: "0 auto", textAlign: "center", paddingTop: 60 }}>
      <div style={{ fontSize: 56, marginBottom: 16 }}>🎉</div>
      <h1 style={{ color: COLORS.teal, fontSize: 24, fontWeight: 900, marginBottom: 8 }}>Assessment Completed</h1>
      <p style={{ color: COLORS.white, fontSize: 14, lineHeight: 1.8, marginBottom: 28 }}>
        Your responses have been successfully submitted. Our team will review your results and get back to you. Good luck!
      </p>
      <div style={{ background: COLORS.cardBg, border: `1px solid ${COLORS.border}`, borderRadius: 12, padding: 20, textAlign: "left", marginBottom: 24 }}>
        <div style={{ color: COLORS.white, fontWeight: 700, marginBottom: 12 }}>Quick Satisfaction Survey</div>
        {["Ease of use", "Clarity of instructions", "Overall experience"].map(q => (
          <div key={q} style={{ marginBottom: 12 }}>
            <div style={{ color: COLORS.muted, fontSize: 12, marginBottom: 6 }}>{q}</div>
            <div style={{ display: "flex", gap: 8 }}>
              {["😞", "😐", "🙂", "😊", "😍"].map(e => (
                <span key={e} style={{ fontSize: 22, cursor: "pointer" }}>{e}</span>
              ))}
            </div>
          </div>
        ))}
      </div>
    </div>
  );

  return null;
}

// ─── Org panel ────────────────────────────────────────────────────────────────
function OrgPanel() {
  return (
    <div>
      <h1 style={{ color: COLORS.white, fontSize: 22, fontWeight: 800, marginBottom: 24 }}>Organisation Profile</h1>
      <div style={{ background: COLORS.cardBg, border: `1px solid ${COLORS.border}`, borderRadius: 12, padding: 28, marginBottom: 20 }}>
        <div style={{ display: "flex", gap: 20, alignItems: "center", marginBottom: 24 }}>
          <div style={{ width: 56, height: 56, borderRadius: 12, background: `linear-gradient(135deg, ${COLORS.teal}, ${COLORS.navyLight})`, display: "flex", alignItems: "center", justifyContent: "center", color: COLORS.white, fontWeight: 900, fontSize: 18 }}>AC</div>
          <div>
            <div style={{ color: COLORS.white, fontSize: 20, fontWeight: 800 }}>Azerconnect Group</div>
            <a href="#" style={{ color: COLORS.teal, fontSize: 13 }}>www.azerconnect.az</a>
          </div>
        </div>
        {[
          { label: "Industry", val: "Telecommunications & Digital Infrastructure" },
          { label: "Company Bio", val: "Azerconnect Group is Azerbaijan's leading digital infrastructure and telecommunications company, providing connectivity and digital services across the country and the region." },
        ].map(r => (
          <div key={r.label} style={{ marginBottom: 14 }}>
            <div style={{ color: COLORS.muted, fontSize: 12, textTransform: "uppercase", letterSpacing: "0.07em", marginBottom: 4 }}>{r.label}</div>
            <div style={{ color: COLORS.white, fontSize: 14, lineHeight: 1.6 }}>{r.val}</div>
          </div>
        ))}
      </div>
    </div>
  );
}

// ─── Team panel ───────────────────────────────────────────────────────────────
function TeamPanel() {
  return (
    <div>
      <h1 style={{ color: COLORS.white, fontSize: 22, fontWeight: 800, marginBottom: 8 }}>Team Members</h1>
      <p style={{ color: COLORS.muted, fontSize: 14, marginBottom: 24 }}>All candidates invited across your assessments.</p>
      <div style={{ background: COLORS.cardBg, border: `1px solid ${COLORS.border}`, borderRadius: 12, padding: 48, textAlign: "center" }}>
        <div style={{ fontSize: 36, marginBottom: 14 }}>⊙</div>
        <div style={{ color: COLORS.white, fontWeight: 700, fontSize: 15, marginBottom: 8 }}>No team members yet</div>
        <div style={{ color: COLORS.muted, fontSize: 13 }}>Candidates will appear here once you create an assessment and send invitations.</div>
      </div>
    </div>
  );
}

// ─── Root App ─────────────────────────────────────────────────────────────────
export default function App() {
  const [view, setView] = useState("dashboard");
  const [assessments, setAssessments] = useState([]);
  const [selectedAss, setSelectedAss] = useState(null);
  const [selectedCandidate, setSelectedCandidate] = useState(null);

  const handleAssessmentCreated = (newAss) => {
    setAssessments(prev => [...prev, { ...newAss, invitations: [] }]);
  };

  const handleInvite = (assessmentId, invitation) => {
    setAssessments(prev => prev.map(a => {
      if (a.id !== assessmentId) return a;
      return {
        ...a,
        invited: a.invited + 1,
        invitations: [...(a.invitations || []), invitation],
      };
    }));
  };

  const isCandidateView = view === "candidate";

  const renderView = () => {
    switch (view) {
      case "dashboard": return <Dashboard setView={setView} assessments={assessments} />;
      case "assessments": return <AssessmentsList setView={setView} setSelectedAss={setSelectedAss} assessments={assessments} onInvite={handleInvite} />;
      case "report-list": return <ReportList assessment={assessments.find(a => a.id === selectedAss?.id) || selectedAss} setView={setView} setSelectedCandidate={setSelectedCandidate} />;
      case "report": return <CandidateReport candidate={selectedCandidate} setView={setView} />;
      case "create": return <CreateAssessment setView={setView} onCreated={handleAssessmentCreated} />;
      case "org": return <OrgPanel />;
      case "team": return <TeamPanel />;
      case "candidate": return <CandidateJourney />;
      default: return <Dashboard setView={setView} />;
    }
  };

  return (
    <div style={{ fontFamily: "Inter, -apple-system, sans-serif", background: COLORS.navy, minHeight: "100vh", display: "flex" }}>
      <style>{`
        * { box-sizing: border-box; }
        ::-webkit-scrollbar { width: 6px; }
        ::-webkit-scrollbar-track { background: ${COLORS.navy}; }
        ::-webkit-scrollbar-thumb { background: ${COLORS.border}; border-radius: 3px; }
        @keyframes pulse { 0%, 100% { opacity: 1; } 50% { opacity: 0.3; } }
        input::placeholder { color: #4A6080; }
        textarea::placeholder { color: #4A6080; }
        select option { background: ${COLORS.navyMid}; }
      `}</style>

      {/* Sidebar */}
      <Sidebar view={view} setView={setView} />

      {/* Main content */}
      <div style={{ marginLeft: 220, flex: 1, padding: "36px 40px", maxWidth: "calc(100vw - 220px)", overflowX: "hidden" }}>
        {isCandidateView && (
          <div style={{ background: `${COLORS.amber}20`, border: `1px solid ${COLORS.amber}44`, borderRadius: 8, padding: "10px 16px", marginBottom: 24, color: COLORS.amber, fontSize: 13 }}>
            👤 Candidate View Demo — This simulates the candidate-facing assessment portal
          </div>
        )}
        {renderView()}
      </div>
    </div>
  );
}
