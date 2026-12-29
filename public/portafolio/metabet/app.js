import { SPORTS, groupSports } from './leagues.js';
import { findGames, MAX } from './games.js';
import { FEEDS, money, quote } from './feeds.js';
import { LOGOS } from './logos.js';

const $ = id => document.getElementById(id);
const esc = s => String(s).replace(/[&<>"]/g, c => `&#${c.charCodeAt(0)};`);
const PER = ['per week', 'per month', 'for the season'];
const on = new Set(['score', 'odds', 'names', 'table', 'media']);
let games = [], shown = [], game = null, extra = 'table';

const pad = n => String(n).padStart(2, '0');
const iso = d => `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
const day = s => { const [y, m, d] = s.split('-').map(Number); return new Date(y, m - 1, d); };
const time = d => d.toLocaleTimeString('en-US', { hour: 'numeric', minute: '2-digit' });
const date = (d, o) => d.toLocaleDateString('en-US', o);
const nameOf = g => g.title ?? `${g.sides[0][0]} at ${g.sides[1][0]}`;
const plain = s => s.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase();
// Logo oficial si está en img/equipos; si no, una insignia con las siglas
const mark = (g, i) => { const [, s, , bg = '#40557a', ink = '#fff'] = g.sides[i]; return g.solo ? '' : LOGOS[s] ? `<img class="mark" src="img/equipos/${LOGOS[s]}" alt="">` : `<span class="mark" aria-hidden="true" style="background:${bg};color:${ink}">${s}</span>`; };
const onTv = f => game.tv && f.tv;
const rows = list => list.map(([a, b]) => `<dt>${a}</dt><dd>${esc(b)}</dd>`).join('');

function search() {
  const from = $('from').value, to = $('to').value;
  $('to').classList.toggle('bad', !!from && !!to && to < from);
  if (!from || !to) return empty('Choose both dates', 'The list needs a first and a last day.');
  if (to < from) return empty('The dates are reversed', 'Pick a last day after the first one.');
  games = findGames({ sport: $('sport').value, from: day(from), to: day(to) });
  filter();
}
function filter() {
  const q = plain($('q').value.trim());
  shown = games.filter(g => plain(`${nameOf(g)} ${g.sides.map(s => s[0]).join(' ')} ${g.channel} ${g.place}`).includes(q));
  if (!shown.length) return empty(`Nothing matches “${esc($('q').value.trim())}”`, 'Clear the search or choose more days.');
  if (!shown.some(g => g.id === game?.id)) game = shown.find(g => !q && g.date.getDay() === 4) ?? shown[0];
  let last = '';
  $('games').innerHTML = shown.map(g => {
    const d = date(g.date, { weekday: 'long', month: 'short', day: 'numeric' }), h = d === last ? '' : `<h3>${d}</h3>`; last = d;
    return `${h}<button type="button" data-id="${g.id}"${g.id === game.id ? ' aria-current="true"' : ''}><b>${g.solo ? nameOf(g) : g.sides.map(([n], i) => `<span class="side">${mark(g, i)}${n}</span>`).join('')}</b><small>${time(g.date)}</small><small>${g.channel}</small><small>${g.tv ? 'TV and phone' : 'Phone only'}</small></button>`;
  }).join('');
  $('count').textContent = games.length >= MAX ? `First ${MAX}` : `${shown.length} found`;
  $('csv').hidden = false;
  paint();
}
function empty(title, text) { shown = []; $('count').textContent = ''; $('csv').hidden = true; $('games').innerHTML = `<p><b>${title}</b>${text}</p>`; }

// Lo naranja del anuncio: solo los datos elegidos que esa pantalla permite
function sport(tv) {
  const g = game, score = on.has('score'), names = on.has('names'), media = on.has('media') && !g.solo, line = FEEDS.find(f => f.key === extra && on.has(f.key));
  const label = i => names ? g.sides[i][0] : g.solo ? '' : ['Visitor', 'Home'][i], num = i => score ? `<i>${g.score[i]}</i>` : '';
  let h = '';
  if (score || names || media) h += `<div class="duel">${[0, 1].map(i => `<div>${label(i)}<p>${media ? mark(g, i) : ''}${num(i)}</p></div>`).join('')}</div>`;
  if (!tv && on.has('odds')) h += `<div class="odds">${g.sides.map(([, s], i) => `<span>${s} ${g.odds[i]}</span>`).join('')}</div>`;
  if (line) h += `<p class="extra">${line.value(g)}</p>`;
  return h && `<div class="sport">${h}</div>`;
}
function paint() {
  const g = game, p = +$('period').value, q = quote(on, p), picked = FEEDS.filter(f => on.has(f.key));
  $('title').innerHTML = g.solo ? nameOf(g) : `${mark(g, 0)}${g.sides[0][0]} at ${mark(g, 1)}${g.sides[1][0]}`;
  $('when').textContent = `${date(g.date, { weekday: 'long', month: 'long', day: 'numeric' })}, ${time(g.date)}. ${g.league}. Sample game`;
  $('tvad').innerHTML = g.tv ? `<div class="bar"><img src="img/tendero.webp" alt="">${sport(true)}<div class="own"><b>Mi Tiendita</b><span class="cta" lang="es">3 días gratis</span></div></div>` : '';
  $('webad').innerHTML = `<img src="img/anuncio.webp" alt="Mi Tiendita ad: a shopkeeper giving two thumbs up, with the words Abre hoy">${sport(false)}<div class="row"><img src="img/mitiendita.svg" alt=""><b>Mi Tiendita</b><span class="cta" lang="es">3 días gratis</span></div>`;
  $('tvnote').textContent = !g.tv ? 'This league has no data for TV ads.' : on.has('odds') ? 'Odds cannot run on TV, so they are left out.' : 'Runs under the film.';
  $('webnote').textContent = 'Inside an article.';
  $('fgame').innerHTML = rows([['Place', g.place], ['Channel', g.channel], [g.solo ? 'Leaders' : g.points === 2.5 ? 'Won–drawn–lost' : 'Season record', g.solo ? g.sides.map(s => s[0]).join(', ') : g.records.join(', ')], ['Injuries', g.out ? `${g.out} out` : 'None'], ['Excitement', `${g.excitement} of 100`]]);
  $('fodds').innerHTML = `<table><thead><tr><th scope="col"><span class="sr">Side</span></th>${g.solo ? '' : '<th scope="col">Spread</th>'}<th scope="col">To win</th></tr></thead><tbody>${g.sides.map(([n], i) => `<tr><th scope="row">${n}</th>${g.solo ? '' : `<td>${g.odds[i]}</td>`}<td>${g.solo ? g.odds[i] : g.win[i]}</td></tr>`).join('')}</tbody></table>${g.points ? `<dl><dt>Total ${g.points === 2.5 ? 'goals' : 'points'}</dt><dd>${g.points}</dd></dl>` : ''}`;
  $('fad').innerHTML = rows([['Advertiser', 'Mi Tiendita'], ['On phone', `${picked.length} data ${picked.length === 1 ? 'type' : 'types'}`], ['On TV', g.tv ? `${picked.filter(onTv).length} data ${picked.filter(onTv).length === 1 ? 'type' : 'types'}` : 'Not available'], ['Cost', `${money(q.total)} ${PER[p]}`]]);
  for (const f of FEEDS) {
    const li = $('f-' + f.key);
    li.querySelector('.price').textContent = money(f.price[p]);
    li.querySelector('small').innerHTML = `<span>${esc(f.value(g))}</span><span>${onTv(f) ? 'TV and phone' : 'Phone only'}</span>`;
  }
  $('pack').textContent = q.pack ? `${q.pack.name} together save ${money(q.pack.save)}` : '';
  $('per').textContent = PER[p]; $('total').textContent = money(q.total); $('said').textContent = '';
}
function summary() {
  const p = +$('period').value, picked = FEEDS.filter(f => on.has(f.key)), q = quote(on, p);
  return [`${nameOf(game)}, ${$('when').textContent}`, `Channel: ${game.channel}. Place: ${game.place}.`, '', ...picked.map(f => `${f.name}: ${money(f.price[p])} (${onTv(f) ? 'TV and phone' : 'phone only'})`), ...(q.pack ? [`${q.pack.name} together: −${money(q.pack.save)}`] : []), `Total: ${money(q.total)} ${PER[p]}`, '', 'Sample data and prices.'].join('\n');
}

$('sport').innerHTML = groupSports(SPORTS).map(g => `<optgroup label="${esc(g.category)}">${g.items.map(s => `<option value="${s.value}">${esc(s.name)}${s.ctv ? '' : ' (phone only)'}</option>`).join('')}</optgroup>`).join('');
$('feeds').innerHTML = FEEDS.map(f => `<li id="f-${f.key}"><label><input type="checkbox" value="${f.key}"${on.has(f.key) ? ' checked' : ''}><b>${f.name}</b><span class="price"></span><small></small></label></li>`).join('');
$('sport').value = 'soccer';
const start = new Date(); start.setHours(0, 0, 0, 0);
const end = new Date(start); end.setDate(end.getDate() + 6);
$('from').value = iso(start); $('to').value = iso(end);

$('find').addEventListener('submit', e => e.preventDefault());
$('sport').addEventListener('change', () => { $('q').value = ''; game = null; search(); });
for (const id of ['from', 'to']) $(id).addEventListener('change', search);
$('q').addEventListener('input', () => games.length && filter());
$('period').addEventListener('change', paint);
$('feeds').addEventListener('change', e => {
  const { value, checked } = e.target;
  checked ? on.add(value) : on.delete(value);
  // El anuncio lleva una sola línea extra: la última que se prendió
  if (checked && FEEDS.find(f => f.key === value).line) extra = value;
  else if (!on.has(extra)) extra = FEEDS.find(f => f.line && on.has(f.key))?.key;
  paint();
});
$('games').addEventListener('click', e => {
  const b = e.target.closest('button'); if (!b) return;
  game = games.find(g => g.id === b.dataset.id);
  $('games').querySelector('[aria-current]')?.removeAttribute('aria-current');
  b.setAttribute('aria-current', 'true');
  paint();
});
$('copy').addEventListener('click', async () => {
  try { await navigator.clipboard.writeText(summary()); $('said').textContent = 'Copied'; }
  catch { $('said').textContent = 'The browser blocked copying. Allow it and try again.'; }
});
$('csv').addEventListener('click', () => {
  const cell = v => `"${String(v).replace(/"/g, '""')}"`;
  const csv = [['Date', 'Time', 'Game', 'League', 'Channel', 'Place', 'TV ads'], ...shown.map(g => [iso(g.date), time(g.date), nameOf(g), g.league, g.channel, g.place, g.tv ? 'Yes' : 'No'])].map(r => r.map(cell).join(',')).join('\r\n');
  const a = Object.assign(document.createElement('a'), { href: URL.createObjectURL(new Blob(['\ufeff' + csv], { type: 'text/csv' })), download: `games-${$('sport').value}.csv` });
  a.click(); setTimeout(() => URL.revokeObjectURL(a.href), 1000);
});
$('about').addEventListener('click', () => $('info').showModal());
$('info').addEventListener('click', e => { if (e.target === $('info')) $('info').close(); });
search();
