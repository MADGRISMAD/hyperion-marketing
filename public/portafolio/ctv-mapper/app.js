'use strict';
const $ = (id) => document.getElementById(id);
const esc = (s) => String(s ?? '').replace(/[&<>"']/g, (c) => `&#${c.charCodeAt(0)};`);
const num = (n) => n.toLocaleString('en-US');
const short = (n) => (n >= 1e6 ? (n / 1e6).toFixed(n >= 1e7 ? 1 : 2) + 'M' : Math.round(n / 1e3) + 'K');
const many = (n, w) => `${num(n)} ${w}${n === 1 ? '' : 's'}`;
const sum = (list) => list.reduce((t, r) => t + r.volume, 0);
const when = (iso) => new Date(iso).toLocaleString('en-US', { month: 'short', day: 'numeric', hour: 'numeric', minute: '2-digit' });
const icon = (d) => `<svg width="18" height="18" viewBox="0 0 18 18" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="${d}"/></svg>`;
const CHECK = icon('M3.5 9.5l3.5 3.500 7.500-8'), CROSS = icon('M4.500 4.500l9 9M13.500 4.500l-9 9'), ASK = icon('M6.300 6.500a2.700 2.700 0 1 1 3.900 2.400c-.8.4-1.200.9-1.200 1.800M9 13.800v.1'), BACK = icon('M11 3.5 5.5 9l5.5 5.5'), PLUS = icon('M9 3.5v11M3.5 9h11'), AGAIN = icon('M3 9a6 6 0 0 1 10.5-4M15 9a6 6 0 0 1-10.5 4M13.5 2v3h-3M4.500 16v-3h3'), WARN = icon('M9 2.5 16.5 15.5h-15zM9 7v4M9 13.2v.1');
const KEY = 'ctv-mapper-demo';

let D;
try { D = JSON.parse(localStorage.getItem(KEY)); } catch { /* storage blocked */ }
D ||= seed();
// A run cannot survive a reload: what was left goes back to the queue.
D.runs.forEach((r) => { if (r.status === 'running') { r.status = 'stopped'; r.items = r.items.filter((i) => ['published', 'failed'].includes(i.status)); } });
D.runs = D.runs.filter((r) => r.items.length);
const save = () => { try { localStorage.setItem(KEY, JSON.stringify(D)); } catch { /* stays in memory */ } };

/* ---------- mapping ---------- */
const match = (bundle) => D.rules.find((r) => bundle.toLowerCase().includes(r.text))?.prop || '';
const propOf = (r) => r.prop || match(r.bundle);
const missing = (r) => [!propOf(r) && 'property', !r.device && 'device'].filter(Boolean);
const ready = (r) => !missing(r).length;
const pending = () => D.requests.filter((r) => r.status !== 'published').sort((a, b) => b.volume - a.volume);
const picks = () => pending().filter((r) => ready(r) && r.picked);
const nameOf = (r) => propOf(r) || 'Unmatched app';
const titleOf = (r) => propOf(r) ? `${propOf(r)} on ${r.device || 'an unknown device'}` : r.bundle;
const slotName = (r) => `CTV-${r.bundle}-${(r.device || '?').replace(/\s/g, '')}`;
// Stable made-up tag per request
const tagOf = (r) => { let h = 7; for (const c of r.bundle + r.device) h = (h * 31 + c.charCodeAt(0)) >>> 0; return '_' + h.toString(36).padStart(7, '0'); };

const plate = (r, cls = '') => {
  const p = PROPERTIES[propOf(r)];
  return p ? `<span class="plate ${cls}" style="background:${p.plate}"><img class="${p.tone || ''}" src="logos/${p.logo}.svg" alt=""></span>` : `<span class="plate none ${cls}">No match</span>`;
};
const running = () => D.runs.find((r) => r.status === 'running');

/* ---------- pieces ---------- */
// marks: per row, '' planned, 'wait' not reached yet, 'ask' needs a decision, 'fail'
function pair(r, marks) {
  const p = propOf(r);
  const pick = (kind, options) => `<select data-pick="${kind}" data-id="${r.id}" aria-label="Choose the ${kind}"><option value="">Choose the ${kind}</option>${options.map((o) => `<option>${o}</option>`).join('')}</select>`;
  const tag = ready(r) && (r.slot || r.step > 3) ? tagOf(r) : 'Set when published';
  const rows = [
    ['App', p ? `${p} (${r.device || 'unknown device'})` : 'Name comes from the property', 'Property', p ? `${p} CTV` : pick('property', Object.keys(PROPERTIES))],
    ['Bundle ID', r.bundle, 'Bundle ID', r.bundle],
    ['Platform', r.device || 'Not reported', 'Device', r.device || pick('device', Object.keys(DEVICES))],
    ['Request', `${num(r.volume)} ad requests today`, 'Ad slot', r.device ? slotName(r) : 'Name comes from the device'],
    ['Partner tag', tag, 'Tag', tag],
  ];
  const cell = (a, b, c, i) => `<div class="f ${c}" style="grid-row:${i + 2}"><small>${a}</small><b>${String(b).startsWith('<select') ? b : esc(b)}</b></div>`;
  return `<div class="pair"><i class="bg l"></i><i class="bg r"></i>
    <h2 class="ph"><span class="vb"><img src="logos/videobyte.svg" alt="VideoByte" width="118" height="27"></span><small>${r.app ? 'App exists' : 'New app'}</small></h2><i></i>
    <h2 class="ph"><img src="logos/kargo.svg" alt="Kargo" width="76" height="28"><small>${r.slot ? 'Ad slot exists' : 'New ad slot'}</small></h2>
    ${rows.map(([a, b, c, d], i) => `${cell(a, b, 'x', i)}<div class="j ${marks[i]}" style="grid-row:${i + 2}"><span>${{ ask: ASK, fail: CROSS, wait: '' }[marks[i]] ?? CHECK}</span></div>${cell(c, d, 'y', i)}`).join('')}</div>`;
}
const list = (rows) => `<ul class="chg">${rows.map(([a, b, c = '']) => `<li class="${c}"><b>${a}</b><span>${b}</span></li>`).join('')}</ul>`;
const deviceLogo = (d) => DEVICES[d] ? `<img class="dev" src="logos/${DEVICES[d]}.svg" alt="">` : '';

const tile = (r, { href = '', act = '', on = false, badge = '', note = short(r.volume), cls = '' }) => {
  const tag = href ? 'a' : 'button';
  return `<li class="tile ${cls} ${on ? 'on' : ''}"><${tag} ${href ? `href="${href}"` : `type="button" data-act="${act}" data-id="${esc(r.id)}"`}${on ? ' aria-current="true"' : ''}>${plate(r)}<b>${esc(propOf(r) || r.bundle)}</b><span class="m"><span>${r.device || 'Unknown device'}</span><i>${note}</i></span></${tag}>${badge}</li>`;
};
const box = (r) => `<label class="pick"><input type="checkbox" data-check="${r.id}" ${r.picked ? 'checked' : ''} aria-label="Include ${esc(titleOf(r))}"></label>`;
const alertOf = (r) => r.error ? `<p class="alert">${CROSS}<span>${esc(r.error)}</span></p>` : '';
const chooser = (kind, r) => `<label class="choose">Choose the ${kind}<select data-pick="${kind}" data-id="${r.id}"><option value="">Select one</option>${Object.keys(kind === 'property' ? PROPERTIES : DEVICES).map((o) => `<option>${o}</option>`).join('')}</select></label>`;
const planOf = (r) => [
  r.app ? ['Reuse', 'Keep the app that VideoByte already has'] : ['New', 'Create the app in VideoByte'],
  r.slot ? ['Reuse', 'Keep the ad slot that Kargo already has'] : ['New', 'Create the ad slot in Kargo'],
  ['Change', 'Set the ad slot to tag and push it live'], ['Change', 'Approve in-stream video for direct'], ['Change', 'Submit compliance and map the request'],
];
const bar = () => {
  const all = pending(), n = picks(), busy = running(), asks = all.filter((r) => !ready(r)).length;
  return `<div class="bar"><span>${busy ? 'A run is in progress.' : `<b>${n.length} of ${all.length} selected</b>${n.length ? `, ${short(sum(n))} ad requests` : ''}${asks ? `<span class="wide">. ${many(asks, 'app')} still need${asks === 1 ? 's' : ''} a decision.</span>` : ''}`}</span>${busy ? `<a class="btn" href="#/runs/${busy.id}">See progress</a>` : `<button class="btn" data-act="publish" ${n.length ? '' : 'disabled'}>Publish ${many(n.length, 'app')}</button>`}</div>`;
};

let search = '', wrap = false;
const VIEWS = {
  queue(id) {
    const all = pending();
    const past = D.runs.flatMap((r) => r.items.filter((i) => i.status === 'published').map((i) => [i, r])).slice(0, 12);
    const recent = past.length ? `<section class="row"><h2>Recently published</h2><ul class="rail">${past.map(([i, r]) => tile(i, { href: `#/runs/${r.id}/${encodeURIComponent(i.id)}` })).join('')}</ul></section>` : '';
    if (!all.length) return `<div class="page"><h1>The queue is clear</h1><p class="p">Every request has been published. You can check them in Runs.</p><a class="btn" href="#/runs">See runs</a> <button class="btn line" data-act="reset">Restore sample data</button></div>${recent}`;
    const cur = all.find((r) => r.id === id) || all[0];
    const need = missing(cur);
    const cover = (r) => tile(r, { href: '#/queue/' + r.id, on: r === cur, badge: ready(r) ? box(r) : '', cls: ready(r) ? r.status === 'failed' ? 'bad' : '' : 'ask', note: r.status === 'failed' ? 'Failed' : short(r.volume) });
    const row = (title, list, cls = '') => list.length ? `<section class="row ${cls}"><h2>${title}</h2><ul class="rail ${wrap || search ? 'wrap' : ''}">${list.map(cover).join('')}</ul></section>` : '';
    const found = all.filter((r) => (r.bundle + nameOf(r) + r.device).toLowerCase().includes(search.toLowerCase()));
    return `<section class="hero" aria-label="App in focus">${plate(cur, 'big')}<div><div class="ttl"><h1>${esc(titleOf(cur))}</h1>${deviceLogo(cur.device)}</div><p class="p"><b>${short(cur.volume)}</b> ad requests today are waiting for a destination</p>
      ${cur.status === 'failed' ? alertOf(cur) : ''}${need.length ? `<div class="chooses">${need.map((k) => chooser(k, cur)).join('')}</div>` : `<ul class="facts"><li>${cur.app ? AGAIN : PLUS}${cur.app ? 'Existing app' : 'New app'}</li><li>${cur.slot ? AGAIN : PLUS}${cur.slot ? 'Existing ad slot' : 'New ad slot'}</li><li>${CHECK}Set to tag</li><li>${CHECK}Approve for direct</li></ul>`}
      <div class="go">${need.length ? '' : `<button class="btn" data-act="one" data-id="${cur.id}" ${running() ? 'disabled' : ''}>Publish this app</button>`}<a class="btn line" href="#/app/${cur.id}">See every change</a></div></div></section>
      <div class="tools"><input type="search" id="q" value="${esc(search)}" placeholder="Search app or bundle ID" aria-label="Search app or bundle ID"><button class="btn line sm" data-act="wrap" aria-pressed="${wrap}">${wrap ? 'Show in rows' : 'Show all'}</button></div>
      ${search ? row('Results', found) || '<section class="row"><h2>Results</h2><p class="p">No app matches that search.</p></section>' : `<div class="${wrap ? '' : 'duo'}">${row(`<span class="w">${WARN}</span>Needs a decision`, all.filter((r) => !ready(r)), 'fit')}${row('Ready to publish', all.filter(ready))}</div>`}
      ${recent}${bar()}`;
  },

  app(id) {
    const cur = D.requests.find((r) => r.id === id && r.status !== 'published');
    if (!cur) return VIEWS.queue();
    const need = missing(cur);
    const marks = [need.includes('property') ? 'ask' : '', '', need.includes('device') ? 'ask' : '', need.length ? 'wait' : '', need.length ? 'wait' : ''];
    return `<div class="page"><a class="back" href="#/queue/${cur.id}">${BACK}Queue</a><div class="ttl"><h1>${esc(titleOf(cur))}</h1>${deviceLogo(cur.device)}</div><p class="p">${need.length ? `Choose the ${need.join(' and the ')} to include this app.` : 'Nothing changes until you publish.'}</p>${cur.status === 'failed' ? alertOf(cur) : ''}
      ${pair(cur, marks)}<section class="card"><h2>What will happen</h2>${need.length ? '<p class="p" style="margin:6px 0 10px">The plan appears once the app is complete.</p>' : list(planOf(cur))}</section></div>${bar()}`;
  },

  runs(id, item) {
    const run = D.runs.find((r) => r.id === id) || D.runs[0];
    if (!run) return '<div class="page"><h1>No runs yet</h1><p class="p">Publish apps from the queue and the run appears here.</p><a class="btn" href="#/queue">Open the queue</a></div>';
    const live = run.status === 'running';
    const done = run.items.filter((i) => i.status === 'published');
    const failed = run.items.filter((i) => i.status === 'failed');
    const cur = run.items.find((i) => i.status === 'working') || run.items.find((i) => i.id === item) || failed[0] || run.items[0];
    const marks = [3, 3, 3, 9, 8].map((s, i) => (cur.step >= s ? '' : cur.status === 'failed' && i === 3 ? 'fail' : 'wait'));
    const word = { running: run.stop ? 'Stopping after this app' : 'Publishing', done: 'Finished', stopped: 'Stopped' }[run.status];
    const retry = failed.filter((i) => D.requests.some((r) => r.id === i.id && r.status === 'failed'));
    const others = D.runs.filter((r) => r !== run);
    const pct = (run.items.reduce((t, i) => t + (i.status === 'failed' ? 9 : i.step), 0) / (run.items.length * 9)) * 100;
    return `<section class="hero" aria-label="Run">${plate(cur, 'big')}<div><h1>${live ? `Publishing ${done.length + failed.length + 1} of ${run.items.length}` : `${done.length} of ${run.items.length} published`}</h1><p class="p" aria-live="polite">${live ? word : `${word}, ${when(run.at)}`}. ${esc(titleOf(cur))}</p>
      <div class="track" role="progressbar" aria-label="Run progress" aria-valuemin="0" aria-valuemax="${run.items.length}" aria-valuenow="${done.length + failed.length}"><i style="width:${pct}%"></i></div>${alertOf(cur)}
      <div class="go">${live ? `<button class="btn line" data-act="stop" ${run.stop ? 'disabled' : ''}>${run.stop ? 'Stopping' : 'Stop after this app'}</button>` : `${retry.length && !running() ? `<button class="btn" data-act="retry" data-id="${run.id}">Retry ${many(retry.length, 'app')}</button>` : ''}<a class="btn line" href="#/reports/${run.id}">Open report</a>`}</div></div></section>
      <section class="row"><h2>In this run</h2><ul class="rail">${run.items.map((i) => tile(i, { href: `#/runs/${run.id}/${encodeURIComponent(i.id)}`, on: i === cur, badge: `<span class="s ${i.status}">${{ published: CHECK, failed: CROSS }[i.status] || ''}<span class="sr">${i.status}</span></span>` })).join('')}</ul></section>
      <div class="page"><section class="card"><h2>Steps for ${esc(titleOf(cur))}</h2><ol class="steps">${STEPS.map(([sys, t], k) => { const c = k < cur.step ? 'ok' : k === cur.step && cur.status === 'failed' ? 'ko' : k === cur.step && cur.status === 'working' ? 'now' : ''; return `<li class="${c}"><i>${c === 'ok' ? CHECK : c === 'ko' ? CROSS : ''}</i><span>${t}<small>${sys}</small></span></li>`; }).join('')}</ol></section>
      ${pair(cur, marks)}${others.length ? `<section class="card flush"><h2 class="in">Other runs</h2><ul class="past">${others.map((r) => { const ok = r.items.filter((i) => i.status === 'published').length, ko = r.items.filter((i) => i.status === 'failed').length; return `<li><a href="#/runs/${r.id}"><b>${when(r.at)}</b><span>${many(r.items.length, 'app')}, ${short(sum(r.items))} ad requests</span><span class="${ko ? 'w' : ''}">${r.status === 'running' ? 'In progress' : `${ok} published${ko ? `, ${ko} failed` : ''}`}</span></a></li>`; }).join('')}</ul></section>` : ''}</div>`;
  },

  rules() {
    return `<div class="page"><h1>Matching rules</h1><p class="p">The first rule found inside a bundle ID decides the property. If none fits, the app waits for your decision.</p>
      <div class="two"><section class="card flush"><table><thead><tr><th>Order</th><th>If the bundle ID contains</th><th>Use the property</th><th><span class="sr">Actions</span></th></tr></thead><tbody>${D.rules.map((r, i) => `<tr><td>${i + 1}</td><td><code>${esc(r.text)}</code></td><td><span class="who">${plate({ prop: r.prop, bundle: '' })}${esc(r.prop)}</span></td><td class="acts"><button class="btn line sm" data-act="up" data-i="${i}" ${i ? '' : 'disabled'} aria-label="Move ${esc(r.text)} up">Move up</button> <button class="btn line sm" data-act="del" data-i="${i}" aria-label="Delete the rule ${esc(r.text)}">Delete</button></td></tr>`).join('') || '<tr><td colspan="4">No rules. Every app will wait for a decision.</td></tr>'}</tbody></table></section>
      <div><section class="card"><h2>Add a rule</h2><form id="add"><label>Text to find<input id="rt" required minlength="3" maxlength="60" autocomplete="off" placeholder="channel7"></label><label>Property<select id="rp">${Object.keys(PROPERTIES).map((p) => `<option>${p}</option>`).join('')}</select></label><p class="err" id="re" role="alert"></p><button class="btn">Add rule</button></form></section>
      <section class="card"><h2>Test a bundle ID</h2><label>Bundle ID<input id="test" autocomplete="off" placeholder="com.hulu.plus"></label><p id="tr" class="p" role="status">Type one to see where it would go.</p></section></div></div></div>`;
  },

  reports(id) {
    const run = D.runs.filter((r) => r.status !== 'running').find((r) => r.id === id) || D.runs.find((r) => r.status !== 'running');
    if (!run) return '<div class="page"><h1>No reports yet</h1><p class="p">A report is ready as soon as a run finishes.</p><a class="btn" href="#/queue">Open the queue</a></div>';
    const ok = run.items.filter((i) => i.status === 'published');
    return `<div class="page"><div class="rh"><div><h1>Mapping report</h1><p class="p">${when(run.at)}. Sample data.</p></div><label class="noprint">Run<select id="rs">${D.runs.filter((r) => r.status !== 'running').map((r) => `<option value="${r.id}" ${r === run ? 'selected' : ''}>${when(r.at)}</option>`).join('')}</select></label><button class="btn line noprint" data-act="csv" data-id="${run.id}">Download CSV</button><button class="btn noprint" data-act="print">Export PDF</button></div>
      <dl class="sum"><div><dt>Apps</dt><dd>${run.items.length}</dd></div><div><dt>Published</dt><dd>${ok.length}</dd></div><div><dt>Failed</dt><dd>${run.items.length - ok.length}</dd></div><div><dt>Ad requests mapped</dt><dd>${short(sum(ok))}</dd></div></dl>
      <section class="card flush scroll"><table><thead><tr><th>App</th><th>Device</th><th class="r">Ad requests</th><th>VideoByte app</th><th>Kargo ad slot</th><th>Tag</th><th>Result</th></tr></thead><tbody>${run.items.map((i) => `<tr><td><span class="who">${plate(i)}<span><b>${esc(nameOf(i))}</b><small>${esc(i.bundle)}</small></span></span></td><td>${i.device}</td><td class="r">${num(i.volume)}</td><td>${i.app ? 'Reused' : i.step > 1 ? 'Created' : 'Not created'}</td><td>${i.slot ? 'Reused' : i.step > 3 ? 'Created' : 'Not created'}</td><td>${i.status === 'published' ? tagOf(i) : 'None'}</td><td>${i.status === 'published' ? '<b class="ok">Published</b>' : `<b class="w">Failed</b><small>${esc(i.error)}</small>`}</td></tr>`).join('')}</tbody></table></section></div>`;
  },
};

const NAV = ['queue', 'runs', 'rules', 'reports'];
const cap = (s) => s[0].toUpperCase() + s.slice(1);
function route() { const [v, id, sub] = location.hash.replace(/^#\/?/, '').split('/'); return Object.hasOwn(VIEWS, v) ? { v, id, sub: sub && decodeURIComponent(sub) } : { v: 'queue' }; }
let last;
function render() {
  const { v, id, sub } = route();
  const tab = v === 'app' ? 'queue' : v;
  const a = document.activeElement;
  const keep = a && a !== document.body && (a.id ? '#' + a.id : ['data-act', 'data-check', 'data-pick', 'href'].filter((k) => a.hasAttribute(k)).map((k) => `[${k}="${CSS.escape(a.getAttribute(k))}"]`).join('') + (a.dataset.id ? `[data-id="${CSS.escape(a.dataset.id)}"]` : '') + (a.dataset.v ? `[data-v="${a.dataset.v}"]` : '') + (a.dataset.i ? `[data-i="${a.dataset.i}"]` : ''));
  const caret = a?.id === 'q' && a.selectionStart;
  const lefts = [...document.querySelectorAll('.rail')].map((e) => e.scrollLeft), top = scrollY;
  $('nav').innerHTML = NAV.map((n) => `<a href="#/${n}"${n === tab ? ' aria-current="page"' : ''}>${cap(n)}</a>`).join('');
  const run = running();
  $('live').hidden = !run || v === 'runs';
  if (run) { $('live').href = '#/runs/' + run.id; $('live').textContent = `Publishing ${run.items.filter((i) => ['published', 'failed'].includes(i.status)).length + 1} of ${run.items.length}`; }
  $('main').innerHTML = VIEWS[v](id, sub);
  document.title = `${cap(tab)} | CTV Mapper`;
  if (tab === last) document.querySelectorAll('.rail').forEach((e, i) => (e.scrollLeft = lefts[i] || 0)); else document.querySelectorAll('.tile.on').forEach((e) => e.scrollIntoView({ block: 'nearest', inline: 'nearest' }));
  scrollTo(0, tab === last ? top : 0); last = tab;
  if (keep) { const e = [...document.querySelectorAll(keep)].find((x) => x.getClientRects().length && !x.disabled); if (e) { e.focus({ preventScroll: true }); if (caret !== false && e.id === 'q') e.setSelectionRange(caret, caret); } else if (!document.body.contains(a)) $('main').focus({ preventScroll: true }); }
}
const commit = (text) => { save(); render(); if (text) toast(text); };
let timer;
function toast(text) { $('toast').textContent = text; $('toast').hidden = false; clearTimeout(timer); timer = setTimeout(() => ($('toast').hidden = true), 4000); }
function ask(title, body, action, then) {
  const d = $('dialog');
  d.innerHTML = `<form method="dialog"><h2 id="dt">${title}</h2>${body}<div class="foot"><button class="btn line" value="">${action ? 'Cancel' : 'Close'}</button>${action ? `<button class="btn" value="ok">${action}</button>` : ''}</div></form>`;
  d.returnValue = ''; d.onclose = () => d.returnValue === 'ok' && then(); d.showModal();
}

/* ---------- run (simulated) ---------- */
const PACE = matchMedia('(prefers-reduced-motion: reduce)').matches ? 60 : 210;
const wait = (ms) => new Promise((ok) => setTimeout(ok, ms));
async function start(requests) {
  const n = Math.max(0, ...D.runs.map((r) => +r.id.slice(4))) + 1;
  const run = { id: 'run-' + n, at: new Date().toISOString(), status: 'running', items: requests.map((r) => ({ id: r.id, bundle: r.bundle, prop: propOf(r), device: r.device, volume: r.volume, app: r.app, slot: r.slot, status: 'waiting', step: 0, error: '' })) };
  const mine = D;
  D.runs.unshift(run); save();
  location.hash = '#/runs/' + run.id; render();
  const show = () => { if (['queue', 'app', 'runs'].includes(route().v)) render(); else { $('live').textContent = `Publishing ${run.items.filter((i) => ['published', 'failed'].includes(i.status)).length + 1} of ${run.items.length}`; $('live').hidden = run.status !== 'running'; } };
  for (const item of run.items) {
    if (run.stop) break;
    const req = D.requests.find((r) => r.id === item.id);
    item.status = 'working';
    while (item.step < STEPS.length) {
      if (route().v === 'runs') render();
      await wait(PACE);
      if (D !== mine) return; // sample data was restored
      if (item.step === 3 && req.flaky) { req.flaky = false; item.error = 'Kargo did not answer in time. Nothing was pushed live.'; break; }
      item.step += 1;
    }
    item.status = req.status = item.error ? 'failed' : 'published';
    req.error = item.error;
    save(); show();
  }
  run.items = run.items.filter((i) => i.status !== 'waiting');
  run.status = run.stop && run.items.length < requests.length ? 'stopped' : 'done';
  delete run.stop;
  save(); show();
  const ko = run.items.filter((i) => i.status === 'failed').length;
  toast(`${many(run.items.length - ko, 'app')} published${ko ? `, ${ko} failed` : ''}`);
}

/* ---------- actions ---------- */
const A = {
  wrap() { wrap = !wrap; render(); },
  one: (el) => A.publish(null, D.requests.filter((r) => r.id === el.dataset.id)),
  publish(_, n = picks()) {
    const fresh = n.filter((r) => !r.app).length + n.filter((r) => !r.slot).length;
    const left = pending().length - n.length;
    ask(`Publish ${many(n.length, 'app')}?`, `<p>${short(sum(n))} ad requests will start going to Kargo. ${fresh ? many(fresh, 'new record') + ' will be created.' : 'No new records are needed.'}</p>${left ? `<p>${many(left, 'app')} will stay in the queue.</p>` : ''}<p class="p">This demo only simulates it.</p>`, `Publish ${many(n.length, 'app')}`, () => start(n));
  },
  retry(el) {
    const ids = D.runs.find((r) => r.id === el.dataset.id).items.map((i) => i.id);
    start(D.requests.filter((r) => r.status === 'failed' && ids.includes(r.id)));
  },
  stop() { running().stop = true; render(); },
  up(el) { const i = +el.dataset.i; [D.rules[i - 1], D.rules[i]] = [D.rules[i], D.rules[i - 1]]; commit('Rule moved up'); },
  del(el) { const r = D.rules[+el.dataset.i]; ask('Delete this rule?', `<p>Apps with “${esc(r.text)}” in the bundle ID will wait for a decision, unless another rule fits.</p>`, 'Delete rule', () => { D.rules.splice(D.rules.indexOf(r), 1); commit('Rule deleted'); }); },
  print: () => window.print(),
  csv(el) {
    const run = D.runs.find((r) => r.id === el.dataset.id);
    const rows = [['Bundle ID', 'Property', 'Device', 'Ad requests', 'App', 'Ad slot', 'Tag', 'Result', 'Error'], ...run.items.map((i) => [i.bundle, propOf(i), i.device, i.volume, i.app ? 'Reused' : 'New', slotName(i), i.status === 'published' ? tagOf(i) : '', i.status, i.error])];
    const a = document.createElement('a');
    a.href = URL.createObjectURL(new Blob([rows.map((r) => r.map((c) => `"${String(c).replace(/"/g, '""')}"`).join(',')).join('\r\n')], { type: 'text/csv' }));
    a.download = `ctv-mapper-sample-${run.id}.csv`; a.click(); setTimeout(() => URL.revokeObjectURL(a.href), 1000); toast('CSV downloaded');
  },
  about() { ask('About this demo', '<p>CTV Mapper links CTV app requests in VideoByte with ad slots in Kargo, and lets you review each change before it goes live.</p><p>This is a portfolio demo. The volumes, IDs and runs are made up, and nothing is sent to any platform.</p><p>It is not affiliated with or endorsed by the companies shown. Their names and logos belong to their owners.</p><p><button type="button" class="btn line sm" data-act="reset">Restore sample data</button></p>'); },
  reset() { $('dialog').close(); D = seed(); search = ''; wrap = false; location.hash = '#/queue'; commit('Sample data restored'); },
};
document.addEventListener('click', (e) => { const el = e.target.closest('[data-act]'); if (el && !el.disabled) A[el.dataset.act](el); });
document.addEventListener('change', (e) => {
  const t = e.target;
  if (t.dataset.check) { D.requests.find((r) => r.id === t.dataset.check).picked = t.checked; commit(); }
  if (t.dataset.pick && t.value) { const r = D.requests.find((x) => x.id === t.dataset.id); r[t.dataset.pick === 'property' ? 'prop' : 'device'] = t.value; if (!route().id) location.hash = '#/queue/' + r.id; commit(ready(r) ? 'App ready and selected' : ''); }
  if (t.id === 'rs') location.hash = '#/reports/' + t.value;
});
document.addEventListener('input', (e) => {
  if (e.target.id === 'q') { search = e.target.value; render(); }
  if (e.target.id === 'test') { const v = e.target.value.trim(); $('tr').textContent = !v ? 'Type one to see where it would go.' : match(v) ? `It goes to ${match(v)}.` : 'No rule fits. It would wait for your decision.'; }
});
document.addEventListener('submit', (e) => {
  if (e.target.id !== 'add') return;
  e.preventDefault();
  const text = $('rt').value.trim().toLowerCase();
  if (text.length < 3) return void ($('re').textContent = 'Use at least 3 characters.');
  if (D.rules.some((r) => r.text === text)) return void ($('re').textContent = 'There is already a rule for that text.');
  D.rules.push({ text, prop: $('rp').value }); commit('Rule added');
});
window.addEventListener('hashchange', () => { render(); if (!route().sub) scrollTo(0, 0); });
// Arrow keys move between covers, like a TV remote
document.addEventListener('keydown', (e) => {
  const cur = e.target.closest?.('.tile'), step = { ArrowRight: 1, ArrowLeft: -1 }[e.key], jump = { ArrowDown: 1, ArrowUp: -1 }[e.key];
  if (!cur || e.target.type === 'checkbox' || !(step || jump)) return;
  const rails = [...document.querySelectorAll('.rail')], r = rails.indexOf(cur.parentElement);
  const next = step ? (step > 0 ? cur.nextElementSibling : cur.previousElementSibling) : rails[r + jump]?.children[Math.min([...cur.parentElement.children].indexOf(cur), rails[r + jump].children.length - 1)];
  if (next) { e.preventDefault(); next.querySelector('a').focus(); }
});
render();
