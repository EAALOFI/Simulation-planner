// SimTrack weekly update: for each commissioned service, a WhatsApp status image
// and the gaps Excel workbook, both from the live data.
//
//   node tools/weekly-update/weekly.js <out-dir> <service code> [<service code> ...]
//   e.g. node tools/weekly-update/weekly.js /tmp/weekly OB/GYN NICU
//
// READ-ONLY: live data is fetched with plain GETs from Firestore. The app runs
// locally against a fake Firebase (fakefb.js) seeded with that copy, so nothing
// it does can reach the live database. The Excel file is made by the app's own
// "Excel" button, so the team can edit it and it can be uploaded back with
// "⤴ Update from file" on the service's Gaps tab (three-way checked there).
const { chromium } = require('playwright');
const http = require('http'), https = require('https'), fs = require('fs'), path = require('path');

const ROOT = path.resolve(__dirname, '../..');
const DOCS = 'https://firestore.googleapis.com/v1/projects/simtrack-amh/databases/(default)/documents/simtrack/';
const KEY = 'AIzaSyDCdQ-elTfBY6ivIRh00Hwt_4-aXrOyUEQ'; // public web key, same as in index.html
const PORT = 3191;

const [OUT, ...CODES] = process.argv.slice(2);
if (!OUT || !CODES.length) { console.error('usage: weekly.js <out-dir> <service code>...'); process.exit(2); }
fs.mkdirSync(OUT, { recursive: true });

const get = url => new Promise((res, rej) => https.get(url, r => { let b = ''; r.on('data', c => b += c); r.on('end', () => r.statusCode === 200 ? res(JSON.parse(b)) : rej(new Error(url + ' → ' + r.statusCode))); }).on('error', rej));
const plain = x => { const [k, v] = Object.entries(x)[0];
  if (k === 'mapValue') return Object.fromEntries(Object.entries(v.fields || {}).map(([a, b]) => [a, plain(b)]));
  if (k === 'arrayValue') return (v.values || []).map(plain);
  if (k === 'integerValue') return +v; if (k === 'doubleValue') return +v; if (k === 'nullValue') return null; return v; };
const fetchDoc = async d => { try { const j = await get(DOCS + d + '?key=' + KEY); return Object.fromEntries(Object.entries(j.fields || {}).map(([a, b]) => [a, plain(b)])); } catch (e) { if (/404/.test(e.message)) return null; throw e; } };

const esc = s => String(s ?? '').replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
const fmt = d => d ? new Date(d + 'T12:00:00').toLocaleDateString('en-GB', { day: 'numeric', month: 'short', year: 'numeric' }) : '';
const fmtS = d => d ? new Date(d + 'T12:00:00').toLocaleDateString('en-GB', { weekday: 'short', day: 'numeric', month: 'short' }) : '';
const plural = (n, w) => `${n} ${w}${n === 1 ? '' : 's'}`;

function imageHtml(s, logo, today) {
  const left = s.remaining.length;
  const head = left ? `<span class="r">${plural(left, 'scenario')}</span> still to run` : `<span class="g">All scenarios run</span>`;
  const cards = s.remaining.map((r, i) => `<div class="card ${r.core ? '' : 'w2'}"><div class="num">${i + 1}</div><div class="t">${esc(r.title)}<small>${esc(r.sub)}</small></div><div class="tag ${r.next ? 'bk' : ''}">${r.next ? 'Booked ' + esc(fmtS(r.next)) : r.core ? 'Before go-live' : 'Early operation'}</div></div>`).join('');
  const done = s.doneList.length ? `<div class="sec">Run so far</div><div class="done">${s.doneList.map(t => `<span>✓ ${esc(t)}</span>`).join('')}</div>` : '';
  const teams = s.teams.slice(0, 6).map(([t, n]) => `<div class="tm"><span>${esc(t)}</span><b>${n}</b></div>`).join('');
  return `<!DOCTYPE html><html><head><meta charset="utf-8"><style>
*{box-sizing:border-box;margin:0;padding:0}
body{width:1080px;font-family:"DejaVu Sans",Arial,sans-serif;background:#f1f5f9;color:#0f172a}
.wrap{padding:56px 60px 48px}
.top{display:flex;align-items:center;justify-content:space-between;margin-bottom:30px}
.top img{height:78px}
.date{font-size:22px;color:#64748b;text-align:right;line-height:1.4}.date b{color:#334155}
.kicker{font-size:24px;font-weight:700;letter-spacing:3px;color:#0e7490;text-transform:uppercase}
h1{font-size:56px;line-height:1.1;margin:10px 0 12px;font-weight:800}
.r{color:#dc2626}.g{color:#15803d}
.sub{font-size:26px;color:#475569;margin-bottom:28px}
.kpis{display:flex;gap:16px;margin-bottom:30px}
.kpi{flex:1;background:#fff;border-radius:20px;padding:22px 20px;box-shadow:0 2px 6px rgba(15,23,42,.06)}
.kpi b{display:block;font-size:50px;font-weight:800;line-height:1}
.kpi span{display:block;font-size:21px;color:#64748b;margin-top:8px;line-height:1.25}
.red b{color:#dc2626}.amb b{color:#d97706}.grn b{color:#15803d}
.sec{font-size:22px;font-weight:700;letter-spacing:2px;color:#64748b;text-transform:uppercase;margin:6px 0 14px}
.card{display:flex;align-items:center;gap:24px;background:#fff;border-radius:22px;padding:24px 28px;margin-bottom:16px;box-shadow:0 2px 6px rgba(15,23,42,.06);border-left:10px solid #0e7490}
.card.w2{border-left-color:#94a3b8}
.num{flex:0 0 60px;height:60px;border-radius:50%;background:#0e7490;color:#fff;font-size:30px;font-weight:800;display:flex;align-items:center;justify-content:center}
.w2 .num{background:#94a3b8}
.t{font-size:29px;font-weight:700;line-height:1.25}
.t small{display:block;font-size:22px;font-weight:400;color:#64748b;margin-top:4px}
.tag{margin-left:auto;flex:0 0 auto;font-size:19px;font-weight:700;padding:8px 16px;border-radius:999px;background:#fee2e2;color:#b91c1c}
.w2 .tag{background:#e2e8f0;color:#475569}.tag.bk{background:#dcfce7;color:#15803d}
.done{display:flex;flex-wrap:wrap;gap:10px;margin-bottom:26px}
.done span{font-size:21px;background:#ecfdf5;color:#166534;border-radius:999px;padding:8px 16px}
.teams{display:grid;grid-template-columns:1fr 1fr;gap:10px 16px;margin-bottom:8px}
.tm{display:flex;justify-content:space-between;background:#fff;border-radius:14px;padding:14px 20px;font-size:23px}.tm b{color:#dc2626}
.cta{margin-top:26px;background:#0e7490;color:#fff;border-radius:22px;padding:28px 32px;font-size:25px;line-height:1.45}
.cta b{font-size:29px;display:block;margin-bottom:6px}
.foot{margin-top:20px;text-align:center;font-size:20px;color:#94a3b8}
</style></head><body><div class="wrap">
<div class="top"><img src="${logo}"><div class="date"><b>${esc(s.name)}</b><br>${s.target ? 'Go-live target ' + esc(fmt(s.target)) + '<br>' : ''}Status as of ${esc(fmt(today))}</div></div>
<div class="kicker">Weekly commissioning update</div>
<h1>${head}</h1>
<div class="sub">${s.run} of ${s.total} scenarios run${left === 1 ? '. Please book the one below.' : left ? '. Please book the ones below.' : '. Next: close the open gaps and re-test.'}</div>
<div class="kpis"><div class="kpi grn"><b>${s.resolved}</b><span>gaps resolved</span></div><div class="kpi amb"><b>${s.inprog}</b><span>in progress</span></div><div class="kpi red"><b>${s.open}</b><span>still open</span></div><div class="kpi ${s.urgent ? 'red' : 'grn'}"><b>${s.urgent}</b><span>${s.stoppers ? `open stoppers / critical` : 'critical still open'}</span></div></div>
${left ? `<div class="sec">Still to run</div>${cards}` : ''}
${done}
${teams ? `<div class="sec" style="margin-top:20px">Open gaps by team</div><div class="teams">${teams}</div>` : ''}
<div class="cta"><b>Your gaps are in the attached Excel file</b>Open it, find your team, and update the Status and Comment columns. Send the file back to me and I will update SimTrack.</div>
<div class="foot">Almather Hospital · Simulation Programme · SimTrack</div>
</div></body></html>`;
}

(async () => {
  const [data, services, quality] = await Promise.all(['data', 'services', 'quality'].map(fetchDoc));
  if (!data || !services) throw new Error('could not read live data');
  console.log(`live data: rev ${data.rev}, saved ${data.savedAt} by ${data.savedBy}; ${data.sessions.length} sessions, ${data.gaps.length} gaps`);
  const fsSeed = { 'simtrack/data': data, 'simtrack/services': services }; if (quality) fsSeed['simtrack/quality'] = quality;

  const srv = http.createServer((q, r) => { let p = decodeURIComponent(q.url.split('?')[0]); if (p === '/') p = '/index.html';
    const f = path.join(ROOT, p); if (!f.startsWith(ROOT) || !fs.existsSync(f) || fs.statSync(f).isDirectory()) { r.writeHead(404); return r.end(); }
    r.writeHead(200, { 'Content-Type': { '.html': 'text/html', '.js': 'application/javascript', '.css': 'text/css' }[path.extname(f)] || 'application/octet-stream' }); r.end(fs.readFileSync(f)); }).listen(PORT);
  const browser = await chromium.launch();
  const ctx = await browser.newContext({ viewport: { width: 1400, height: 950 }, acceptDownloads: true });
  await ctx.route('**/*', route => { const u = route.request().url();
    if (u.includes('firebase-app-compat')) return route.fulfill({ contentType: 'application/javascript', body: fs.readFileSync(__dirname + '/fakefb.js', 'utf8') });
    if (u.includes('firebase-firestore-compat')) return route.fulfill({ contentType: 'application/javascript', body: '' });
    if (!u.startsWith('http://localhost:' + PORT)) return route.abort(); // nothing leaves this machine
    return route.continue(); });
  await ctx.addInitScript(([seed, who]) => { if (!localStorage.getItem('__seeded')) { localStorage.setItem('__fs', JSON.stringify(seed)); localStorage.setItem('__seeded', '1'); } if (!localStorage.getItem('simtrack_user')) localStorage.setItem('simtrack_user', JSON.stringify(who)); }, [fsSeed, { name: 'Weekly update', staffId: '0' }]);
  const p = await ctx.newPage();
  await p.goto('http://localhost:' + PORT + '/');
  if (await p.isVisible('#accessInput')) { await p.fill('#accessInput', 'AMHSIM2026'); await p.click('#accessForm button'); }
  if (await p.isVisible('#identityName')) { await p.fill('#identityName', 'Weekly update'); await p.fill('#identityStaffId', '0'); await p.click('#identityForm button'); }
  await p.waitForFunction(() => typeof _loaded !== 'undefined' && _loaded);
  const n = await p.evaluate(() => getGaps().length);
  if (n !== data.gaps.length) throw new Error(`local copy has ${n} gaps, live has ${data.gaps.length}`);

  const logo = 'data:image/jpeg;base64,' + fs.readFileSync(path.join(ROOT, 'AMH logo.jpg')).toString('base64');
  const today = new Date().toISOString().slice(0, 10);
  const shot = await browser.newPage({ viewport: { width: 1080, height: 800 } });
  for (const code of CODES) {
    const s = await p.evaluate(code => {
      const svc = getServices().find(v => (v.code || '').toLowerCase() === code.toLowerCase() || v.name.toLowerCase() === code.toLowerCase());
      if (!svc) return null;
      const d = serviceData(svc.id);
      const C = {}; d.open.forEach(g => C[g.category] = (C[g.category] || 0) + 1);
      return { id: svc.id, code: svc.code || svc.name, name: svc.name, target: svc.targetDate || null,
        total: d.rows.length, run: d.scenariosRun,
        remaining: d.rows.filter(r => !r.completed.length).map(r => ({ title: (r.sc.title || r.sc.id).split(' — ')[0], sub: (r.sc.title || '').split(' — ')[1] || r.sc.department || '', core: r.sc.priority !== 'wave2', next: r.nextPlanned })),
        doneList: d.rows.filter(r => r.completed.length).map(r => (r.sc.title || r.sc.id).split(' — ')[0]),
        resolved: d.resolved.length, inprog: d.gaps.filter(g => g.status === 'in-progress').length, open: d.gaps.filter(g => g.status === 'open').length,
        stoppers: d.openStoppers.length, urgent: d.open.filter(g => ['stopper', 'critical'].includes(g.priority)).length,
        teams: Object.entries(C).sort((a, b) => b[1] - a[1]) };
    }, code);
    if (!s) { console.error('no service with code ' + code); continue; }
    const base = s.code.replace(/[^A-Za-z0-9]+/g, '_');
    await shot.setContent(imageHtml(s, logo, today)); await shot.screenshot({ path: path.join(OUT, `${base}-weekly-update.png`), fullPage: true });
    await p.evaluate(id => { showView('service', id); setServiceTab('gaps'); }, s.id);
    const dl = p.waitForEvent('download');
    await p.click('#svcGapsRoot button:has-text("Excel")');
    const xfile = path.join(OUT, `${base}-gaps-${today}.xlsx`); await (await dl).saveAs(xfile);
    console.log(`${s.code}: ${s.run}/${s.total} run, ${s.remaining.length} to run; gaps ${s.resolved} resolved / ${s.inprog} in progress / ${s.open} open (${s.urgent} stopper+critical) → ${path.basename(xfile)}`);
  }
  const after = await p.evaluate(() => JSON.parse(localStorage.getItem('__fs'))['simtrack/data'].rev);
  if (after !== data.rev) throw new Error('local copy changed while exporting'); // exports must not save anything
  await browser.close(); srv.close();
})().catch(e => { console.error(e); process.exit(1); });
