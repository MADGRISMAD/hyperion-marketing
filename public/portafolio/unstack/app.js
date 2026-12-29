'use strict';
const $ = (id) => document.getElementById(id);
const main = $('main');
const cap = (s) => s[0].toUpperCase() + s.slice(1);
const box = (r) => `left:${r[0]}px;top:${r[1]}px;width:${r[2]}px;height:${r[3]}px`;
const img = (id) => `<img src="img/${id}.jpg" alt="" draggable="false">`;
const KEY = 'unstack-demo';

/* ---------- state ---------- */
// status per page: sent (publisher was told) and extra (result of the next check)
let state = {};
try { state = JSON.parse(localStorage.getItem(KEY)) || {}; } catch { /* storage blocked */ }
const save = () => { try { localStorage.setItem(KEY, JSON.stringify(state)); } catch { /* stays in memory */ } };
const view = { flat: false, gap: 100, turn: -34 };

/* ---------- measuring ---------- */
const cut = (r) => { const x = Math.max(AD[0], r[0]), y = Math.max(AD[1], r[1]); return [x, y, Math.min(AD[0] + AD[2], r[0] + r[2]) - x, Math.min(AD[1] + AD[3], r[1] + r[3]) - y]; };
const area = (r) => Math.max(0, r[2]) * Math.max(0, r[3]);
// Share of the article ad that is covered. Two covers can overlap each other, so that part counts once.
function hidden(rects) {
  const c = rects.map(cut).filter(area);
  let total = c.reduce((t, r) => t + area(r), 0);
  if (c.length === 2) { const [a, b] = c, x = Math.max(a[0], b[0]), y = Math.max(a[1], b[1]); total -= area([x, y, Math.min(a[0] + a[2], b[0] + b[2]) - x, Math.min(a[1] + a[3], b[1] + b[3]) - y]); }
  return Math.round((total / area(AD)) * 100);
}
console.assert(hidden([[40, 372, 280, 120]]) === 66 && hidden([]) === 0 && hidden([AD, AD]) === 100, 'hidden() is wrong');

const checks = (p) => [...p.history.map((rects, i) => ({ date: DATES[i], rects })), ...(state[p.id]?.extra ? [{ date: 'Dec 28, new check', rects: p.recheck }] : [])];
const now = (p) => checks(p).at(-1).rects;
const pct = (p) => hidden(now(p));
const status = (p) => !pct(p) ? 'fixed' : state[p.id]?.sent ? 'sent' : 'open';
const STATUS = { open: 'To report', sent: 'Reported', fixed: 'Clear' };
const queue = () => [...PAGES].sort((a, b) => ({ open: 0, sent: 1, fixed: 2 })[status(a)] - ({ open: 0, sent: 1, fixed: 2 })[status(b)] || pct(b) - pct(a));
const pub = (p) => PUBLISHERS[p.pub];
const url = (p) => `${pub(p).site}/${p.id}`;
const covers = (p, rects = now(p)) => rects.map((r, i) => ({ ...p.over[i], r }));
const names = (p, rects) => covers(p, rects).map((o) => `a ${o.kind}`).join(' and ');
const since = (p) => { const c = checks(p); let i = c.length - 1; while (i > 0 && hidden(c[i - 1].rects)) i--; return c[i].date; };

/* ---------- page drawing ---------- */
const base = (p, slot) => `<div class="mast ${pub(p).face}" style="background:${pub(p).color}">${pub(p).name.replace('&', '&amp;')}</div><div class="pic" style="${box([0, 46, 320, 158])}">${img(p.photos[0])}</div>
  <p class="hd ${pub(p).face}">${p.title}</p><p style="top:274px">${p.text}</p>${slot ? `<div class="slot" style="${box(AD)}"></div>` : ''}
  <p style="top:494px">Work began in spring and finished a month early. The team kept what it could and replaced the rest, so little looks new from the outside.</p><p style="top:572px">The second part comes out next week, with more photos and a short map.</p>${slot ? '' : `<div class="pic" style="${box([16, 628, 288, 190])}">${img(p.photos[1])}</div>`}`;
const adHtml = (p) => `<div class="ad" style="${box(AD)}">${img(p.ad.photo)}<div><b>${p.ad.name}</b><span>${p.ad.line}</span></div></div>`;
const coverHtml = (o) => `<div class="ov" style="${box(o.r)}">${img(o.photo)}<b>${o.name}</b></div>`;
const hitHtml = (r) => area(cut(r)) ? `<div class="hit" style="${box(cut(r))}"></div>` : '';
const flatPage = (p, rects = now(p)) => `<div class="pg" aria-hidden="true">${base(p)}${adHtml(p)}${covers(p, rects).map((o) => coverHtml(o)).join('')}${rects.map(hitHtml).join('')}</div>`;

/* ---------- views ---------- */
const VIEWS = {
  today(p) {
    const n = pct(p), st = status(p), top = covers(p);
    const labels = [...top.map((o, i) => [`l${i + 1}`, cap(o.kind), `${o.name}, on top`]).reverse(), ['l0', 'Article ad', `${p.ad.name}, ${n ? `${n}% hidden` : 'fully visible'}`], ['lp', 'Page', `${pub(p).name}, iPhone view`]];
    return `<h1 class="sr">Today</h1><div class="work"><section class="stage" aria-label="Page layers">
      <div class="iso" id="iso"><div class="sheet s0">${base(p, true)}<i class="an" data-l="lp" style="left:320px;top:500px"></i></div>
        <div class="sheet" style="--n:1">${adHtml(p)}${now(p).map(hitHtml).join('')}<i class="an" data-l="l0" style="left:304px;top:400px"></i></div>
        ${top.map((o, i) => `<div class="sheet" style="--n:${i + 2.1}">${coverHtml(o)}<div class="see">${hitHtml(o.r)}</div><i class="an" data-l="l${i + 1}" style="left:${o.r[0] + o.r[2]}px;top:${o.r[1] + 14}px"></i></div>`).join('')}</div>
      <ul class="labels">${labels.map(([k, a, b]) => `<li id="${k}"><b>${a}</b><span>${b.replace('&', '&amp;')}</span></li>`).join('')}</ul><svg class="lines" aria-hidden="true"></svg>
      <div class="ctl"><div class="seg" role="group" aria-label="View"><button data-act="view" data-v="3d" aria-pressed="${!view.flat}">Layers</button><button data-act="view" data-v="flat" aria-pressed="${view.flat}">Flat</button></div><label ${view.flat ? 'hidden' : ''}>Spread<input type="range" id="gap" min="0" max="150" value="${view.gap}"></label></div></section>
      <section class="panel" aria-label="Details"><p class="st ${st}">${STATUS[st]}</p><h2>${pub(p).name.replace('&', '&amp;')}</h2><p class="u">${url(p)}</p>
        <p class="big ${n ? '' : 'ok'}">${n}%</p><p class="say">${n ? `of the ${p.ad.name} ad is hidden under ${names(p)}.` : `hidden. The ${p.ad.name} ad is fully visible.`}</p>
        <dl>${n ? `${top.map((o) => `<div><dt>${cap(o.kind)} won by</dt><dd>${o.bidder}</dd></div>`).join('')}<div><dt>First seen</dt><dd>${since(p)}</dd></div>` : `<div><dt>Clear since</dt><dd>${clearSince(p)}</dd></div>`}<div><dt>Checks with hidden ads</dt><dd>${checks(p).filter((c) => hidden(c.rects)).length} of ${checks(p).length}</dd></div></dl>
        <div class="go">${st === 'open' && !state[p.id]?.extra ? '<button class="btn" data-act="send">Report to publisher</button>' : st === 'sent' && !state[p.id].extra ? `<button class="btn" data-act="check" ${busy ? 'disabled' : ''}>${busy === p.id ? 'Checking' : 'Check again'}</button>` : ''}<a class="btn b2" href="#/compare/${p.id}">Compare dates</a></div>
        ${st === 'sent' && state[p.id].extra ? `<p class="note">The last check improved it, but part of the ad is still hidden.</p>` : ''}</section></div>
      <section class="dock" aria-label="Pages, worst first"><ul>${queue().map((x) => `<li><a href="#/today/${x.id}" ${x === p ? 'aria-current="true"' : ''}>${flatPage(x)}<span class="t"><em class="${pct(x) ? '' : 'ok'}">${pct(x)}%</em><b>${pub(x).name.replace('&', '&amp;')}</b><span>${status(x) === 'open' ? cap(covers(x).map((o) => o.kind).join(', ')) : STATUS[status(x)]}</span></span></a></li>`).join('')}</ul></section>`;
  },

  compare(p) {
    const c = checks(p);
    const b = Math.min(view.b ?? c.length - 1, c.length - 1), a = view.a ?? Math.max(0, c.findIndex((x) => hidden(x.rects) !== hidden(c[b].rects)));
    const [ha, hb] = [hidden(c[a].rects), hidden(c[b].rects)];
    const opts = (k) => c.map((x, i) => `<option value="${i}" ${i === k ? 'selected' : ''}>${x.date}</option>`).join('');
    return `<div class="cmp"><section class="side"><h1>Compare dates</h1><label>Page<select id="cp">${PAGES.map((x) => `<option value="${x.id}" ${x === p ? 'selected' : ''}>${pub(x).name}: ${x.title}</option>`).join('')}</select></label>
      <div class="pairs"><label>Left<select id="ca">${opts(a)}</select></label><label>Right<select id="cb">${opts(b)}</select></label></div>
      <p class="say big2">${ha === hb ? `No change. ${ha}% hidden on both dates.` : hb < ha ? `Better. Hidden area went from ${ha}% to ${hb}%.` : `Worse. Hidden area went from ${ha}% to ${hb}%.`}</p>
      <h2>Every check</h2><ol class="hist">${c.map((x) => `<li><span>${x.date}</span><i><i style="width:${hidden(x.rects)}%"></i></i><b class="${hidden(x.rects) ? '' : 'ok'}">${hidden(x.rects) ? hidden(x.rects) + '%' : 'Clear'}</b></li>`).join('')}</ol><a class="btn b2" href="#/today/${p.id}">See the layers</a></section>
      <section class="wipe" id="wipe" aria-label="Captures"><div class="caps"><b>${c[a].date}<span>${ha ? ha + '% hidden' : 'Clear'}</span></b><b>${c[b].date}<span>${hb ? hb + '% hidden' : 'Clear'}</span></b></div>
        <div class="over"><div class="lay">${flatPage(p, c[a].rects)}</div><div class="lay two">${flatPage(p, c[b].rects)}</div><span class="grip" aria-hidden="true"></span><input type="range" id="cut" min="0" max="100" value="${view.cut ?? 50}" aria-label="Move the divider between both dates"></div></section></div>`;
  },

  publishers() {
    const rows = Object.entries(PUBLISHERS).map(([k, v]) => { const own = PAGES.filter((p) => p.pub === k).sort((a, b) => pct(b) - pct(a)); return { v, own, bad: own.filter(pct), worst: own[0] }; }).sort((a, b) => pct(b.worst) - pct(a.worst));
    return `<div class="page"><h1>Publishers</h1><p class="lead">The worst page of each publisher over the last checks.</p><ul class="pubs">${rows.map(({ v, own, bad, worst }) => `<li><a href="#/today/${worst.id}"><div class="mast ${v.face}" style="background:${v.color}">${v.name.replace('&', '&amp;')}</div><div class="in"><em class="${pct(worst) ? '' : 'ok'}">${pct(worst)}%</em><span class="say">${bad.length ? `${bad.length} of ${own.length} ${own.length === 1 ? 'page has' : 'pages have'} a hidden ad` : 'All pages are clear'}</span>
      <span class="bars" role="img" aria-label="${DATES.map((d, i) => `${d}: ${at(own, i)}%`).join(', ')}">${DATES.map((d, i) => { const n = at(own, i); return `<span><b>${n}%</b><i style="height:${n * 0.7 + 2}px"></i><small>${d}</small></span>`; }).join('')}</span></div></a></li>`).join('')}</ul></div>`;
  },
};
// Worst page on a date; the last bar follows the newest check
function at(own, i) { return Math.max(...own.map((p) => (i === DATES.length - 1 ? pct(p) : hidden(p.history[i])))); }
function clearSince(p) { const c = checks(p); let i = c.length - 1; while (i > 0 && !hidden(c[i - 1].rects)) i--; return c[i].date; }

/* ---------- stage ---------- */
// Leader lines follow the real corners, so they stay attached while the layers move.
function place() {
  const iso = $('iso'); if (!iso) return;
  const stage = iso.parentElement, box0 = stage.getBoundingClientRect(), small = innerWidth < 900;
  const W = box0.width, H = box0.height, room = small ? 0 : 200;
  const k = view.flat ? Math.min((H - (small ? 90 : 60)) / 620, 1.2) : 1.13 * Math.min((W - room - 40) / 730, (H - (small ? 50 : 40)) / 610);
  iso.style.left = `${(W - room) / 2 - 160 - (view.flat ? 0 : 14 * k)}px`;
  iso.style.top = `${H / 2 - 310 - (view.flat ? (small ? 25 : 10) : small ? 30 : 12)}px`;
  iso.style.setProperty('--gap', view.flat ? '.4px' : `${view.gap * 0.96 * k}px`);
  iso.style.transform = view.flat ? `perspective(2600px) rotateX(0deg) rotateZ(0deg) scale(${k})` : `perspective(2600px) rotateX(52deg) rotateZ(${view.turn}deg) scale(${k})`;
  iso.classList.toggle('flat', view.flat);
}
let until = 0, looping = false;
function follow(ms = 750) {
  until = Math.max(until, performance.now() + ms);
  if (looping) return;
  looping = true;
  const step = () => { lines(); if (performance.now() < until && $('iso')) requestAnimationFrame(step); else looping = false; };
  step();
}
function lines() {
  const stage = document.querySelector('.stage'); if (!stage) return;
  const s = stage.getBoundingClientRect(), svg = stage.querySelector('.lines');
  if (innerWidth < 900) { svg.innerHTML = ''; return; }
  const x = s.width - 192;
  let last = -99, out = '';
  [...stage.querySelectorAll('.labels li')].map((li) => { const r = stage.querySelector(`[data-l="${li.id}"]`).getBoundingClientRect(); return { li, x: r.left - s.left, y: r.top - s.top }; }).sort((a, b) => a.y - b.y).forEach((a) => {
    const y = Math.max(a.y, last + 76, 34); last = y;
    a.li.style.transform = `translate(${x}px, ${y - 14}px)`;
    out += `<path d="M${a.x} ${a.y}L${x - 34} ${y}H${x - 10}"/><rect x="${a.x - 5}" y="${a.y - 5}" width="10" height="10"/>`;
  });
  svg.innerHTML = out;
}

/* ---------- shell ---------- */
const NAV = ['today', 'compare', 'publishers'];
let current = '', busy = '';
function route() { const [v, id] = location.hash.replace(/^#\/?/, '').split('/'); return { v: NAV.includes(v) ? v : 'today', p: PAGES.find((x) => x.id === id) || queue()[0] }; }
function render() {
  const { v, p } = route();
  const a = document.activeElement, keep = a && main.contains(a) && (a.id ? '#' + a.id : a.dataset.act ? `[data-act="${a.dataset.act}"]${a.dataset.v ? `[data-v="${a.dataset.v}"]` : ''}` : a.getAttribute('href') ? `[href="${a.getAttribute('href')}"]` : '');
  const had = a && main.contains(a), dock = document.querySelector('.dock ul')?.scrollLeft || 0, fresh = current !== v + p.id;
  $('nav').innerHTML = NAV.map((n) => `<a href="#/${n}${n === 'publishers' ? '' : '/' + p.id}"${n === v ? ' aria-current="page"' : ''}>${cap(n)}</a>`).join('');
  main.className = v; main.innerHTML = VIEWS[v](p);
  document.title = `${v === 'publishers' ? 'Publishers' : `${pub(p).name}, ${pct(p)}% hidden`} | Unstack`;
  if (v === 'today') {
    const d = document.querySelector('.dock ul'); d.scrollLeft = dock;
    const on = d.querySelector('[aria-current]')?.parentElement; if (on && fresh) { const l = on.offsetLeft - d.offsetLeft; if (l < d.scrollLeft || l + on.offsetWidth > d.scrollLeft + d.clientWidth) d.scrollLeft = l - 20; }
    place();
    if (fresh && !view.flat) { $('iso').style.setProperty('--gap', '0px'); $('iso').getBoundingClientRect(); requestAnimationFrame(() => { place(); follow(900); }); }
    follow();
  }
  if (v === 'compare') wipe();
  if (had) (keep && main.querySelector(keep) || main).focus({ preventScroll: true });
  current = v + p.id;
}
function wipe() { const e = $('cut'); $('wipe').style.setProperty('--cut', e.value + '%'); view.cut = e.value; }
let timer;
function toast(text) { $('toast').textContent = text; $('toast').hidden = false; clearTimeout(timer); timer = setTimeout(() => ($('toast').hidden = true), 4000); }
function ask(title, body, action, then) {
  const d = $('dialog');
  d.innerHTML = `<form method="dialog"><h2 id="dt">${title}</h2>${body}<div class="foot"><button class="btn b2" value="">${action ? 'Cancel' : 'Close'}</button>${action ? `<button class="btn" value="ok">${action}</button>` : ''}</div></form>`;
  d.returnValue = ''; d.onclose = () => d.returnValue === 'ok' && then(); d.showModal();
}

const A = {
  view(el) { view.flat = el.dataset.v === 'flat'; document.querySelectorAll('.seg button').forEach((b) => b.setAttribute('aria-pressed', b === el)); $('gap').parentElement.hidden = view.flat; place(); follow(); },
  send() {
    const { p } = route(), n = pct(p);
    ask('Report to publisher', `<p>To: adops@${pub(p).site}</p><label>Message<textarea rows="7">Hi,\n\nOn ${url(p)}, ${n}% of the ${p.ad.name} ad is hidden under ${names(p)}. We first saw it on ${since(p)} in the iPhone view.\n\nCould you move or remove what covers it? We will check the page again after your change.</textarea></label><p class="u">This demo does not send email. It only marks the page as reported.</p>`, 'Mark as reported', () => { state[p.id] = { sent: true }; save(); render(); toast(`${pub(p).name} marked as reported`); });
  },
  check() {
    const { p } = route();
    busy = p.id; render();
    setTimeout(() => { busy = ''; if (state[p.id]) { state[p.id].extra = true; save(); } current = ''; render(); toast(pct(p) ? `${pub(p).name}: ${pct(p)}% still hidden` : `${pub(p).name} is clear`); }, 1400);
  },
  about() { ask('About this demo', '<p>Unstack shows when one ad covers another on a mobile page, how much is hidden and whether it was fixed.</p><p>It is a portfolio demo. The publishers, brands, bidders and pages are made up. The percentages are measured on the sample pages, and new checks are simulated.</p><p><button type="button" class="btn b2" data-act="reset">Restore sample data</button></p>'); },
  reset() { $('dialog').close(); state = {}; save(); Object.assign(view, { flat: false, gap: 100, turn: -34, a: undefined, b: undefined }); current = ''; location.hash = '#/today'; render(); toast('Sample data restored'); },
};
document.addEventListener('click', (e) => { const el = e.target.closest('[data-act]'); if (el && !el.disabled) A[el.dataset.act](el); });
document.addEventListener('input', (e) => { if (e.target.id === 'gap') { view.gap = +e.target.value; place(); follow(); } if (e.target.id === 'cut') wipe(); });
document.addEventListener('change', (e) => {
  const t = e.target;
  if (t.id === 'cp') { location.hash = '#/compare/' + t.value; }
  if (t.id === 'ca' || t.id === 'cb') { view[t.id[1]] = +t.value; const o = t.id === 'ca' ? 'cb' : 'ca'; view[o[1]] = +$(o).value; render(); }
});
// Drag the page sideways to turn it
let drag = null;
document.addEventListener('pointerdown', (e) => { if (!view.flat && e.button === 0 && e.target.closest('.stage') && !e.target.closest('.ctl')) { drag = { x: e.clientX, turn: view.turn }; $('iso').classList.add('drag'); } });
document.addEventListener('pointermove', (e) => { if (drag) { view.turn = Math.max(-58, Math.min(-12, drag.turn + (e.clientX - drag.x) * 0.12)); place(); follow(60); } });
for (const n of ['pointerup', 'pointercancel']) document.addEventListener(n, () => { drag = null; $('iso')?.classList.remove('drag'); });
addEventListener('resize', () => { place(); follow(); });
addEventListener('hashchange', () => { const { v, p } = route(); if (current !== v + p.id) { view.a = view.b = undefined; const y = scrollY; const same = current.startsWith(v); render(); scrollTo(0, same && innerWidth >= 900 ? y : 0); } });
render();
