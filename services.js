// ============================================================
//  SimTrack — Service Commissioning
//  One workspace per new service (e.g. OB/GYN & L&D, NICU):
//  a dedicated scenario set, sessions & carried-forward gaps scoped to the
//  service, and a dedicated readiness report for leadership.
// ============================================================

let serviceTab = "overview";
let _editingServiceId = null;

const SERVICE_STATUS = {
  planning:  { label: "Planning",            cls: "svc-st-planning" },
  testing:   { label: "Simulation testing",  cls: "svc-st-testing" },
  ready:     { label: "Ready for go-live",   cls: "svc-st-ready" },
  live:      { label: "Live",                cls: "svc-st-live" },
  "on-hold": { label: "On hold",             cls: "svc-st-hold" }
};

const OPEN = g => g.status !== "resolved";
const PRIO_ORDER = { stopper: 0, critical: 1, high: 2, medium: 3, low: 4 };

// ── Sidebar (services + committees) ───────────────────────────
function renderModuleNav() {
  if (!window._navGroupsInit && typeof openNavGroupFor === "function") { window._navGroupsInit = true; openNavGroupFor(currentView); }
  const sv = document.getElementById("navServices");
  if (sv) sv.innerHTML = getServices().map(s => `
    <button class="nav-item nav-sub${currentView === "service" && currentServiceId === s.id ? " active" : ""}" data-view="service" data-id="${escHtml(s.id)}" onclick="showView('service','${escHtml(s.id)}')" title="${escHtml(s.name)}">
      <span class="nav-icon nav-dot" style="color:${serviceVerdict(s.id).color}">●</span><span class="nav-label">${escHtml(s.name)}</span>
    </button>`).join("");
  const qc = document.getElementById("navCommittees");
  if (qc) qc.innerHTML = getCommittees().map(c => `
    <button class="nav-item nav-sub${currentView === "committee" && currentCommitteeId === c.id ? " active" : ""}" data-view="committee" data-id="${escHtml(c.id)}" onclick="showView('committee','${escHtml(c.id)}')" title="${escHtml(c.name)}">
      <span class="nav-icon nav-dot" style="color:var(--purple)">●</span><span class="nav-label">${escHtml(c.name)}</span>
    </button>`).join("");
  // Programme filter on All Sessions
  const pf = document.getElementById("programmeFilter");
  if (pf) {
    const keep = pf.value;
    pf.innerHTML = `<option value="">All Programmes</option><option value="general">Hospital-wide</option>` +
      getServices().map(s => `<option value="${escHtml(s.id)}">${escHtml(s.name)}</option>`).join("");
    pf.value = [...pf.options].some(o => o.value === keep) ? keep : "";
  }
}

// Other commissioned services whose scenario set also includes this scenario.
function scenarioOverlaps(scenarioId, exceptServiceId = null) {
  return getServices().filter(sv => sv.id !== exceptServiceId && (sv.scenarioIds || []).includes(scenarioId));
}
function overlapChips(scenarioId, exceptServiceId = null) {
  const o = scenarioOverlaps(scenarioId, exceptServiceId);
  return o.length ? `<span class="overlap-tag" title="This scenario is also in the ${escHtml(o.map(x => x.name).join(", "))} scenario set">⇄ Overlaps with ${o.map(x => escHtml(x.code || x.name)).join(", ")}</span>` : "";
}

// Library card tag: which services use the scenario; highlighted when shared.
const SVC_TAG_LABEL = { obgyn: "OB/GYN", nicu: "NICU" };
function plannedServiceTag(sc) {
  const t = (sc && sc.services) || [];
  if (!t.length) return "";
  const names = t.map(x => SVC_TAG_LABEL[x] || x).join(" · ");
  return t.length > 1
    ? `<span class="overlap-tag" title="Planned for more than one service">⇄ ${escHtml(names)}</span>`
    : `<span class="svc-use-tag" title="Planned service">${escHtml(names)}</span>`;
}
function serviceUseTag(scenarioId) {
  const o = scenarioOverlaps(scenarioId);
  if (!o.length) return plannedServiceTag(getAllScenarios().find(s => s.id === scenarioId));
  const names = o.map(x => escHtml(x.code || x.name)).join(" · ");
  return o.length > 1 ? `<span class="overlap-tag" title="Shared by ${o.length} services">⇄ ${names}</span>`
    : `<span class="svc-use-tag">${names}</span>`;
}

// ── Metrics ───────────────────────────────────────────────────
function serviceData(serviceId) {
  const svc = getServiceById(serviceId);
  const sessions = getSessions().filter(s => sessionServiceIds(s).includes(serviceId));
  const gaps = getGaps().filter(g => gapInService(g, serviceId));
  const scenarioIds = svc ? (svc.scenarioIds || []) : [];
  const scenarioOf = g => g.scenarioId || getSessionById(g.sessionId)?.scenarioId || null;

  const rows = scenarioIds.map(id => {
    const sc = getScenarioById(id) || { id, title: id, department: "—" };
    const scSessions = sessions.filter(s => s.scenarioId === id);
    const completed = scSessions.filter(s => s.status === "completed");
    const scGaps = gaps.filter(g => scenarioOf(g) === id);
    const open = scGaps.filter(OPEN);
    const openMajor = open.filter(g => ["stopper", "critical", "high"].includes(g.priority));
    const lastRun = completed.map(s => s.date).sort().pop() || null;
    const nextPlanned = scSessions.filter(s => s.status === "planned" && s.date >= localDateStr(new Date())).map(s => s.date).sort()[0] || null;
    let status;
    if (completed.length === 0) status = { key: "not-run", label: "Not yet run", cls: "badge-planned" };
    else if (openMajor.length) status = { key: "action", label: "Action needed", cls: "badge-open" };
    else if (open.length) status = { key: "minor", label: "Validated — minor items open", cls: "badge-in-progress" };
    else status = { key: "validated", label: "Validated ✓", cls: "badge-completed" };
    return { sc, scSessions, completed, scGaps, open, openMajor, lastRun, nextPlanned, status };
  });

  const open = gaps.filter(OPEN);
  const resolved = gaps.filter(g => g.status === "resolved");
  return {
    svc, sessions, gaps, rows, open, resolved,
    completed: sessions.filter(s => s.status === "completed"),
    planned: sessions.filter(s => s.status === "planned"),
    openStoppers: open.filter(g => g.priority === "stopper"),
    openMajor: open.filter(g => ["critical", "high"].includes(g.priority)),
    scenariosRun: rows.filter(r => r.completed.length > 0).length,
    scenariosValidated: rows.filter(r => r.status.key === "validated" || r.status.key === "minor").length,
    resolutionPct: gaps.length ? Math.round(resolved.length / gaps.length * 100) : null,
    coveragePct: rows.length ? Math.round(rows.filter(r => r.completed.length > 0).length / rows.length * 100) : 0
  };
}

// The readiness verdict that heads the leadership report.
function serviceVerdict(serviceId) {
  const d = serviceData(serviceId);
  const reasons = [];
  if (!d.rows.length) {
    return { key: "not-ready", label: "Not ready", color: "var(--text3)", reasons: ["No scenarios have been assigned to this service yet."] };
  }
  const notRun = d.rows.filter(r => r.completed.length === 0);
  if (notRun.length) reasons.push(`${notRun.length} of ${d.rows.length} required scenario${d.rows.length > 1 ? "s" : ""} ${notRun.length === 1 ? "has" : "have"} not yet been run.`);
  if (d.openStoppers.length) reasons.push(`${d.openStoppers.length} open stopper gap${d.openStoppers.length > 1 ? "s" : ""} must be closed before go-live.`);
  if (notRun.length || d.openStoppers.length) return { key: "not-ready", label: "Not ready", color: "var(--red)", reasons };
  if (d.openMajor.length) {
    reasons.push(`All scenarios run and no stoppers open, but ${d.openMajor.length} critical/high gap${d.openMajor.length > 1 ? "s remain" : " remains"} open.`);
    return { key: "conditional", label: "Conditionally ready", color: "var(--amber)", reasons };
  }
  reasons.push(`All ${d.rows.length} scenarios validated through simulation with no open stopper, critical or high gaps.`);
  if (d.open.length) reasons.push(`${d.open.length} medium/low item${d.open.length > 1 ? "s" : ""} remain on the improvement log.`);
  return { key: "ready", label: "Ready for go-live", color: "var(--green)", reasons };
}

// ── Overview of all services ──────────────────────────────────
function renderServicesOverview() {
  renderModuleNav();
  const el = document.getElementById("servicesOverview");
  const services = getServices();
  if (!services.length) {
    el.innerHTML = `
      <div class="module-empty">
        <i class="ti ti-rocket"></i>
        <h3>No services in commissioning yet</h3>
        <p>Create a workspace for each new service (for example OB/GYN &amp; L&amp;D, or NICU). Each one gets its own
        scenario set, sessions, carried-forward gaps and a dedicated readiness report for leadership.</p>
        <button class="btn-primary" onclick="openServiceModal()">+ New Service</button>
      </div>`;
    return;
  }
  el.innerHTML = `<div class="module-cards">${services.map(s => {
    const d = serviceData(s.id), v = serviceVerdict(s.id);
    const st = SERVICE_STATUS[s.status] || SERVICE_STATUS.planning;
    const days = s.targetDate ? Math.round((new Date(s.targetDate + "T00:00:00") - new Date(localDateStr(new Date()) + "T00:00:00")) / 86400000) : null;
    return `
      <div class="module-card" onclick="showView('service','${escHtml(s.id)}')">
        <div class="module-card-top">
          <span class="svc-status ${st.cls}">${st.label}</span>
          ${s.code ? `<span class="svc-chip">${escHtml(s.code)}</span>` : ""}
        </div>
        <div class="module-card-title">${escHtml(s.name)}</div>
        <div class="module-card-sub">${s.targetDate ? `Go-live ${formatDate(s.targetDate)}${days !== null ? ` · ${days >= 0 ? days + " days to go" : Math.abs(days) + " days ago"}` : ""}` : "No go-live date set"}</div>
        <div class="verdict-strip" style="--vc:${v.color}"><span class="verdict-dot"></span>${v.label}</div>
        <div class="module-card-stats">
          <div><b>${d.scenariosValidated}/${d.rows.length}</b><span>scenarios validated</span></div>
          <div><b>${d.completed.length}</b><span>sessions run</span></div>
          <div><b style="color:${d.open.length ? "var(--red)" : "var(--green)"}">${d.open.length}</b><span>open gaps</span></div>
          <div><b style="color:${d.openStoppers.length ? "var(--red)" : "inherit"}">${d.openStoppers.length}</b><span>stoppers</span></div>
        </div>
        <div class="progress"><div class="progress-bar" style="width:${d.coveragePct}%"></div></div>
        <div class="module-card-foot">${d.coveragePct}% scenario coverage${d.resolutionPct !== null ? ` · ${d.resolutionPct}% gaps resolved` : ""}</div>
      </div>`;
  }).join("")}</div>`;
}

// ── Single service workspace ──────────────────────────────────
function setServiceTab(tab) { serviceTab = tab; renderServiceView(); }

function renderServiceView() {
  renderModuleNav();
  const el = document.getElementById("serviceView");
  const svc = getServiceById(currentServiceId);
  if (!svc) { el.innerHTML = `<div class="empty-state">Service not found.</div>`; return; }
  const st = SERVICE_STATUS[svc.status] || SERVICE_STATUS.planning;
  const tabs = [
    ["overview", "Overview", "ti-layout-dashboard"],
    ["scenarios", "Scenarios", "ti-list-check"],
    ["sessions", "Sessions", "ti-calendar-event"],
    ["gaps", "Gaps", "ti-alert-triangle"],
    ["report", "Readiness Report", "ti-file-certificate"]
  ];
  el.innerHTML = `
    <div class="view-header">
      <div>
        <div class="crumb"><a onclick="showView('services')">Service Commissioning</a> ›</div>
        <h1 class="view-title">${escHtml(svc.name)}</h1>
        <p class="view-sub"><span class="svc-status ${st.cls}">${st.label}</span>
          ${svc.lead ? ` · Lead: ${escHtml(svc.lead)}` : ""}${svc.targetDate ? ` · Target go-live ${formatDate(svc.targetDate)}` : ""}</p>
      </div>
      <div class="header-actions">
        <button class="btn-ghost" onclick="openServiceModal('${escHtml(svc.id)}')">✎ Edit service</button>
        <button class="btn-primary" onclick="openNewSessionModal('', '${escHtml(svc.id)}')">+ Schedule Session</button>
      </div>
    </div>
    <div class="tabbar">${tabs.map(([k, l, i]) => `<button class="tab${serviceTab === k ? " active" : ""}" onclick="setServiceTab('${k}')"><i class="ti ${i}"></i> ${l}</button>`).join("")}</div>
    <div id="serviceTabBody"></div>`;
  const body = document.getElementById("serviceTabBody");
  if (serviceTab === "overview") body.innerHTML = svcOverviewHtml(svc);
  else if (serviceTab === "scenarios") body.innerHTML = svcScenariosHtml(svc);
  else if (serviceTab === "sessions") body.innerHTML = svcSessionsHtml(svc);
  else if (serviceTab === "gaps") { body.innerHTML = svcGapsHtml(svc); setGapScope(svc.id); renderGapsRegistry(); }
  else body.innerHTML = svcReportHtml(svc);
}

function svcOverviewHtml(svc) {
  const d = serviceData(svc.id), v = serviceVerdict(svc.id);
  const today = localDateStr(new Date());
  const upcoming = d.sessions.filter(s => s.status === "planned" && s.date >= today).sort((a, b) => (a.date + a.time).localeCompare(b.date + b.time)).slice(0, 5);
  return `
    <div class="verdict-banner" style="--vc:${v.color}">
      <div class="verdict-label">Readiness verdict</div>
      <div class="verdict-value">${v.label}</div>
      <ul>${v.reasons.map(r => `<li>${escHtml(r)}</li>`).join("")}</ul>
    </div>
    <div class="readiness-kpis" style="margin:18px 0">
      <div class="kpi-card"><div class="kpi-label">Scenarios validated</div><div class="kpi-value">${d.scenariosValidated} / ${d.rows.length}</div><div class="kpi-sub">${d.coveragePct}% run at least once</div></div>
      <div class="kpi-card"><div class="kpi-label">Sessions completed</div><div class="kpi-value" style="color:var(--green)">${d.completed.length}</div><div class="kpi-sub">${d.planned.length} planned</div></div>
      <div class="kpi-card"><div class="kpi-label">Gaps identified</div><div class="kpi-value">${d.gaps.length}</div><div class="kpi-sub">${d.resolutionPct !== null ? d.resolutionPct + "% resolved" : "none yet"}</div></div>
      <div class="kpi-card"><div class="kpi-label">Open gaps</div><div class="kpi-value" style="color:var(--red)">${d.open.length}</div><div class="kpi-sub">${d.openMajor.length} critical/high</div></div>
      <div class="kpi-card"><div class="kpi-label">Open stoppers</div><div class="kpi-value" style="color:${d.openStoppers.length ? "var(--red)" : "var(--green)"}">${d.openStoppers.length}</div><div class="kpi-sub">must be 0 for go-live</div></div>
    </div>
    <div class="two-col">
      <div class="readiness-section">
        <h3>Scenario validation</h3>
        ${d.rows.length ? `<table class="readiness-table"><thead><tr><th>Scenario</th><th>Runs</th><th>Open gaps</th><th>Status</th></tr></thead><tbody>
          ${d.rows.map(r => `<tr><td style="color:var(--text);font-weight:600">${escHtml(r.sc.title)}</td><td>${r.completed.length}</td><td>${r.open.length}</td><td><span class="badge ${r.status.cls}">${r.status.label}</span></td></tr>`).join("")}
        </tbody></table>` : `<p class="empty-note">No scenarios yet. <a class="link" onclick="setServiceTab('scenarios')">Build the scenario set →</a></p>`}
      </div>
      <div class="readiness-section">
        <h3>Upcoming sessions</h3>
        ${upcoming.length ? upcoming.map(s => `<div class="mini-row" onclick="openDetailModal('${escHtml(s.id)}')">
            <span class="mini-date">${formatDate(s.date)}${s.time ? " · " + s.time : ""}</span>
            <span>${escHtml(getScenarioById(s.scenarioId)?.title || s.scenarioId)}</span></div>`).join("")
          : `<p class="empty-note">Nothing scheduled.</p>`}
        ${svc.description ? `<h3 style="margin-top:20px">Scope</h3><p class="scope-text">${escHtml(svc.description)}</p>` : ""}
      </div>
    </div>`;
}

function svcScenariosHtml(svc) {
  const d = serviceData(svc.id);
  return `
    <div class="tab-actions">
      <p class="view-sub" style="margin:0">The scenario set that must be validated before this service goes live.</p>
      <div style="display:flex;gap:8px">
        <button class="btn-ghost" onclick="openAddScenarioModal(false, '${escHtml(svc.id)}')">+ Write new scenario</button>
        <button class="btn-primary" onclick="openSvcScenarioPick()">+ Add from library</button>
      </div>
    </div>
    ${d.rows.length ? `<div class="scenario-cards">${d.rows.map(r => `
      <div class="scenario-card">
        <div class="scenario-card-dept">${escHtml(r.sc.department || "—")}</div>
        ${overlapChips(r.sc.id, svc.id)}
        <div class="scenario-card-title">${escHtml(r.sc.title)}</div>
        <div class="scenario-card-desc">${escHtml(r.sc.goal || "")}</div>
        <div class="scenario-card-meta">
          <span><span class="badge ${r.status.cls}">${r.status.label}</span></span>
          <span>◎ ${r.completed.length} run${r.completed.length !== 1 ? "s" : ""}${r.lastRun ? " · last " + formatDate(r.lastRun) : ""}</span>
          <span>${r.open.length} open / ${r.scGaps.length} gaps</span>
          ${r.nextPlanned ? `<span>Next: ${formatDate(r.nextPlanned)}</span>` : ""}
        </div>
        <div class="scenario-card-actions">
          <button class="btn-secondary" onclick="openScenarioViewer('${escHtml(r.sc.id)}')">📋 View</button>
          <button class="btn-primary" onclick="openNewSessionModalForScenario('${escHtml(r.sc.id)}', '${escHtml(svc.id)}')">+ Schedule</button>
          <button class="btn-ghost danger-ghost" title="Remove from this service" onclick="removeSvcScenario('${escHtml(r.sc.id)}')">Remove</button>
        </div>
      </div>`).join("")}</div>`
      : `<div class="module-empty"><i class="ti ti-list-check"></i><h3>No scenarios yet</h3><p>Pick existing scenarios from the library or write new ones specific to this service.</p></div>`}`;
}

function svcSessionsHtml(svc) {
  const d = serviceData(svc.id);
  const list = d.sessions.slice().sort((a, b) => (b.date || "").localeCompare(a.date || ""));
  return `
    <div class="tab-actions">
      <p class="view-sub" style="margin:0">${list.length} session${list.length !== 1 ? "s" : ""}. Gaps captured here carry forward to the next run of the same scenario in this service.</p>
      <button class="btn-primary" onclick="openNewSessionModal('', '${escHtml(svc.id)}')">+ Schedule Session</button>
    </div>
    <div class="sessions-list">${list.length ? list.map(s => {
      const sc = getScenarioById(s.scenarioId);
      const n = getGaps().filter(g => g.sessionId === s.id).length;
      return `<div class="session-row" onclick="openDetailModal('${escHtml(s.id)}')">
        <div class="session-row-id">${escHtml(s.id)}</div>
        <div><div class="session-row-title">${escHtml(sc?.title || s.scenarioId)}</div><div class="session-row-meta">${n} gap${n !== 1 ? "s" : ""} captured</div></div>
        <div class="session-row-meta">${formatDate(s.date)} ${s.time ? "at " + s.time : ""}</div>
        <div class="session-row-leader">${escHtml(s.leader || "—")}</div>
        <div><span class="badge badge-${s.status || "planned"}">${s.status || "planned"}</span></div>
        <div style="display:flex;gap:6px">
          <button class="btn-icon" onclick="event.stopPropagation(); openEditSessionModal('${escHtml(s.id)}')" title="Edit">✎</button>
          <button class="btn-icon danger" onclick="event.stopPropagation(); confirmDeleteSession('${escHtml(s.id)}')" title="Delete">✕</button>
        </div></div>`;
    }).join("") : `<div class="empty-state">No sessions yet for this service.</div>`}</div>`;
}

// The service's Gaps tab is the full registry, scoped to this service.
function svcGapsHtml(svc) {
  return `
    <div id="svcGapsRoot">
      <div class="tab-actions">
        <p class="view-sub" style="margin:0">Gaps captured in this service's sessions, plus any logged against it directly.</p>
        <div style="display:flex;gap:8px">
          <button class="btn-ghost" onclick="exportServiceGapsXlsx('${escHtml(svc.id)}')" title="Formatted workbook your team can edit and upload back">⬇ Excel</button>
          <button class="btn-ghost" onclick="triggerGapsUpload('${escHtml(svc.id)}')" title="Apply changes from an edited Excel file (preview first; nothing is deleted)">⤴ Update from file</button>
          <button class="btn-ghost" onclick="exportServiceGapsCsv('${escHtml(svc.id)}')" style="font-size:12px">⬇ CSV</button>
          <button class="btn-primary" onclick="openAddGapModal('${escHtml(svc.id)}')">+ Add Gap</button>
        </div>
      </div>
      <div class="gaps-summary js-gaps-summary"></div>
      <div class="js-gaps-dash"></div>
      <div class="js-gap-filterbar"></div>
      <div class="gaps-table-wrap"><table class="gaps-table"><thead><tr>
        <th>Description</th><th>Workstream</th><th>Source</th><th>Priority</th><th>Status</th><th>Actions</th>
      </tr></thead><tbody class="js-gaps-tbody"></tbody></table></div>
    </div>`;
}

// ── Dedicated readiness report (printable) ────────────────────
function svcReportHtml(svc) {
  const d = serviceData(svc.id), v = serviceVerdict(svc.id);
  const now = new Date().toLocaleString("en-GB");
  const openSorted = d.open.slice().sort((a, b) => (PRIO_ORDER[a.priority] ?? 9) - (PRIO_ORDER[b.priority] ?? 9));
  const scTitle = g => getScenarioById(g.scenarioId || getSessionById(g.sessionId)?.scenarioId)?.title || "—";
  const byWs = {};
  d.gaps.forEach(g => {
    const k = g.category || "General / Other";
    byWs[k] = byWs[k] || { total: 0, open: 0, stopper: 0 };
    byWs[k].total++; if (OPEN(g)) byWs[k].open++; if (OPEN(g) && g.priority === "stopper") byWs[k].stopper++;
  });
  const wsRows = Object.entries(byWs).sort((a, b) => b[1].open - a[1].open || b[1].total - a[1].total);
  const signatories = ["Simulation Programme Lead", "Service Lead / Head of Department", "Nursing Director",
    ...(/nicu|neonat|newborn/i.test(`${svc.name} ${svc.code || ""}`) ? ["NICU Medical Director", "NICU Nurse Manager"] : []),
    "Quality & Patient Safety", "Medical Director"];

  return `
    <div class="tab-actions no-print">
      <p class="view-sub" style="margin:0">A self-contained report for leadership. Export to PDF from the print dialog.</p>
      <div style="display:flex;gap:8px">
        <button class="btn-ghost" onclick="exportServiceGapsXlsx('${escHtml(svc.id)}')">⬇ Gaps (Excel)</button>
        <button class="btn-ghost" onclick="exportServiceGapsCsv('${escHtml(svc.id)}')">⬇ Gaps (CSV)</button>
        <button class="btn-secondary" onclick="window.print()">⬇ Export Report</button>
      </div>
    </div>
    <div class="readiness-content svc-report">
      <div class="print-report-header print-only">
        <img src="AMH logo.jpg" alt="Almather Hospital" class="print-logo" />
        <div class="print-report-title">Service Readiness Report — ${escHtml(svc.name)}</div>
        <div class="print-report-sub">Almather Hospital (AMH) · Service Commissioning through Simulation</div>
        <div class="print-report-date">Generated ${now}${svc.targetDate ? ` · Target go-live ${formatDate(svc.targetDate)}` : ""}</div>
      </div>

      <div class="verdict-banner" style="--vc:${v.color}">
        <div class="verdict-label">Readiness verdict</div>
        <div class="verdict-value">${v.label}</div>
        <ul>${v.reasons.map(r => `<li>${escHtml(r)}</li>`).join("")}</ul>
      </div>

      <div class="readiness-section">
        <h3>Summary</h3>
        <div class="readiness-kpis">
          <div class="kpi-card"><div class="kpi-label">Scenarios validated</div><div class="kpi-value">${d.scenariosValidated} / ${d.rows.length}</div></div>
          <div class="kpi-card"><div class="kpi-label">Scenario coverage</div><div class="kpi-value">${d.coveragePct}%</div></div>
          <div class="kpi-card"><div class="kpi-label">Sessions completed</div><div class="kpi-value" style="color:var(--green)">${d.completed.length}</div></div>
          <div class="kpi-card"><div class="kpi-label">Gaps identified</div><div class="kpi-value">${d.gaps.length}</div></div>
          <div class="kpi-card"><div class="kpi-label">Gaps resolved</div><div class="kpi-value" style="color:var(--green)">${d.resolved.length}</div><div class="kpi-sub">${d.resolutionPct !== null ? d.resolutionPct + "%" : "—"}</div></div>
          <div class="kpi-card"><div class="kpi-label">Open stoppers</div><div class="kpi-value" style="color:${d.openStoppers.length ? "var(--red)" : "var(--green)"}">${d.openStoppers.length}</div></div>
        </div>
        <p class="report-text">
          ${escHtml(svc.name)} has been tested through <strong>${d.completed.length} completed simulation session${d.completed.length !== 1 ? "s" : ""}</strong>
          covering <strong>${d.scenariosRun} of ${d.rows.length} required scenario${d.rows.length !== 1 ? "s" : ""}</strong>.
          These sessions identified <strong>${d.gaps.length} operational gap${d.gaps.length !== 1 ? "s" : ""}</strong>, of which
          <strong>${d.resolved.length}</strong> ${d.resolved.length === 1 ? "has" : "have"} been resolved and <strong>${d.open.length}</strong> remain${d.open.length === 1 ? "s" : ""} open.
          ${svc.description ? `<br><br><b>Scope:</b> ${escHtml(svc.description)}` : ""}
        </p>
      </div>

      <div class="readiness-section">
        <h3>Scenario validation matrix</h3>
        <table class="readiness-table">
          <thead><tr><th>Scenario</th><th>Department</th><th>Completed runs</th><th>Last run</th><th>Gaps found</th><th>Open</th><th>Status</th></tr></thead>
          <tbody>${d.rows.length ? d.rows.map(r => `<tr>
            <td style="color:var(--text);font-weight:600">${escHtml(r.sc.title)}</td>
            <td>${escHtml(r.sc.department || "—")}</td>
            <td>${r.completed.length}</td>
            <td>${r.lastRun ? formatDate(r.lastRun) : "—"}</td>
            <td>${r.scGaps.length}</td>
            <td>${r.open.length}${r.openMajor.length ? ` <span style="color:var(--red)">(${r.openMajor.length} major)</span>` : ""}</td>
            <td><span class="badge ${r.status.cls}">${r.status.label}</span></td></tr>`).join("")
            : `<tr><td colspan="7" class="empty-state">No scenarios assigned.</td></tr>`}</tbody>
        </table>
      </div>

      <div class="readiness-section">
        <h3>Outstanding gaps requiring action</h3>
        <table class="readiness-table">
          <thead><tr><th>Priority</th><th>Gap</th><th>Workstream</th><th>Scenario</th><th>Status</th><th>Update</th></tr></thead>
          <tbody>${openSorted.length ? openSorted.map(g => `<tr>
            <td><span class="badge badge-${escHtml(g.priority)}">${escHtml(g.priority)}</span></td>
            <td style="color:var(--text)">${escHtml(g.description)}</td>
            <td>${escHtml(g.category || "—")}</td>
            <td>${escHtml(scTitle(g))}</td>
            <td><span class="badge badge-${escHtml(g.status)}">${escHtml(g.status)}</span></td>
            <td style="font-size:12px">${escHtml(g.comment || "")}</td></tr>`).join("")
            : `<tr><td colspan="6" style="text-align:center;color:var(--green);padding:20px">✓ No outstanding gaps</td></tr>`}</tbody>
        </table>
      </div>

      ${wsRows.length ? `<div class="readiness-section">
        <h3>Gaps by workstream</h3>
        <table class="readiness-table"><thead><tr><th>Workstream</th><th>Identified</th><th>Resolved</th><th>Open</th><th>Open stoppers</th></tr></thead>
        <tbody>${wsRows.map(([k, w]) => `<tr><td style="color:var(--text)">${escHtml(k)}</td><td>${w.total}</td><td>${w.total - w.open}</td><td>${w.open}</td><td>${w.stopper || "—"}</td></tr>`).join("")}</tbody></table>
      </div>` : ""}

      <div class="readiness-section">
        <h3>Gaps closed — evidence of improvement</h3>
        <table class="readiness-table">
          <thead><tr><th>Gap</th><th>Workstream</th><th>Priority</th><th>Identified</th><th>Resolution</th></tr></thead>
          <tbody>${d.resolved.length ? d.resolved.map(g => `<tr>
            <td style="color:var(--text)">${escHtml(g.description)}<div class="report-id">${escHtml(g.id)}${g.sessionId ? " · " + escHtml(g.sessionId) : ""}</div></td>
            <td>${escHtml(g.category || "—")}</td>
            <td><span class="badge badge-${escHtml(g.priority)}">${escHtml(g.priority)}</span></td>
            <td>${formatDate(g.date)}</td>
            <td style="font-size:12px">${escHtml(g.comment || "—")}</td></tr>`).join("")
            : `<tr><td colspan="5" class="empty-state">No gaps closed yet.</td></tr>`}</tbody>
        </table>
      </div>

      <div class="readiness-section">
        <h3>Simulation session log</h3>
        <table class="readiness-table">
          <thead><tr><th>Session</th><th>Scenario</th><th>Date</th><th>Leader</th><th>Participants</th><th>Status</th><th>Gaps</th></tr></thead>
          <tbody>${d.sessions.length ? d.sessions.slice().sort((a, b) => (a.date || "").localeCompare(b.date || "")).map(s => `<tr>
            <td style="font-family:var(--font-mono);font-size:11px">${escHtml(s.id)}</td>
            <td>${escHtml(getScenarioById(s.scenarioId)?.title || s.scenarioId)}</td>
            <td>${formatDate(s.date)}</td>
            <td>${escHtml(s.leader || "—")}</td>
            <td style="font-size:12px">${escHtml(s.participants || "—")}</td>
            <td><span class="badge badge-${escHtml(s.status)}">${escHtml(s.status)}</span></td>
            <td>${getGaps().filter(g => g.sessionId === s.id).length}</td></tr>`).join("")
            : `<tr><td colspan="7" class="empty-state">No sessions logged.</td></tr>`}</tbody>
        </table>
      </div>

      <div class="readiness-section signoff">
        <h3>Readiness sign-off</h3>
        <p class="report-text">By signing, the undersigned confirm that the simulation evidence above has been reviewed and that the readiness verdict is accepted${v.key !== "ready" ? ", subject to closure of the outstanding items listed" : ""}.</p>
        <table class="signoff-table"><thead><tr><th>Role</th><th>Name</th><th>Signature</th><th>Date</th></tr></thead>
          <tbody>${signatories.map(r => `<tr><td>${r}</td><td></td><td></td><td></td></tr>`).join("")}</tbody></table>
        <p class="report-foot">Report generated ${now} · SimTrack</p>
      </div>
    </div>`;
}

function exportServiceGapsCsv(serviceId) {
  const d = serviceData(serviceId);
  const rows = [["Gap ID", "Description", "Workstream", "Priority", "Status", "Scenario", "Session", "Date identified", "Logged by", "Comment"]];
  d.gaps.forEach(g => rows.push([g.id, g.description, g.category, g.priority, g.status,
    getScenarioById(g.scenarioId || getSessionById(g.sessionId)?.scenarioId)?.title || "", g.sessionId || "", g.date || "", g.loggedBy || "", g.comment || ""]));
  downloadCsv(`${(d.svc.code || d.svc.name).replace(/[^\w-]+/g, "_")}-gaps-${localDateStr(new Date())}.csv`, rows);
}

function downloadCsv(filename, rows) {
  const csv = rows.map(r => r.map(v => {
    const s = v === null || v === undefined ? "" : String(v);
    return /[",\n\r]/.test(s) ? `"${s.replace(/"/g, '""')}"` : s;
  }).join(",")).join("\r\n");
  const blob = new Blob(["﻿" + csv], { type: "text/csv;charset=utf-8" }); // BOM so Excel reads Arabic/UTF-8
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url; a.download = filename;
  document.body.appendChild(a); a.click(); a.remove();
  URL.revokeObjectURL(url);
}

// ── Service create / edit ─────────────────────────────────────
function openServiceModal(id = null) {
  _editingServiceId = id;
  const s = id ? getServiceById(id) : null;
  document.getElementById("serviceModalTitle").textContent = s ? "Edit Service" : "New Service";
  document.getElementById("svcName").value = s?.name || "";
  document.getElementById("svcCode").value = s?.code || "";
  document.getElementById("svcTarget").value = s?.targetDate || "";
  document.getElementById("svcLead").value = s?.lead || "";
  document.getElementById("svcStatus").value = s?.status || "planning";
  document.getElementById("svcDesc").value = s?.description || "";
  document.getElementById("svcDeleteBtn").style.display = s ? "" : "none";
  const others = getServices().filter(x => x.id !== id);
  document.getElementById("svcMergeWrap").style.display = s ? "" : "none";
  document.getElementById("svcMergeInto").innerHTML = `<option value="">Hospital-wide programme</option>` +
    others.map(x => `<option value="${escHtml(x.id)}">${escHtml(x.name)}</option>`).join("");
  document.getElementById("svcSuggestWrap").style.display = s ? "none" : "";
  document.getElementById("svcName").oninput = () => { renderSvcNameList(); if (!_editingServiceId) renderSvcSuggestions(); };
  document.getElementById("svcName").onfocus = () => { document.getElementById("svcNameCombo").classList.remove("open"); };
  document.getElementById("svcNameCombo").classList.remove("open");
  renderSvcSuggestions();
  document.getElementById("serviceModal").classList.add("open");
  document.getElementById("svcName").focus();
}

// Service name picker. A native <datalist> only lists options that match the
// text already typed, so on Edit (name filled in) it showed nothing. This list
// always shows every common service; typing highlights matches.
const COMMON_SERVICES = [
  "Obstetrics, Gynaecology & Labour and Delivery",
  "Neonatal Intensive Care Unit (NICU)",
  "Pediatric Inpatient Services",
  "Cardiac Catheterisation Lab",
  "Dialysis Unit"
];
function renderSvcNameList() {
  const q = _norm(document.getElementById("svcName").value);
  const taken = new Set(getServices().filter(x => x.id !== _editingServiceId).map(x => _norm(x.name)));
  const opts = COMMON_SERVICES.filter(n => !taken.has(_norm(n)));
  document.getElementById("svcNameList").innerHTML = `<div class="combo-head">Common services</div>` + opts.map(n =>
    `<button type="button" class="${q && _norm(n).includes(q) ? "match" : ""}" onmousedown="event.preventDefault()" onclick="pickSvcName(${escHtml(JSON.stringify(n))})">${escHtml(n)}</button>`).join("");
}
function toggleSvcNameList() {
  const box = document.getElementById("svcNameCombo");
  renderSvcNameList();
  box.classList.toggle("open");
}
function pickSvcName(name) {
  const inp = document.getElementById("svcName");
  inp.value = name;
  document.getElementById("svcNameCombo").classList.remove("open");
  if (!_editingServiceId) renderSvcSuggestions();
}
document.addEventListener("click", e => {
  const box = document.getElementById("svcNameCombo");
  if (box && !box.contains(e.target)) box.classList.remove("open");
});

// Suggest library scenarios that look relevant to the service name.
// [service-name rule, scenario text rule, service tag]. Scenarios that carry
// an explicit services list (policy-reviewed packs) are matched by tag.
const SVC_KEYWORDS = [
  [/\bob\b|ob\/|gyn|labou?r|deliver|l&d|matern|obstet|women/i, /labor.{0,5}delivery|l&d|obstet|matern|gyn|antenatal|postnatal/i, "obgyn"],
  [/nicu|neonat|newborn/i, /neonat|nicu|newborn/i, "nicu"],
  [/c.?section|caesar|cesar/i, /labor.{0,5}delivery|operating room|obstet/i, "obgyn"],
  [/p(a)?ediatric|picu|child/i, /p(a)?ediatric|picu/i],
  [/\bor\b|operating|surg/i, /operating room|surg/i],
  [/\bicu\b|critical/i, /\bicu\b|intensive/i],
  [/cath|cardiac|stemi/i, /stemi|cardiac|cath/i]
];
function renderSvcSuggestions() {
  const el = document.getElementById("svcSuggestList");
  if (_editingServiceId) { el.innerHTML = ""; return; }
  const name = document.getElementById("svcName").value;
  const rules = SVC_KEYWORDS.filter(([n]) => n.test(name));
  const matches = rules.length ? getAllScenarios().filter(sc => rules.some(([, r, tag]) =>
    tag && Array.isArray(sc.services) ? sc.services.includes(tag) : r.test(`${sc.title} ${sc.department}`))) : [];
  el.innerHTML = matches.length
    ? matches.map(sc => `<label class="svc-suggest"><input type="checkbox" value="${escHtml(sc.id)}"${sc.priority === "wave2" ? "" : " checked"}> <span>${escHtml(sc.title)}${sc.priority === "wave2" ? ' <em class="svc-wave">second wave</em>' : ""} ${overlapChips(sc.id)}<small>${escHtml(sc.department || "")}</small></span></label>`).join("")
    : `<p class="empty-note">${name ? "No obviously matching scenarios — add them from the Scenarios tab after saving." : "Type a service name to see matching scenarios."}</p>`;
}

function saveServiceForm() {
  const name = document.getElementById("svcName").value.trim();
  if (!name) { showToast("Please enter a service name.", "error"); return; }
  const data = {
    name,
    code: document.getElementById("svcCode").value.trim(),
    targetDate: document.getElementById("svcTarget").value,
    lead: document.getElementById("svcLead").value.trim(),
    status: document.getElementById("svcStatus").value,
    description: document.getElementById("svcDesc").value.trim()
  };
  if (_editingServiceId) {
    updateService(_editingServiceId, data);
    showToast("Service updated.", "success");
  } else {
    const user = loadIdentity();
    const scenarioIds = [...document.querySelectorAll("#svcSuggestList input:checked")].map(i => i.value);
    const svc = addService({ id: uid("SVC"), ...data, scenarioIds, createdAt: new Date().toISOString(), createdBy: user?.name || null });
    currentServiceId = svc.id;
    serviceTab = scenarioIds.length ? "overview" : "scenarios";
    showToast("Service created.", "success");
  }
  closeModal("serviceModal");
  renderModuleNav();
  showView("service", _editingServiceId || currentServiceId);
}

function confirmDeleteService() {
  const s = getServiceById(_editingServiceId);
  if (!s) return;
  const n = getSessions().filter(x => x.serviceId === s.id).length;
  const ng = getGaps().filter(g => g.serviceId === s.id).length;
  const into = document.getElementById("svcMergeInto")?.value || "";
  const target = into ? getServiceById(into) : null;
  const dest = target ? `move into "${target.name}"` : "move back to the hospital-wide programme";
  if (!confirm(`Delete the service workspace "${s.name}"?\n\nNothing is lost: its ${n} session(s), their gaps and ${ng} other gap(s) ${dest}.${target ? " Its scenarios are added to that service's set." : ""}`)) return;
  // Re-home sessions/gaps so nothing points at a missing service.
  getSessions().filter(x => x.serviceId === s.id).forEach(x => updateSession(x.id, { serviceId: into || null }));
  getSessions().filter(x => (x.sharedServiceIds || []).includes(s.id)).forEach(x => {
    const rest = (x.sharedServiceIds || []).filter(id => id !== s.id && id !== x.serviceId);
    if (into && into !== x.serviceId && !rest.includes(into)) rest.push(into);
    updateSession(x.id, { sharedServiceIds: rest });
  });
  getGaps().filter(g => g.serviceId === s.id).forEach(g => updateGap(g.id, { serviceId: into || null }));
  if (target) updateService(target.id, { scenarioIds: [...new Set([...(target.scenarioIds || []), ...(s.scenarioIds || [])])] });
  deleteService(s.id);
  closeModal("serviceModal");
  renderModuleNav();
  showView("services");
  showToast("Service deleted.", "success");
}

// ── Scenario set management ───────────────────────────────────
function openSvcScenarioPick() {
  document.getElementById("svcPickSearch").value = "";
  renderSvcScenarioPick();
  document.getElementById("svcScenarioPickModal").classList.add("open");
}

function renderSvcScenarioPick() {
  const svc = getServiceById(currentServiceId);
  const have = new Set(svc?.scenarioIds || []);
  const q = document.getElementById("svcPickSearch").value.toLowerCase();
  const checked = new Set([...document.querySelectorAll("#svcPickList input:checked")].map(i => i.value));
  const list = getAllScenarios().filter(sc => !have.has(sc.id))
    .filter(sc => !q || `${sc.title} ${sc.department} ${sc.goal || ""}`.toLowerCase().includes(q));
  document.getElementById("svcPickList").innerHTML = list.length ? list.map(sc => `
    <label class="svc-suggest"><input type="checkbox" value="${escHtml(sc.id)}"${checked.has(sc.id) ? " checked" : ""}>
      <span>${escHtml(sc.title)} ${overlapChips(sc.id, svc?.id)}<small>${escHtml(sc.department || "")}</small></span></label>`).join("")
    : `<p class="empty-note">No more scenarios match.</p>`;
}

function saveSvcScenarioPick() {
  const svc = getServiceById(currentServiceId);
  const ids = [...document.querySelectorAll("#svcPickList input:checked")].map(i => i.value);
  if (!svc || !ids.length) { closeModal("svcScenarioPickModal"); return; }
  updateService(svc.id, { scenarioIds: [...new Set([...(svc.scenarioIds || []), ...ids])] });
  closeModal("svcScenarioPickModal");
  renderServiceView();
  showToast(`${ids.length} scenario${ids.length > 1 ? "s" : ""} added.`, "success");
}

function removeSvcScenario(scenarioId) {
  const svc = getServiceById(currentServiceId);
  if (!svc) return;
  if (!confirm("Remove this scenario from the service's required set? Its sessions and gaps are kept.")) return;
  updateService(svc.id, { scenarioIds: (svc.scenarioIds || []).filter(id => id !== scenarioId) });
  renderServiceView();
}
