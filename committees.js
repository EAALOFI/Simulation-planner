// ============================================================
//  SimTrack — Quality Committees
//  One "cabinet" per committee (CPR, ...): agreed checklists, an audit
//  schedule, checklist completion, carried-forward action items, a
//  compliance dashboard and exportable committee reports.
// ============================================================

let committeeTab = "dashboard";
let _editingCommitteeId = null;
let _editingTemplateId = null;
let _auditDraft = null;
let qcScheduleFilter = "upcoming";
let qcActionFilter = "open";
let qcReport = null; // { from, to, unit, templateId }

// ── Starter kits ──────────────────────────────────────────────
// A starting point only: the committee edits these into its own agreed
// checklist from the Checklists tab.
const CPR_OBSERVER_CHECKLIST = `## Drill details
> Code activation per APP-CLI-009 (dial 2222; Code Green = adult, Code Blue = under 18). Results are reported by area and role, never by name.
Code type [choice Green (adult) / Blue (under 18)]
Rhythm [choice Shockable / Non-shockable]
Level / room [text]
## A. Timeline
> Time zero = scenario start, the moment the collapse can be discovered. Enter times as mm:ss from time zero (seconds, not rounded minutes). Mark N/A where an event does not apply.
1. First chest compression [time<=1:00] | Target ≤ 1:00. Local (adult); GWTG-R for paediatric only
2. 2222 call connected [time<=1:00] | Target ≤ 1:00 (local)
3. Call answered to page sent (overhead / MCD): interval [time<=1:00] | Target ≤ 1:00 (APP-CLI-009 s.7); RCUK benchmark ≤ 0:30
4. AED or defibrillator at the patient [time] | Record only
5. Pads on, rhythm analysed [time] | Record only
6. First shock (shockable only) [time<=2:00] | Target ≤ 2:00 from recognition (GWTG-R) / ≤ 3:00 from collapse (RCUK). N/A if non-shockable
7. First responder or paramedic arrives (outpatient, non-clinical, outside building) [time] | Record only
8. Enough ALS-trained staff present and ALS started [time<5:00] | Target < 5:00 (JCI COP.04.00 ME 3)
9. Code Team Leader arrives [time] | Record only
10. First epinephrine (non-shockable only) [time<=5:00] | Target ≤ 5:00 (GWTG-R). N/A if shockable
11. Drill ended [time] | Record only
## B. Activation and basic life support
Correct code called (Green for adult, Blue for under 18)
Switchboard broadcast the correct code and location
Location given as Level, Area, Room using the phonetic alphabet
Patient on a firm surface or backboard
Compression rate 100 to 120/min [number 100-120] | Two 15-second counts, or device. Enter the rate per minute
Longest pause in compressions (seconds) [number<10] | Local target under 10 s; AHA gives no adult number
Pre-shock pause, shockable only (seconds) [number] | As short as possible; no adult cut-off
Depth adequate (feedback device only; do not estimate)
Compression fraction (%) [number] | Only if a device measures it
Compressor changed about every 2 minutes
Compressions resumed immediately after shock
Ventilation effective, correct ratio (30:2; child with 2 rescuers 15:2)
AED or defibrillator used correctly and safely
## C. Code Team
> Mark the section N/A if the team is not called.
Leader identified aloud; roles assigned; any change of leader announced
Critical Care Nurse present (IV access, medications)
Respiratory Therapist present (airway)
Pharmacist present with crash cart and refrigerated medications
Recorder and timekeeper assigned (Charge Nurse or delegate)
Primary nurse gave patient information
CPR Report Form (30225-02) started by the recorder
Closed-loop communication used
Clear messages: orders given by name, one at a time, in a calm voice
Constructive intervention: a member spoke up about a wrong drug, dose or action and it was corrected | N/A if nothing to correct
Knowledge sharing: leader asked the team for ideas or missed causes
Knowing limitations: a member asked for help or a role change when needed | N/A if not needed
Compressor and monitor/defibrillator operator named
Reversible causes considered; AHA algorithm followed
## D. TEAM score: Leadership
> Mark N/A if the team is not called. Rate each behaviour over the whole scenario: 0 never or almost never · 1 seldom · 2 about as often as not · 3 often · 4 always or almost always. If no team leader is designated or emerges, score items 1 and 2 as 0.
1. The leader gives clear direction and sets expectations [score 0-4]
2. The leader maintains an overview of the team, patient and situation [score 0-4]
## D. TEAM score: Teamwork
3. Team members communicate effectively [score 0-4]
4. The team coordinates and completes tasks promptly [score 0-4]
5. The team stays composed and in control [score 0-4]
6. The team maintains positive morale and supports its members [score 0-4]
7. The team adapts when the situation changes [score 0-4]
8. The team monitors and reassesses the situation [score 0-4]
9. The team anticipates what may need to happen next [score 0-4]
## D. TEAM score: Task management
10. The team prioritises tasks appropriately [score 0-4]
11. The team follows approved standards and guidelines [score 0-4]
## D. Global rating
> Recorded separately from the TEAM total. TEAM: Cooper S et al., Resuscitation 2010; item labels paraphrased.
Overall team performance, 1 (poor) to 10 (excellent) [rating 1-10]
## E. Equipment
> Look, do not open the unit's sealed crash cart.
Defibrillator or AED present, charged, pads in date
Oxygen, suction and bag-mask of the right size available
Paediatric equipment of the right size (paediatric areas)
Crash cart could be opened without a specific person or key (JCI MMU.03.01 ME 3)
## F. Outpatient and non-clinical areas only
Staff knew to dial 2222 and could describe the location
Any compressions started before responders arrived
AED fetched and switched on by local staff
AED brought by [choice Local staff / EMS]
Time pads on [time]
Outside the building: paramedic response timed in the timeline (APP-CLI-009 s.5.5.4)
Route and access clear for responders (doors, lifts, signage)
## G. Silent code units only
> NICU, ICU, ED; OR outside 08:00–16:00.
Unit's named silent-code team roles present (APP-CLI-009 s.5.9)
Escalated to 2222 [choice Yes / No]
Time escalated to 2222 [time]
## H. MRI drills only
Time patient is outside the controlled access area [time]
No one entered unscreened
No non-MR-safe equipment entered
Time to first compression after extrication [time]
## I. Hot debrief
> About 10 minutes, STOP5 headings. Also add each point to action as an action item below so it is tracked.
Debrief held
Debrief length (minutes) [number]
Number of staff present [number]
Summary of what happened [text]
Things that went well [text]
Opportunities to improve [text]
Points to action, with owner [text]
## J. Close-out
"Drill complete" said on the unit and to switchboard
Real defibrillator and AED confirmed back in service, nothing attached
Unit's own equipment returned to ready state by unit staff
Unit leader sign-off [text]`;

// Area register: one row per area that gets its own drill each quarter.
// Starter areas from the committee's register (to be confirmed, split or deleted).
const CPR_AREAS = [
  ["A001", "Adult inpatient ward (one row per ward)", "Inpatient ward", "Adult", "Code Green (adult)", "No", "Unit staff + Code Team", "Patient found unresponsive in bed, shockable rhythm"],
  ["A002", "Paediatric ward", "Inpatient ward", "Paediatric", "Code Blue (paediatric)", "No", "Unit staff + Code Team", "Respiratory deterioration to pulseless arrest, non-shockable"],
  ["A003", "ICU", "Critical area", "Adult", "Code Green (adult)", "Yes", "Unit team (silent code)", "Monitored patient goes into VF"],
  ["A004", "PICU", "Critical area", "Paediatric", "Code Blue (paediatric)", "Yes", "Unit team (silent code)", "Monitored child, bradycardia to pulseless arrest"],
  ["A005", "NICU", "Critical area", "Neonatal", "Code Blue (paediatric)", "Yes", "Unit team (silent code)", "Neonatal arrest (NRP-led)"],
  ["A006", "Emergency Department", "Critical area", "Mixed", "Both", "Yes", "Unit team (silent code)", "Walk-in collapse at triage or waiting area"],
  ["A007", "Operating Room", "Critical area", "Mixed", "Both", "Yes", "Unit team (silent code)", "Arrest under anaesthesia, in an empty theatre"],
  ["A008", "Recovery (PACU)", "Critical area", "Mixed", "Both", "No", "Unit staff + Code Team", "Post-operative respiratory arrest to PEA"],
  ["A011", "Clinics (one row per clinic or zone)", "Outpatient / diagnostic", "Mixed", "Both", "No", "EMS + Code Team", "Patient collapses in waiting room"],
  ["A012", "Radiology: CT / X-ray", "Outpatient / diagnostic", "Mixed", "Both", "No", "EMS + Code Team", "Collapse on the scanner table"],
  ["A013", "Radiology: MRI", "Outpatient / diagnostic", "Mixed", "Both", "No", "EMS + Code Team", "Collapse at the scanner: evacuate from magnet room first"],
  ["A014", "Laboratory", "Outpatient / diagnostic", "Adult", "Code Green (adult)", "No", "EMS + Code Team", "Staff member collapses"],
  ["A015", "Pharmacy", "Outpatient / diagnostic", "Adult", "Code Green (adult)", "No", "EMS + Code Team", "Staff member collapses"],
  ["A017", "Main lobby", "Non-clinical", "Mixed", "Both", "No", "EMS + Code Team", "Visitor collapses"],
  ["A018", "Cafeteria", "Non-clinical", "Mixed", "Both", "No", "EMS + Code Team", "Visitor collapses"],
  ["A019", "Parking", "Non-clinical", "Mixed", "Both", "No", "Paramedics (outside building)", "Person found down beside a car"],
  ["A020", "Admin offices (one row per wing or floor)", "Non-clinical", "Adult", "Code Green (adult)", "No", "EMS + Code Team", "Employee collapses at desk"]
].map(([code, name, type, population, codeType, silent, firstResponder, scenario]) =>
  ({ code, name, level: "", type, population, codeType, silent, hours: "", cart: "", firstResponder, leader: "", contact: "", scenario, notes: "" }));

// Checklists that can be added to any committee from the Checklists tab.
const CHECKLIST_LIBRARY = [
  { key: "cpr-observer", name: "Mock Code Observer Checklist", description: "Final v1.2 (approved 18 Nov 2026; TEAM added, td2 and td6 removed 22 Nov 2026) · CPR Committee", text: CPR_OBSERVER_CHECKLIST, approved: true },
  { key: "crash-cart", name: "Crash Cart Audit (example)", description: "Example only, not committee-approved. Edit before use.", text:
`## Cart integrity
Cart sealed; seal number matches the log
Daily check log completed for every day since the last audit
## Defibrillator
Daily defibrillator test performed and passed
Adult and paediatric pads available and in date
## Medications
All emergency drugs present per the standard list
All medications within expiry date
Number of expired or missing items [number<1]
Comments [text]` }
];

const COMMITTEE_STARTERS = {
  cpr: {
    label: "CPR Committee: approved Mock Code checklist v1.2 + area register",
    name: "CPR Committee", code: "CPR", target: 90,
    description: "Mock Code Program: one unannounced drill per area each quarter, observed with the approved Mock Code Observer Checklist.",
    scheduleNote: "One mock code per area per quarter (week assigned; exact day unannounced)",
    areas: CPR_AREAS,
    templates: ["cpr-observer"]
  }
};

// ── Checklist parsing ─────────────────────────────────────────
// One item per line. Syntax:
//   ## Section title         > note shown under the section heading
//   ! item                   critical item (a "No" is flagged as a critical failure)
//   item [type]              yn (default) · text · number · number<10 · number 100-120
//                            time · time<=1:00 · score 0-4 · rating 1-10 · choice A / B
//   item [type] | guidance   guidance shown under the item (targets, definitions)
// Items with a target (yes/no, or a number/time with a target) count towards
// compliance; scores, ratings, choices, text and untargeted values are recorded.
const _norm = s => (s || "").trim().toLowerCase().replace(/\s+/g, " ");

function parseSeconds(v) {
  if (v === null || v === undefined) return null;
  const s = String(v).trim();
  if (!s) return null;
  let m = s.match(/^(\d{1,3}):(\d{1,2})$/);
  if (m) return parseInt(m[1], 10) * 60 + parseInt(m[2], 10);
  m = s.match(/^\d+(\.\d+)?$/);
  return m ? Math.round(parseFloat(s)) : null;
}
const fmtSeconds = n => n === null || n === undefined || isNaN(n) ? "" : `${Math.floor(n / 60)}:${String(Math.round(n % 60)).padStart(2, "0")}`;

function parseItemSpec(spec) {
  const t = spec.trim();
  let m;
  if (/^text$/i.test(t)) return { type: "text" };
  if (/^(yn|yes\/no)$/i.test(t)) return { type: "yn" };
  if ((m = t.match(/^choice\s+(.+)$/i))) return { type: "choice", options: m[1].split("/").map(x => x.trim()).filter(Boolean) };
  if ((m = t.match(/^(score|rating)\s+(\d+)\s*-\s*(\d+)$/i))) return { type: m[1].toLowerCase(), min: +m[2], max: +m[3] };
  if ((m = t.match(/^(number|num|time)\s*(.*)$/i))) {
    const type = m[1].toLowerCase() === "time" ? "time" : "num";
    const rest = m[2].trim();
    const val = x => type === "time" ? parseSeconds(x) : parseFloat(x);
    let target = null, r;
    if ((r = rest.match(/^(<=|>=|<|>|≤|≥)\s*([\d:.]+)$/))) target = { op: r[1].replace("≤", "<=").replace("≥", ">="), a: val(r[2]) };
    else if ((r = rest.match(/^([\d:.]+)\s*-\s*([\d:.]+)$/))) target = { op: "range", a: val(r[1]), b: val(r[2]) };
    return target ? { type, target } : { type };
  }
  return null;
}

function targetLabel(it) {
  if (!it.target) return "";
  const f = x => it.type === "time" ? fmtSeconds(x) : x;
  return it.target.op === "range" ? `${f(it.target.a)}–${f(it.target.b)}` : `${it.target.op.replace("<=", "≤").replace(">=", "≥")} ${f(it.target.a)}`;
}

function specText(it) {
  if (it.type === "text") return " [text]";
  if (it.type === "choice") return ` [choice ${it.options.join(" / ")}]`;
  if (it.type === "score" || it.type === "rating") return ` [${it.type} ${it.min}-${it.max}]`;
  if (it.type === "num" || it.type === "time") {
    const word = it.type === "time" ? "time" : "number";
    if (!it.target) return ` [${word}]`;
    const f = x => it.type === "time" ? fmtSeconds(x) : x;
    return it.target.op === "range" ? ` [${word} ${f(it.target.a)}-${f(it.target.b)}]` : ` [${word}${it.target.op}${f(it.target.a)}]`;
  }
  return "";
}

// Text → sections. Item ids are kept for items whose text is unchanged, so
// editing a checklist never breaks the history of items that stay.
function parseTemplateText(text, existing = null) {
  const pool = {};
  (existing?.sections || []).forEach(sec => sec.items.forEach(it => { pool[_norm(it.text)] = it.id; }));
  const used = new Set();
  const sections = [];
  let cur = null;
  text.split(/\r?\n/).forEach(raw => {
    const line = raw.trim();
    if (!line) return;
    if (line.startsWith("#")) {
      cur = { id: uid("S"), title: line.replace(/^#+\s*/, "") || "Section", note: "", items: [] };
      sections.push(cur); return;
    }
    if (!cur) { cur = { id: uid("S"), title: "Checklist", note: "", items: [] }; sections.push(cur); }
    if (line.startsWith(">")) { cur.note = (cur.note ? cur.note + " " : "") + line.replace(/^>\s*/, ""); return; }
    let t = line, critical = false, hint = "";
    if (t.startsWith("!")) { critical = true; t = t.slice(1).trim(); }
    const bar = t.indexOf(" | ");
    if (bar !== -1) { hint = t.slice(bar + 3).trim(); t = t.slice(0, bar).trim(); }
    let spec = { type: "yn" };
    const m = t.match(/\[([^\]]+)\]\s*$/);
    if (m) { const p = parseItemSpec(m[1]); if (p) { spec = p; t = t.slice(0, m.index).trim(); } }
    if (!t) return;
    let id = pool[_norm(t)];
    if (!id || used.has(id)) id = uid("I");
    used.add(id);
    cur.items.push({ id, text: t, critical, hint, ...spec });
  });
  return sections.filter(s => s.items.length);
}

function templateToText(tpl) {
  return (tpl.sections || []).map(sec => `## ${sec.title}\n` + (sec.note ? `> ${sec.note}\n` : "") + sec.items.map(it =>
    `${it.critical ? "! " : ""}${it.text}${specText(it)}${it.hint ? " | " + it.hint : ""}`).join("\n")).join("\n");
}

function makeTemplate(name, description, text) {
  return { id: uid("T"), name, description, sections: parseTemplateText(text), updatedAt: new Date().toISOString() };
}

// ── Scoring ───────────────────────────────────────────────────
function auditTemplate(audit) {
  if (audit.snapshot) return audit.snapshot;
  const c = getCommitteeById(audit.committeeId);
  return c?.templates?.find(t => t.id === audit.templateId) || { name: "(deleted checklist)", sections: [] };
}

const isScored = it => it.type === "yn" || ((it.type === "num" || it.type === "time") && !!it.target);

// "yes" (met) / "no" (not met) / "na" / null (unanswered) for compliance items.
function itemOutcome(it, v) {
  if (v === "na") return "na";
  if (it.type === "yn") return v === "yes" || v === "no" ? v : null;
  if (!isScored(it)) return null;
  const n = it.type === "time" ? parseSeconds(v) : (v === "" || v === undefined || v === null ? null : parseFloat(v));
  if (n === null || isNaN(n)) return null;
  const { op, a, b } = it.target;
  const ok = op === "<=" ? n <= a : op === "<" ? n < a : op === ">=" ? n >= a : op === ">" ? n > a : n >= a && n <= b;
  return ok ? "yes" : "no";
}

function auditScore(audit) {
  const tpl = auditTemplate(audit);
  const r = audit.responses || {};
  let yes = 0, no = 0, na = 0, unanswered = 0;
  const criticalFails = [], fails = [];
  let scoreSum = 0, scoreMax = 0;
  (tpl.sections || []).forEach(sec => sec.items.forEach(it => {
    if (it.type === "score") {
      const v = r[it.id];
      if (v !== undefined && v !== "" && v !== "na") { scoreSum += +v; scoreMax += it.max; }
      return;
    }
    if (!isScored(it)) return;
    const o = itemOutcome(it, r[it.id]);
    if (o === "yes") yes++;
    else if (o === "no") { no++; fails.push({ item: it, section: sec }); if (it.critical) criticalFails.push({ item: it, section: sec }); }
    else if (o === "na") na++;
    else unanswered++;
  }));
  return { yes, no, na, unanswered, pct: yes + no ? Math.round(yes / (yes + no) * 100) : null, criticalFails, fails,
    team: scoreMax ? { sum: scoreSum, max: scoreMax } : null };
}

// A "week of" audit (unannounced drill) is due by the end of its week.
const auditDueBy = a => a.weekOf ? addDays(a.date, 6) : a.date;
const auditWhen = a => a.weekOf ? `Week of ${formatDate(a.date)}` : formatDate(a.date);

function auditDisplayStatus(a) {
  if (a.status === "completed") return { key: "completed", label: "Completed", cls: "badge-completed" };
  if (a.status === "cancelled") return { key: "cancelled", label: "Cancelled", cls: "badge-low" };
  const overdue = auditDueBy(a) < localDateStr(new Date());
  const rb = (a.rebooks || []).length ? " · rebooked" : "";
  if (a.status === "in-progress") return { key: "in-progress", label: (overdue ? "In progress · overdue" : "In progress") + rb, cls: "badge-in-progress" };
  return overdue ? { key: "overdue", label: "Overdue" + rb, cls: "badge-open" } : { key: "scheduled", label: "Scheduled" + rb, cls: "badge-planned" };
}

const pctColor = (p, target) => p === null ? "var(--text3)" : p >= target ? "var(--green)" : p >= target - 15 ? "var(--amber)" : "var(--red)";
const avg = arr => arr.length ? Math.round(arr.reduce((a, b) => a + b, 0) / arr.length) : null;
const addDays = (dateStr, n) => { const d = new Date(dateStr + "T00:00:00"); d.setDate(d.getDate() + n); return localDateStr(d); };
const addMonths = (dateStr, n) => {
  const d = new Date(dateStr + "T00:00:00"), day = d.getDate();
  d.setDate(1); d.setMonth(d.getMonth() + n);
  d.setDate(Math.min(day, new Date(d.getFullYear(), d.getMonth() + 1, 0).getDate()));
  return localDateStr(d);
};
const monthLabel = ym => new Date(ym + "-01T00:00:00").toLocaleDateString("en-GB", { month: "short", year: "2-digit" });

// ── Weekly planner integration ────────────────────────────────
function getAllAuditsForDate(dateStr) {
  const live = new Set(getCommittees().map(c => c.id));
  return _store.audits.filter(a => a.date === dateStr && a.status !== "cancelled" && live.has(a.committeeId));
}

function buildAuditPlannerCard(a) {
  const c = getCommitteeById(a.committeeId);
  const st = auditDisplayStatus(a);
  const card = document.createElement("div");
  card.className = `session-card audit-card ${st.key}`;
  card.innerHTML = `
    <div class="session-card-id">${escHtml(c?.code || c?.name || "QC")} · Audit</div>
    <div class="session-card-title">${escHtml(auditTemplate(a).name)}</div>
    <div class="session-card-meta">${a.weekOf ? "<span>📅 Week of (unannounced)</span>" : a.time ? `<span>⏱ ${escHtml(a.time)}</span>` : ""}<span>📍 ${escHtml(a.unit || "—")}</span></div>
    <div class="session-card-logged-by">${st.label}${a.status === "completed" && auditScore(a).pct !== null ? " · " + auditScore(a).pct + "%" : ""}</div>`;
  card.addEventListener("click", () => openAuditModal(a.id));
  return card;
}

// ── Overview of all committees ────────────────────────────────
function renderCommitteesOverview() {
  renderModuleNav();
  const el = document.getElementById("committeesOverview");
  const list = getCommittees();
  if (!list.length) {
    el.innerHTML = `
      <div class="module-empty">
        <i class="ti ti-clipboard-check"></i>
        <h3>No committees yet</h3>
        <p>Give each quality committee its own cabinet: its agreed checklists, the audit schedule, checklist completion
        on the day, action items and exportable committee reports. Start with the CPR Committee starter kit or from scratch.</p>
        <button class="btn-primary" onclick="openCommitteeModal()">+ New Committee</button>
      </div>`;
    return;
  }
  const today = localDateStr(new Date()), d90 = addDays(today, -90);
  el.innerHTML = `<div class="module-cards">${list.map(c => {
    const audits = getAudits(c.id);
    const done = audits.filter(a => a.status === "completed" && a.date >= d90);
    const comp = avg(done.map(a => auditScore(a).pct).filter(p => p !== null));
    const overdue = audits.filter(a => auditDisplayStatus(a).key === "overdue").length;
    const next = audits.filter(a => a.status !== "completed" && a.status !== "cancelled" && auditDueBy(a) >= today).sort((a, b) => a.date.localeCompare(b.date))[0];
    const openActions = audits.flatMap(a => a.actions || []).filter(x => x.status !== "done").length;
    const target = c.target ?? 90;
    return `
      <div class="module-card qc" onclick="showView('committee','${escHtml(c.id)}')">
        <div class="module-card-top"><span class="svc-chip qc-chip">${escHtml(c.code || "QC")}</span><span class="module-card-sub" style="margin:0">${(c.templates || []).length} checklist${(c.templates || []).length !== 1 ? "s" : ""}</span></div>
        <div class="module-card-title">${escHtml(c.name)}</div>
        <div class="module-card-sub">${c.chair ? "Chair: " + escHtml(c.chair) : "No chair set"}</div>
        <div class="module-card-stats">
          <div><b style="color:${pctColor(comp, target)}">${comp === null ? "—" : comp + "%"}</b><span>compliance (90 d)</span></div>
          <div><b>${done.length}</b><span>audits (90 d)</span></div>
          <div><b style="color:${overdue ? "var(--red)" : "inherit"}">${overdue}</b><span>overdue</span></div>
          <div><b>${openActions}</b><span>open actions</span></div>
        </div>
        <div class="module-card-foot">${next ? `Next: ${escHtml(auditTemplate(next).name)} · ${escHtml(next.unit || "")} · ${auditWhen(next)}` : "Nothing scheduled"}</div>
      </div>`;
  }).join("")}</div>`;
}

// ── Committee cabinet ─────────────────────────────────────────
function setCommitteeTab(tab) { committeeTab = tab; renderCommitteeView(); }

function renderCommitteeView() {
  renderModuleNav();
  const el = document.getElementById("committeeView");
  const c = getCommitteeById(currentCommitteeId);
  if (!c) { el.innerHTML = `<div class="empty-state">Committee not found.</div>`; return; }
  const tabs = [
    ["dashboard", "Dashboard", "ti-chart-bar"],
    ["schedule", "Schedule & Audits", "ti-calendar-check"],
    ["areas", "Areas", "ti-map-pin"],
    ["checklists", "Checklists", "ti-checklist"],
    ["actions", "Action Items", "ti-target-arrow"],
    ["reports", "Reports", "ti-file-analytics"]
  ];
  el.innerHTML = `
    <div class="view-header">
      <div>
        <div class="crumb"><a onclick="showView('committees')">Quality Committees</a> ›</div>
        <h1 class="view-title">${escHtml(c.name)}</h1>
        <p class="view-sub">${c.chair ? "Chair: " + escHtml(c.chair) + " · " : ""}Target compliance ${c.target ?? 90}%${c.scheduleNote ? " · " + escHtml(c.scheduleNote) : ""}</p>
      </div>
      <div class="header-actions">
        <button class="btn-ghost" onclick="openCommitteeModal('${escHtml(c.id)}')">✎ Edit committee</button>
        <button class="btn-secondary" onclick="openScheduleAuditModal()">+ Schedule audits</button>
        <button class="btn-primary" onclick="startAuditNow()">▶ Start audit now</button>
      </div>
    </div>
    <div class="tabbar">${tabs.map(([k, l, i]) => `<button class="tab${committeeTab === k ? " active" : ""}" onclick="setCommitteeTab('${k}')"><i class="ti ${i}"></i> ${l}</button>`).join("")}</div>
    <div id="committeeTabBody"></div>`;
  const body = document.getElementById("committeeTabBody");
  if (committeeTab === "dashboard") body.innerHTML = qcDashboardHtml(c);
  else if (committeeTab === "schedule") body.innerHTML = qcScheduleHtml(c);
  else if (committeeTab === "checklists") body.innerHTML = qcChecklistsHtml(c);
  else if (committeeTab === "actions") body.innerHTML = qcActionsHtml(c);
  else if (committeeTab === "areas") body.innerHTML = qcAreasHtml(c);
  else body.innerHTML = qcReportHtml(c);
}

// Horizontal bar list: one hue, target marker, value labels in text ink.
function barList(rows, target, emptyMsg) {
  if (!rows.length) return `<p class="empty-note">${emptyMsg}</p>`;
  return `<div class="hbars">${rows.map(r => `
    <div class="hbar-row" data-tip="${escHtml(r.label)}: ${r.value}%${r.n !== undefined ? ` · ${r.n} audit${r.n !== 1 ? "s" : ""}` : ""}">
      <div class="hbar-label" title="${escHtml(r.label)}">${escHtml(r.label)}</div>
      <div class="hbar-track"><div class="hbar-fill${r.value < target ? " below" : ""}" style="width:${Math.max(r.value, 1)}%"></div><div class="hbar-target" style="left:${target}%"></div></div>
      <div class="hbar-val">${r.value}%</div>
    </div>`).join("")}</div>`;
}

// Monthly trend: vertical bars, one hue, dashed target line, hover tooltip.
function monthlyTrend(completed, target, months = 12) {
  const today = localDateStr(new Date());
  const keys = [];
  for (let i = months - 1; i >= 0; i--) keys.push(addMonths(today.slice(0, 7) + "-01", -i).slice(0, 7));
  const data = keys.map(k => {
    const inM = completed.filter(a => (a.date || "").startsWith(k));
    return { k, n: inM.length, v: avg(inM.map(a => auditScore(a).pct).filter(p => p !== null)) };
  });
  if (!data.some(d => d.v !== null)) return `<p class="empty-note">No completed audits in the last ${months} months.</p>`;
  return `<div class="vbars" style="--target:${target}">
    <div class="vbars-target"><span>Target ${target}%</span></div>
    ${data.map(d => `<div class="vbar-col" data-tip="${monthLabel(d.k)}: ${d.v === null ? "no audits" : d.v + "% · " + d.n + " audit" + (d.n !== 1 ? "s" : "")}">
      <div class="vbar-area">${d.v !== null ? `<div class="vbar${d.v < target ? " below" : ""}" style="height:${Math.max(d.v, 1)}%"></div>` : ""}</div>
      <div class="vbar-x">${monthLabel(d.k)}</div></div>`).join("")}
  </div>`;
}

function itemStats(audits) {
  const map = {};
  audits.forEach(a => {
    const tpl = auditTemplate(a);
    (tpl.sections || []).forEach(sec => sec.items.forEach(it => {
      if (!isScored(it)) return;
      const key = (tpl.name || "") + "§" + it.id;
      const m = map[key] = map[key] || { item: it, section: sec.title, template: tpl.name, yes: 0, no: 0, na: 0 };
      const o = itemOutcome(it, (a.responses || {})[it.id]);
      if (o === "yes") m.yes++; else if (o === "no") m.no++; else if (o === "na") m.na++;
    }));
  });
  return Object.values(map).map(m => ({ ...m, pct: m.yes + m.no ? Math.round(m.yes / (m.yes + m.no) * 100) : null }));
}

function qcDashboardHtml(c) {
  const target = c.target ?? 90;
  const audits = getAudits(c.id);
  const today = localDateStr(new Date()), d90 = addDays(today, -90), m0 = today.slice(0, 7);
  const completed = audits.filter(a => a.status === "completed");
  const recent = completed.filter(a => a.date >= d90);
  const comp = avg(recent.map(a => auditScore(a).pct).filter(p => p !== null));
  const overdue = audits.filter(a => auditDisplayStatus(a).key === "overdue");
  const thisMonth = audits.filter(a => (a.date || "").startsWith(m0) && a.status !== "cancelled");
  const critFails = recent.reduce((n, a) => n + auditScore(a).criticalFails.length, 0);
  const hasCrit = (c.templates || []).some(t => t.sections.some(sec => sec.items.some(i => i.critical)));
  const teamRecent = recent.map(a => auditScore(a).team).filter(Boolean);
  const openActions = audits.flatMap(a => a.actions || []).filter(x => x.status !== "done");
  const byUnit = {};
  recent.forEach(a => { const p = auditScore(a).pct; if (p !== null) (byUnit[a.unit || "—"] = byUnit[a.unit || "—"] || []).push(p); });
  const unitRows = Object.entries(byUnit).map(([u, ps]) => ({ label: u, value: avg(ps), n: ps.length })).sort((a, b) => a.value - b.value);
  const weakest = itemStats(recent).filter(s => s.pct !== null && s.pct < 100).sort((a, b) => a.pct - b.pct).slice(0, 6);

  return `
    <div class="readiness-kpis" style="margin-bottom:18px">
      <div class="kpi-card"><div class="kpi-label">Compliance · last 90 days</div><div class="kpi-value" style="color:${pctColor(comp, target)}">${comp === null ? "—" : comp + "%"}</div><div class="kpi-sub">target ${target}%</div></div>
      <div class="kpi-card"><div class="kpi-label">Audits this month</div><div class="kpi-value">${thisMonth.filter(a => a.status === "completed").length} / ${thisMonth.length}</div><div class="kpi-sub">completed / scheduled</div></div>
      <div class="kpi-card"><div class="kpi-label">Overdue audits</div><div class="kpi-value" style="color:${overdue.length ? "var(--red)" : "var(--green)"}">${overdue.length}</div><div class="kpi-sub">${overdue.length ? `<a class="link" onclick="qcScheduleFilter='overdue'; setCommitteeTab('schedule')">review →</a>` : "on track"}</div></div>
      ${teamRecent.length && !hasCrit ? `<div class="kpi-card"><div class="kpi-label">Average TEAM score · 90 d</div><div class="kpi-value">${avg(teamRecent.map(t => t.sum))} / ${teamRecent[0].max}</div></div>`
        : `<div class="kpi-card"><div class="kpi-label">Critical item failures · 90 d</div><div class="kpi-value" style="color:${critFails ? "var(--red)" : "var(--green)"}">${critFails}</div></div>`}
      <div class="kpi-card"><div class="kpi-label">Open action items</div><div class="kpi-value">${openActions.length}</div><div class="kpi-sub">${openActions.filter(x => x.due && x.due < today).length} past due</div></div>
    </div>
    <div class="readiness-section" style="margin-bottom:18px">
      <h3>Monthly compliance — last 12 months</h3>
      ${monthlyTrend(completed, target)}
    </div>
    <div class="two-col">
      <div class="readiness-section"><h3>Compliance by unit · 90 days</h3>${barList(unitRows, target, "No completed audits in the last 90 days.")}</div>
      <div class="readiness-section"><h3>Lowest-scoring checklist items · 90 days</h3>
        ${weakest.length ? `<div class="hbars">${weakest.map(s => `
          <div class="hbar-row" data-tip="${escHtml(s.item.text)} — ${s.yes} met / ${s.no} not met">
            <div class="hbar-label wide" title="${escHtml(s.item.text)}">${s.item.critical ? '<span class="crit-tag">critical</span> ' : ""}${escHtml(s.item.text)}</div>
            <div class="hbar-track"><div class="hbar-fill${s.pct < target ? " below" : ""}" style="width:${Math.max(s.pct, 1)}%"></div><div class="hbar-target" style="left:${target}%"></div></div>
            <div class="hbar-val">${s.pct}%</div></div>`).join("")}</div>`
          : `<p class="empty-note">${recent.length ? "Every scored item is at 100%." : "No completed audits in the last 90 days."}</p>`}
      </div>
    </div>`;
}

function qcScheduleHtml(c) {
  const audits = getAudits(c.id);
  const filters = [["upcoming", "Upcoming"], ["overdue", "Overdue"], ["completed", "Completed"], ["all", "All"]];
  const today = localDateStr(new Date());
  let list = audits.slice();
  const isUpcoming = a => ["scheduled", "in-progress"].includes(a.status) && auditDueBy(a) >= today;
  const isOverdue = a => ["scheduled", "in-progress"].includes(a.status) && auditDueBy(a) < today;
  if (qcScheduleFilter === "upcoming") list = list.filter(isUpcoming);
  else if (qcScheduleFilter === "overdue") list = list.filter(isOverdue);
  else if (qcScheduleFilter === "completed") list = list.filter(a => a.status === "completed");
  list.sort((a, b) => qcScheduleFilter === "completed" || qcScheduleFilter === "all" ? (b.date || "").localeCompare(a.date || "") : (a.date + (a.time || "")).localeCompare(b.date + (b.time || "")));
  const count = k => k === "all" ? audits.length : k === "upcoming" ? audits.filter(isUpcoming).length
    : k === "overdue" ? audits.filter(isOverdue).length : audits.filter(a => a.status === "completed").length;
  return `
    <div class="tab-actions">
      <div class="seg">${filters.map(([k, l]) => `<button class="${qcScheduleFilter === k ? "active" : ""}" onclick="qcScheduleFilter='${k}'; renderCommitteeView()">${l} <span class="pill-count">${count(k)}</span></button>`).join("")}</div>
      <button class="btn-primary" onclick="openScheduleAuditModal()">+ Schedule audits</button>
    </div>
    <div class="gaps-table-wrap"><table class="gaps-table"><thead><tr><th>Date</th><th>Checklist</th><th>Unit / area</th><th>Assessor</th><th>Status</th><th>Score</th><th></th></tr></thead><tbody>
      ${list.length ? list.map(a => {
        const st = auditDisplayStatus(a), sc = auditScore(a);
        return `<tr class="clickable" onclick="openAuditModal('${escHtml(a.id)}')">
          <td style="white-space:nowrap">${auditWhen(a)}${a.time && !a.weekOf ? `<div class="report-id">${escHtml(a.time)}</div>` : ""}${a.shift ? `<div class="report-id">${escHtml(a.shift)}</div>` : ""}</td>
          <td style="color:var(--text);font-weight:600">${escHtml(auditTemplate(a).name)}</td>
          <td>${escHtml(a.unit || "—")}</td>
          <td style="font-size:12px">${escHtml([a.assessor, a.observer2].filter(Boolean).join(", ") || "—")}</td>
          <td><span class="badge ${st.cls}">${st.label}</span></td>
          <td>${a.status === "completed" && sc.pct !== null ? `<b style="color:${pctColor(sc.pct, c.target ?? 90)}">${sc.pct}%</b>${sc.criticalFails.length ? ` <span class="crit-tag">${sc.criticalFails.length} critical</span>` : ""}` : "—"}</td>
          <td style="white-space:nowrap">${a.status === "completed" ? `<button class="btn-xs" onclick="event.stopPropagation(); openAuditModal('${escHtml(a.id)}')">View</button>` : `<button class="btn-xs primary" onclick="event.stopPropagation(); openAuditModal('${escHtml(a.id)}')">${a.status === "in-progress" ? "Continue" : "Start"}</button> <button class="btn-xs" onclick="event.stopPropagation(); rebookAudit('${escHtml(a.id)}')">Rebook</button>`}</td>
        </tr>`;
      }).join("") : `<tr><td colspan="7" class="empty-state">No audits in this list.</td></tr>`}
    </tbody></table></div>`;
}

function qcChecklistsHtml(c) {
  const tpls = c.templates || [];
  return `
    <div class="tab-actions">
      <p class="view-sub" style="margin:0">The committee's agreed checklists. Paste your existing checklist into the editor — one item per line.</p>
      <div style="display:flex;gap:8px">
        <select class="filter-select" onchange="if(this.value){addLibraryChecklist(this.value); this.value='';}">
          <option value="">+ Add from library…</option>${CHECKLIST_LIBRARY.map(l => `<option value="${l.key}">${escHtml(l.name)}</option>`).join("")}
        </select>
        <button class="btn-primary" onclick="openTemplateModal()">+ New checklist</button>
      </div>
    </div>
    ${tpls.length ? `<div class="scenario-cards">${tpls.map(t => {
      const items = t.sections.flatMap(s => s.items);
      const used = getAudits(c.id).filter(a => a.templateId === t.id).length;
      return `<div class="scenario-card">
        <div class="scenario-card-dept">${t.sections.length} section${t.sections.length !== 1 ? "s" : ""} · ${items.length} items · ${items.filter(isScored).length} scored${items.filter(i => i.critical).length ? ` · ${items.filter(i => i.critical).length} critical` : ""}</div>
        <div class="scenario-card-title">${escHtml(t.name)}</div>
        <div class="scenario-card-desc">${escHtml(t.description || "")}</div>
        <div class="scenario-card-meta"><span>◎ ${used} audit${used !== 1 ? "s" : ""}</span>${t.updatedAt ? `<span>Updated ${formatDate(t.updatedAt.slice(0, 10))}</span>` : ""}</div>
        <div class="scenario-card-actions">
          <button class="btn-secondary" onclick="openTemplateModal('${escHtml(t.id)}')">✎ Edit</button>
          <button class="btn-primary" onclick="openScheduleAuditModal('${escHtml(t.id)}')">+ Schedule</button>
        </div></div>`;
    }).join("")}</div>`
    : `<div class="module-empty"><i class="ti ti-checklist"></i><h3>No checklists yet</h3><p>Add the committee's pre-defined checklist to start auditing.</p></div>`}`;
}

function addLibraryChecklist(key) {
  const c = getCommitteeById(currentCommitteeId), l = CHECKLIST_LIBRARY.find(x => x.key === key);
  if (!c || !l) return;
  if ((c.templates || []).some(t => t.name === l.name) && !confirm(`"${l.name}" is already in this committee. Add another copy?`)) return;
  updateCommittee(c.id, { templates: [...(c.templates || []), makeTemplate(l.name, l.description, l.text)] });
  renderCommitteeView();
  showToast(`"${l.name}" added.`, "success");
}

function allActions(c) {
  return getAudits(c.id).flatMap(a => (a.actions || []).map(x => ({ ...x, audit: a })));
}

function qcActionsHtml(c) {
  const today = localDateStr(new Date());
  let list = allActions(c);
  const counts = { open: list.filter(x => x.status !== "done").length, done: list.filter(x => x.status === "done").length, all: list.length };
  if (qcActionFilter === "open") list = list.filter(x => x.status !== "done");
  else if (qcActionFilter === "done") list = list.filter(x => x.status === "done");
  list.sort((a, b) => (a.due || "9999").localeCompare(b.due || "9999"));
  return `
    <div class="tab-actions">
      <div class="seg">${[["open", "Open"], ["done", "Closed"], ["all", "All"]].map(([k, l]) => `<button class="${qcActionFilter === k ? "active" : ""}" onclick="qcActionFilter='${k}'; renderCommitteeView()">${l} <span class="pill-count">${counts[k]}</span></button>`).join("")}</div>
      <p class="view-sub" style="margin:0">Actions are raised inside an audit and carried forward to the next audit of the same unit.</p>
    </div>
    <div class="gaps-table-wrap"><table class="gaps-table"><thead><tr><th>Action</th><th>Unit</th><th>Raised in</th><th>Owner</th><th>Due</th><th>Status</th></tr></thead><tbody>
      ${list.length ? list.map(x => `<tr class="${x.status === "done" ? "gap-row-resolved" : ""}">
        <td class="gap-desc">${escHtml(x.text)}${x.closedNote ? `<div class="gap-comment-preview">💬 ${escHtml(x.closedNote)}</div>` : ""}</td>
        <td>${escHtml(x.audit.unit || "—")}</td>
        <td style="font-size:12px"><a class="link" onclick="openAuditModal('${escHtml(x.audit.id)}')">${escHtml(auditTemplate(x.audit).name)} · ${formatDate(x.audit.date)}</a></td>
        <td style="font-size:12px">${escHtml(x.owner || "—")}</td>
        <td style="white-space:nowrap;color:${x.status !== "done" && x.due && x.due < today ? "var(--red)" : "inherit"}">${x.due ? formatDate(x.due) : "—"}</td>
        <td><select onchange="setActionStatus('${escHtml(x.audit.id)}','${escHtml(x.id)}', this.value)" style="background:var(--bg3);border:1px solid var(--border);border-radius:4px;padding:4px 8px;font-size:12px;width:auto;color:${x.status === "done" ? "var(--green)" : "var(--red)"}">
          <option value="open"${x.status !== "done" ? " selected" : ""}>Open</option><option value="done"${x.status === "done" ? " selected" : ""}>Closed</option></select></td>
      </tr>`).join("") : `<tr><td colspan="6" class="empty-state">No action items.</td></tr>`}
    </tbody></table></div>`;
}

function setActionStatus(auditId, actionId, status, rerender = true) {
  const a = getAuditById(auditId);
  if (!a) return;
  const actions = (a.actions || []).map(x => x.id === actionId
    ? { ...x, status, closedAt: status === "done" ? new Date().toISOString() : null, closedBy: status === "done" ? (loadIdentity()?.name || null) : null }
    : x);
  upsertAudit({ ...a, actions });
  if (rerender) renderCommitteeView();
  showToast(status === "done" ? "Action closed." : "Action re-opened.", "success");
}

// ── Reports ───────────────────────────────────────────────────
function defaultReportRange() {
  const t = new Date();
  const qStart = new Date(t.getFullYear(), Math.floor(t.getMonth() / 3) * 3, 1);
  return { from: localDateStr(qStart), to: localDateStr(t), unit: "", templateId: "" };
}

function setQcReport(field, value) { qcReport[field] = value; renderCommitteeView(); }

function setQcReportPreset(p) {
  const t = new Date(), today = localDateStr(t);
  if (p === "month") qcReport = { ...qcReport, from: today.slice(0, 8) + "01", to: today };
  else if (p === "lastmonth") { const s = addMonths(today.slice(0, 8) + "01", -1); qcReport = { ...qcReport, from: s, to: addDays(today.slice(0, 8) + "01", -1) }; }
  else if (p === "quarter") qcReport = { ...qcReport, ...defaultReportRange(), unit: qcReport.unit, templateId: qcReport.templateId };
  else if (p === "year") qcReport = { ...qcReport, from: today.slice(0, 4) + "-01-01", to: today };
  else if (p === "12m") qcReport = { ...qcReport, from: addMonths(today, -12), to: today };
  renderCommitteeView();
}

function reportAudits(c) {
  const r = qcReport;
  return getAudits(c.id).filter(a => a.date >= r.from && a.date <= r.to && a.status !== "cancelled"
    && (!r.unit || a.unit === r.unit) && (!r.templateId || a.templateId === r.templateId));
}

function qcReportHtml(c) {
  if (!qcReport || qcReport.committeeId !== c.id) qcReport = { ...defaultReportRange(), committeeId: c.id };
  const target = c.target ?? 90;
  const inRange = reportAudits(c);
  const completed = inRange.filter(a => a.status === "completed").sort((a, b) => a.date.localeCompare(b.date));
  const due = inRange.filter(a => auditDueBy(a) < localDateStr(new Date()) || a.status === "completed");
  const missed = due.filter(a => a.status !== "completed");
  const scores = completed.map(a => auditScore(a).pct).filter(p => p !== null);
  const comp = avg(scores);
  const critical = completed.flatMap(a => auditScore(a).criticalFails.map(f => ({ ...f, audit: a })));
  const units = [...new Set([...committeeUnits(c), ...getAudits(c.id).map(a => a.unit).filter(Boolean)])];
  const hasCritical = (c.templates || []).some(t => t.sections.some(sec => sec.items.some(i => i.critical))) || critical.length > 0;
  const values = valueStats(completed), teams = teamStats(completed);
  const teamAll = completed.map(a => auditScore(a).team).filter(Boolean);
  const tpl = qcReport.templateId ? (c.templates || []).find(t => t.id === qcReport.templateId) : null;
  const byUnit = {};
  inRange.forEach(a => { const u = a.unit || "—"; const o = byUnit[u] = byUnit[u] || { sched: 0, done: 0, scores: [], crit: 0 };
    if (auditDueBy(a) < localDateStr(new Date()) || a.status === "completed") o.sched++;
    if (a.status === "completed") { o.done++; const s = auditScore(a); if (s.pct !== null) o.scores.push(s.pct); o.crit += s.criticalFails.length; } });
  const byMonth = {};
  completed.forEach(a => { const k = a.date.slice(0, 7); (byMonth[k] = byMonth[k] || []).push(auditScore(a).pct); });
  const items = itemStats(completed);
  const itemsByTpl = {};
  items.forEach(s => { (itemsByTpl[s.template] = itemsByTpl[s.template] || []).push(s); });
  const actions = allActions(c).filter(x => x.audit.date <= qcReport.to && (!qcReport.unit || x.audit.unit === qcReport.unit));
  const openActions = actions.filter(x => x.status !== "done");
  const raised = actions.filter(x => x.audit.date >= qcReport.from);
  const now = new Date().toLocaleString("en-GB");
  const scope = `${formatDate(qcReport.from)} – ${formatDate(qcReport.to)}${qcReport.unit ? " · " + qcReport.unit : ""}${tpl ? " · " + tpl.name : ""}`;

  return `
    <div class="report-controls no-print">
      <div class="form-group"><label>From</label><input type="date" value="${qcReport.from}" onchange="setQcReport('from', this.value)"></div>
      <div class="form-group"><label>To</label><input type="date" value="${qcReport.to}" onchange="setQcReport('to', this.value)"></div>
      <div class="form-group"><label>Unit</label><select onchange="setQcReport('unit', this.value)"><option value="">All units</option>${units.map(u => `<option${u === qcReport.unit ? " selected" : ""}>${escHtml(u)}</option>`).join("")}</select></div>
      <div class="form-group"><label>Checklist</label><select onchange="setQcReport('templateId', this.value)"><option value="">All checklists</option>${(c.templates || []).map(t => `<option value="${escHtml(t.id)}"${t.id === qcReport.templateId ? " selected" : ""}>${escHtml(t.name)}</option>`).join("")}</select></div>
      <div class="seg small">${[["month", "This month"], ["lastmonth", "Last month"], ["quarter", "This quarter"], ["year", "Year to date"], ["12m", "12 months"]].map(([k, l]) => `<button onclick="setQcReportPreset('${k}')">${l}</button>`).join("")}</div>
      <div style="display:flex;gap:8px;margin-left:auto">
        <button class="btn-ghost" onclick="exportQcCsv()">⬇ Responses (CSV)</button>
        <button class="btn-secondary" onclick="window.print()">⬇ Export Report</button>
      </div>
    </div>
    <div class="readiness-content">
      <div class="print-report-header print-only">
        <img src="AMH logo.jpg" alt="Almather Hospital" class="print-logo" />
        <div class="print-report-title">${escHtml(c.name)} — Quality Report</div>
        <div class="print-report-sub">Almather Hospital (AMH) · ${scope}</div>
        <div class="print-report-date">Generated ${now}</div>
      </div>
      <div class="readiness-section">
        <h3>Summary <span class="h3-sub">${scope}</span></h3>
        <div class="readiness-kpis">
          <div class="kpi-card"><div class="kpi-label">Overall compliance</div><div class="kpi-value" style="color:${pctColor(comp, target)}">${comp === null ? "—" : comp + "%"}</div><div class="kpi-sub">target ${target}% · ${comp === null ? "no data" : comp >= target ? "met ✓" : "not met"}</div></div>
          <div class="kpi-card"><div class="kpi-label">Audits completed</div><div class="kpi-value">${completed.length}</div><div class="kpi-sub">of ${due.length} due in period</div></div>
          <div class="kpi-card"><div class="kpi-label">Schedule adherence</div><div class="kpi-value">${due.length ? Math.round((due.length - missed.length) / due.length * 100) + "%" : "—"}</div><div class="kpi-sub">${missed.length} not done</div></div>
          ${hasCritical ? `<div class="kpi-card"><div class="kpi-label">Critical item failures</div><div class="kpi-value" style="color:${critical.length ? "var(--red)" : "var(--green)"}">${critical.length}</div></div>` : ""}
          ${teamAll.length ? `<div class="kpi-card"><div class="kpi-label">Average TEAM score</div><div class="kpi-value">${avg(teamAll.map(t => t.sum))} / ${teamAll[0].max}</div><div class="kpi-sub">${teamAll.length} drill${teamAll.length !== 1 ? "s" : ""} scored</div></div>` : ""}
          <div class="kpi-card"><div class="kpi-label">Actions raised / open</div><div class="kpi-value">${raised.length} / ${openActions.length}</div></div>
        </div>
      </div>

      <div class="readiness-section">
        <h3>Compliance by unit</h3>
        <table class="readiness-table"><thead><tr><th>Unit / area</th><th>Due</th><th>Completed</th><th>Compliance</th><th>Critical failures</th></tr></thead><tbody>
          ${Object.keys(byUnit).length ? Object.entries(byUnit).sort((a, b) => a[0].localeCompare(b[0])).map(([u, o]) => { const p = avg(o.scores); return `<tr>
            <td style="color:var(--text);font-weight:600">${escHtml(u)}</td><td>${o.sched}</td><td>${o.done}</td>
            <td><b style="color:${pctColor(p, target)}">${p === null ? "—" : p + "%"}</b></td><td>${o.crit || "—"}</td></tr>`; }).join("")
            : `<tr><td colspan="5" class="empty-state">No audits in this period.</td></tr>`}
        </tbody></table>
      </div>

      ${Object.keys(byMonth).length > 1 ? `<div class="readiness-section">
        <h3>Monthly trend</h3>
        <table class="readiness-table"><thead><tr><th>Month</th><th>Audits</th><th>Compliance</th></tr></thead><tbody>
          ${Object.entries(byMonth).map(([k, ps]) => { const p = avg(ps.filter(x => x !== null)); return `<tr><td>${monthLabel(k)}</td><td>${ps.length}</td><td><b style="color:${pctColor(p, target)}">${p === null ? "—" : p + "%"}</b></td></tr>`; }).join("")}
        </tbody></table></div>` : ""}

      ${Object.entries(itemsByTpl).map(([tname, list]) => {
        const sections = [...new Set(list.map(s => s.section))];
        return `<div class="readiness-section">
          <h3>Item compliance — ${escHtml(tname)}</h3>
          <table class="readiness-table"><thead><tr><th>Item</th><th>Met</th><th>Not met</th><th>N/A</th><th>Compliance</th></tr></thead><tbody>
          ${sections.map(sec => `<tr class="sec-row"><td colspan="5">${escHtml(sec)}</td></tr>` + list.filter(s => s.section === sec).map(s => `<tr>
            <td style="color:var(--text)">${s.item.critical ? '<span class="crit-tag">critical</span> ' : ""}${escHtml(s.item.text)}</td>
            <td>${s.yes}</td><td>${s.no}</td><td>${s.na}</td>
            <td><b style="color:${pctColor(s.pct, target)}">${s.pct === null ? "—" : s.pct + "%"}</b></td></tr>`).join("")).join("")}
          </tbody></table></div>`;
      }).join("")}

      ${values.map(v => `<div class="readiness-section">
        <h3>Times &amp; measurements — ${escHtml(v.template)}</h3>
        <table class="readiness-table"><thead><tr><th>Measure</th><th>Recorded</th><th>Median</th><th>Range</th><th>Target</th><th>Met</th></tr></thead><tbody>
          ${v.rows.map(r => `<tr><td style="color:var(--text)">${escHtml(r.item.text)}</td><td>${r.n}</td><td><b>${r.median}</b></td><td>${r.range}</td>
            <td>${r.item.target ? escHtml(targetLabel(r.item)) : "record only"}</td>
            <td>${r.item.target && r.n ? `<b style="color:${pctColor(r.metPct, target)}">${r.metPct}%</b>` : "—"}</td></tr>`).join("")}
        </tbody></table></div>`).join("")}

      ${teams.map(t => `<div class="readiness-section">
        <h3>Scores — ${escHtml(t.template)}</h3>
        <table class="readiness-table"><thead><tr><th>Behaviour / rating</th><th>Drills scored</th><th>Average</th><th>Scale</th></tr></thead><tbody>
          ${t.sections.map(sec => `<tr class="sec-row"><td colspan="2">${escHtml(sec.title)}</td><td>${sec.avgTotal !== null ? sec.avgTotal + " / " + sec.max : ""}</td><td></td></tr>` +
            sec.rows.map(r => `<tr><td style="color:var(--text)">${escHtml(r.item.text)}</td><td>${r.n}</td><td><b>${r.avg ?? "—"}</b></td><td>${r.item.min}–${r.item.max}</td></tr>`).join("")).join("")}
          ${t.totalAvg !== null ? `<tr class="sec-row"><td colspan="2">Total score (all scored behaviours)</td><td>${t.totalAvg} / ${t.totalMax}</td><td></td></tr>` : ""}
        </tbody></table></div>`).join("")}

      ${hasCritical ? `<div class="readiness-section">
        <h3>Critical item failures</h3>
        <table class="readiness-table"><thead><tr><th>Date</th><th>Unit</th><th>Checklist</th><th>Item</th><th>Note</th></tr></thead><tbody>
          ${critical.length ? critical.map(f => `<tr><td>${formatDate(f.audit.date)}</td><td>${escHtml(f.audit.unit || "—")}</td><td>${escHtml(auditTemplate(f.audit).name)}</td>
            <td style="color:var(--text)">${escHtml(f.item.text)}</td><td style="font-size:12px">${escHtml((f.audit.itemNotes || {})[f.item.id] || "")}</td></tr>`).join("")
            : `<tr><td colspan="5" style="text-align:center;color:var(--green);padding:16px">✓ No critical failures in this period</td></tr>`}
        </tbody></table>
      </div>` : ""}

      <div class="readiness-section">
        <h3>Open action items</h3>
        <table class="readiness-table"><thead><tr><th>Action</th><th>Unit</th><th>Raised</th><th>Owner</th><th>Due</th></tr></thead><tbody>
          ${openActions.length ? openActions.map(x => `<tr><td style="color:var(--text)">${escHtml(x.text)}</td><td>${escHtml(x.audit.unit || "—")}</td><td>${formatDate(x.audit.date)}</td><td>${escHtml(x.owner || "—")}</td><td>${x.due ? formatDate(x.due) : "—"}</td></tr>`).join("")
            : `<tr><td colspan="5" style="text-align:center;color:var(--green);padding:16px">✓ No open actions</td></tr>`}
        </tbody></table>
      </div>

      <div class="readiness-section">
        <h3>Audit log</h3>
        <table class="readiness-table"><thead><tr><th>Date</th><th>Checklist</th><th>Unit</th><th>Assessor</th><th>Status</th><th>Score</th></tr></thead><tbody>
          ${inRange.length ? inRange.slice().sort((a, b) => a.date.localeCompare(b.date)).map(a => { const s = auditScore(a), st = auditDisplayStatus(a); return `<tr>
            <td>${auditWhen(a)}</td><td>${escHtml(auditTemplate(a).name)}</td><td>${escHtml(a.unit || "—")}</td><td>${escHtml(a.assessor || a.completedBy || "—")}</td>
            <td><span class="badge ${st.cls}">${st.label}</span></td><td>${a.status === "completed" && s.pct !== null ? s.pct + "%" : "—"}</td></tr>`; }).join("")
            : `<tr><td colspan="6" class="empty-state">No audits in this period.</td></tr>`}
        </tbody></table>
      </div>

      <div class="readiness-section signoff">
        <h3>Committee review</h3>
        <p class="report-text">Reviewed by the ${escHtml(c.name)}${c.chair ? ", chaired by " + escHtml(c.chair) : ""}.</p>
        <table class="signoff-table"><thead><tr><th>Role</th><th>Name</th><th>Signature</th><th>Date</th></tr></thead>
          <tbody><tr><td>Committee Chair</td><td>${escHtml(c.chair || "")}</td><td></td><td></td></tr>
          <tr><td>Quality &amp; Patient Safety</td><td></td><td></td><td></td></tr>
          <tr><td>Medical Director</td><td></td><td></td><td></td></tr></tbody></table>
        <p class="report-foot">Report generated ${now} · SimTrack</p>
      </div>
    </div>`;
}

const median = arr => { if (!arr.length) return null; const s = arr.slice().sort((a, b) => a - b), m = Math.floor(s.length / 2); return s.length % 2 ? s[m] : (s[m - 1] + s[m]) / 2; };

// Number/time items: distribution across completed audits, per checklist.
function valueStats(audits) {
  const byTpl = {};
  audits.forEach(a => {
    const tpl = auditTemplate(a);
    (tpl.sections || []).forEach(sec => sec.items.forEach(it => {
      if (it.type !== "num" && it.type !== "time") return;
      const v = (a.responses || {})[it.id];
      const n = v === "na" || v === undefined || v === "" ? null : it.type === "time" ? parseSeconds(v) : parseFloat(v);
      const t = byTpl[tpl.name] = byTpl[tpl.name] || {};
      const r = t[it.id] = t[it.id] || { item: it, vals: [], met: 0 };
      if (n !== null && !isNaN(n)) { r.vals.push(n); if (itemOutcome(it, v) === "yes") r.met++; }
    }));
  });
  const f = (it, x) => x === null ? "—" : it.type === "time" ? fmtSeconds(x) : Math.round(x * 10) / 10;
  return Object.entries(byTpl).map(([template, items]) => ({
    template,
    rows: Object.values(items).map(r => ({ item: r.item, n: r.vals.length, median: f(r.item, median(r.vals)),
      range: r.vals.length ? `${f(r.item, Math.min(...r.vals))}–${f(r.item, Math.max(...r.vals))}` : "—",
      metPct: r.vals.length ? Math.round(r.met / r.vals.length * 100) : null }))
  })).filter(t => t.rows.some(r => r.n));
}

// Score/rating items (e.g. TEAM): averages per item and per section total.
function teamStats(audits) {
  const byTpl = {};
  audits.forEach(a => {
    const tpl = auditTemplate(a);
    const t = byTpl[tpl.name] = byTpl[tpl.name] || { sections: {}, totals: [], totalMax: 0 };
    let sum = 0, max = 0;
    (tpl.sections || []).forEach(sec => {
      let ss = 0, sm = 0, any = false;
      sec.items.forEach(it => {
        if (it.type !== "score" && it.type !== "rating") return;
        const S = t.sections[sec.title] = t.sections[sec.title] || { title: sec.title, items: {}, totals: [], max: 0 };
        const r = S.items[it.id] = S.items[it.id] || { item: it, vals: [] };
        const v = (a.responses || {})[it.id];
        if (v === undefined || v === "" || v === "na") return;
        r.vals.push(+v);
        if (it.type === "score") { ss += +v; sm += it.max; any = true; }
      });
      if (any) { const S = t.sections[sec.title]; S.totals.push(ss); S.max = Math.max(S.max, sm); sum += ss; max += sm; }
    });
    if (max) { t.totals.push(sum); t.totalMax = Math.max(t.totalMax, max); }
  });
  const r1 = x => x === null ? null : Math.round(x * 10) / 10;
  const mean = arr => arr.length ? arr.reduce((a, b) => a + b, 0) / arr.length : null;
  return Object.entries(byTpl).map(([template, t]) => ({
    template,
    sections: Object.values(t.sections).map(S => ({ title: S.title, max: S.max, avgTotal: S.totals.length && S.max ? r1(mean(S.totals)) : null,
      rows: Object.values(S.items).map(r => ({ item: r.item, n: r.vals.length, avg: r1(mean(r.vals)) })) })),
    totalAvg: t.totals.length ? r1(mean(t.totals)) : null, totalMax: t.totalMax
  })).filter(t => t.sections.some(s => s.rows.some(r => r.n)));
}

function exportQcCsv() {
  const c = getCommitteeById(currentCommitteeId);
  if (!c) return;
  const rows = [["Audit ID", "Date", "Week of (unannounced)", "Time", "Unit", "Shift", "Checklist", "Observer 1", "Observer 2", "Status", "Audit score %", "Section", "Item", "Type", "Target", "Critical", "Response", "Met target", "Item note"]];
  reportAudits(c).sort((a, b) => a.date.localeCompare(b.date)).forEach(a => {
    const tpl = auditTemplate(a), sc = auditScore(a);
    const base = [a.id, a.date, a.weekOf ? "yes" : "", a.time || "", a.unit || "", a.shift || "", tpl.name, a.assessor || a.completedBy || "", a.observer2 || "", a.status, sc.pct ?? ""];
    const its = (tpl.sections || []).flatMap(sec => sec.items.map(it => [sec.title, it]));
    if (!its.length || a.status !== "completed") { rows.push([...base, "", "", "", "", "", "", "", ""]); return; }
    its.forEach(([sec, it]) => {
      const v = (a.responses || {})[it.id];
      const o = isScored(it) ? itemOutcome(it, v) : null;
      rows.push([...base, sec, it.text, typeLabel(it), it.target ? targetLabel(it) : "", it.critical ? "yes" : "", v ?? "", o === "yes" ? "yes" : o === "no" ? "no" : o === "na" ? "n/a" : "", (a.itemNotes || {})[it.id] || ""]);
    });
  });
  downloadCsv(`${(c.code || c.name).replace(/[^\w-]+/g, "_")}-audits-${qcReport.from}_to_${qcReport.to}.csv`, rows);
}

// ── Committee create / edit ───────────────────────────────────
function openCommitteeModal(id = null) {
  _editingCommitteeId = id;
  const c = id ? getCommitteeById(id) : null;
  document.getElementById("committeeModalTitle").textContent = c ? "Edit Committee" : "New Committee";
  document.getElementById("qcStarterWrap").style.display = c ? "none" : "";
  document.getElementById("qcStarter").innerHTML = `<option value="">Blank committee</option>` +
    Object.entries(COMMITTEE_STARTERS).map(([k, s]) => `<option value="${k}">${escHtml(s.label)}</option>`).join("");
  document.getElementById("qcName").value = c?.name || "";
  document.getElementById("qcCode").value = c?.code || "";
  document.getElementById("qcTarget").value = c?.target ?? 90;
  document.getElementById("qcChair").value = c?.chair || "";
  document.getElementById("qcMembers").value = (c?.members || []).join("\n");
  document.getElementById("qcUnits").value = (c?.units || []).join("\n");
  const hasAreas = !!(c?.areas && c.areas.length);
  document.getElementById("qcUnits").disabled = hasAreas;
  document.getElementById("qcUnitsHint").textContent = hasAreas ? "managed in the Areas tab" : "one per line, or use the Areas tab";
  document.getElementById("qcDesc").value = c?.description || "";
  document.getElementById("qcScheduleNote").value = c?.scheduleNote || "";
  document.getElementById("qcDeleteBtn").style.display = c ? "" : "none";
  document.getElementById("committeeModal").classList.add("open");
}

function applyCommitteeStarter() {
  const s = COMMITTEE_STARTERS[document.getElementById("qcStarter").value];
  if (!s) return;
  document.getElementById("qcName").value = s.name;
  document.getElementById("qcCode").value = s.code;
  document.getElementById("qcTarget").value = s.target;
  document.getElementById("qcUnits").value = s.areas.map(a => a.name).join("\n");
  document.getElementById("qcDesc").value = s.description;
  document.getElementById("qcScheduleNote").value = s.scheduleNote;
}

function saveCommitteeForm() {
  const name = document.getElementById("qcName").value.trim();
  if (!name) { showToast("Please enter a committee name.", "error"); return; }
  const lines = id => document.getElementById(id).value.split("\n").map(x => x.trim()).filter(Boolean);
  const t = parseInt(document.getElementById("qcTarget").value, 10);
  const data = {
    name, code: document.getElementById("qcCode").value.trim(),
    target: isNaN(t) ? 90 : Math.min(100, Math.max(0, t)),
    chair: document.getElementById("qcChair").value.trim(),
    members: lines("qcMembers"),
    description: document.getElementById("qcDesc").value.trim(),
    scheduleNote: document.getElementById("qcScheduleNote").value.trim()
  };
  const existingC = _editingCommitteeId ? getCommitteeById(_editingCommitteeId) : null;
  if (!(existingC?.areas && existingC.areas.length)) data.units = lines("qcUnits");
  if (_editingCommitteeId) {
    updateCommittee(_editingCommitteeId, data);
    showToast("Committee updated.", "success");
  } else {
    const starter = COMMITTEE_STARTERS[document.getElementById("qcStarter").value];
    const templates = starter ? starter.templates.map(k => CHECKLIST_LIBRARY.find(l => l.key === k)).filter(Boolean).map(l => makeTemplate(l.name, l.description, l.text)) : [];
    const areas = starter?.areas ? starter.areas.map(a => ({ ...a })) : [];
    if (areas.length) data.units = areas.map(a => a.name);
    const c = addCommittee({ id: uid("QC"), ...data, areas, templates, auditYears: [], createdAt: new Date().toISOString(), createdBy: loadIdentity()?.name || null });
    currentCommitteeId = c.id;
    committeeTab = templates.length ? "checklists" : "checklists";
    if (areas.length) committeeTab = "areas";
    showToast(starter ? "Committee created with the approved checklist and area register — confirm the starter areas." : "Committee created.", "success");
  }
  closeModal("committeeModal");
  renderModuleNav();
  showView("committee", _editingCommitteeId || currentCommitteeId);
}

function confirmDeleteCommittee() {
  const c = getCommitteeById(_editingCommitteeId);
  if (!c) return;
  const n = getAudits(c.id).length;
  const typed = prompt(`Delete "${c.name}" and ALL of its ${n} audit(s)?\n\nThis cannot be undone (download a backup first from the Readiness Report page).\n\nType the committee name to confirm:`);
  if (typed === null) return;
  if (typed.trim() !== c.name) { showToast("Name didn't match — nothing deleted.", "error"); return; }
  deleteCommittee(c.id);
  closeModal("committeeModal");
  renderModuleNav();
  showView("committees");
  showToast("Committee deleted.", "success");
}

// ── Checklist editor ──────────────────────────────────────────
function openTemplateModal(id = null) {
  const c = getCommitteeById(currentCommitteeId);
  _editingTemplateId = id;
  const t = id ? c.templates.find(x => x.id === id) : null;
  document.getElementById("templateModalTitle").textContent = t ? "Edit checklist" : "New checklist";
  document.getElementById("tplName").value = t?.name || "";
  document.getElementById("tplDesc").value = t?.description || "";
  document.getElementById("tplText").value = t ? templateToText(t) : "## Section 1\n! A critical item\nAn ordinary yes / no item\nA measured value [number]\nComments [text]";
  document.getElementById("tplDeleteBtn").style.display = t ? "" : "none";
  renderTemplatePreview();
  document.getElementById("templateModal").classList.add("open");
}

function renderTemplatePreview() {
  const secs = parseTemplateText(document.getElementById("tplText").value);
  const n = secs.reduce((a, s) => a + s.items.length, 0);
  document.getElementById("tplPreview").innerHTML = secs.length ? `<div class="tpl-count">${secs.length} section${secs.length !== 1 ? "s" : ""} · ${n} item${n !== 1 ? "s" : ""}</div>` + secs.map(s => `
    <div class="tpl-sec">${escHtml(s.title)}</div>
    ${s.note ? `<div class="tpl-note">${escHtml(s.note)}</div>` : ""}
    ${s.items.map(it => `<div class="tpl-item">${it.critical ? '<span class="crit-tag">critical</span>' : ""}<span>${escHtml(it.text)}${it.hint ? `<small>${escHtml(it.hint)}</small>` : ""}</span><span class="tpl-type">${typeLabel(it)}</span></div>`).join("")}`).join("")
    : `<p class="empty-note">Nothing to preview yet.</p>`;
}

function typeLabel(it) {
  if (it.type === "yn") return "Yes / No / N/A";
  if (it.type === "text") return "Text";
  if (it.type === "choice") return it.options.join(" / ");
  if (it.type === "score") return `Score ${it.min}–${it.max}`;
  if (it.type === "rating") return `Rating ${it.min}–${it.max}`;
  const w = it.type === "time" ? "Time mm:ss" : "Number";
  return it.target ? `${w} · target ${targetLabel(it)}` : `${w} · record only`;
}

function saveTemplateForm() {
  const c = getCommitteeById(currentCommitteeId);
  const name = document.getElementById("tplName").value.trim();
  if (!name) { showToast("Please name the checklist.", "error"); return; }
  const existing = _editingTemplateId ? c.templates.find(x => x.id === _editingTemplateId) : null;
  const sections = parseTemplateText(document.getElementById("tplText").value, existing);
  if (!sections.length) { showToast("Add at least one item.", "error"); return; }
  const t = { ...(existing || { id: uid("T") }), name, description: document.getElementById("tplDesc").value.trim(), sections, updatedAt: new Date().toISOString() };
  const templates = existing ? c.templates.map(x => x.id === t.id ? t : x) : [...(c.templates || []), t];
  updateCommittee(c.id, { templates });
  closeModal("templateModal");
  renderCommitteeView();
  showToast("Checklist saved. Completed audits keep the version they were scored on.", "success");
}

function deleteTemplateFromModal() {
  const c = getCommitteeById(currentCommitteeId);
  const used = getAudits(c.id).filter(a => a.templateId === _editingTemplateId);
  const pending = used.filter(a => a.status !== "completed");
  if (pending.length) { showToast(`${pending.length} scheduled audit(s) use this checklist — delete or complete them first.`, "error"); return; }
  if (!confirm(`Delete this checklist?${used.length ? `\n\n${used.length} completed audit(s) keep their recorded copy and still appear in reports.` : ""}`)) return;
  updateCommittee(c.id, { templates: c.templates.filter(t => t.id !== _editingTemplateId) });
  closeModal("templateModal");
  renderCommitteeView();
}

// ── Scheduling ────────────────────────────────────────────────
function openScheduleAuditModal(templateId = "") {
  const c = getCommitteeById(currentCommitteeId);
  if (!(c.templates || []).length) { showToast("Add a checklist first.", "error"); committeeTab = "checklists"; renderCommitteeView(); return; }
  document.getElementById("schTemplate").innerHTML = c.templates.map(t => `<option value="${escHtml(t.id)}">${escHtml(t.name)}</option>`).join("");
  if (templateId) document.getElementById("schTemplate").value = templateId;
  const units = committeeUnits(c).length ? committeeUnits(c) : ["General"];
  document.getElementById("schUnits").innerHTML = units.map(u => `<label class="sch-unit"><input type="checkbox" value="${escHtml(u)}" onchange="updateSchedulePreview()"> ${escHtml(u)}</label>`).join("") +
    `<label class="sch-unit sch-all"><input type="checkbox" onchange="document.querySelectorAll('#schUnits input[value]').forEach(i => i.checked = this.checked); updateSchedulePreview()"> <b>All units</b></label>`;
  const today = localDateStr(new Date());
  document.getElementById("schStart").value = today;
  document.getElementById("schEnd").value = addMonths(today, 6);
  document.getElementById("schFreq").value = (c.areas || []).length ? "spread-quarter" : "monthly";
  if ((c.areas || []).length) {
    const t = new Date(), q = Math.floor(t.getMonth() / 3) + 1;
    const ns = new Date(t.getFullYear() + (q === 4 ? 1 : 0), (q % 4) * 3, 1);
    document.getElementById("schStart").value = localDateStr(ns);
    document.getElementById("schEnd").value = addDays(addMonths(localDateStr(ns), 3), -1);
  }
  document.getElementById("schAssessor").value = "";
  updateSchedulePreview();
  document.getElementById("scheduleAuditModal").classList.add("open");
}

function scheduleDates() {
  const start = document.getElementById("schStart").value, end = document.getElementById("schEnd").value;
  const freq = document.getElementById("schFreq").value;
  if (!start) return [];
  if (freq === "once") return [start];
  if (freq === "spread-quarter") return [];
  if (!end || end < start) return [start];
  const out = [];
  for (let i = 0, d = start; d <= end && i < 120; i++) {
    out.push(d);
    d = freq === "weekly" ? addDays(start, 7 * (i + 1)) : freq === "biweekly" ? addDays(start, 14 * (i + 1)) : addMonths(start, (freq === "quarterly" ? 3 : 1) * (i + 1));
  }
  return out;
}

// One drill per unit per quarter, each unit assigned its own week, spread evenly
// across the quarter's weeks (Sunday starts). The exact day stays unannounced.
function spreadPlan(units) {
  const start = document.getElementById("schStart").value, end = document.getElementById("schEnd").value;
  if (!start || !end || end < start || !units.length) return [];
  const plan = [];
  let qs = start.slice(0, 5) + String(Math.floor((+start.slice(5, 7) - 1) / 3) * 3 + 1).padStart(2, "0") + "-01";
  for (let guard = 0; qs <= end && guard < 12; guard++) {
    const qe = addDays(addMonths(qs, 3), -1);
    const from = qs < start ? start : qs, to = qe > end ? end : qe;
    const weeks = [];
    let d = addDays(from, (7 - new Date(from + "T00:00:00").getDay()) % 7); // first Sunday on/after
    for (; d <= to; d = addDays(d, 7)) if (addDays(d, 6) <= qe) weeks.push(d);
    if (!weeks.length) weeks.push(from);
    units.forEach((u, i) => plan.push({ unit: u, date: weeks[Math.floor(i * weeks.length / units.length)], weekOf: true }));
    qs = addMonths(qs, 3);
  }
  return plan;
}

function updateSchedulePreview() {
  const freq = document.getElementById("schFreq").value;
  const unitsSel = [...document.querySelectorAll("#schUnits input[value]:checked")].map(i => i.value);
  document.getElementById("schEnd").disabled = freq === "once";
  document.getElementById("schTimeWrap").style.display = freq === "spread-quarter" ? "none" : "";
  if (freq === "spread-quarter") {
    const plan = spreadPlan(unitsSel);
    const quarters = new Set(plan.map(p => p.date.slice(0, 4) + "Q" + (Math.floor((+p.date.slice(5, 7) - 1) / 3) + 1))).size;
    document.getElementById("schPreview").innerHTML = unitsSel.length
      ? `This will schedule <b>${plan.length}</b> drill${plan.length !== 1 ? "s" : ""}: each of ${unitsSel.length} area${unitsSel.length !== 1 ? "s" : ""} once per quarter (${quarters} quarter${quarters !== 1 ? "s" : ""}), each given its own week. Only the week is set, so the exact day stays unannounced.`
      : "Select at least one unit.";
    return;
  }
  const dates = scheduleDates();
  const units = unitsSel.length;
  document.getElementById("schPreview").innerHTML = units
    ? `This will schedule <b>${dates.length * units}</b> audit${dates.length * units !== 1 ? "s" : ""}: ${units} unit${units !== 1 ? "s" : ""} × ${dates.length} date${dates.length !== 1 ? "s" : ""}${dates.length > 1 ? ` (${formatDate(dates[0])} → ${formatDate(dates[dates.length - 1])})` : dates[0] ? ` on ${formatDate(dates[0])}` : ""}.`
    : "Select at least one unit.";
}

function saveScheduledAudits() {
  const c = getCommitteeById(currentCommitteeId);
  const units = [...document.querySelectorAll("#schUnits input[value]:checked")].map(i => i.value);
  const dates = scheduleDates();
  if (!units.length || (!dates.length && document.getElementById("schFreq").value !== "spread-quarter")) { showToast("Choose at least one unit and a date.", "error"); return; }
  const user = loadIdentity()?.name || null;
  const base = {
    committeeId: c.id, templateId: document.getElementById("schTemplate").value,
    time: document.getElementById("schTime").value, assessor: document.getElementById("schAssessor").value.trim(),
    status: "scheduled", responses: {}, itemNotes: {}, actions: [], createdAt: new Date().toISOString(), createdBy: user
  };
  const audits = [];
  if (document.getElementById("schFreq").value === "spread-quarter") {
    spreadPlan(units).forEach(p => audits.push({ ...base, time: "", id: uid("AUD"), date: p.date, unit: p.unit, weekOf: true }));
  } else dates.forEach(d => units.forEach(u => audits.push({ ...base, id: uid("AUD"), date: d, unit: u })));
  addAuditsBulk(c.id, audits);
  closeModal("scheduleAuditModal");
  qcScheduleFilter = "upcoming"; committeeTab = "schedule";
  renderCommitteeView();
  showToast(`${audits.length} audit${audits.length !== 1 ? "s" : ""} scheduled — they also appear on the Weekly Planner.`, "success");
}

function startAuditNow() {
  const c = getCommitteeById(currentCommitteeId);
  if (!(c.templates || []).length) { showToast("Add a checklist first.", "error"); committeeTab = "checklists"; renderCommitteeView(); return; }
  const now = new Date();
  _auditDraft = {
    id: uid("AUD"), committeeId: c.id, templateId: c.templates[0].id,
    date: localDateStr(now), time: now.toTimeString().slice(0, 5), unit: committeeUnits(c)[0] || "",
    assessor: loadIdentity()?.name || "", status: "in-progress", responses: {}, itemNotes: {}, actions: [],
    createdAt: now.toISOString(), createdBy: loadIdentity()?.name || null, _new: true
  };
  _offerAuditRestore(x => x._new && x.committeeId === c.id);
  renderAuditModal();
  document.getElementById("auditModal").classList.add("open");
}

// ── Audit completion ──────────────────────────────────────────
function openAuditModal(id) {
  const a = getAuditById(id);
  if (!a) return;
  currentCommitteeId = a.committeeId;
  _auditDraft = JSON.parse(JSON.stringify(a));
  _auditDraft.responses = _auditDraft.responses || {};
  _auditDraft.itemNotes = _auditDraft.itemNotes || {};
  _auditDraft.actions = _auditDraft.actions || [];
  _offerAuditRestore(x => x.id === id && a.status !== "completed" && x._savedLocal > Date.parse(a.updatedAt || a.createdAt || 0));
  renderAuditModal();
  document.getElementById("auditModal").classList.add("open");
}

function auditItemControl(it, a, locked) {
  const v = (a.responses || {})[it.id];
  const dis = locked ? "disabled" : "";
  const id = escHtml(it.id);
  const isNA = v === "na";
  const naBtn = `<button class="na-mini${isNA ? " on" : ""}" ${dis} onclick="toggleItemNA('${id}')" title="Not applicable">N/A</button>`;
  if (it.type === "yn") {
    const on = x => v === x ? " on" : "";
    return `<div class="ynna">
      <button class="yes${on("yes")}" ${dis} onclick="setAuditResponse('${id}','yes', this)">Yes</button>
      <button class="no${on("no")}" ${dis} onclick="setAuditResponse('${id}','no', this)">No</button>
      <button class="na${on("na")}" ${dis} onclick="setAuditResponse('${id}','na', this)">N/A</button></div>`;
  }
  if (it.type === "score" || it.type === "choice") {
    const opts = it.type === "score" ? Array.from({ length: it.max - it.min + 1 }, (_, i) => String(it.min + i)) : it.options;
    return `<div class="ynna seg-opts${it.type === "score" ? " score" : ""}">${opts.map(o =>
      `<button class="${v === o ? "on" : ""}" ${dis} onclick="setAuditChoice('${id}', ${escHtml(JSON.stringify(o))}, this)">${escHtml(o)}</button>`).join("")}</div>${naBtn}`;
  }
  if (it.type === "rating") {
    const opts = Array.from({ length: it.max - it.min + 1 }, (_, i) => String(it.min + i));
    return `<div class="ynna seg-opts score">${opts.map(o =>
      `<button class="${v === o ? "on" : ""}" ${dis} onclick="setAuditChoice('${id}', '${o}', this)">${o}</button>`).join("")}</div>${naBtn}`;
  }
  if (it.type === "time" || it.type === "num") {
    const o = itemOutcome(it, v);
    const w = itemWidget(it);
    const pill = it.target ? `<span class="target-pill ${o === "yes" ? "met" : o === "no" ? "missed" : ""}" data-target-for="${id}">${o === "yes" ? "✓ " : o === "no" ? "✗ " : ""}${escHtml(targetLabel(it))}</span>` : "";
    const input = `<input type="text" inputmode="${it.type === "time" ? "numeric" : "decimal"}" class="audit-num" data-val-for="${id}" placeholder="${it.type === "time" ? "m:ss" : "—"}"
        value="${isNA ? "" : escHtml(v ?? "")}" ${dis || (isNA ? "disabled" : "")} oninput="setAuditValue('${id}', this.value)" onblur="normaliseTimeInput(this, '${id}', '${it.type}')">`;
    const off = dis || (isNA ? "disabled" : "");
    let tap = "";
    if (w === "stamp") {
      tap = `<button class="tap-btn stamp" ${off} onclick="stampItem('${id}')" title="Capture the drill clock now">${v && !isNA ? "↻ Restamp" : "⏱ Stamp"}</button>`;
    } else if (w === "stopwatch") {
      const st = (a.watch || {})[it.id];
      tap = st ? `<button class="tap-btn running" ${off} onclick="stopwatchTap('${id}')">■ Stop <span data-live-watch="${id}">0:00</span></button>`
        : `<button class="tap-btn" ${off} onclick="stopwatchTap('${id}')" title="Tap at the start, tap again at the end">▶ ${v && !isNA ? "Re-time" : "Start"}</button>`;
    } else if (w === "taprate") {
      tap = `<button class="tap-btn rate" ${off} onclick="tapRate('${id}')" title="Tap once with each compression for about 10 seconds">👆 Tap with compressions <span data-tapcount="${id}"></span></button>`;
    } else {
      const step = /%/.test(it.text) ? 5 : 1;
      tap = `<button class="tap-btn step" ${off} onclick="stepItem('${id}', -${step})">−</button>`;
      return `<div class="num-stepper">${tap}${input}<button class="tap-btn step" ${off} onclick="stepItem('${id}', ${step})">+</button></div>${pill}${naBtn}`;
    }
    return `${tap}${input}${pill}${naBtn}`;
  }
  return `<textarea class="audit-txt" rows="2" ${dis} oninput="_auditDraft.responses['${id}']=this.value">${escHtml(v ?? "")}</textarea>`;
}

function itemCtlHtml(it, a, locked) {
  return `${auditItemControl(it, a, locked)}
    ${it.type !== "text" ? `<button class="btn-icon${(a.itemNotes || {})[it.id] ? " has-comment" : ""}" title="Add a note" ${locked && !(a.itemNotes || {})[it.id] ? "disabled" : ""} onclick="this.closest('.audit-item').classList.toggle('show-note')">💬</button>` : ""}`;
}

function refreshAuditItem(itemId) {
  const el = document.querySelector(`.audit-item[data-item="${itemId}"] .audit-item-ctl`);
  const it = _findItem(itemId);
  if (el && it) el.innerHTML = itemCtlHtml(it, _auditDraft, _auditDraft.status === "completed");
  if (it && itemOutcome(it, _auditDraft.responses[itemId]) === "no") el?.closest(".audit-item").classList.add("show-note");
  updateAuditLiveScore();
}

function areaCardHtml(c, a) {
  const ar = (c.areas || []).find(x => x.name === a.unit);
  if (!ar) return "";
  const f = (l, v) => v ? `<div><label>${l}</label><span>${escHtml(v)}</span></div>` : "";
  return `<div class="area-card">
    <div class="area-card-head"><span class="svc-chip qc-chip">${escHtml(ar.code || "Area")}</span> ${escHtml(ar.name)}${ar.silent === "Yes" ? ' <span class="crit-tag" style="border-color:var(--purple);color:var(--purple)">silent code unit</span>' : ""}</div>
    ${ar.scenario ? `<div class="area-scenario"><b>Scenario:</b> ${escHtml(ar.scenario)}</div>` : ""}
    <div class="area-grid">${f("Type", ar.type)}${f("Population", ar.population)}${f("Code type", ar.codeType)}${f("First responder", ar.firstResponder)}${f("Level", ar.level)}${f("Hours", ar.hours)}${f("Nearest crash cart / AED", ar.cart)}${f("Unit leader", ar.leader)}${f("Contact", ar.contact)}</div>
  </div>`;
}

function renderAuditModal() {
  const a = _auditDraft, c = getCommitteeById(a.committeeId);
  const locked = a.status === "completed";
  const tpl = auditTemplate(a);
  const units = [...new Set([...committeeUnits(c), a.unit].filter(Boolean))];
  // Carried-forward actions: still-open actions from earlier audits of this unit.
  const carried = getAudits(c.id).filter(x => x.id !== a.id && x.unit === a.unit && (x.date || "") <= (a.date || ""))
    .flatMap(x => (x.actions || []).filter(y => y.status !== "done").map(y => ({ ...y, audit: x })));
  document.getElementById("auditModalTitle").textContent = `${tpl.name}${a.unit ? " — " + a.unit : ""}`;
  const dis = locked ? "disabled" : "";
  document.getElementById("auditModalBody").innerHTML = `
    ${locked ? `<div class="audit-locked">✓ Completed ${a.completedAt ? new Date(a.completedAt).toLocaleString("en-GB") : ""}${a.completedBy ? " by " + escHtml(a.completedBy) : ""}.
      <a class="link" onclick="reopenAudit()">Re-open to edit</a></div>` : ""}
    ${a.weekOf && !locked ? `<div class="audit-weekof">Scheduled for the <b>week of ${formatDate(a.date)}</b> (unannounced drill). Set the actual drill date below when you run it.</div>` : ""}
    <div class="form-grid audit-head">
      <div class="form-group"><label>${a.weekOf ? "Drill date" : "Date"}</label><input type="date" value="${escHtml(a.date)}" ${dis} onchange="_auditDraft.date=this.value; _auditDraft.weekOf=false; renderAuditModal()"></div>
      <div class="form-group"><label>Time</label><input type="time" value="${escHtml(a.time || "")}" ${dis} onchange="_auditDraft.time=this.value"></div>
      <div class="form-group"><label>Unit / area</label><select ${dis} onchange="_auditDraft.unit=this.value; renderAuditModal()">${units.map(u => `<option${u === a.unit ? " selected" : ""}>${escHtml(u)}</option>`).join("")}</select></div>
      <div class="form-group"><label>Shift</label><div class="ynna seg-opts">${["Day", "Evening", "Night"].map(x => `<button class="${a.shift === x ? "on" : ""}" ${dis} onclick="_auditDraft.shift = _auditDraft.shift === '${x}' ? '' : '${x}'; this.parentElement.querySelectorAll('button').forEach(b => b.classList.toggle('on', b.textContent === _auditDraft.shift))">${x}</button>`).join("")}</div></div>
      <div class="form-group"><label>Observer 1 / assessor</label><input type="text" value="${escHtml(a.assessor || "")}" ${dis} oninput="_auditDraft.assessor=this.value"></div>
      <div class="form-group"><label>Observer 2</label><input type="text" value="${escHtml(a.observer2 || "")}" ${dis} oninput="_auditDraft.observer2=this.value"></div>
      ${!locked && !a.snapshot ? `<div class="form-group span2"><label>Checklist</label><select onchange="_auditDraft.templateId=this.value; renderAuditModal()">${(c.templates || []).map(t => `<option value="${escHtml(t.id)}"${t.id === a.templateId ? " selected" : ""}>${escHtml(t.name)}</option>`).join("")}</select></div>` : ""}
    </div>
    ${areaCardHtml(c, a)}
    ${!locked ? `<div class="audit-quick"><button class="btn-xs" onclick="markAllUnanswered('na')">Mark unanswered as N/A</button></div>` : ""}
    ${(tpl.sections || []).map(sec => `
      <div class="audit-sec">
        <div class="audit-sec-title"><span>${escHtml(sec.title)}</span>
          <span class="audit-sec-right"><span class="audit-sec-score" data-sec="${escHtml(sec.id)}"></span>
          ${!locked ? `<button class="btn-xs" onclick="toggleSectionNA('${escHtml(sec.id)}')" title="Mark the whole section not applicable">Section N/A</button>` : ""}</span></div>
        ${sec.note ? `<div class="audit-sec-note">${escHtml(sec.note)}</div>` : ""}
        ${sec.items.map(it => `
          <div class="audit-item${it.critical ? " critical" : ""}${(a.responses || {})[it.id] === "na" ? " is-na" : ""}${it.type === "text" ? " is-text" : ""}" data-item="${escHtml(it.id)}">
            <div class="audit-item-text">${it.critical ? '<span class="crit-tag">critical</span> ' : ""}${escHtml(it.text)}${it.hint ? `<div class="audit-hint">${escHtml(it.hint)}</div>` : ""}</div>
            <div class="audit-item-ctl">${itemCtlHtml(it, a, locked)}</div>
            ${it.type !== "text" ? `<input type="text" class="audit-note" placeholder="Note / observation…" value="${escHtml((a.itemNotes || {})[it.id] || "")}" ${dis} oninput="_auditDraft.itemNotes['${escHtml(it.id)}']=this.value">` : ""}
          </div>`).join("")}
      </div>`).join("")}
    <div class="section-divider">Carried forward — open actions for ${escHtml(a.unit || "this unit")} <span class="badge-auto">from earlier audits</span></div>
    ${carried.length ? carried.map(x => `<div class="pre-gap-item"><div style="flex:1;min-width:0"><div class="pre-gap-text">${escHtml(x.text)}</div>
        <div class="pre-gap-meta">${formatDate(x.audit.date)} · ${escHtml(auditTemplate(x.audit).name)}${x.owner ? " · " + escHtml(x.owner) : ""}${x.due ? " · due " + formatDate(x.due) : ""}</div></div>
        <button class="btn-xs" onclick="setActionStatus('${escHtml(x.audit.id)}','${escHtml(x.id)}','done', false); renderAuditModal()">✓ Mark closed</button></div>`).join("")
      : `<p class="empty-note">No open actions carried forward for this unit.</p>`}
    <div class="section-divider">Action items from this audit</div>
    <div id="auditActions">${(a.actions || []).map((x, i) => auditActionRow(x, i, locked)).join("")}</div>
    ${!locked ? `<button class="btn-xs add-gap-below" onclick="_auditDraft.actions.push({id:uid('ACT'),text:'',owner:'',due:'',status:'open'}); renderAuditModal()">+ Add action</button>` : ""}
    <div class="form-group" style="margin-top:16px"><label>Overall notes</label><textarea rows="3" ${dis} oninput="_auditDraft.notes=this.value">${escHtml(a.notes || "")}</textarea></div>`;
  document.getElementById("auditSaveBtn").style.display = locked ? "none" : "";
  document.getElementById("auditCompleteBtn").style.display = locked ? "none" : "";
  const body = document.getElementById("auditModalBody");
  body.oninput = () => _persistAuditLocal();
  body.onclick = () => setTimeout(_persistAuditLocal);
  renderDrillClock();
  updateAuditLiveScore();
}

function auditActionRow(x, i, locked) {
  return `<div class="action-row">
    <input type="text" placeholder="What needs to happen…" value="${escHtml(x.text)}" ${locked ? "disabled" : ""} oninput="_auditDraft.actions[${i}].text=this.value">
    <input type="text" placeholder="Owner (role)" value="${escHtml(x.owner || "")}" ${locked ? "disabled" : ""} oninput="_auditDraft.actions[${i}].owner=this.value">
    <input type="date" value="${escHtml(x.due || "")}" ${locked ? "disabled" : ""} onchange="_auditDraft.actions[${i}].due=this.value">
    ${locked ? `<span class="badge ${x.status === "done" ? "badge-completed" : "badge-open"}">${x.status === "done" ? "closed" : "open"}</span>` : `<button class="btn-icon danger" onclick="_auditDraft.actions.splice(${i},1); renderAuditModal()">✕</button>`}
  </div>`;
}

function _findItem(itemId) {
  for (const sec of auditTemplate(_auditDraft).sections) { const it = sec.items.find(i => i.id === itemId); if (it) return it; }
  return null;
}

function setAuditResponse(itemId, v, btn) {
  const r = _auditDraft.responses;
  if (r[itemId] === v) delete r[itemId]; else r[itemId] = v; // click again to clear
  btn.parentElement.querySelectorAll("button").forEach(b => b.classList.remove("on"));
  if (r[itemId]) btn.classList.add("on");
  const row = btn.closest(".audit-item");
  row.classList.toggle("is-na", r[itemId] === "na");
  if (r[itemId] === "no") row.classList.add("show-note");
  updateAuditLiveScore();
}

function setAuditChoice(itemId, v, btn) {
  const r = _auditDraft.responses;
  if (r[itemId] === v) delete r[itemId]; else r[itemId] = v;
  btn.parentElement.querySelectorAll("button").forEach(b => b.classList.remove("on"));
  if (r[itemId]) btn.classList.add("on");
  updateAuditLiveScore();
}

function setAuditValue(itemId, v) {
  if (v === "" || v === null) delete _auditDraft.responses[itemId]; else _auditDraft.responses[itemId] = v;
  const it = _findItem(itemId);
  const pill = document.querySelector(`[data-target-for="${itemId}"]`);
  if (it && pill) {
    const o = itemOutcome(it, _auditDraft.responses[itemId]);
    pill.className = `target-pill ${o === "yes" ? "met" : o === "no" ? "missed" : ""}`;
    pill.textContent = (o === "yes" ? "✓ " : o === "no" ? "✗ " : "") + targetLabel(it);
    if (o === "no") pill.closest(".audit-item").classList.add("show-note");
  }
  updateAuditLiveScore();
}

// Accept "75", "1:15" or "01:15" and show it as m:ss.
function normaliseTimeInput(input, itemId, type) {
  if (type !== "time" || !input.value.trim()) return;
  const s = parseSeconds(input.value);
  if (s === null) { input.classList.add("invalid"); return; }
  input.classList.remove("invalid");
  input.value = fmtSeconds(s);
  setAuditValue(itemId, input.value);
}

function toggleItemNA(itemId) {
  const r = _auditDraft.responses;
  if (r[itemId] === "na") delete r[itemId]; else r[itemId] = "na";
  renderAuditModal();
}

function toggleSectionNA(secId) {
  const sec = auditTemplate(_auditDraft).sections.find(s => s.id === secId);
  if (!sec) return;
  const items = sec.items.filter(i => i.type !== "text");
  const allNA = items.every(i => _auditDraft.responses[i.id] === "na");
  items.forEach(i => { if (allNA) delete _auditDraft.responses[i.id]; else _auditDraft.responses[i.id] = "na"; });
  renderAuditModal();
}

function markAllUnanswered(v) {
  auditTemplate(_auditDraft).sections.forEach(s => s.items.forEach(it => {
    if (it.type !== "text" && (_auditDraft.responses[it.id] === undefined || _auditDraft.responses[it.id] === "")) _auditDraft.responses[it.id] = v;
  }));
  renderAuditModal();
}

function updateAuditLiveScore() {
  const a = _auditDraft, c = getCommitteeById(a.committeeId), sc = auditScore(a);
  const tpl = auditTemplate(a);
  tpl.sections.forEach(sec => {
    const el = document.querySelector(`.audit-sec-score[data-sec="${sec.id}"]`);
    if (!el) return;
    let y = 0, n = 0, ss = 0, sm = 0;
    sec.items.forEach(it => {
      const v = (a.responses || {})[it.id];
      if (it.type === "score") { if (v !== undefined && v !== "na") { ss += +v; sm += it.max; } return; }
      const o = isScored(it) ? itemOutcome(it, v) : null;
      if (o === "yes") y++; else if (o === "no") n++;
    });
    el.textContent = sm ? `${ss} / ${sm}` : y + n ? `${Math.round(y / (y + n) * 100)}%` : "";
  });
  document.getElementById("auditLiveScore").innerHTML = `
    <span style="color:${pctColor(sc.pct, c.target ?? 90)};font-weight:700">${sc.pct === null ? "—" : sc.pct + "%"}</span> compliance
    · ${sc.yes} met · ${sc.no} not met · ${sc.na} N/A${sc.unanswered ? ` · <b>${sc.unanswered} unanswered</b>` : ""}
    ${sc.team ? ` · TEAM ${sc.team.sum}/${sc.team.max}` : ""}
    ${sc.criticalFails.length ? ` · <span class="crit-tag">${sc.criticalFails.length} critical fail${sc.criticalFails.length > 1 ? "s" : ""}</span>` : ""}`;
}

function reopenAudit() {
  if (!confirm("Re-open this completed audit for editing? It returns to 'in progress' until completed again.")) return;
  _auditDraft.status = "in-progress";
  renderAuditModal();
}

function saveAuditForm(complete) {
  const a = _auditDraft;
  if (a.status === "completed" && !complete) { closeModal("auditModal"); return; }
  a.actions = (a.actions || []).filter(x => x.text && x.text.trim());
  if (complete) {
    const sc = auditScore(a);
    if (sc.unanswered && !confirm(`${sc.unanswered} item(s) are unanswered and will not count towards the score. Complete anyway?`)) return;
    const c = getCommitteeById(a.committeeId);
    const live = (c.templates || []).find(t => t.id === a.templateId);
    // Freeze the checklist as scored, so later edits never change this result.
    if (live && !a.snapshot) a.snapshot = JSON.parse(JSON.stringify({ name: live.name, sections: live.sections }));
    a.status = "completed";
    a.completedAt = new Date().toISOString();
    a.completedBy = loadIdentity()?.name || null;
    a.score = sc.pct;
  } else if (a.status === "scheduled" && Object.keys(a.responses || {}).length) {
    a.status = "in-progress";
  }
  delete a._new;
  a.updatedAt = new Date().toISOString();
  if (a.clock?.startedAt && !a.clock.stoppedAt && complete) a.clock.stoppedAt = Date.now();
  delete a.watch;
  upsertAudit(a);
  _clearAuditLocal();
  closeModal("auditModal");
  refreshCurrentView();
  showToast(complete ? "Audit completed." : "Progress saved.", "success");
}

function deleteAuditFromModal() {
  const a = _auditDraft;
  if (a._new) { _clearAuditLocal(); closeModal("auditModal"); return; }
  if (!confirm(`Delete this ${a.status === "completed" ? "COMPLETED " : ""}audit (${formatDate(a.date)}, ${a.unit || "—"})? This cannot be undone.`)) return;
  deleteAudit(a.id);
  _clearAuditLocal();
  closeModal("auditModal");
  refreshCurrentView();
  showToast("Audit deleted.", "success");
}

// ── Bedside mode: drill clock, stamps, stopwatches, tap counters ──
// Built for an observer holding a tablet: start the clock at time zero, then
// tap to capture each event. Typing stays available as a fallback.
let _clockTimer = null, _wakeLock = null;
const _tapTimes = {};

// Which tap control an item gets, read from its type and wording so existing
// checklists work without changes.
function itemWidget(it) {
  if (it.type === "time") return /interval|duration|how long|\btime to\b/i.test(it.text) ? "stopwatch" : "stamp";
  if (it.type === "num") {
    if (/\brate\b/i.test(it.text) && /min/i.test(it.text + " " + (it.hint || ""))) return "taprate";
    if (/\(seconds\)|\bpause\b/i.test(it.text)) return "stopwatch";
    return "stepper";
  }
  return null;
}

const clockElapsed = () => {
  const c = _auditDraft?.clock;
  if (!c?.startedAt) return null;
  return Math.max(0, Math.floor(((c.stoppedAt || Date.now()) - c.startedAt) / 1000));
};

function renderDrillClock() {
  const bar = document.getElementById("auditClockBar");
  if (!bar) return;
  const a = _auditDraft, locked = a.status === "completed", c = a.clock || {};
  const hasTimeItems = auditTemplate(a).sections.some(s => s.items.some(it => itemWidget(it)));
  if (!hasTimeItems) { bar.innerHTML = ""; return; }
  const running = c.startedAt && !c.stoppedAt;
  bar.innerHTML = !c.startedAt
    ? (locked ? "" : `<button class="clock-start" onclick="startDrillClock()">▶ Start drill clock</button><span class="clock-hint">Tap at time zero (the moment the collapse can be discovered), then tap ⏱ Stamp as each event happens.</span>`)
    : `<span class="clock-time${running ? " running" : ""}" id="drillClockTime">${fmtSeconds(clockElapsed())}</span>
       <span class="clock-hint">${running ? "Drill clock running" : "Clock stopped"}</span>
       ${locked ? "" : `<span class="clock-btns">
         ${running ? `<button class="btn-xs" onclick="shiftTimeZero(10)" title="Time zero was earlier than you tapped">−10 s</button><button class="btn-xs" onclick="stopDrillClock()">■ Stop</button>`
           : `<button class="btn-xs" onclick="resumeDrillClock()">▶ Resume</button>`}
         <button class="btn-xs" onclick="resetDrillClock()">↺ Reset</button></span>`}`;
  if (!_clockTimer) _clockTimer = setInterval(tickDrillClock, 250);
}

function tickDrillClock() {
  if (!document.getElementById("auditModal").classList.contains("open") || !_auditDraft) {
    clearInterval(_clockTimer); _clockTimer = null; _releaseWakeLock(); return;
  }
  const t = document.getElementById("drillClockTime");
  if (t) t.textContent = fmtSeconds(clockElapsed());
  Object.entries(_auditDraft.watch || {}).forEach(([id, st]) => {
    const el = document.querySelector(`[data-live-watch="${id}"]`);
    if (el) el.textContent = fmtSeconds(Math.floor((Date.now() - st) / 1000));
  });
}

async function _keepAwake() {
  try { if ("wakeLock" in navigator && !_wakeLock) _wakeLock = await navigator.wakeLock.request("screen"); } catch (e) { /* not supported */ }
}
function _releaseWakeLock() { try { _wakeLock?.release(); } catch (e) {} _wakeLock = null; }

function startDrillClock() {
  const a = _auditDraft, now = new Date();
  a.clock = { startedAt: now.getTime() };
  // Running the drill now: record the real date and start time.
  a.date = localDateStr(now); a.time = now.toTimeString().slice(0, 5); a.weekOf = false;
  if (a.status === "scheduled") a.status = "in-progress";
  _keepAwake();
  renderAuditModal();
}
function stopDrillClock() { _auditDraft.clock.stoppedAt = Date.now(); _releaseWakeLock(); renderDrillClock(); _persistAuditLocal(); }
function resumeDrillClock() { delete _auditDraft.clock.stoppedAt; _keepAwake(); renderDrillClock(); _persistAuditLocal(); }
function shiftTimeZero(sec) { _auditDraft.clock.startedAt -= sec * 1000; tickDrillClock(); _persistAuditLocal(); showToast(`Time zero moved ${sec} s earlier.`, "success"); }
function resetDrillClock() {
  if (!confirm("Reset the drill clock? Times already captured stay as they are.")) return;
  delete _auditDraft.clock; _releaseWakeLock(); renderDrillClock(); _persistAuditLocal();
}

function stampItem(itemId) {
  const c = _auditDraft.clock;
  if (!c?.startedAt) { showToast("Tap ▶ Start drill clock first.", "error"); document.querySelector(".clock-start")?.classList.add("pulse"); return; }
  if (c.stoppedAt) { showToast("The clock is stopped. Resume it, or type the time.", "error"); return; }
  const it = _findItem(itemId);
  _auditDraft.responses[itemId] = fmtSeconds(clockElapsed());
  if (it && /drill ended|end of (the )?drill/i.test(it.text)) { c.stoppedAt = Date.now(); _releaseWakeLock(); renderDrillClock(); }
  refreshAuditItem(itemId);
  _persistAuditLocal();
}

function stopwatchTap(itemId) {
  const w = _auditDraft.watch = _auditDraft.watch || {};
  const it = _findItem(itemId);
  if (!w[itemId]) { w[itemId] = Date.now(); refreshAuditItem(itemId); return; }
  const sec = Math.round((Date.now() - w[itemId]) / 1000);
  delete w[itemId];
  _auditDraft.responses[itemId] = it.type === "time" ? fmtSeconds(sec) : String(sec);
  refreshAuditItem(itemId);
  _persistAuditLocal();
}

// Tap once per compression; the rate comes from the average gap between taps.
function tapRate(itemId) {
  const now = Date.now();
  let t = _tapTimes[itemId] || [];
  if (t.length && now - t[t.length - 1] > 2500) t = [];
  t.push(now);
  t = t.slice(-16);
  _tapTimes[itemId] = t;
  const label = document.querySelector(`[data-tapcount="${itemId}"]`);
  if (t.length >= 5) {
    const rate = Math.round(60000 / ((t[t.length - 1] - t[0]) / (t.length - 1)));
    _auditDraft.responses[itemId] = String(rate);
    const inp = document.querySelector(`[data-val-for="${itemId}"]`);
    if (inp) inp.value = rate;
    setAuditValue(itemId, String(rate));
  }
  if (label) label.textContent = t.length < 5 ? `· ${t.length}` : `· ${t.length} taps`;
}

function stepItem(itemId, delta) {
  const cur = parseFloat(_auditDraft.responses[itemId]);
  const next = Math.max(0, (isNaN(cur) ? 0 : cur) + delta);
  const inp = document.querySelector(`[data-val-for="${itemId}"]`);
  if (inp) inp.value = next;
  setAuditValue(itemId, String(next));
}

// Local safety copy, so a locked screen or closed tab never loses a drill.
const AUDIT_LOCAL_KEY = "simtrack_audit_draft";
function _persistAuditLocal() {
  if (!_auditDraft || _auditDraft.status === "completed") return;
  try { localStorage.setItem(AUDIT_LOCAL_KEY, JSON.stringify({ ..._auditDraft, _savedLocal: Date.now() })); } catch (e) {}
}
function _clearAuditLocal() { try { localStorage.removeItem(AUDIT_LOCAL_KEY); } catch (e) {} }
function _offerAuditRestore(matches) {
  let d = null;
  try { d = JSON.parse(localStorage.getItem(AUDIT_LOCAL_KEY) || "null"); } catch (e) {}
  if (!d || !matches(d)) return;
  const when = new Date(d._savedLocal).toLocaleTimeString("en-GB", { hour: "2-digit", minute: "2-digit" });
  if (confirm(`There is unsaved progress on this audit from ${when}${d.unit ? " (" + d.unit + ")" : ""}. Restore it?`)) {
    delete d._savedLocal;
    _auditDraft = d;
    if (d.clock?.startedAt && !d.clock.stoppedAt) _keepAwake();
  } else _clearAuditLocal();
}

// ── Area register ─────────────────────────────────────────────
// Optional richer list of units: each area carries its type, population,
// silent-code status, first responder and drill scenario. When a committee
// has areas, they are its units.
const AREA_FIELDS = [
  ["code", "Area ID"], ["name", "Area name"], ["level", "Level"], ["type", "Area type"], ["population", "Population"],
  ["codeType", "Code type"], ["silent", "Silent code unit"], ["hours", "Operating hours"], ["cart", "Nearest crash cart / AED"],
  ["firstResponder", "First responder"], ["leader", "Unit leader"], ["contact", "Contact / ext."], ["scenario", "Scenario"], ["notes", "Notes"]
];
let _editingAreaIdx = null;

function committeeUnits(c) {
  return (c.areas && c.areas.length) ? c.areas.map(a => a.name) : (c.units || []);
}

function qcAreasHtml(c) {
  const areas = c.areas || [];
  const audits = getAudits(c.id);
  const today = localDateStr(new Date());
  return `
    <div class="tab-actions">
      <p class="view-sub" style="margin:0">${areas.length ? `${areas.length} areas. Each area is a unit you can schedule audits for.` : "Add the areas this committee audits, or paste them from your Excel register."}</p>
      <div style="display:flex;gap:8px">
        <button class="btn-ghost" onclick="openAreaImport()">⬆ Paste from Excel</button>
        <button class="btn-primary" onclick="openAreaModal(null)">+ Add area</button>
      </div>
    </div>
    ${areas.length ? `<div class="gaps-table-wrap"><table class="gaps-table"><thead><tr><th>ID</th><th>Area</th><th>Type</th><th>Population / code</th><th>Silent code</th><th>First responder</th><th>Scenario</th><th>Last drill</th><th>Next</th></tr></thead><tbody>
      ${areas.map((a, i) => {
        const mine = audits.filter(x => x.unit === a.name);
        const last = mine.filter(x => x.status === "completed").sort((x, y) => y.date.localeCompare(x.date))[0];
        const next = mine.filter(x => x.status !== "completed" && x.status !== "cancelled").sort((x, y) => x.date.localeCompare(y.date))[0];
        const lastSc = last ? auditScore(last).pct : null;
        return `<tr class="clickable" onclick="openAreaModal(${i})">
          <td style="font-family:var(--font-mono);font-size:11px">${escHtml(a.code || "—")}</td>
          <td style="color:var(--text);font-weight:600">${escHtml(a.name)}${a.level ? `<div class="report-id">${escHtml(a.level)}</div>` : ""}</td>
          <td style="font-size:12px">${escHtml(a.type || "—")}</td>
          <td style="font-size:12px">${escHtml(a.population || "—")}<div class="report-id">${escHtml(a.codeType || "")}</div></td>
          <td>${a.silent === "Yes" ? '<span class="badge badge-in-progress">Yes</span>' : escHtml(a.silent || "—")}</td>
          <td style="font-size:12px">${escHtml(a.firstResponder || "—")}</td>
          <td style="font-size:12px;max-width:240px">${escHtml(a.scenario || "—")}</td>
          <td style="font-size:12px;white-space:nowrap">${last ? `${formatDate(last.date)}${lastSc !== null ? ` · <b style="color:${pctColor(lastSc, c.target ?? 90)}">${lastSc}%</b>` : ""}` : "—"}</td>
          <td style="font-size:12px;white-space:nowrap;color:${next && auditDueBy(next) < today ? "var(--red)" : "inherit"}">${next ? auditWhen(next) : "—"}</td>
        </tr>`;
      }).join("")}</tbody></table></div>`
    : `<div class="module-empty"><i class="ti ti-map-pin"></i><h3>No area register</h3><p>Without a register, the committee uses the simple unit list from its settings.</p></div>`}`;
}

function openAreaModal(idx) {
  const c = getCommitteeById(currentCommitteeId);
  _editingAreaIdx = idx;
  const a = idx === null ? {} : c.areas[idx];
  document.getElementById("areaModalTitle").textContent = idx === null ? "Add area" : `Edit area — ${a.name}`;
  const sel = (k, opts) => `<select data-k="${k}"><option value=""></option>${opts.map(o => `<option${a[k] === o ? " selected" : ""}>${escHtml(o)}</option>`).join("")}</select>`;
  document.getElementById("areaModalBody").innerHTML = `<div class="form-grid">${AREA_FIELDS.map(([k, l]) => `
    <div class="form-group${["name", "scenario", "notes"].includes(k) ? " span2" : ""}"><label>${l}${k === "name" ? ' <span style="color:var(--red)">*</span>' : ""}</label>
      ${k === "silent" ? sel(k, ["Yes", "No"])
        : k === "type" ? sel(k, ["Inpatient ward", "Critical area", "Outpatient / diagnostic", "Non-clinical"])
        : k === "population" ? sel(k, ["Adult", "Paediatric", "Neonatal", "Mixed"])
        : k === "codeType" ? sel(k, ["Code Green (adult)", "Code Blue (paediatric)", "Both"])
        : `<input type="text" data-k="${k}" value="${escHtml(a[k] || "")}">`}</div>`).join("")}</div>`;
  document.getElementById("areaDeleteBtn").style.display = idx === null ? "none" : "";
  document.getElementById("areaModal").classList.add("open");
}

function saveAreaForm() {
  const c = getCommitteeById(currentCommitteeId);
  const a = {};
  document.querySelectorAll("#areaModalBody [data-k]").forEach(el => { a[el.dataset.k] = el.value.trim(); });
  if (!a.name) { showToast("Area name is required.", "error"); return; }
  const areas = (c.areas || []).slice();
  const dup = areas.findIndex((x, i) => x.name === a.name && i !== _editingAreaIdx);
  if (dup !== -1) { showToast("Another area already has this name.", "error"); return; }
  if (_editingAreaIdx === null) areas.push(a);
  else {
    const old = areas[_editingAreaIdx];
    areas[_editingAreaIdx] = a;
    // Renaming an area: carry its audits over so history stays attached.
    if (old.name !== a.name) {
      const moved = getAudits(c.id).filter(x => x.unit === old.name);
      moved.forEach(x => { x.unit = a.name; });
      if (moved.length) saveCommitteeAudits(c.id, false, [...new Set(moved.map(_auditYear))]);
    }
  }
  updateCommittee(c.id, { areas, units: areas.map(x => x.name) });
  closeModal("areaModal");
  renderCommitteeView();
}

function deleteAreaFromModal() {
  const c = getCommitteeById(currentCommitteeId);
  const a = c.areas[_editingAreaIdx];
  const pending = getAudits(c.id).filter(x => x.unit === a.name && x.status !== "completed" && x.status !== "cancelled");
  if (!confirm(`Remove "${a.name}" from the register?${pending.length ? `\n\n${pending.length} scheduled audit(s) for this area will be cancelled.` : ""}\nCompleted audits are kept.`)) return;
  pending.forEach(x => { x.status = "cancelled"; });
  if (pending.length) saveCommitteeAudits(c.id, false, [...new Set(pending.map(_auditYear))]);
  const areas = c.areas.filter((_, i) => i !== _editingAreaIdx);
  updateCommittee(c.id, { areas, units: areas.map(x => x.name) });
  closeModal("areaModal");
  renderCommitteeView();
}

function openAreaImport() {
  document.getElementById("areaImportText").value = "";
  document.getElementById("areaImportPreview").innerHTML = `<p class="empty-note">Copy the register rows in Excel <b>including the header row</b> (Area ID, Area name, Level, …) and paste them here.</p>`;
  document.getElementById("areaImportModal").classList.add("open");
}

function parseAreaPaste(text) {
  const rows = text.split(/\r?\n/).filter(r => r.trim()).map(r => r.split("\t"));
  if (rows.length < 2) return { areas: [], unmatched: [] };
  const header = rows[0].map(h => _norm(h));
  const match = {
    code: h => h === "area id" || h === "id", name: h => h === "area name" || h === "area" || h === "unit",
    level: h => h.startsWith("level"), type: h => h === "area type" || h === "type", population: h => h.startsWith("population"),
    codeType: h => h.startsWith("code type"), silent: h => h.includes("silent"), hours: h => h.includes("hours"),
    cart: h => h.includes("crash cart") || h.includes("aed"), firstResponder: h => h.includes("first responder"),
    leader: h => h.includes("unit leader") || h === "leader", contact: h => h.includes("contact"),
    scenario: h => h === "scenario", notes: h => h === "notes"
  };
  const col = {};
  header.forEach((h, i) => { for (const [k, f] of Object.entries(match)) if (col[k] === undefined && f(h)) { col[k] = i; break; } });
  const unmatched = rows[0].filter((h, i) => h.trim() && !Object.values(col).includes(i));
  const areas = rows.slice(1).map(r => {
    const a = {};
    AREA_FIELDS.forEach(([k]) => { a[k] = col[k] !== undefined ? (r[col[k]] || "").trim() : ""; });
    return a;
  }).filter(a => a.name);
  return { areas, unmatched, hasName: col.name !== undefined };
}

function previewAreaImport() {
  const { areas, unmatched, hasName } = parseAreaPaste(document.getElementById("areaImportText").value);
  const el = document.getElementById("areaImportPreview");
  if (!hasName) { el.innerHTML = `<p class="empty-note" style="color:var(--red)">No "Area name" column found in the header row.</p>`; return; }
  el.innerHTML = `<p style="font-size:13px;color:var(--text2)"><b>${areas.length}</b> areas found.${unmatched.length ? ` Columns not imported (scheduling is done in SimTrack): ${unmatched.map(escHtml).join(", ")}.` : ""}</p>
    <div class="svc-pick-list" style="max-height:200px">${areas.map(a => `<div class="svc-suggest"><span>${escHtml(a.code)} ${escHtml(a.name)}<small>${escHtml([a.type, a.population, a.silent === "Yes" ? "silent code" : ""].filter(Boolean).join(" · "))}</small></span></div>`).join("")}</div>`;
}

function runAreaImport(mode) {
  const c = getCommitteeById(currentCommitteeId);
  const { areas } = parseAreaPaste(document.getElementById("areaImportText").value);
  if (!areas.length) { showToast("Nothing to import — include the header row.", "error"); return; }
  let next;
  if (mode === "replace") {
    if (!confirm(`Replace the register with these ${areas.length} areas? Existing audits keep their area names.`)) return;
    next = areas;
  } else {
    // Merge: update areas with the same ID (or name), add the rest.
    next = (c.areas || []).slice();
    areas.forEach(a => {
      const i = next.findIndex(x => (a.code && x.code === a.code) || x.name === a.name);
      if (i === -1) next.push(a); else next[i] = { ...next[i], ...Object.fromEntries(Object.entries(a).filter(([, v]) => v)) };
    });
  }
  updateCommittee(c.id, { areas: next, units: next.map(x => x.name) });
  closeModal("areaImportModal");
  committeeTab = "areas";
  renderCommitteeView();
  showToast(`Register updated — ${next.length} areas.`, "success");
}

// ── Rebooking ─────────────────────────────────────────────────
function rebookAudit(id) {
  const a = getAuditById(id);
  if (!a) return;
  const suggestion = addDays(localDateStr(new Date()), 7 - new Date().getDay()); // next Sunday
  const d = prompt(`Rebook this ${a.weekOf ? "drill (enter the new week-start date)" : "audit"} for ${a.unit || "—"}.\nNew date (YYYY-MM-DD):`, suggestion);
  if (d === null) return;
  if (!/^\d{4}-\d{2}-\d{2}$/.test(d.trim())) { showToast("Please use the format YYYY-MM-DD.", "error"); return; }
  const reason = prompt("Reason for rebooking (optional):", "") || "";
  const rebooks = [...(a.rebooks || []), { from: a.date, to: d.trim(), reason, at: new Date().toISOString(), by: loadIdentity()?.name || null }];
  upsertAudit({ ...a, date: d.trim(), rebooks });
  renderCommitteeView();
  showToast("Rebooked.", "success");
}
