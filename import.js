// ============================================================
//  SimTrack — Import completed sessions and their gaps
//  Reads a "SimTrack-import" JSON file, shows a preview, downloads a full
//  backup, then ADDS sessions and gaps through the normal data functions.
//  Nothing existing is replaced or deleted:
//   • a session for the same scenario on the same date is updated in place
//     (blank fields filled, marked completed) instead of duplicated;
//   • a gap whose description already exists for that scenario in that
//     programme is skipped.
//  After saving it re-reads the cloud copy and confirms every record landed.
// ============================================================

let _importPlan = null;

const IMPORT_GAP_STATUS = { open: "open", "in-progress": "in-progress", "in progress": "in-progress", interim: "in-progress", resolved: "resolved" };
const IMPORT_PRIORITIES = ["stopper", "critical", "high", "medium", "low"];

function triggerImport() {
  const input = document.getElementById("sessImportFileInput");
  input.value = "";
  input.click();
}

function handleImportFile(input) {
  const file = input.files && input.files[0];
  if (!file) return;
  input.value = ""; // so choosing the same file again still opens the preview
  const reader = new FileReader();
  reader.onload = () => {
    let obj;
    try { obj = JSON.parse(reader.result); } catch (e) { showToast("That file isn't valid JSON.", "error"); return; }
    if (!obj || obj.app !== "SimTrack-import" || !Array.isArray(obj.sessions)) {
      showToast("That file isn't a SimTrack import file.", "error"); return;
    }
    _importPlan = { file: obj, serviceId: _importGuessService(obj.service) };
    _renderImportPreview();
    document.getElementById("sessImportModal").classList.add("open");
  };
  reader.readAsText(file);
}

function _importNorm(s) { return String(s || "").trim().toLowerCase().replace(/\s+/g, " "); }

function _importGuessService(svc) {
  if (!svc) return "";
  const list = getServices();
  const code = _importNorm(svc.code), name = _importNorm(svc.name);
  const hit = list.find(s => code && _importNorm(s.code) === code)
    || list.find(s => name && _importNorm(s.name) === name)
    || list.find(s => code && _importNorm(s.name).includes(code));
  return hit ? hit.id : "";
}

// Works out what will happen to each session and gap, without changing anything.
function _buildImportActions(serviceId) {
  const obj = _importPlan.file;
  const sessions = getSessions();
  const gaps = getGaps();
  const pendingIds = [];
  return obj.sessions.map(src => {
    const sc = getScenarioById(src.scenarioId);
    const errors = [];
    if (!sc) errors.push(`Unknown scenario "${src.scenarioId}"`);
    if (!/^\d{4}-\d{2}-\d{2}$/.test(src.date || "")) errors.push("Missing or invalid date");
    const existing = sc ? sessions.find(s => s.scenarioId === src.scenarioId && s.date === src.date) : null;
    let id = existing ? existing.id : null;
    if (!existing && sc) {
      id = generateSessionId(src.scenarioId, [...sessions, ...pendingIds.map(x => ({ scenarioId: x.scenarioId }))]);
      pendingIds.push({ scenarioId: src.scenarioId });
    }
    const svcForGaps = existing ? (existing.serviceId || serviceId || null) : (serviceId || null);
    const known = new Set(gaps.filter(g => {
      if (g.sessionId === id) return true;
      const s = g.sessionId ? getSessionById(g.sessionId) : null;
      const scId = g.scenarioId || (s && s.scenarioId);
      return scId === src.scenarioId && gapInService(g, svcForGaps);
    }).map(g => _importNorm(g.description)));
    const seen = new Set();
    const gapRows = (src.gaps || []).map(g => {
      const d = _importNorm(g.description);
      const priority = IMPORT_PRIORITIES.includes(_importNorm(g.priority)) ? _importNorm(g.priority) : "medium";
      const status = IMPORT_GAP_STATUS[_importNorm(g.status) || "open"] || "open";
      const workstream = WORKSTREAMS.includes(g.workstream) ? g.workstream : "General / Other";
      // Optional specialty for a gap on a shared session (code or name).
      const specialtyId = g.service ? _importGuessService(typeof g.service === "string" ? { code: g.service, name: g.service } : g.service) : "";
      let action = "add";
      if (!d) action = "invalid";
      else if (known.has(d) || seen.has(d)) action = "skip";
      seen.add(d);
      return { ...g, priority, status, workstream, specialtyId, action };
    });
    // Optional other services this session also counts for (shared session).
    const sharedIds = (src.sharedWith || []).map(x => _importGuessService(typeof x === "string" ? { code: x, name: x } : x)).filter(Boolean);
    return { src, sc, existing, id, errors, gapRows, sharedIds };
  });
}

function _renderImportPreview() {
  const sel = document.getElementById("sessImportService");
  sel.innerHTML = `<option value="">Hospital-wide simulation programme</option>` +
    getServices().map(s => `<option value="${escHtml(s.id)}">${escHtml(s.name)}</option>`).join("");
  sel.value = _importPlan.serviceId || "";
  _refreshImportPreview();
}

function onImportServiceChange() {
  _importPlan.serviceId = document.getElementById("sessImportService").value;
  _refreshImportPreview();
}

function _refreshImportPreview() {
  const actions = _buildImportActions(_importPlan.serviceId);
  _importPlan.actions = actions;
  const nNew = actions.filter(a => !a.errors.length && !a.existing).length;
  const nUpd = actions.filter(a => !a.errors.length && a.existing).length;
  const nErr = actions.filter(a => a.errors.length).length;
  const gAdd = actions.reduce((n, a) => n + (a.errors.length ? 0 : a.gapRows.filter(g => g.action === "add").length), 0);
  const gSkip = actions.reduce((n, a) => n + a.gapRows.filter(g => g.action === "skip").length, 0);
  const svc = getServiceById(_importPlan.serviceId);
  document.getElementById("sessImportTitle").textContent = _importPlan.file.title || "Import sessions";
  document.getElementById("sessImportSummary").innerHTML = `
    <div class="import-stats">
      <div><b>${nNew}</b><span>new sessions</span></div>
      <div><b>${nUpd}</b><span>existing sessions updated</span></div>
      <div><b>${gAdd}</b><span>gaps to add</span></div>
      <div><b>${gSkip}</b><span>gaps already logged (skipped)</span></div>
      ${nErr ? `<div class="import-err"><b>${nErr}</b><span>sessions with errors (not imported)</span></div>` : ""}
    </div>
    ${!svc && (_importPlan.file.service) ? `<p class="import-warn">No service matched "${escHtml(_importPlan.file.service.name || _importPlan.file.service.code)}". Choose the service above, or the sessions will go to the hospital-wide programme.</p>` : ""}
    <p class="form-hint">Nothing is deleted or replaced. A full backup is downloaded before anything is saved.</p>`;
  const PRI = { stopper: "Stopper", critical: "Critical", high: "High", medium: "Medium", low: "Low" };
  const ST = { open: "Open", "in-progress": "In progress", resolved: "Resolved" };
  document.getElementById("sessImportList").innerHTML = actions.map(a => `
    <div class="import-session${a.errors.length ? " has-err" : ""}">
      <div class="import-session-head">
        <div>
          <div class="import-session-title">${escHtml(a.sc ? a.sc.title : a.src.scenarioId)}</div>
          <div class="import-session-meta">${escHtml(formatDate(a.src.date))}${a.src.time ? " · " + escHtml(a.src.time) : ""}${a.src.leader ? " · " + escHtml(a.src.leader) : ""}${a.src.location ? " · " + escHtml(a.src.location) : ""}</div>
          ${(() => { const lead = a.existing ? a.existing.serviceId : _importPlan.serviceId; const ids = [...new Set([lead, ...(a.existing?.sharedServiceIds || []), ...a.sharedIds].filter(Boolean))]; return ids.length > 1 ? `<div class="import-session-meta">⇄ Shared session: ${ids.map(id => escHtml(getServiceById(id)?.name || id)).join(" + ")}</div>` : ""; })()}
        </div>
        <span class="import-tag ${a.errors.length ? "err" : a.existing ? "upd" : "new"}">${a.errors.length ? escHtml(a.errors.join("; ")) : a.existing ? "Update " + escHtml(a.existing.id) : "New · " + escHtml(a.id)}</span>
      </div>
      <table class="import-gaps"><tbody>
        ${a.gapRows.map(g => `<tr class="${g.action !== "add" ? "skip" : ""}">
          <td>${escHtml(g.description)}${g.comment ? `<div class="form-hint">${escHtml(g.comment)}</div>` : ""}</td>
          <td>${escHtml(g.workstream)}${g.specialtyId ? `<div class="form-hint">${escHtml(getServiceById(g.specialtyId)?.code || getServiceById(g.specialtyId)?.name || "")} only</div>` : (a.sharedIds.length || (a.existing?.sharedServiceIds || []).length) ? `<div class="form-hint">Shared</div>` : ""}</td>
          <td><span class="import-pri p-${g.priority}">${PRI[g.priority]}</span></td>
          <td>${ST[g.status]}</td>
          <td>${g.action === "add" ? "Add" : g.action === "skip" ? "Already logged" : "Invalid"}</td>
        </tr>`).join("")}
      </tbody></table>
    </div>`).join("");
  document.getElementById("sessImportConfirmBtn").disabled = !(nNew + nUpd);
}

async function confirmImport() {
  const btn = document.getElementById("sessImportConfirmBtn");
  btn.disabled = true;
  try {
    // 1. Refuse to import onto stale data.
    if (_db) {
      const snap = await _db.collection("simtrack").doc("data").get();
      const cloudRev = snap.exists ? (snap.data().rev || 0) : 0;
      if (cloudRev !== (_revs.data || 0)) {
        alert("SimTrack was updated by someone else since you opened this page.\n\nNothing was imported. Reload the page, then run the import again.");
        btn.disabled = false; return;
      }
    }
    // 2. Full backup first.
    downloadBackup();

    // 3. Add / update through the normal data functions.
    const who = loadIdentity()?.name || null;
    const now = new Date().toISOString();
    const actions = _buildImportActions(_importPlan.serviceId);
    const expectSessions = [], expectGaps = [];
    actions.filter(a => !a.errors.length).forEach(a => {
      const src = a.src;
      const toAdd = a.gapRows.filter(g => g.action === "add");
      const capturedAdd = toAdd.map(g => ({ description: g.description.trim(), category: g.workstream, priority: g.priority }));
      let sessionId = a.id;
      if (a.existing) {
        const ex = a.existing;
        updateSession(ex.id, {
          status: "completed",
          time: ex.time && ex.time !== "09:00" ? ex.time : (src.time || ex.time || ""),
          leader: ex.leader || src.leader || "",
          participants: ex.participants || src.participants || "",
          location: ex.location || src.location || "",
          serviceId: ex.serviceId || _importPlan.serviceId || null,
          sharedServiceIds: [...new Set([...(ex.sharedServiceIds || []), ...a.sharedIds])].filter(id => id !== (ex.serviceId || _importPlan.serviceId)),
          capturedGaps: [...(ex.capturedGaps || []), ...capturedAdd],
          updatedAt: now
        });
      } else {
        addSession({
          id: sessionId, scenarioId: src.scenarioId, date: src.date, time: src.time || "",
          leader: src.leader || "", participants: src.participants || "", location: src.location || "",
          status: src.status === "planned" ? "planned" : "completed",
          serviceId: _importPlan.serviceId || null,
          sharedServiceIds: _importPlan.serviceId ? a.sharedIds.filter(id => id !== _importPlan.serviceId) : [],
          capturedGaps: capturedAdd, plannedGaps: [],
          createdAt: now, updatedAt: now, loggedBy: who, importedFrom: _importPlan.file.title || "import"
        });
      }
      expectSessions.push(sessionId);
      toAdd.forEach(g => {
        const gap = addGap({
          sessionId, description: g.description.trim(), category: g.workstream, priority: g.priority,
          ...(g.specialtyId ? { serviceId: g.specialtyId } : {}),
          date: src.date, status: g.status, loggedBy: who, comment: g.comment || ""
        });
        expectGaps.push(gap.id);
      });
    });

    closeModal("sessImportModal");
    refreshCurrentView();
    showToast("Saving import…", "");

    // 4. Wait for the cloud save, then read it back and check every record.
    const deadline = Date.now() + 20000;
    while (_pendingSaves() && Date.now() < deadline) await new Promise(r => setTimeout(r, 250));
    if (_saveConflict) return; // the conflict handler has already explained and reloaded
    if (_db) {
      const doc = await _db.collection("simtrack").doc("data").get();
      const d = doc.exists ? doc.data() : { sessions: [], gaps: [] };
      const sIds = new Set((d.sessions || []).map(s => s.id)), gIds = new Set((d.gaps || []).map(g => g.id));
      const missS = expectSessions.filter(id => !sIds.has(id)), missG = expectGaps.filter(id => !gIds.has(id));
      if (missS.length || missG.length || _pendingSaves()) {
        alert(`Import NOT fully confirmed in the cloud (${missS.length} sessions, ${missG.length} gaps missing).\n\nKeep this page open, check your connection and do not close the tab. Your backup file was downloaded before the import.`);
        return;
      }
    }
    showToast(`Import saved and verified: ${expectSessions.length} sessions, ${expectGaps.length} gaps.`, "success");
  } catch (e) {
    console.error("Import failed:", e);
    alert("The import stopped because of an error: " + (e && e.message ? e.message : e) + "\n\nYour backup file was downloaded before any change.");
  }
}
