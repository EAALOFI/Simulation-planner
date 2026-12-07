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
const COMMITTEE_STARTERS = {
  cpr: {
    label: "CPR / Resuscitation Committee — starter checklists",
    name: "CPR Committee", code: "CPR", target: 90,
    description: "Monitors resuscitation readiness and the quality of in-hospital cardiac arrest response.",
    scheduleNote: "Mock Code Blue: monthly per unit · Crash cart audit: monthly per unit · Every actual Code Blue reviewed",
    units: ["Emergency Department", "ICU", "Medical-Surgical Ward", "Labour & Delivery", "Operating Room / PACU", "Pediatric Ward", "Outpatient Clinics", "Radiology"],
    templates: [
      { name: "Mock Code Blue Evaluation", description: "Unannounced in-situ mock code, scored by an observer.", text:
`## Recognition & activation
! Unresponsiveness and absent/abnormal breathing recognised with pulse check ≤ 10 s
! Help called and Code Blue activated by the correct route
Time from collapse to code activation (seconds) [number]
## High-quality CPR
! Chest compressions started within 1 minute of recognition
Time from collapse to first compression (seconds) [number]
Compression rate 100–120 / min
Compression depth 5–6 cm with full chest recoil
Pauses in compressions kept under 10 seconds
Backboard / firm surface used
Compressor rotated every 2 minutes
Correct compression:ventilation ratio (30:2 without advanced airway)
## Defibrillation
! Defibrillator / AED arrived and pads applied promptly
Time from collapse to first shock, if shockable (seconds) [number]
Rhythm correctly identified
Safe shock delivered (clear called, oxygen moved away)
CPR resumed immediately after shock
## Airway & medications
Bag-valve-mask ventilation effective with visible chest rise
Oxygen connected and suction working
IV / IO access established
! Adrenaline given at the correct dose and interval
Reversible causes (Hs & Ts) considered
## Team performance
Team leader clearly identified
Roles assigned (compressions, airway, defibrillator, medications, recorder)
Closed-loop communication used
Recorder documenting time-stamped events
## Equipment
Crash cart arrived within 3 minutes
Crash cart sealed and check log up to date
Defibrillator functional with in-date pads
## Post-event
Post-resuscitation care / ICU transfer initiated
Hot debrief conducted
Observer comments [text]` },
      { name: "Crash Cart Audit", description: "Monthly unannounced check of each crash cart.", text:
`## Cart integrity
! Cart sealed; seal number matches the log
Daily check log completed for every day since the last audit
Cart clean with no non-standard items
## Defibrillator
! Daily defibrillator test performed and passed
Adult and paediatric pads available and in date
Battery charged / unit plugged in
ECG electrodes and paper available
## Airway & breathing
Bag-valve-masks in all required sizes
Laryngoscope handles and blades working, spare batteries present
Endotracheal tubes full range and in date
Suction unit working with catheters
Oxygen cylinder more than half full, with key
## Medications
! All emergency drugs present per the standard list
All medications within expiry date
Number of expired or missing items [number]
## Circulation & other
IV cannulas, fluids and giving sets available
Backboard attached to cart
Comments [text]` },
      { name: "Code Blue Event Review", description: "Retrospective review of every actual cardiac arrest.", text:
`## Response times
! Code Blue called within 1 minute of recognition
! First compressions within 1 minute of recognition
Time to first shock, if shockable (minutes) [number]
Code team arrived within 3 minutes
## Process
Code record form fully completed
Adrenaline timings consistent with ACLS
Team leader documented
Airway management appropriate
## Outcome & follow-up
Return of spontaneous circulation achieved
Debrief held with the team
Deviations reported in the incident system
Reviewer summary [text]` }
    ]
  }
};

// ── Checklist parsing ─────────────────────────────────────────
const _norm = s => (s || "").trim().toLowerCase().replace(/\s+/g, " ");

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
      cur = { id: uid("S"), title: line.replace(/^#+\s*/, "") || "Section", items: [] };
      sections.push(cur); return;
    }
    if (!cur) { cur = { id: uid("S"), title: "Checklist", items: [] }; sections.push(cur); }
    let t = line, critical = false, type = "yn";
    if (t.startsWith("!")) { critical = true; t = t.slice(1).trim(); }
    const m = t.match(/\[(number|num|text)\]\s*$/i);
    if (m) { type = m[1].toLowerCase().startsWith("num") ? "num" : "text"; t = t.slice(0, m.index).trim(); }
    if (!t) return;
    let id = pool[_norm(t)];
    if (!id || used.has(id)) id = uid("I");
    used.add(id);
    cur.items.push({ id, text: t, type, critical });
  });
  return sections.filter(s => s.items.length);
}

function templateToText(tpl) {
  return (tpl.sections || []).map(sec => `## ${sec.title}\n` + sec.items.map(it =>
    `${it.critical ? "! " : ""}${it.text}${it.type === "num" ? " [number]" : it.type === "text" ? " [text]" : ""}`).join("\n")).join("\n");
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

function auditScore(audit) {
  const tpl = auditTemplate(audit);
  const r = audit.responses || {};
  let yes = 0, no = 0, na = 0, unanswered = 0;
  const criticalFails = [];
  (tpl.sections || []).forEach(sec => sec.items.forEach(it => {
    if (it.type !== "yn") return;
    const v = r[it.id];
    if (v === "yes") yes++;
    else if (v === "no") { no++; if (it.critical) criticalFails.push({ item: it, section: sec }); }
    else if (v === "na") na++;
    else unanswered++;
  }));
  return { yes, no, na, unanswered, pct: yes + no ? Math.round(yes / (yes + no) * 100) : null, criticalFails };
}

function auditDisplayStatus(a) {
  if (a.status === "completed") return { key: "completed", label: "Completed", cls: "badge-completed" };
  if (a.status === "cancelled") return { key: "cancelled", label: "Cancelled", cls: "badge-low" };
  const overdue = a.date && a.date < localDateStr(new Date());
  if (a.status === "in-progress") return { key: "in-progress", label: overdue ? "In progress · overdue" : "In progress", cls: "badge-in-progress" };
  return overdue ? { key: "overdue", label: "Overdue", cls: "badge-open" } : { key: "scheduled", label: "Scheduled", cls: "badge-planned" };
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
    <div class="session-card-meta">${a.time ? `<span>⏱ ${escHtml(a.time)}</span>` : ""}<span>📍 ${escHtml(a.unit || "—")}</span></div>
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
    const next = audits.filter(a => a.status !== "completed" && a.status !== "cancelled" && a.date >= today).sort((a, b) => a.date.localeCompare(b.date))[0];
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
        <div class="module-card-foot">${next ? `Next: ${escHtml(auditTemplate(next).name)} · ${escHtml(next.unit || "")} · ${formatDate(next.date)}` : "Nothing scheduled"}</div>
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
      if (it.type !== "yn") return;
      const key = (tpl.name || "") + "§" + it.id;
      const m = map[key] = map[key] || { item: it, section: sec.title, template: tpl.name, yes: 0, no: 0, na: 0 };
      const v = (a.responses || {})[it.id];
      if (v === "yes") m.yes++; else if (v === "no") m.no++; else if (v === "na") m.na++;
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
      <div class="kpi-card"><div class="kpi-label">Critical item failures · 90 d</div><div class="kpi-value" style="color:${critFails ? "var(--red)" : "var(--green)"}">${critFails}</div></div>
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
          <div class="hbar-row" data-tip="${escHtml(s.item.text)} — ${s.yes} yes / ${s.no} no">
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
  if (qcScheduleFilter === "upcoming") list = list.filter(a => ["scheduled", "in-progress"].includes(a.status) && a.date >= today);
  else if (qcScheduleFilter === "overdue") list = list.filter(a => auditDisplayStatus(a).key === "overdue" || (a.status === "in-progress" && a.date < today));
  else if (qcScheduleFilter === "completed") list = list.filter(a => a.status === "completed");
  list.sort((a, b) => qcScheduleFilter === "completed" || qcScheduleFilter === "all" ? (b.date || "").localeCompare(a.date || "") : (a.date + (a.time || "")).localeCompare(b.date + (b.time || "")));
  const count = k => k === "all" ? audits.length : k === "upcoming" ? audits.filter(a => ["scheduled", "in-progress"].includes(a.status) && a.date >= today).length
    : k === "overdue" ? audits.filter(a => auditDisplayStatus(a).key === "overdue" || (a.status === "in-progress" && a.date < today)).length : audits.filter(a => a.status === "completed").length;
  return `
    <div class="tab-actions">
      <div class="seg">${filters.map(([k, l]) => `<button class="${qcScheduleFilter === k ? "active" : ""}" onclick="qcScheduleFilter='${k}'; renderCommitteeView()">${l} <span class="pill-count">${count(k)}</span></button>`).join("")}</div>
      <button class="btn-primary" onclick="openScheduleAuditModal()">+ Schedule audits</button>
    </div>
    <div class="gaps-table-wrap"><table class="gaps-table"><thead><tr><th>Date</th><th>Checklist</th><th>Unit / area</th><th>Assessor</th><th>Status</th><th>Score</th><th></th></tr></thead><tbody>
      ${list.length ? list.map(a => {
        const st = auditDisplayStatus(a), sc = auditScore(a);
        return `<tr class="clickable" onclick="openAuditModal('${escHtml(a.id)}')">
          <td style="white-space:nowrap">${formatDate(a.date)}${a.time ? `<div class="report-id">${escHtml(a.time)}</div>` : ""}</td>
          <td style="color:var(--text);font-weight:600">${escHtml(auditTemplate(a).name)}</td>
          <td>${escHtml(a.unit || "—")}</td>
          <td style="font-size:12px">${escHtml(a.assessor || "—")}</td>
          <td><span class="badge ${st.cls}">${st.label}</span></td>
          <td>${a.status === "completed" && sc.pct !== null ? `<b style="color:${pctColor(sc.pct, c.target ?? 90)}">${sc.pct}%</b>${sc.criticalFails.length ? ` <span class="crit-tag">${sc.criticalFails.length} critical</span>` : ""}` : "—"}</td>
          <td style="white-space:nowrap">${a.status === "completed" ? `<button class="btn-xs" onclick="event.stopPropagation(); openAuditModal('${escHtml(a.id)}')">View</button>` : `<button class="btn-xs primary" onclick="event.stopPropagation(); openAuditModal('${escHtml(a.id)}')">${a.status === "in-progress" ? "Continue" : "Start"}</button>`}</td>
        </tr>`;
      }).join("") : `<tr><td colspan="7" class="empty-state">No audits in this list.</td></tr>`}
    </tbody></table></div>`;
}

function qcChecklistsHtml(c) {
  const tpls = c.templates || [];
  return `
    <div class="tab-actions">
      <p class="view-sub" style="margin:0">The committee's agreed checklists. Paste your existing checklist into the editor — one item per line.</p>
      <button class="btn-primary" onclick="openTemplateModal()">+ New checklist</button>
    </div>
    ${tpls.length ? `<div class="scenario-cards">${tpls.map(t => {
      const items = t.sections.flatMap(s => s.items);
      const used = getAudits(c.id).filter(a => a.templateId === t.id).length;
      return `<div class="scenario-card">
        <div class="scenario-card-dept">${t.sections.length} section${t.sections.length !== 1 ? "s" : ""} · ${items.length} items · ${items.filter(i => i.critical).length} critical</div>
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
  const due = inRange.filter(a => a.date <= localDateStr(new Date()));
  const missed = due.filter(a => a.status !== "completed");
  const scores = completed.map(a => auditScore(a).pct).filter(p => p !== null);
  const comp = avg(scores);
  const critical = completed.flatMap(a => auditScore(a).criticalFails.map(f => ({ ...f, audit: a })));
  const units = [...new Set([...(c.units || []), ...getAudits(c.id).map(a => a.unit).filter(Boolean)])];
  const tpl = qcReport.templateId ? (c.templates || []).find(t => t.id === qcReport.templateId) : null;
  const byUnit = {};
  inRange.forEach(a => { const u = a.unit || "—"; const o = byUnit[u] = byUnit[u] || { sched: 0, done: 0, scores: [], crit: 0 };
    if (a.date <= localDateStr(new Date())) o.sched++;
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
          <div class="kpi-card"><div class="kpi-label">Critical item failures</div><div class="kpi-value" style="color:${critical.length ? "var(--red)" : "var(--green)"}">${critical.length}</div></div>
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
          <table class="readiness-table"><thead><tr><th>Item</th><th>Yes</th><th>No</th><th>N/A</th><th>Compliance</th></tr></thead><tbody>
          ${sections.map(sec => `<tr class="sec-row"><td colspan="5">${escHtml(sec)}</td></tr>` + list.filter(s => s.section === sec).map(s => `<tr>
            <td style="color:var(--text)">${s.item.critical ? '<span class="crit-tag">critical</span> ' : ""}${escHtml(s.item.text)}</td>
            <td>${s.yes}</td><td>${s.no}</td><td>${s.na}</td>
            <td><b style="color:${pctColor(s.pct, target)}">${s.pct === null ? "—" : s.pct + "%"}</b></td></tr>`).join("")).join("")}
          </tbody></table></div>`;
      }).join("")}

      <div class="readiness-section">
        <h3>Critical item failures</h3>
        <table class="readiness-table"><thead><tr><th>Date</th><th>Unit</th><th>Checklist</th><th>Item</th><th>Note</th></tr></thead><tbody>
          ${critical.length ? critical.map(f => `<tr><td>${formatDate(f.audit.date)}</td><td>${escHtml(f.audit.unit || "—")}</td><td>${escHtml(auditTemplate(f.audit).name)}</td>
            <td style="color:var(--text)">${escHtml(f.item.text)}</td><td style="font-size:12px">${escHtml((f.audit.itemNotes || {})[f.item.id] || "")}</td></tr>`).join("")
            : `<tr><td colspan="5" style="text-align:center;color:var(--green);padding:16px">✓ No critical failures in this period</td></tr>`}
        </tbody></table>
      </div>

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
            <td>${formatDate(a.date)}</td><td>${escHtml(auditTemplate(a).name)}</td><td>${escHtml(a.unit || "—")}</td><td>${escHtml(a.assessor || a.completedBy || "—")}</td>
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

function exportQcCsv() {
  const c = getCommitteeById(currentCommitteeId);
  if (!c) return;
  const rows = [["Audit ID", "Date", "Time", "Unit", "Checklist", "Assessor", "Status", "Audit score %", "Section", "Item", "Critical", "Response", "Item note"]];
  reportAudits(c).sort((a, b) => a.date.localeCompare(b.date)).forEach(a => {
    const tpl = auditTemplate(a), sc = auditScore(a);
    const base = [a.id, a.date, a.time || "", a.unit || "", tpl.name, a.assessor || a.completedBy || "", a.status, sc.pct ?? ""];
    const its = (tpl.sections || []).flatMap(sec => sec.items.map(it => [sec.title, it]));
    if (!its.length || a.status !== "completed") { rows.push([...base, "", "", "", "", ""]); return; }
    its.forEach(([sec, it]) => rows.push([...base, sec, it.text, it.critical ? "yes" : "", (a.responses || {})[it.id] ?? "", (a.itemNotes || {})[it.id] || ""]));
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
  document.getElementById("qcUnits").value = s.units.join("\n");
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
    members: lines("qcMembers"), units: lines("qcUnits"),
    description: document.getElementById("qcDesc").value.trim(),
    scheduleNote: document.getElementById("qcScheduleNote").value.trim()
  };
  if (_editingCommitteeId) {
    updateCommittee(_editingCommitteeId, data);
    showToast("Committee updated.", "success");
  } else {
    const starter = COMMITTEE_STARTERS[document.getElementById("qcStarter").value];
    const templates = starter ? starter.templates.map(t => makeTemplate(t.name, t.description, t.text)) : [];
    const c = addCommittee({ id: uid("QC"), ...data, templates, auditYears: [], createdAt: new Date().toISOString(), createdBy: loadIdentity()?.name || null });
    currentCommitteeId = c.id;
    committeeTab = templates.length ? "checklists" : "checklists";
    showToast(starter ? "Committee created with starter checklists — edit them to match yours." : "Committee created.", "success");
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
    ${s.items.map(it => `<div class="tpl-item">${it.critical ? '<span class="crit-tag">critical</span>' : ""}<span>${escHtml(it.text)}</span><span class="tpl-type">${it.type === "yn" ? "Yes / No / N/A" : it.type === "num" ? "Number" : "Text"}</span></div>`).join("")}`).join("")
    : `<p class="empty-note">Nothing to preview yet.</p>`;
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
  const units = c.units?.length ? c.units : ["General"];
  document.getElementById("schUnits").innerHTML = units.map(u => `<label class="sch-unit"><input type="checkbox" value="${escHtml(u)}" onchange="updateSchedulePreview()"> ${escHtml(u)}</label>`).join("") +
    `<label class="sch-unit sch-all"><input type="checkbox" onchange="document.querySelectorAll('#schUnits input[value]').forEach(i => i.checked = this.checked); updateSchedulePreview()"> <b>All units</b></label>`;
  const today = localDateStr(new Date());
  document.getElementById("schStart").value = today;
  document.getElementById("schEnd").value = addMonths(today, 6);
  document.getElementById("schFreq").value = "monthly";
  document.getElementById("schAssessor").value = "";
  updateSchedulePreview();
  document.getElementById("scheduleAuditModal").classList.add("open");
}

function scheduleDates() {
  const start = document.getElementById("schStart").value, end = document.getElementById("schEnd").value;
  const freq = document.getElementById("schFreq").value;
  if (!start) return [];
  if (freq === "once") return [start];
  if (!end || end < start) return [start];
  const out = [];
  for (let i = 0, d = start; d <= end && i < 120; i++) {
    out.push(d);
    d = freq === "weekly" ? addDays(start, 7 * (i + 1)) : freq === "biweekly" ? addDays(start, 14 * (i + 1)) : addMonths(start, (freq === "quarterly" ? 3 : 1) * (i + 1));
  }
  return out;
}

function updateSchedulePreview() {
  const dates = scheduleDates();
  const units = document.querySelectorAll("#schUnits input[value]:checked").length;
  document.getElementById("schEnd").disabled = document.getElementById("schFreq").value === "once";
  document.getElementById("schPreview").innerHTML = units
    ? `This will schedule <b>${dates.length * units}</b> audit${dates.length * units !== 1 ? "s" : ""}: ${units} unit${units !== 1 ? "s" : ""} × ${dates.length} date${dates.length !== 1 ? "s" : ""}${dates.length > 1 ? ` (${formatDate(dates[0])} → ${formatDate(dates[dates.length - 1])})` : dates[0] ? ` on ${formatDate(dates[0])}` : ""}.`
    : "Select at least one unit.";
}

function saveScheduledAudits() {
  const c = getCommitteeById(currentCommitteeId);
  const units = [...document.querySelectorAll("#schUnits input[value]:checked")].map(i => i.value);
  const dates = scheduleDates();
  if (!units.length || !dates.length) { showToast("Choose at least one unit and a date.", "error"); return; }
  const user = loadIdentity()?.name || null;
  const base = {
    committeeId: c.id, templateId: document.getElementById("schTemplate").value,
    time: document.getElementById("schTime").value, assessor: document.getElementById("schAssessor").value.trim(),
    status: "scheduled", responses: {}, itemNotes: {}, actions: [], createdAt: new Date().toISOString(), createdBy: user
  };
  const audits = [];
  dates.forEach(d => units.forEach(u => audits.push({ ...base, id: uid("AUD"), date: d, unit: u })));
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
    date: localDateStr(now), time: now.toTimeString().slice(0, 5), unit: c.units?.[0] || "",
    assessor: loadIdentity()?.name || "", status: "in-progress", responses: {}, itemNotes: {}, actions: [],
    createdAt: now.toISOString(), createdBy: loadIdentity()?.name || null, _new: true
  };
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
  renderAuditModal();
  document.getElementById("auditModal").classList.add("open");
}

function renderAuditModal() {
  const a = _auditDraft, c = getCommitteeById(a.committeeId);
  const locked = a.status === "completed";
  const tpl = auditTemplate(a);
  const units = [...new Set([...(c.units || []), a.unit].filter(Boolean))];
  // Carried-forward actions: still-open actions from earlier audits of this unit.
  const carried = getAudits(c.id).filter(x => x.id !== a.id && x.unit === a.unit && (x.date || "") <= (a.date || ""))
    .flatMap(x => (x.actions || []).filter(y => y.status !== "done").map(y => ({ ...y, audit: x })));
  document.getElementById("auditModalTitle").textContent = `${tpl.name}${a.unit ? " — " + a.unit : ""}`;
  const resp = (id, v) => (a.responses || {})[id] === v ? " on" : "";
  document.getElementById("auditModalBody").innerHTML = `
    ${locked ? `<div class="audit-locked">✓ Completed ${a.completedAt ? new Date(a.completedAt).toLocaleString("en-GB") : ""}${a.completedBy ? " by " + escHtml(a.completedBy) : ""}.
      <a class="link" onclick="reopenAudit()">Re-open to edit</a></div>` : ""}
    <div class="form-grid audit-head">
      <div class="form-group"><label>Date</label><input type="date" value="${escHtml(a.date)}" ${locked ? "disabled" : ""} onchange="_auditDraft.date=this.value; renderAuditModal()"></div>
      <div class="form-group"><label>Time</label><input type="time" value="${escHtml(a.time || "")}" ${locked ? "disabled" : ""} onchange="_auditDraft.time=this.value"></div>
      <div class="form-group"><label>Unit / area</label><select ${locked ? "disabled" : ""} onchange="_auditDraft.unit=this.value; renderAuditModal()">${units.map(u => `<option${u === a.unit ? " selected" : ""}>${escHtml(u)}</option>`).join("")}</select></div>
      <div class="form-group"><label>Assessor</label><input type="text" value="${escHtml(a.assessor || "")}" ${locked ? "disabled" : ""} oninput="_auditDraft.assessor=this.value"></div>
      ${!locked && !a.snapshot ? `<div class="form-group span2"><label>Checklist</label><select onchange="_auditDraft.templateId=this.value; renderAuditModal()">${(c.templates || []).map(t => `<option value="${escHtml(t.id)}"${t.id === a.templateId ? " selected" : ""}>${escHtml(t.name)}</option>`).join("")}</select></div>` : ""}
    </div>
    ${!locked ? `<div class="audit-quick"><button class="btn-xs" onclick="markAllUnanswered('na')">Mark unanswered as N/A</button></div>` : ""}
    ${(tpl.sections || []).map(sec => `
      <div class="audit-sec">
        <div class="audit-sec-title">${escHtml(sec.title)}<span class="audit-sec-score" data-sec="${escHtml(sec.id)}"></span></div>
        ${sec.items.map(it => `
          <div class="audit-item${it.critical ? " critical" : ""}" data-item="${escHtml(it.id)}">
            <div class="audit-item-text">${it.critical ? '<span class="crit-tag">critical</span> ' : ""}${escHtml(it.text)}</div>
            <div class="audit-item-ctl">
              ${it.type === "yn" ? `<div class="ynna">
                  <button class="yes${resp(it.id, "yes")}" ${locked ? "disabled" : ""} onclick="setAuditResponse('${escHtml(it.id)}','yes', this)">Yes</button>
                  <button class="no${resp(it.id, "no")}" ${locked ? "disabled" : ""} onclick="setAuditResponse('${escHtml(it.id)}','no', this)">No</button>
                  <button class="na${resp(it.id, "na")}" ${locked ? "disabled" : ""} onclick="setAuditResponse('${escHtml(it.id)}','na', this)">N/A</button></div>`
                : it.type === "num" ? `<input type="number" class="audit-num" value="${escHtml((a.responses || {})[it.id] ?? "")}" ${locked ? "disabled" : ""} oninput="_auditDraft.responses['${escHtml(it.id)}']=this.value">`
                : `<input type="text" class="audit-txt" value="${escHtml((a.responses || {})[it.id] ?? "")}" ${locked ? "disabled" : ""} oninput="_auditDraft.responses['${escHtml(it.id)}']=this.value">`}
              ${it.type === "yn" ? `<button class="btn-icon${(a.itemNotes || {})[it.id] ? " has-comment" : ""}" title="Add a note" ${locked && !(a.itemNotes || {})[it.id] ? "disabled" : ""} onclick="this.closest('.audit-item').classList.toggle('show-note')">💬</button>` : ""}
            </div>
            ${it.type === "yn" ? `<input type="text" class="audit-note" placeholder="Note / observation…" value="${escHtml((a.itemNotes || {})[it.id] || "")}" ${locked ? "disabled" : ""} oninput="_auditDraft.itemNotes['${escHtml(it.id)}']=this.value">` : ""}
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
    <div class="form-group" style="margin-top:16px"><label>Overall notes</label><textarea rows="3" ${locked ? "disabled" : ""} oninput="_auditDraft.notes=this.value">${escHtml(a.notes || "")}</textarea></div>`;
  document.getElementById("auditSaveBtn").style.display = locked ? "none" : "";
  document.getElementById("auditCompleteBtn").style.display = locked ? "none" : "";
  updateAuditLiveScore();
}

function auditActionRow(x, i, locked) {
  return `<div class="action-row">
    <input type="text" placeholder="What needs to happen…" value="${escHtml(x.text)}" ${locked ? "disabled" : ""} oninput="_auditDraft.actions[${i}].text=this.value">
    <input type="text" placeholder="Owner" value="${escHtml(x.owner || "")}" ${locked ? "disabled" : ""} oninput="_auditDraft.actions[${i}].owner=this.value">
    <input type="date" value="${escHtml(x.due || "")}" ${locked ? "disabled" : ""} onchange="_auditDraft.actions[${i}].due=this.value">
    ${locked ? `<span class="badge ${x.status === "done" ? "badge-completed" : "badge-open"}">${x.status === "done" ? "closed" : "open"}</span>` : `<button class="btn-icon danger" onclick="_auditDraft.actions.splice(${i},1); renderAuditModal()">✕</button>`}
  </div>`;
}

function setAuditResponse(itemId, v, btn) {
  _auditDraft.responses = _auditDraft.responses || {};
  _auditDraft.responses[itemId] = _auditDraft.responses[itemId] === v ? undefined : v; // click again to clear
  if (_auditDraft.responses[itemId] === undefined) delete _auditDraft.responses[itemId];
  btn.parentElement.querySelectorAll("button").forEach(b => b.classList.remove("on"));
  if (_auditDraft.responses[itemId]) btn.classList.add("on");
  if (v === "no") btn.closest(".audit-item").classList.add("show-note");
  updateAuditLiveScore();
}

function markAllUnanswered(v) {
  auditTemplate(_auditDraft).sections.forEach(s => s.items.forEach(it => {
    if (it.type === "yn" && !_auditDraft.responses[it.id]) _auditDraft.responses[it.id] = v;
  }));
  renderAuditModal();
}

function updateAuditLiveScore() {
  const a = _auditDraft, c = getCommitteeById(a.committeeId), sc = auditScore(a);
  const tpl = auditTemplate(a);
  tpl.sections.forEach(sec => {
    const el = document.querySelector(`.audit-sec-score[data-sec="${sec.id}"]`);
    if (!el) return;
    let y = 0, n = 0;
    sec.items.forEach(it => { const v = (a.responses || {})[it.id]; if (it.type === "yn") { if (v === "yes") y++; else if (v === "no") n++; } });
    el.textContent = y + n ? `${Math.round(y / (y + n) * 100)}%` : "";
  });
  document.getElementById("auditLiveScore").innerHTML = `
    <span style="color:${pctColor(sc.pct, c.target ?? 90)};font-weight:700">${sc.pct === null ? "—" : sc.pct + "%"}</span> compliance
    · ${sc.yes} yes · ${sc.no} no · ${sc.na} N/A${sc.unanswered ? ` · <b>${sc.unanswered} unanswered</b>` : ""}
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
  upsertAudit(a);
  closeModal("auditModal");
  refreshCurrentView();
  showToast(complete ? "Audit completed." : "Progress saved.", "success");
}

function deleteAuditFromModal() {
  const a = _auditDraft;
  if (a._new) { closeModal("auditModal"); return; }
  if (!confirm(`Delete this ${a.status === "completed" ? "COMPLETED " : ""}audit (${formatDate(a.date)}, ${a.unit || "—"})? This cannot be undone.`)) return;
  deleteAudit(a.id);
  closeModal("auditModal");
  refreshCurrentView();
  showToast("Audit deleted.", "success");
}
