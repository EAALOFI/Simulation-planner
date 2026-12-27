// ============================================================
//  SimTrack — Gaps registry as a formatted Excel workbook, and
//  "Update from file": upload the edited workbook to apply changes.
//
//  The workbook carries a hidden copy of every gap as it was at export.
//  On upload each cell is compared three ways (export ↔ file ↔ website):
//   • changed in the file only            → applied
//   • changed on the website since export → website kept, flagged, skipped
//   • rows removed from the file          → ignored (never deletes)
//  New rows (no Gap ID) are added. A full backup downloads first and the
//  cloud copy is read back afterwards to confirm every change landed.
// ============================================================

const GX_VERSION = 2;   // 2: Specialty column (K) for gaps on shared sessions
const GX_PRI = { stopper: "Stopper", critical: "Critical", high: "High", medium: "Medium", low: "Low" };
const GX_STATUS = { open: "Open", "in-progress": "In progress", resolved: "Resolved" };
const GX_FIELDS = ["description", "category", "priority", "status", "comment"];
const GX_FIELD_LABEL = { description: "Description", category: "Workstream", priority: "Priority", status: "Status", comment: "Comment", specialty: "Specialty" };
const GX_NO_SESSION = "(no session — service level)";
const GX_NEW_ROWS = 25;
const GX_HEADER_ROW = 7;

let _exceljsPromise = null;
function _loadExcelJS() {
  if (window.ExcelJS) return Promise.resolve(window.ExcelJS);
  if (!_exceljsPromise) {
    _exceljsPromise = new Promise((resolve, reject) => {
      const s = document.createElement("script");
      s.src = "vendor/exceljs.min.js?v=4.4.0";
      s.onload = () => resolve(window.ExcelJS);
      s.onerror = () => { _exceljsPromise = null; reject(new Error("Could not load the Excel library — check your connection.")); };
      document.head.appendChild(s);
    });
  }
  return _exceljsPromise;
}

const _gxNorm = v => String(v ?? "").replace(/\r\n/g, "\n").trim();
const _gxKey = v => _gxNorm(v).toLowerCase().replace(/\s+/g, " ");
function _gxText(v) {
  if (v === null || v === undefined) return "";
  if (typeof v === "object") {
    if (v.richText) return v.richText.map(r => r.text).join("");
    if (v.text !== undefined) return String(v.text);
    if (v.result !== undefined) return String(v.result);
    if (v instanceof Date) return v.toISOString().slice(0, 10);
  }
  return String(v);
}
const _gxSessionLabel = s => `${s.id} · ${getScenarioById(s.scenarioId)?.title || s.scenarioId} · ${formatDate(s.date)}`;
const _gxScenarioOf = g => g.scenarioId || getSessionById(g.sessionId)?.scenarioId || null;
const _gxFileBase = svc => (svc.code || svc.name).replace(/[^\w-]+/g, "_");

// Specialty of a gap, as shown in column K: "Shared" or "<code> only" on a
// shared session; on a single-service session just that service's code.
const GX_SHARED = "Shared";
const _gxSvcCode = id => { const s = getServiceById(id); return s ? (s.code || s.name) : ""; };
function _gxSpecialtyLabel(g) {
  const sess = g.sessionId ? getSessionById(g.sessionId) : null;
  if (sessionServiceIds(sess).length > 1) return g.serviceId ? `${_gxSvcCode(g.serviceId)} only` : GX_SHARED;
  const ids = gapServiceIds(g);
  return ids.length ? _gxSvcCode(ids[0]) : "";
}
// "Shared" → null; "<code> only" (or the code/name alone) → that service's id; unknown → undefined
function _gxSpecialtyId(label) {
  const k = _gxKey(label).replace(/\s+only$/, "");
  if (k === _gxKey(GX_SHARED)) return null;
  const s = getServices().find(v => _gxKey(v.code) === k || _gxKey(v.name) === k);
  return s ? s.id : undefined;
}

// ── Export ─────────────────────────────────────────────────────
async function exportServiceGapsXlsx(serviceId) {
  let ExcelJS;
  try { ExcelJS = await _loadExcelJS(); } catch (e) { showToast(e.message, "error"); return; }
  const d = serviceData(serviceId);
  const svc = d.svc;
  const who = loadIdentity()?.name || "";
  const now = new Date();

  const sessionOrder = {};
  d.sessions.slice().sort((a, b) => (a.date || "").localeCompare(b.date || "") || a.id.localeCompare(b.id))
    .forEach((s, i) => { sessionOrder[s.id] = i; });
  const scTitle = g => getScenarioById(_gxScenarioOf(g))?.title || "";
  const gaps = d.gaps.slice().sort((a, b) =>
    (sessionOrder[a.sessionId] ?? 1e6) - (sessionOrder[b.sessionId] ?? 1e6) ||
    scTitle(a).localeCompare(scTitle(b)) ||
    (PRIO_ORDER[a.priority] ?? 9) - (PRIO_ORDER[b.priority] ?? 9));

  const wb = new ExcelJS.Workbook();
  wb.creator = "SimTrack"; wb.created = now;
  wb.views = [{ activeTab: 0, firstSheet: 0, visibility: "visible" }];

  // Main sheet
  const ws = wb.addWorksheet("Gaps", {
    views: [{ state: "frozen", ySplit: GX_HEADER_ROW, showGridLines: false }],
    pageSetup: { orientation: "landscape", paperSize: 9, fitToPage: true, fitToWidth: 1, fitToHeight: 0, margins: { left: 0.4, right: 0.4, top: 0.5, bottom: 0.5, header: 0.2, footer: 0.2 } }
  });
  ws.pageSetup.printTitlesRow = `${GX_HEADER_ROW}:${GX_HEADER_ROW}`;
  ws.headerFooter.oddFooter = `&L${svc.name.replace(/&/g, "&&")} — Gaps registry&RPage &P of &N`;
  const widths = [14, 30, 22, 12, 56, 22, 11, 13, 42, 16, 18];
  widths.forEach((w, i) => { ws.getColumn(i + 1).width = w; });
  ws.getColumn(1).hidden = true;

  // Lists for the dropdowns
  const lists = wb.addWorksheet("Lists", { state: "hidden" });
  const scenarioTitles = [...new Set([...(svc.scenarioIds || []).map(id => getScenarioById(id)?.title).filter(Boolean), ...gaps.map(scTitle).filter(Boolean)])].sort();
  const sessionLabels = [GX_NO_SESSION, ...d.sessions.slice().sort((a, b) => (a.date || "").localeCompare(b.date || "")).map(_gxSessionLabel)];
  const specialtyLabels = [GX_SHARED, ...getServices().map(v => `${v.code || v.name} only`)];
  const cols = [["Workstream", WORKSTREAMS], ["Priority", Object.values(GX_PRI)], ["Status", Object.values(GX_STATUS)], ["Session", sessionLabels], ["Scenario", scenarioTitles], ["Specialty", specialtyLabels]];
  cols.forEach(([h, vals], c) => { lists.getCell(1, c + 1).value = h; vals.forEach((v, r) => { lists.getCell(r + 2, c + 1).value = v; }); });
  const listRef = c => `Lists!$${"ABCDEF"[c]}$2:$${"ABCDEF"[c]}$${Math.max(2, cols[c][1].length + 1)}`;

  // Hidden copy of every gap as exported — the basis for spotting what changed
  const snap = wb.addWorksheet("_simtrack", { state: "veryHidden" });
  snap.getCell("A1").value = JSON.stringify({ app: "SimTrack-gaps", version: GX_VERSION, serviceId, serviceName: svc.name, exportedAt: now.toISOString(), exportedBy: who, rev: (typeof _revs !== "undefined" && _revs.data) || 0 });
  snap.addRow(["id", ...GX_FIELDS, "specialty"]);
  gaps.forEach(g => snap.addRow([g.id, g.description || "", g.category || "", g.priority || "", g.status || "open", g.comment || "", _gxSpecialtyLabel(g)]));


  const TEAL = "FF0E7490", INK = "FF1F2937", MUTED = "FF6B7280", LOCKED = "FFF3F4F6", LINE = "FFE5E7EB";
  const font = (o = {}) => ({ name: "Calibri", size: 10, color: { argb: INK }, ...o });
  const fill = argb => ({ type: "pattern", pattern: "solid", fgColor: { argb } });
  const thin = { style: "thin", color: { argb: LINE } };

  ws.mergeCells("B1:K1");
  Object.assign(ws.getCell("B1"), { value: `${svc.name} — Gaps registry`, font: font({ size: 18, bold: true, color: { argb: TEAL } }) });
  ws.getRow(1).height = 30;
  ws.mergeCells("B2:K2");
  Object.assign(ws.getCell("B2"), { value: `Exported ${now.toLocaleString("en-GB", { day: "2-digit", month: "short", year: "numeric", hour: "2-digit", minute: "2-digit" })}${who ? " by " + who : ""} · SimTrack · Almather Hospital`, font: font({ color: { argb: MUTED } }) });
  ws.mergeCells("B3:K3");
  Object.assign(ws.getCell("B3"), {
    value: "How to update: change the white cells only (grey cells are locked). Pick Workstream, Priority and Status from the dropdowns. On a session shared by two services, Specialty says whose gap it is (\"Shared\" = both). Add new gaps in the rows under \"New gaps\". Then in SimTrack open the service → Gaps → ⤴ Update from file.",
    font: font({ italic: true, color: { argb: MUTED } }), alignment: { wrapText: true, vertical: "top" }
  });
  ws.getRow(3).height = 30;

  const firstData = GX_HEADER_ROW + 1;
  const lastExisting = GX_HEADER_ROW + gaps.length;
  const newMarker = lastExisting + 2;
  const lastRow = newMarker + GX_NEW_ROWS;
  const H = `$H$${firstData}:$H$${lastRow}`, G = `$G$${firstData}:$G$${lastRow}`;
  const stats = [
    ["Total gaps", `COUNTA($E$${firstData}:$E$${lastRow})`],
    ["Open", `COUNTIF(${H},"Open")`],
    ["In progress", `COUNTIF(${H},"In progress")`],
    ["Resolved", `COUNTIF(${H},"Resolved")`],
    ["Open stoppers", `COUNTIFS(${G},"Stopper",${H},"<>Resolved")`],
    ["Open critical", `COUNTIFS(${G},"Critical",${H},"<>Resolved")`],
    ["Open high", `COUNTIFS(${G},"High",${H},"<>Resolved")`]
  ];
  const statColor = ["FF0E7490", "FFDC2626", "FFD97706", "FF16A34A", "FFB91C1C", "FFDC2626", "FFD97706"];
  // stats sit in columns B..H, value row 4, label row 5
  stats.forEach(([label, f], i) => {
    const col = i + 2;
    const v = ws.getCell(4, col), l = ws.getCell(5, col);
    v.value = { formula: f }; v.font = font({ size: 16, bold: true, color: { argb: statColor[i] } });
    l.value = label; l.font = font({ size: 9, color: { argb: MUTED } });
    [v, l].forEach(c => { c.fill = fill("FFF8FAFC"); c.alignment = { horizontal: "center", vertical: "middle" }; });
  });
  ws.getRow(4).height = 26;

  const headers = ["Gap ID", "Scenario", "Session", "Date identified", "Description", "Workstream", "Priority", "Status", "Comment", "Logged by", "Specialty"];
  const hr = ws.getRow(GX_HEADER_ROW);
  headers.forEach((h, i) => {
    const c = hr.getCell(i + 1);
    c.value = h; c.font = font({ bold: true, color: { argb: "FFFFFFFF" } }); c.fill = fill(TEAL);
    c.alignment = { vertical: "middle", wrapText: true }; c.border = { bottom: { style: "medium", color: { argb: TEAL } } };
  });
  hr.height = 22;

  const setDropdown = (cell, listIdx, title) => {
    cell.dataValidation = { type: "list", allowBlank: true, formulae: [listRef(listIdx)], showErrorMessage: true, errorStyle: "stop", errorTitle: title, error: `Choose a ${title.toLowerCase()} from the list.` };
  };
  const styleRow = (row, editable, opts = {}) => {
    for (let c = 1; c <= 11; c++) {
      const cell = row.getCell(c);
      const ed = editable.includes(c);
      cell.font = font(c === 3 ? { size: 9, color: { argb: MUTED } } : {});
      cell.alignment = { vertical: "top", wrapText: c !== 7 && c !== 8 };
      cell.fill = fill(ed ? "FFFFFFFF" : LOCKED);
      cell.border = { top: opts.groupTop ? { style: "medium", color: { argb: "FF94A3B8" } } : thin, bottom: thin, left: thin, right: thin };
      cell.protection = { locked: !ed };
    }
    setDropdown(row.getCell(6), 0, "Workstream");
    setDropdown(row.getCell(7), 1, "Priority");
    setDropdown(row.getCell(8), 2, "Status");
    if (editable.includes(11)) setDropdown(row.getCell(11), 5, "Specialty");
  };

  let prevGroup = null;
  gaps.forEach((g, i) => {
    const s = g.sessionId ? getSessionById(g.sessionId) : null;
    const row = ws.getRow(firstData + i);
    row.values = [g.id, scTitle(g) || "—", s ? s.id : "—", g.date ? formatDate(g.date) : "", g.description || "", g.category || "General / Other",
      GX_PRI[g.priority] || "Medium", GX_STATUS[g.status] || "Open", g.comment || "", g.loggedBy || "", _gxSpecialtyLabel(g)];
    const group = (g.sessionId || "") + "|" + scTitle(g);
    const sharedSession = sessionServiceIds(s).length > 1;
    styleRow(row, sharedSession ? [5, 6, 7, 8, 9, 11] : [5, 6, 7, 8, 9], { groupTop: prevGroup !== null && group !== prevGroup });
    // Excel doesn't grow wrapped rows by itself — size each row to its longest cell
    const lines = Math.max(1, ...[[2, 30], [5, 56], [6, 22], [9, 42]].map(([c, w]) =>
      String(row.getCell(c).value || "").split("\n").reduce((n, part) => n + Math.max(1, Math.ceil(part.length / w)), 0)));
    row.height = 13.5 * lines + 4;
    prevGroup = group;
  });

  ws.mergeCells(`B${newMarker}:K${newMarker}`);
  const mk = ws.getCell(`B${newMarker}`);
  mk.value = "New gaps — one per row. Choose the session (or the scenario, for a gap not tied to a session), then fill in the white cells. Specialty matters only on a shared session (blank = this service only). Leave unused rows empty.";
  mk.font = font({ bold: true, color: { argb: TEAL } }); mk.fill = fill("FFECFEFF"); mk.alignment = { vertical: "middle", wrapText: true };
  ws.getRow(newMarker).height = 30;
  for (let r = newMarker + 1; r <= lastRow; r++) {
    const row = ws.getRow(r);
    styleRow(row, [2, 3, 5, 6, 7, 8, 9, 11]);
    setDropdown(row.getCell(2), 4, "Scenario");
    setDropdown(row.getCell(3), 3, "Session");
    row.getCell(3).font = font();
    row.height = 20;
  }

  // Colour follows the value, so it updates as people change the dropdowns
  const rng = `B${firstData}:K${lastRow}`;
  const priFill = { Stopper: ["FFFEE2E2", "FF991B1B"], Critical: ["FFFEE2E2", "FFDC2626"], High: ["FFFEF3C7", "FFB45309"], Medium: ["FFDBEAFE", "FF1D4ED8"], Low: ["FFF1F5F9", "FF475569"] };
  ws.addConditionalFormatting({
    ref: rng,
    rules: [{ type: "expression", formulae: [`$H${firstData}="Resolved"`], priority: 1, style: { font: { color: { argb: "FF9CA3AF" } } } }]
  });
  ws.addConditionalFormatting({
    ref: `G${firstData}:G${lastRow}`,
    rules: Object.entries(priFill).map(([k, [bg, fg]], i) => ({ type: "expression", priority: 2 + i, formulae: [`$G${firstData}="${k}"`], style: { fill: { type: "pattern", pattern: "solid", bgColor: { argb: bg } }, font: { bold: true, color: { argb: fg } } } }))
  });
  ws.addConditionalFormatting({
    ref: `H${firstData}:H${lastRow}`,
    rules: [["Open", "FFDC2626"], ["In progress", "FFD97706"], ["Resolved", "FF16A34A"]].map(([k, c], i) => ({ type: "expression", priority: 10 + i, formulae: [`$H${firstData}="${k}"`], style: { font: { bold: true, color: { argb: c } } } }))
  });

  if (gaps.length) ws.autoFilter = { from: { row: GX_HEADER_ROW, column: 2 }, to: { row: lastExisting, column: 11 } };
  await ws.protect("", { selectLockedCells: true, selectUnlockedCells: true, formatColumns: true, formatRows: true, autoFilter: true });

  const buf = await wb.xlsx.writeBuffer();
  const blob = new Blob([buf], { type: "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet" });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url; a.download = `${_gxFileBase(svc)}-gaps-${localDateStr(now)}.xlsx`;
  document.body.appendChild(a); a.click(); a.remove();
  setTimeout(() => URL.revokeObjectURL(url), 5000);
  showToast(`Excel downloaded — ${gaps.length} gaps.`, "success");
}

// ── Upload: read the workbook and work out the changes ─────────
let _gxPlan = null;

function triggerGapsUpload(serviceId) {
  _gxPlan = { serviceId };
  const input = document.getElementById("gapUpFileInput");
  input.value = "";
  input.click();
}

async function handleGapsUploadFile(input) {
  const file = input.files && input.files[0];
  input.value = "";
  if (!file || !_gxPlan) return;
  let ExcelJS;
  try { ExcelJS = await _loadExcelJS(); } catch (e) { showToast(e.message, "error"); return; }
  try {
    const wb = new ExcelJS.Workbook();
    await wb.xlsx.load(await file.arrayBuffer());
    const parsed = _gxParseWorkbook(wb);
    if (parsed.error) { alert(parsed.error); return; }
    if (parsed.meta.serviceId !== _gxPlan.serviceId) {
      const here = getServiceById(_gxPlan.serviceId)?.name || "this service";
      alert(`This file was exported from "${parsed.meta.serviceName}", not "${here}".\n\nNothing was changed. Open that service and upload it there.`);
      return;
    }
    _gxPlan = { ..._gxPlan, fileName: file.name, ...parsed };
    _gxRenderPreview();
    document.getElementById("gapUpModal").classList.add("open");
  } catch (e) {
    console.error("Gaps upload read failed:", e);
    alert("That file couldn't be read as a SimTrack gaps workbook (.xlsx).\n\nUse the file from ⬇ Excel, edited in Excel or Google Sheets and saved as .xlsx.");
  }
}

function _gxParseWorkbook(wb) {
  const snapWs = wb.getWorksheet("_simtrack");
  const ws = wb.getWorksheet("Gaps");
  if (!snapWs || !ws) return { error: "This isn't a SimTrack gaps workbook. Download a fresh one with ⬇ Excel, edit it, then upload it." };
  let meta;
  try { meta = JSON.parse(_gxText(snapWs.getCell("A1").value)); } catch (e) { meta = null; }
  if (!meta || meta.app !== "SimTrack-gaps") return { error: "This workbook is missing its SimTrack information. Download a fresh one with ⬇ Excel." };
  const snap = {};
  snapWs.eachRow((row, r) => {
    if (r < 3) return;
    const v = i => _gxNorm(_gxText(row.getCell(i).value));
    const id = v(1);
    if (id) snap[id] = { description: v(2), category: v(3), priority: v(4), status: v(5), comment: v(6), specialty: meta.version >= 2 ? v(7) : null };
  });
  let header = 0;
  ws.eachRow((row, r) => { if (!header && _gxNorm(_gxText(row.getCell(1).value)) === "Gap ID") header = r; });
  if (!header) return { error: "The Gaps sheet's header row is missing. Download a fresh workbook with ⬇ Excel." };
  const rows = [];
  for (let r = header + 1; r <= ws.rowCount; r++) {
    const row = ws.getRow(r);
    if (row.getCell(5).isMerged) continue;               // the "New gaps" banner
    const v = i => _gxNorm(_gxText(row.getCell(i).value));
    const rec = { row: r, id: v(1), scenario: v(2), session: v(3), description: v(5), workstream: v(6), priority: v(7), status: v(8), comment: v(9), specialty: v(11) };
    if (!rec.id && !rec.description) continue;           // empty row / section marker
    rows.push(rec);
  }
  return { meta, snap, rows };
}

const _gxPriKey = label => Object.keys(GX_PRI).find(k => _gxKey(GX_PRI[k]) === _gxKey(label) || k === _gxKey(label)) || null;
const _gxStatusKey = label => Object.keys(GX_STATUS).find(k => _gxKey(GX_STATUS[k]) === _gxKey(label) || k === _gxKey(label)) || null;
const _gxWorkstream = label => WORKSTREAMS.find(w => _gxKey(w) === _gxKey(label)) || null;

function _gxBuildActions() {
  const { snap, rows, serviceId } = _gxPlan;
  const updates = [], adds = [], conflicts = [], problems = [], gone = [];
  const svcGaps = getGaps().filter(g => gapInService(g, serviceId));
  const svcSessions = getSessions().filter(s => sessionServiceIds(s).includes(serviceId));
  const seenNew = new Set();

  rows.forEach(r => {
    const where = `Row ${r.row}`;
    // Validate the dropdown fields
    const category = r.workstream ? _gxWorkstream(r.workstream) : null;
    const priority = r.priority ? _gxPriKey(r.priority) : null;
    const status = r.status ? _gxStatusKey(r.status) : null;
    const bad = [];
    if (r.workstream && !category) bad.push(`unknown workstream "${r.workstream}"`);
    if (r.priority && !priority) bad.push(`unknown priority "${r.priority}"`);
    if (r.status && !status) bad.push(`unknown status "${r.status}"`);

    if (r.id) {
      const orig = snap[r.id];
      if (!orig) { problems.push({ where, text: r.description, why: "Gap ID not from this export (row copied from another file?)" }); return; }
      const cur = getGaps().find(g => g.id === r.id);
      if (!cur) { gone.push({ where, text: orig.description, why: "Deleted on the website since the export" }); return; }
      if (!r.description) bad.push("description is empty");
      if (bad.length) { problems.push({ where, text: r.description || orig.description, why: bad.join("; ") }); return; }
      const fileVals = { description: r.description, category: category || orig.category, priority: priority || orig.priority, status: status || orig.status, comment: r.comment };
      const changes = {};
      GX_FIELDS.forEach(f => {
        const o = _gxNorm(orig[f]), n = _gxNorm(fileVals[f]), w = _gxNorm(cur[f] ?? (f === "status" ? "open" : ""));
        if (n === o) return;                  // not edited in the file
        if (w === n) return;                  // website already has this value
        if (w !== o) { conflicts.push({ where, text: cur.description, field: f, website: w, file: n }); return; }
        changes[f] = { from: o, to: n };
      });
      // Specialty (shared sessions only; files from before version 2 have none)
      if (orig.specialty !== null && orig.specialty !== undefined) {
        const o = _gxNorm(orig.specialty), n = _gxNorm(r.specialty), w = _gxSpecialtyLabel(cur);
        if (n && n !== o && w !== n) {
          const sess = cur.sessionId ? getSessionById(cur.sessionId) : null;
          const ids = sessionServiceIds(sess);
          const to = _gxSpecialtyId(n);
          if (w !== o) conflicts.push({ where, text: cur.description, field: "specialty", website: w, file: n });
          else if (ids.length < 2) problems.push({ where, text: cur.description, why: "Specialty can only be changed on a session shared by several services" });
          else if (to === undefined || (to && !ids.includes(to))) problems.push({ where, text: cur.description, why: `unknown specialty "${n}" — choose Shared or one of this session's services` });
          else changes.specialty = { from: o, to: n, serviceId: to };
        }
      }
      if (Object.keys(changes).length) updates.push({ id: r.id, text: cur.description, changes });
      return;
    }

    // New gap
    if (bad.length) { problems.push({ where, text: r.description, why: bad.join("; ") }); return; }
    let session = null, scenarioId = null;
    if (r.session && r.session !== GX_NO_SESSION) {
      const sid = r.session.split(" · ")[0].trim();
      session = svcSessions.find(s => s.id === sid) || null;
      if (!session) { problems.push({ where, text: r.description, why: `session "${r.session}" not found in this service` }); return; }
      scenarioId = session.scenarioId;
    } else if (r.scenario) {
      const sc = getAllScenarios().find(s => _gxKey(s.title) === _gxKey(r.scenario));
      if (!sc) { problems.push({ where, text: r.description, why: `scenario "${r.scenario}" not found` }); return; }
      scenarioId = sc.id;
    }
    const k = _gxKey(r.description) + "|" + (scenarioId || "");
    const dup = svcGaps.some(g => _gxKey(g.description) === _gxKey(r.description) && (_gxScenarioOf(g) || "") === (scenarioId || ""));
    if (dup || seenNew.has(k)) { problems.push({ where, text: r.description, why: "Already logged — skipped" }); return; }
    seenNew.add(k);
    // Specialty on a shared session: "Shared" → no tag; blank → this service
    let newSvc = serviceId;
    if (session && sessionServiceIds(session).length > 1 && r.specialty) {
      const to = _gxSpecialtyId(r.specialty);
      if (to === undefined || (to && !sessionServiceIds(session).includes(to))) { problems.push({ where, text: r.description, why: `unknown specialty "${r.specialty}"` }); return; }
      newSvc = to;
    }
    adds.push({ serviceId: newSvc,
      where, description: r.description, category: category || "General / Other", priority: priority || "medium", status: status || "open",
      comment: r.comment, sessionId: session ? session.id : null, scenarioId, date: session ? session.date : localDateStr(new Date()),
      defaults: [!category && "workstream", !priority && "priority", !status && "status"].filter(Boolean)
    });
  });
  return { updates, adds, conflicts, problems, gone };
}

function _gxShow(f, v) {
  if (!v) return "—";
  if (f === "priority") return GX_PRI[v] || v;
  if (f === "status") return GX_STATUS[v] || v;
  return v;
}

function _gxRenderPreview() {
  const a = _gxBuildActions();
  _gxPlan.actions = a;
  const nFields = a.updates.reduce((n, u) => n + Object.keys(u.changes).length, 0);
  const meta = _gxPlan.meta;
  const exported = meta.exportedAt ? new Date(meta.exportedAt).toLocaleString("en-GB", { day: "2-digit", month: "short", hour: "2-digit", minute: "2-digit" }) : "?";
  document.getElementById("gapUpTitle").textContent = `Update gaps from file — ${meta.serviceName}`;
  const skipped = a.conflicts.length + a.problems.length + a.gone.length;
  document.getElementById("gapUpSummary").innerHTML = `
    <p class="form-hint" style="margin-top:0">${escHtml(_gxPlan.fileName)} · exported ${escHtml(exported)}${meta.exportedBy ? " by " + escHtml(meta.exportedBy) : ""}</p>
    <div class="import-stats">
      <div><b>${a.updates.length}</b><span>gaps updated (${nFields} change${nFields === 1 ? "" : "s"})</span></div>
      <div><b>${a.adds.length}</b><span>new gaps added</span></div>
      ${skipped ? `<div class="import-err"><b>${skipped}</b><span>not applied — see below</span></div>` : ""}
    </div>
    <p class="form-hint">Nothing is deleted. Gaps removed from the file stay on the website. A full backup is downloaded before anything is saved.</p>`;

  const chg = a.updates.map(u => Object.entries(u.changes).map(([f, c], i) => `<tr>
      <td>${i === 0 ? escHtml(u.text) : ""}</td><td>${GX_FIELD_LABEL[f]}</td>
      <td><span class="gx-old">${escHtml(_gxShow(f, c.from))}</span> → <span class="gx-new">${escHtml(_gxShow(f, c.to))}</span></td></tr>`).join("")).join("");
  const add = a.adds.map(g => `<tr>
      <td>${escHtml(g.description)}${g.comment ? `<div class="form-hint">${escHtml(g.comment)}</div>` : ""}</td>
      <td>${escHtml(g.sessionId || (g.scenarioId ? getScenarioById(g.scenarioId)?.title || "" : "Service level"))}</td>
      <td>${escHtml(g.category)}</td><td><span class="import-pri p-${g.priority}">${GX_PRI[g.priority]}</span></td><td>${GX_STATUS[g.status]}</td>
      <td>${g.defaults.length ? `<span class="form-hint">default ${g.defaults.join(", ")}</span>` : ""}</td></tr>`).join("");
  const skip = [
    ...a.conflicts.map(c => `<tr><td>${escHtml(c.text)}</td><td>${GX_FIELD_LABEL[c.field]}</td><td>Changed on the website since the export — website kept: <b>${escHtml(_gxShow(c.field, c.website))}</b>; file had: ${escHtml(_gxShow(c.field, c.file))}</td></tr>`),
    ...[...a.gone, ...a.problems].map(p => `<tr><td>${escHtml(p.text || "")}</td><td>${escHtml(p.where)}</td><td>${escHtml(p.why)}</td></tr>`)
  ].join("");
  document.getElementById("gapUpList").innerHTML =
    (chg ? `<div class="import-session"><div class="import-session-title">Changes</div><table class="import-gaps"><tbody>${chg}</tbody></table></div>` : "") +
    (add ? `<div class="import-session"><div class="import-session-title">New gaps</div><table class="import-gaps"><tbody>${add}</tbody></table></div>` : "") +
    (skip ? `<div class="import-session has-err"><div class="import-session-title">Not applied</div><table class="import-gaps"><tbody>${skip}</tbody></table></div>` : "") +
    (!chg && !add ? `<div class="empty-state">No changes found in this file.</div>` : "");
  document.getElementById("gapUpConfirmBtn").disabled = !(a.updates.length + a.adds.length);
}

async function confirmGapsUpload() {
  const btn = document.getElementById("gapUpConfirmBtn");
  btn.disabled = true;
  try {
    if (_db) {
      const snap = await _db.collection("simtrack").doc("data").get();
      const cloudRev = snap.exists ? (snap.data().rev || 0) : 0;
      if (cloudRev !== (_revs.data || 0)) {
        alert("SimTrack was updated by someone else since you opened this page.\n\nNothing was changed. Reload the page, then upload the file again.");
        btn.disabled = false; return;
      }
    }
    downloadBackup();

    const a = _gxBuildActions();   // recompute against the current data
    const who = loadIdentity()?.name || null;
    const expect = [];             // [gapId, field, value]
    a.updates.forEach(u => {
      const upd = {};
      Object.entries(u.changes).forEach(([f, c]) => {
        if (f === "specialty") { upd.serviceId = c.serviceId; expect.push([u.id, "serviceId", c.serviceId || ""]); }
        else { upd[f] = c.to; expect.push([u.id, f, c.to]); }
      });
      upd.updatedAt = new Date().toISOString();
      updateGap(u.id, upd);
    });
    a.adds.forEach(g => {
      const gap = addGap({
        description: g.description, category: g.category, priority: g.priority, status: g.status, comment: g.comment || "",
        sessionId: g.sessionId, scenarioId: g.scenarioId, serviceId: g.serviceId, date: g.date, loggedBy: who
      });
      expect.push([gap.id, "description", g.description]);
    });

    closeModal("gapUpModal");
    refreshCurrentView();
    showToast("Saving changes…", "");

    const deadline = Date.now() + 20000;
    while (_pendingSaves() && Date.now() < deadline) await new Promise(r => setTimeout(r, 250));
    if (_saveConflict) return;
    if (_db) {
      const doc = await _db.collection("simtrack").doc("data").get();
      const byId = new Map(((doc.exists ? doc.data().gaps : []) || []).map(g => [g.id, g]));
      const missing = expect.filter(([id, f, v]) => _gxNorm(byId.get(id)?.[f]) !== _gxNorm(v));
      if (missing.length || _pendingSaves()) {
        alert(`Update NOT fully confirmed in the cloud (${missing.length} change(s) missing).\n\nKeep this page open and check your connection. Your backup file was downloaded before the update.`);
        return;
      }
    }
    showToast(`Saved and verified: ${a.updates.length} gaps updated, ${a.adds.length} added.`, "success");
  } catch (e) {
    console.error("Gaps upload failed:", e);
    alert("The update stopped because of an error: " + (e && e.message ? e.message : e) + "\n\nYour backup file was downloaded before any change.");
  }
}
