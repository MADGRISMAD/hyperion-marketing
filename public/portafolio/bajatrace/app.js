'use strict';
const $ = (id) => document.getElementById(id);
const esc = (s) => String(s ?? '').replace(/[&<>"']/g, (c) => `&#${c.charCodeAt(0)};`);
const fmt = (n) => n.toLocaleString('es-MX');
const plural = (n, one, many = one + 's') => `${fmt(n)} ${n === 1 ? one : many}`;
const KEY = 'bajatrace-prueba';

let D;
try { D = JSON.parse(localStorage.getItem(KEY)); } catch { /* sin almacenamiento */ }
D ||= seed();
const store = () => { try { localStorage.setItem(KEY, JSON.stringify(D)); } catch { /* sigue en memoria */ } };

/* ---------- consultas ---------- */
const lotOf = (id) => D.lots.find((l) => l.id === id);
const shipOf = (id) => D.shipments.find((s) => s.id === id);
const inLot = (id) => D.pallets.filter((p) => p.lot === id);
const recallOf = (p) => D.recalls.find((r) => r.lot === p.lot && r.parcel === p.parcel);
const inRecall = (r) => D.pallets.filter((p) => p.lot === r.lot && p.parcel === r.parcel);
const boxes = (list) => list.length * BOXES;
const clientOf = (s) => `${CLIENTS[s.client].name}, ${CLIENTS[s.client].city}`;
const STAGES = ['Agricultor', 'Empaque', 'Transporte', 'Distribuidor'];
const stageOf = (p) => p.shipment ? (shipOf(p.shipment).status === 'Entregado' ? 'Distribuidor' : 'Transporte') : p.spot ? 'Empaque' : 'Agricultor';
const placeOf = (p) => ({
  Agricultor: () => 'En el rancho, sin empacar',
  Empaque: () => `Patio, ${p.spot.toLowerCase()}`,
  Transporte: () => `${p.shipment}, en camino`,
  Distribuidor: () => `${p.shipment}, entregado`,
})[stageOf(p)]();
// qué toca hacer con una tarima afectada, y cómo se llama cuando ya se hizo
const TASK = {
  Agricultor: ['No empacar', 'Apartada'], Empaque: ['Detenida', 'Apartada'],
  Transporte: ['Avisar al chofer', 'Chofer avisado'], Distribuidor: ['Avisar al cliente', 'Cliente avisado'],
};
const isDone = (p) => !!recallOf(p)?.done.includes(p.id);
const taskOf = (p) => TASK[stageOf(p)][isDone(p) ? 1 : 0];
const NORMAL = { Agricultor: 'Por empacar', Empaque: 'Disponible', Transporte: 'En camino', Distribuidor: 'Entregada' };
const palletState = (p) => recallOf(p)
  ? `<span class="${isDone(p) ? '' : 'bad'}">${taskOf(p)}</span>`
  : `<span class="${stageOf(p) === 'Transporte' ? 'way' : ''}">${NORMAL[stageOf(p)]}</span>`;
function lotState(lot) {
  const r = D.recalls.find((x) => x.lot === lot.id);
  if (r) return r.status === 'Cerrado' ? 'Retiro cerrado' : `<span class="bad">${r.status === 'Activo' ? 'En retiro' : r.status}</span>`;
  const stages = [...new Set(inLot(lot.id).map(stageOf))];
  if (stages.length > 1) return 'En varias etapas';
  return stages[0] === 'Transporte' ? '<span class="way">En camino</span>' : { Agricultor: 'Por empacar', Empaque: 'En empaque', Distribuidor: 'Entregado' }[stages[0]];
}

/* ---------- mapa ---------- */
let picked = null; // nodo elegido en el mapa: { key, ids }
function nodesOf(lot) {
  const all = inLot(lot.id);
  const group = (key, title, list, extra = {}) => ({ key, title, list, bad: list.filter(recallOf), ...extra });
  const parcels = lot.parcels.map(([name]) => group(name, name, all.filter((p) => p.parcel === name)));
  const ships = [...new Set(all.map((p) => p.shipment).filter(Boolean))].map((id) => group(id, `Embarque ${id}`, all.filter((p) => p.shipment === id), { ship: shipOf(id) }));
  const yard = all.filter((p) => stageOf(p) === 'Empaque');
  if (yard.length) ships.push(group('patio', 'En patio del empaque', yard));
  return { all, parcels, outs: ships };
}
function mapSVG(lot) {
  const { all, parcels, outs } = nodesOf(lot);
  const X = [230, 500, 830, 1080];
  const k = Math.min(10, 110 / all.length);
  const slot = 125;
  const H = Math.max(240, (Math.max(parcels.length, outs.length) - 1) * slot + 110);
  const top = 40;
  const mid = top + H / 2;
  const place = (list) => list.forEach((n, i) => (n.y = mid + (i - (list.length - 1) / 2) * slot));
  place(parcels); place(outs);
  const on = (list) => (picked && list.some((p) => picked.ids.includes(p.id)) ? ' on' : '');
  let flows = '';
  const flow = (x1, y1, x2, y2, list, dash) => {
    if (!list.length) return;
    const m = (x1 + x2) / 2;
    flows += `<path class="flow${on(list)}" d="M${x1} ${y1}C${m} ${y1} ${m} ${y2} ${x2} ${y2}" stroke="var(--${recallOf(list[0]) ? 'cherry' : 'teal'})" stroke-width="${list.length * k}"${dash ? ' stroke-dasharray="14 9"' : ''}/>`;
  };
  let y = mid - (all.length * k) / 2;
  for (const n of parcels) {
    const h = n.list.length * k;
    flow(X[0], n.y, X[1], y + h / 2, n.list);
    y += h;
  }
  y = mid - (all.length * k) / 2;
  for (const n of outs) {
    let ny = n.y - (n.list.length * k) / 2;
    for (const part of [n.list.filter((p) => !recallOf(p)), n.bad]) {
      const h = part.length * k;
      flow(X[1], y + h / 2, X[2], ny + h / 2, part);
      if (n.ship) flow(X[2], ny + h / 2, X[3], ny + h / 2, part, n.ship.status !== 'Entregado');
      y += h; ny += h;
    }
  }
  const node = (n, x, texts, label, box, color) => {
    const h = n.list.length * k + 10;
    const press = picked?.key === n.key + x;
    return `<g class="node${on(n.list)}" role="button" tabindex="0" aria-pressed="${press}" aria-label="${esc(label)}" data-act="node" data-key="${esc(n.key + x)}" data-ids="${n.list.map((p) => p.id)}">
      <rect class="hit" x="${box[0]}" y="${box[1]}" width="${box[2]}" height="${box[3]}" rx="6"/>
      <rect class="pin" x="${x - 8}" y="${n.y - h / 2}" width="16" height="${h}" rx="8" fill="#fff" stroke="var(--${color || (n.bad.length ? 'cherry' : 'blue')})" stroke-width="4"/>${texts}</g>`;
  };
  const t = (x, ty, s, cls = '', anchor = 'start') => `<text x="${x}" y="${ty}" text-anchor="${anchor}" class="${cls}">${esc(s)}</text>`;
  let nodes = '';
  for (const n of parcels) {
    const sub = plural(boxes(n.list), 'caja') + (n.bad.length ? ', ' + reviewWord(n.bad[0]) : '');
    nodes += node(n, X[0], t(208, n.y - 3, n.title, 'a', 'end') + t(208, n.y + 17, sub, n.bad.length ? 'bad' : '', 'end'), `${n.title}: ${sub}`, [10, n.y - 44, 236, 88]);
  }
  const L = { key: 'lote', y: mid, list: all, bad: [] };
  const lh = all.length * k + 20;
  nodes += `<g class="node on" role="img" aria-label="${lot.id}: ${plural(boxes(all), 'caja')}" style="cursor:default"><rect x="${X[1] - 12}" y="${mid - lh / 2}" width="24" height="${lh}" rx="12" fill="#fff" stroke="var(--ink)" stroke-width="5"/>${t(X[1], mid - lh / 2 - 12, 'Lote ' + L.list[0].lot, 'a', 'middle')}${t(X[1], mid + lh / 2 + 26, `${plural(boxes(all), 'caja')}, ${plural(all.length, 'tarima')}`, '', 'middle')}</g>`;
  for (const n of outs) {
    const h = n.list.length * k + 10;
    const warn = n.bad.length ? plural(n.bad.length, 'tarima') + (n.bad.length === 1 ? ' afectada' : ' afectadas') : '';
    if (n.ship) {
      nodes += node(n, X[2], t(X[2] + 20, n.y - h / 2 - 9, n.title, 'a') + (warn ? t(X[2] + 20, n.y + h / 2 + 18, warn, 'bad') : ''), `${n.title}: ${n.ship.status}. ${warn}`, [X[2] - 14, n.y - h / 2 - 28, 170, h + 54]);
      const got = n.ship.status === 'Entregado';
      nodes += node(n, X[3], t(X[3] + 20, n.y - 3, clientOf(n.ship), 'a') + t(X[3] + 20, n.y + 17, `${plural(boxes(n.list), 'caja')} ${got ? 'recibidas' : '· llega ' + n.ship.eta}`.replace(' ·', ',').replace('llega por', 'llegada por')), `${clientOf(n.ship)}: ${got ? 'recibido' : 'llega ' + n.ship.eta}`, [X[3] - 14, n.y - Math.max(30, h / 2 + 6), 288, Math.max(60, h + 12)], got ? '' : 'control');
    } else {
      const sub = warn || `${plural(n.list.length, 'tarima')} ${n.list.length === 1 ? 'disponible' : 'disponibles'}`;
      nodes += node(n, X[2], t(X[2] + 22, n.y - 3, n.title, 'a') + t(X[2] + 22, n.y + 17, sub, warn ? 'bad' : ''), `${n.title}: ${sub}`, [X[2] - 14, n.y - 36, 220, 72]);
    }
  }
  if (!outs.length) nodes += t(X[1] + 40, mid + 5, 'Todavía no se empaca');
  const heads = [[28, 'Agricultor'], [X[1], 'Empaque', 'middle'], [X[2], 'Transporte', 'middle'], [X[3], 'Distribuidor', 'middle']].map(([x, s, a]) => t(x, 30, s, 'col', a)).join('');
  return `<svg class="map${picked ? ' sel' : ''}" viewBox="0 0 1366 ${top + H + 10}" role="group" aria-label="Recorrido del lote, de la parcela al distribuidor">${heads}<g fill="none">${flows}</g>${nodes}</svg>${mapList(parcels, outs, all)}`;
}
const reviewWord = (p) => ({ 'En revisión': 'en revisión', Activo: 'en retiro', Cerrado: 'retiradas' })[recallOf(p).status];
// En el celular el mapa se vuelve una lista por etapa.
function mapList(parcels, outs, all) {
  const row = (n, x, sub) => `<button type="button" data-act="node" data-key="${esc(n.key + x)}" data-ids="${n.list.map((p) => p.id)}" aria-pressed="${picked?.key === n.key + x}"><strong>${esc(n.title)}<em style="font-style:normal">${fmt(boxes(n.list))}</em></strong>${sub ? esc(sub) : ''}<span aria-hidden="true">${n.list.length - n.bad.length ? `<i style="width:${((n.list.length - n.bad.length) / all.length) * 100}%"></i>` : ''}${n.bad.length ? `<i class="x" style="width:${(n.bad.length / all.length) * 100}%"></i>` : ''}</span></button>`;
  return `<div class="steps"><h3>De dónde salió</h3>${parcels.map((n) => row(n, 230)).join('')}<h3>A dónde fue</h3>${outs.map((n) => row(n, 830, n.ship ? `${clientOf(n.ship)}, ${n.ship.status.toLowerCase()}` : '')).join('') || '<p>Todavía no se empaca</p>'}</div>`;
}

/* ---------- pantallas ---------- */
const head = (title, text, actions = '', back = '') => `<div class="top"><div>${back}<h1>${title}</h1>${text ? `<p>${text}</p>` : ''}</div>${actions}</div>`;
const table = (cols, rows, cls = 'stack') => `<div class="scroll"><table class="${cls}"><thead><tr>${cols.map((c) => `<th scope="col">${c}</th>`).join('')}</tr></thead><tbody>${rows.map((r) => `<tr>${r.map((c) => `<td>${c}</td>`).join('')}</tr>`).join('')}</tbody></table></div>`;
const palletBtn = (p) => `<button type="button" class="link" data-act="pallet" data-id="${p.id}">${p.id}</button>`;
const filters = (name, list, now) => `<div class="filters" role="group" aria-label="Filtrar">${list.map((f) => `<button type="button" data-act="filter" data-name="${name}" data-value="${f}" aria-pressed="${f === now}">${f}</button>`).join('')}</div>`;
const F = { lotes: 'Todos', embarques: 'Todos', participantes: 'Todos', stock: null };

const VIEWS = {
  rastreo(id) {
    if (!id) {
      const products = ['Todos', ...new Set(D.lots.map((l) => l.product))];
      const list = D.lots.filter((l) => F.lotes === 'Todos' || l.product === F.lotes);
      return head('Lotes', 'Abre un lote para ver de dónde salió y a dónde llegó') +
        `<section class="card"><div class="tabhead"><h2>${plural(list.length, 'lote')}</h2>${filters('lotes', products, F.lotes)}</div>${table(['Lote', 'Producto', 'Rancho', 'Cosecha', 'Cajas', 'Estado'], list.map((l) => [`<a href="#/rastreo/${l.id}"><b>${l.id}</b></a>`, l.product, l.ranch, l.date, fmt(boxes(inLot(l.id))) + '<span class="unit"> cajas</span>', lotState(l)]))}</section>`;
    }
    const lot = lotOf(id);
    if (!lot) return head('No encontramos ese lote', `Revisa el código ${esc(id)} o búscalo en la lista.`, '', '<a class="back" href="#/rastreo">Todos los lotes</a>');
    const all = inLot(id);
    const recalls = D.recalls.filter((r) => r.lot === id);
    const r = recalls.find((x) => x.status !== 'Cerrado') || recalls[0];
    const bad = all.filter(recallOf);
    const list = picked ? all.filter((p) => picked.ids.includes(p.id)) : bad.length ? bad : all;
    const count = (stage) => boxes((bad.length ? bad : all).filter((p) => stageOf(p) === stage));
    const action = !r ? '<button type="button" class="btn" data-act="review">Poner en revisión</button>'
      : r.status === 'En revisión' ? `<button type="button" class="btn hot" data-act="start" data-id="${r.id}">Iniciar retiro de ${plural(boxes(inRecall(r)), 'caja')}</button>`
        : `<a class="btn" style="display:inline-grid;place-items:center;text-decoration:none;color:inherit" href="#/retiros">Ver retiro ${r.id}</a>`;
    const title = picked ? 'Tarimas de lo que elegiste' : bad.length ? 'Tarimas afectadas' : 'Tarimas del lote';
    return head(`${lot.product}, lote ${lot.id}`, `Rancho ${lot.ranch}, ${lot.city}. Cosecha del ${lot.date}, ${lot.time}`,
      `<button type="button" class="btn" data-act="report">Descargar reporte</button>${action}`, '<a class="back" href="#/rastreo">Todos los lotes</a>') +
      `<section class="card">${mapSVG(lot)}</section><div class="low">
      <section class="card sum${bad.length ? ' alert' : ''}"><p class="big"><b>${fmt(boxes(bad.length ? bad : all))}</b>${bad.length ? 'cajas afectadas' : 'cajas en el lote'}</p>
      ${bad.length ? `<p>${esc(r.parcel)}, ${r.id}: ${r.status.toLowerCase()}</p>` : ''}
      <dl>${[['En el rancho', 'Agricultor'], ['En patio del empaque', 'Empaque'], ['En camino', 'Transporte'], ['Entregadas', 'Distribuidor']].filter(([, s]) => s !== 'Agricultor' || count(s)).map(([t, s]) => `<div><dt>${t}</dt><dd>${fmt(count(s))}</dd></div>`).join('')}</dl></section>
      <section class="card"><div class="tabhead"><h2 aria-live="polite">${title}</h2>${picked ? '<button type="button" class="link" data-act="clear">Quitar selección</button>' : bad.length && bad.length < all.length ? '<button type="button" class="link" data-act="all">Ver las ' + all.length + '</button>' : ''}</div>
      ${table(['Tarima', 'Parcela', 'Dónde está', 'Destino', 'Cajas', 'Estado'], list.map((p) => [palletBtn(p), `<span style="white-space:nowrap">${p.parcel}</span>`, placeOf(p), p.shipment ? clientOf(shipOf(p.shipment)) : 'Sin destino', `${BOXES}<span class="unit"> cajas</span>`, palletState(p)]))}</section></div>`;
  },

  inventario() {
    const products = [...new Set(D.lots.map((l) => l.product))];
    const get = (product, stage) => D.pallets.filter((p) => lotOf(p.lot).product === product && stageOf(p) === stage);
    const max = Math.max(...products.flatMap((a) => STAGES.map((s) => get(a, s).length)));
    const sum = (f) => fmt(boxes(D.pallets.filter(f)));
    const row = (a) => `<tr><td>${a}</td>${STAGES.map((s) => {
      const n = get(a, s).length;
      return `<td>${n ? `<button type="button" class="cell" data-act="stock" data-value="${a}|${s}" aria-pressed="${F.stock === a + '|' + s}" aria-label="${a} en ${s}: ${boxes(get(a, s))} cajas">${fmt(n * BOXES)}<i style="width:${(n / max) * 100}%"></i></button>` : '<span class="none">0</span>'}</td>`;
    }).join('')}<td class="num">${sum((p) => lotOf(p.lot).product === a)}</td></tr>`;
    const [a, s] = (F.stock || '').split('|');
    const list = F.stock ? get(a, s) : [];
    return head('Inventario', 'Cajas de cada producto en cada etapa de la cadena') +
      `<section class="card scroll"><table class="stock"><thead><tr><th scope="col">Producto</th>${STAGES.map((x) => `<th scope="col">${x}</th>`).join('')}<th scope="col" class="num">Total</th></tr></thead><tbody>${products.map(row).join('')}</tbody><tfoot><tr><td>Total</td>${STAGES.map((x) => `<td>${sum((p) => stageOf(p) === x)}</td>`).join('')}<td class="num">${sum(() => true)}</td></tr></tfoot></table></section>
      <section class="card gap"><div class="tabhead"><h2 aria-live="polite">${list.length ? `${a} en ${s.toLowerCase()}, ${plural(list.length, 'tarima')}` : 'Tarimas'}</h2></div>${list.length
        ? table(['Tarima', 'Lote', 'Dónde está', 'Cajas', 'Estado'], list.map((p) => [palletBtn(p), `<a href="#/rastreo/${p.lot}">${p.lot}</a>`, placeOf(p), `${BOXES}<span class="unit"> cajas</span>`, palletState(p)]))
        : '<p class="empty">Elige una cantidad de la tabla para ver sus tarimas.</p>'}</section>`;
  },

  embarques() {
    const list = D.shipments.filter((s) => F.embarques === 'Todos' || s.status === F.embarques);
    return head('Embarques', 'Lo que va en camino y lo que ya se entregó', '<button type="button" class="btn go" data-act="newship">Crear embarque</button>') +
      `<section class="card"><div class="tabhead"><h2>${plural(list.length, 'embarque')}</h2>${filters('embarques', ['Todos', 'En camino', 'Entregado'], F.embarques)}</div>${table(['Embarque', 'Destino', 'Transporte', 'Llegada', 'Cajas', 'Estado', ''], list.map((s) => {
        const ps = D.pallets.filter((p) => p.shipment === s.id);
        const bad = ps.filter((p) => recallOf(p) && !isDone(p)).length;
        return [`<button type="button" class="link" data-act="ship" data-id="${s.id}">${s.id}</button>`, clientOf(s), s.carrier, s.eta, fmt(boxes(ps)) + '<span class="unit"> cajas</span>',
          bad ? `<span class="bad">${s.status}, ${bad} con aviso</span>` : s.status === 'En camino' ? '<span class="way">En camino</span>' : s.status,
          s.status === 'En camino' ? `<button type="button" class="btn small" data-act="deliver" data-id="${s.id}">Marcar entregado</button>` : ''];
      }))}</section>`;
  },

  retiros() {
    const card = (r) => {
      const ps = inRecall(r);
      const done = ps.filter(isDone).length;
      const lot = lotOf(r.lot);
      const buttons = { 'En revisión': `<button type="button" class="btn" data-act="drop" data-id="${r.id}">Descartar revisión</button><button type="button" class="btn hot" data-act="start" data-id="${r.id}">Iniciar retiro</button>`, Activo: `<button type="button" class="btn go" data-act="close" data-id="${r.id}"${done < ps.length ? ' disabled' : ''}>Cerrar retiro</button>`, Cerrado: '' }[r.status];
      return `<section class="card recall"><header><div><h2>${r.id}: ${lot.product}, ${r.parcel.toLowerCase()}</h2><p><a href="#/rastreo/${r.lot}">${r.lot}</a>, desde el ${r.date}. <span class="${r.status === 'Cerrado' ? '' : 'bad'}">${r.status}</span></p></div>${buttons}</header>
        ${r.status === 'En revisión' ? `<p>${plural(boxes(ps), 'caja')} afectadas. Al iniciar el retiro podrás marcar cada aviso.</p>` : `<div class="track" role="progressbar" aria-label="Avance del retiro" aria-valuemin="0" aria-valuemax="${ps.length}" aria-valuenow="${done}"><i style="width:${(done / ps.length) * 100}%"></i></div><p>${done} de ${plural(ps.length, 'tarima')} resueltas</p>`}
        ${table(['Tarima', 'Dónde está', 'Cajas', 'Estado', ''], ps.map((p) => [palletBtn(p), placeOf(p), `${BOXES}<span class="unit"> cajas</span>`, palletState(p), r.status === 'Activo' && !isDone(p) ? `<button type="button" class="btn small" data-act="done" data-id="${p.id}">Marcar ${TASK[stageOf(p)][1].toLowerCase()}</button>` : '']))}</section>`;
    };
    const order = ['Activo', 'En revisión', 'Cerrado'];
    return head('Retiros', 'Producto en revisión o que se está retirando') + ([...D.recalls].sort((a, b) => order.indexOf(a.status) - order.indexOf(b.status)).map(card).join('') || '<section class="card"><p class="empty">No hay retiros. Para abrir uno, entra a un lote y ponlo en revisión.</p></section>');
  },

  participantes() {
    const list = PARTICIPANTS.filter((p) => F.participantes === 'Todos' || p.type === F.participantes);
    const load = (x) => {
      if (x.type === 'Agricultor') return D.pallets.filter((p) => 'Rancho ' + lotOf(p.lot).ranch === x.name);
      if (x.type === 'Empaque') return D.pallets.filter((p) => stageOf(p) !== 'Agricultor');
      return D.pallets.filter((p) => p.shipment && (shipOf(p.shipment).carrier === x.name || CLIENTS[shipOf(p.shipment).client].name === x.name));
    };
    return head('Participantes', 'Quién toca el producto en cada etapa') + `<section class="card"><div class="tabhead"><h2>${plural(list.length, 'participante')}</h2>${filters('participantes', ['Todos', ...STAGES], F.participantes)}</div>${table(['Nombre', 'Etapa', 'Ciudad', 'Lotes', 'Cajas manejadas'], list.map((x) => {
      const ps = load(x);
      return [`<b>${x.name}</b>`, x.type, x.city, plural(new Set(ps.map((p) => p.lot)).size, 'lote'), fmt(boxes(ps)) + '<span class="unit"> cajas</span>'];
    }))}</section>`;
  },
};
const NAV = [['rastreo', 'Rastreo'], ['inventario', 'Inventario'], ['embarques', 'Embarques'], ['retiros', 'Retiros'], ['participantes', 'Participantes']];

function route() {
  const [view, id] = location.hash.replace(/^#\/?/, '').split('/').map(decodeURIComponent);
  return VIEWS[view] ? { view, id } : { view: 'rastreo', id: 'L-2612-048' };
}
function render() {
  const { view, id } = route();
  const open = D.recalls.filter((r) => r.status !== 'Cerrado').length;
  $('nav').innerHTML = NAV.map(([k, t]) => `<a href="#/${k}"${k === view ? ' aria-current="page"' : ''}>${t}${k === 'retiros' && open ? `<b aria-label="${open} sin cerrar">${open}</b>` : ''}</a>`).join('');
  const tab = $('nav').querySelector('[aria-current]');
  $('nav').scrollLeft = tab.offsetLeft - $('nav').offsetLeft - 60;
  $('main').innerHTML = VIEWS[view](id);
  document.title = `${id && view === 'rastreo' ? id : NAV.find(([k]) => k === view)[1]} | BajaTrace`;
  $('codes').innerHTML = [...D.lots, ...D.shipments, ...D.pallets].map((x) => `<option value="${x.id}">`).join('');
}
// Redibuja sin perder el foco del teclado.
function redraw() {
  const a = document.activeElement?.closest('[data-act]');
  const sel = a && '[data-act="' + a.dataset.act + '"]' + ['key', 'id', 'value'].filter((k) => a.dataset[k]).map((k) => `[data-${k}="${a.dataset[k]}"]`).join('');
  render();
  const again = sel && [...$('main').querySelectorAll(sel)].find((e) => e.getClientRects().length);
  (again || (a && $('main')))?.focus({ preventScroll: true });
}
function commit(text) { store(); redraw(); toast(text); }

let timer;
function toast(text) {
  $('toast').textContent = text; $('toast').hidden = false;
  clearTimeout(timer); timer = setTimeout(() => ($('toast').hidden = true), 4000);
}

/* ---------- diálogos ---------- */
function dialog(title, text, body, buttons) {
  const d = $('dialog');
  d.innerHTML = `<form method="dialog"><div class="in"><h2 id="dt">${title}</h2>${text ? `<p>${text}</p>` : ''}${body}</div><div class="foot">${buttons}</div></form>`;
  d.onclose = null; d.returnValue = '';
  if (!d.open) d.showModal();
  d.scrollTop = 0;
  return d;
}
const CLOSE = '<button class="btn" value="">Cerrar</button>';
const CANCEL = '<button class="btn" value="">Cancelar</button>';
function ask(title, text, action, then, body = '', cls = 'go') {
  const d = dialog(title, text, body, `${CANCEL}<button class="btn ${cls}" value="ok">${action}</button>`);
  d.onclose = () => d.returnValue === 'ok' && then(new FormData(d.querySelector('form')));
}

// Code 128 C, que es el que usa la etiqueta GS1 de tarima.
const C128 = '212222 222122 222221 121223 121322 131222 122213 122312 132212 221213 221312 231212 112232 122132 122231 113222 123122 123221 223211 221132 221231 213212 223112 312131 311222 321122 321221 312212 322112 322211 212123 212321 232121 111323 131123 131321 112313 132113 132311 211313 231113 231311 112133 112331 132131 113123 113321 133121 313121 211331 231131 213113 213311 213131 311123 311321 331121 312113 312311 332111 314111 221411 431111 111224 111422 121124 121421 141122 141221 112214 112412 122114 122411 142112 142211 241211 221114 413111 241112 134111 111242 121142 121241 114212 124112 124211 411212 421112 421211 212141 214121 412121 111143 111341 131141 114113 114311 411113 411311 113141 114131 311141 411131 211412 211214 211232 2331112'.split(' ');
function barcode(digits) {
  const codes = [105, 102, ...digits.match(/../g).map(Number)];
  codes.push(codes.reduce((s, c, i) => s + c * (i || 1), 0) % 103, 106);
  let x = 0, d = '';
  for (const c of codes) [...C128[c]].forEach((w, i) => { if (i % 2 === 0) d += `M${x} 0h${w}v9h-${w}z`; x += +w; });
  return `<svg viewBox="0 0 ${x} 9" preserveAspectRatio="none" role="img" aria-label="Código de barras ${digits}"><path d="${d}"/></svg>`;
}
function sscc(p) {
  const base = '0750300010' + p.id.replace(/\D/g, '').padStart(7, '0');
  const sum = [...base].reverse().reduce((s, c, i) => s + c * (i % 2 ? 1 : 3), 0);
  return base + ((10 - (sum % 10)) % 10);
}
function showPallet(id, box) {
  const p = D.pallets.find((x) => x.id === id);
  const lot = lotOf(p.lot);
  const s = p.shipment && shipOf(p.shipment);
  const code = sscc(p);
  const packed = stageOf(p) !== 'Agricultor';
  const r = recallOf(p);
  const story = [['Cosecha', `${lot.date}, ${lot.time}`, `${p.parcel}, rancho ${lot.ranch}`]];
  if (packed) story.push(['Empaque', lot.date, `${BOXES} cajas, Empaque San Quintín`]);
  if (p.spot) story.push(['Patio', '', p.spot]);
  if (s) story.push(['Salida', s.out, `${s.id}, ${s.carrier}`], [s.status === 'Entregado' ? 'Entrega' : 'Llegada esperada', s.eta, clientOf(s)]);
  if (r) story.push([`${r.id}: ${r.status.toLowerCase()}`, r.date, taskOf(p), 1]);
  const prefix = 'C' + p.id.slice(1) + '-';
  dialog(`Tarima ${p.id}`, `${lot.product}, ${p.parcel.toLowerCase()}. ${placeOf(p)}`,
    (packed ? `<div class="label"><div><div><small>Producto</small><b>${lot.product}</b></div><div><small>Lote</small><b>${lot.id}</b></div><div><small>Cajas</small><b>${BOXES}</b></div></div><figure>${barcode('00' + code)}(00) ${code}</figure></div>` : '') +
    `<div class="noprint"><h3>Historia</h3><ol class="story">${story.map(([a, b, c, bad]) => `<li class="${bad ? 'bad' : ''}"><div>${a}<br><small>${c}</small></div><small>${b}</small></li>`).join('')}</ol>
    ${packed ? `<details${box ? ' open' : ''}><summary>Ver las ${BOXES} cajas</summary><p>Cada caja lleva 8 artículos.</p><div class="boxes" tabindex="0" role="group" aria-label="Códigos de caja">${Array.from({ length: BOXES }, (_, i) => prefix + String(i + 1).padStart(3, '0')).map((c) => `<span class="${c === box ? 'on' : ''}">${c}</span>`).join('')}</div></details>` : ''}</div>`,
    `${CLOSE}${packed ? '<button type="button" class="btn go" data-act="print">Imprimir etiqueta</button>' : ''}`);
  const mark = box && $('dialog').querySelector('.boxes .on');
  if (mark) mark.parentElement.scrollTop = mark.offsetTop - mark.parentElement.offsetTop - 60;
}
function showShip(id) {
  const s = shipOf(id);
  const ps = D.pallets.filter((p) => p.shipment === id);
  dialog(`Embarque ${id}`, `${clientOf(s)}. ${s.status}`, `<dl><div><dt>Transporte</dt><dd>${s.carrier}</dd></div><div><dt>Salida</dt><dd>${s.out}</dd></div><div><dt>Llegada</dt><dd>${s.eta}</dd></div><div><dt>Carga</dt><dd>${plural(ps.length, 'tarima')}, ${plural(boxes(ps), 'caja')}</dd></div></dl><h3>Tarimas</h3><div class="picks">${ps.map((p) => `<label style="cursor:default"><b>${p.id}</b><span style="flex:1">${lotOf(p.lot).product}</span>${palletState(p)}</label>`).join('')}</div>`, CLOSE);
}

/* ---------- acciones ---------- */
const A = {
  node(el) {
    picked = picked?.key === el.dataset.key ? null : { key: el.dataset.key, ids: el.dataset.ids.split(',') };
    redraw();
  },
  clear() { picked = null; redraw(); },
  all() { picked = { key: 'todas', ids: inLot(route().id).map((p) => p.id) }; redraw(); },
  filter(el) { F[el.dataset.name] = el.dataset.value; redraw(); },
  stock(el) { F.stock = F.stock === el.dataset.value ? null : el.dataset.value; redraw(); },
  pallet: (el) => showPallet(el.dataset.id),
  ship: (el) => showShip(el.dataset.id),
  print: () => window.print(),
  review() {
    const lot = lotOf(route().id);
    ask(`Poner en revisión ${lot.id}`, 'Las tarimas de esa parcela quedan detenidas y no se podrán embarcar.', 'Poner en revisión', (f) => {
      const n = Math.max(...D.recalls.map((r) => +r.id.slice(2)), 13) + 1;
      D.recalls.unshift({ id: `R-${String(n).padStart(3, '0')}`, lot: lot.id, parcel: f.get('parcel'), status: 'En revisión', date: TODAY, done: [] });
      picked = null;
      commit(`${f.get('parcel')} en revisión`);
    }, `<label class="field">Parcela<select name="parcel">${lot.parcels.map(([p, n]) => `<option value="${p}">${p}, ${plural(n * BOXES, 'caja')}</option>`).join('')}</select></label>`, 'hot');
  },
  start(el) {
    const r = D.recalls.find((x) => x.id === el.dataset.id);
    const ps = inRecall(r);
    const say = Object.entries({ Agricultor: 'en el rancho', Empaque: 'en patio', Transporte: 'en camino', Distribuidor: 'entregadas' }).map(([s, t]) => [boxes(ps.filter((p) => stageOf(p) === s)), t]).filter(([n]) => n).map(([n, t]) => `${fmt(n)} ${t}`).join(', ');
    ask(`¿Iniciar el retiro de ${plural(boxes(ps), 'caja')}?`, `${lotOf(r.lot).product}, ${r.parcel.toLowerCase()} del lote ${r.lot}: ${say}.`, 'Iniciar retiro', () => {
      r.status = 'Activo'; picked = null; store();
      location.hash = '#/retiros'; render(); toast(`Retiro ${r.id} iniciado`);
    }, '', 'hot');
  },
  drop(el) {
    const r = D.recalls.find((x) => x.id === el.dataset.id);
    ask(`¿Descartar la revisión ${r.id}?`, 'Las tarimas quedan libres para embarcar.', 'Descartar revisión', () => { D.recalls = D.recalls.filter((x) => x !== r); commit(`Revisión ${r.id} descartada`); });
  },
  done(el) {
    const p = D.pallets.find((x) => x.id === el.dataset.id);
    recallOf(p).done.push(p.id);
    commit(`${p.id}: ${taskOf(p).toLowerCase()}`);
  },
  close(el) { D.recalls.find((r) => r.id === el.dataset.id).status = 'Cerrado'; commit(`Retiro ${el.dataset.id} cerrado`); },
  deliver(el) {
    const s = shipOf(el.dataset.id);
    ask(`¿Marcar ${s.id} como entregado?`, `${clientOf(s)} ya recibió el embarque.`, 'Marcar entregado', () => {
      // el aviso al chofer ya no sirve si el producto llegó: ahora hay que avisar al cliente
      D.pallets.filter((p) => p.shipment === s.id && isDone(p) && recallOf(p).status !== 'Cerrado').forEach((p) => { const r = recallOf(p); r.done = r.done.filter((i) => i !== p.id); });
      s.status = 'Entregado'; s.eta = TODAY; commit(`${s.id} entregado`);
    });
  },
  newship() {
    const free = D.pallets.filter((p) => stageOf(p) === 'Empaque' && !recallOf(p));
    if (!free.length) return dialog('No hay tarimas disponibles', 'Todas las tarimas del patio ya salieron o están detenidas.', '', CLOSE);
    const carriers = PARTICIPANTS.filter((p) => p.type === 'Transporte');
    const d = dialog('Crear embarque', 'Las tarimas detenidas por revisión no aparecen aquí.', `<label class="field">Destino<select name="client">${Object.entries(CLIENTS).map(([k, c]) => `<option value="${k}">${c.name}, ${c.city}</option>`).join('')}</select></label><label class="field">Transporte<select name="carrier">${carriers.map((c) => `<option>${c.name}</option>`).join('')}</select></label><h3>Tarimas</h3><div class="picks">${free.map((p) => `<label><input type="checkbox" name="p" value="${p.id}"><b>${p.id}</b><span>${lotOf(p.lot).product}, ${p.spot.toLowerCase()}</span></label>`).join('')}</div><p class="error" role="alert" hidden>Elige al menos una tarima.</p>`, `${CANCEL}<button class="btn go" value="ok">Crear embarque</button>`);
    d.querySelector('form').onsubmit = (e) => {
      if (e.submitter?.value !== 'ok') return;
      const f = new FormData(e.target);
      const ids = f.getAll('p');
      if (!ids.length) { e.preventDefault(); d.querySelector('.error').hidden = false; return; }
      const id = 'E-' + (Math.max(...D.shipments.map((s) => +s.id.slice(2))) + 1);
      D.shipments.unshift({ id, client: f.get('client'), carrier: f.get('carrier'), out: TODAY, eta: 'por confirmar', status: 'En camino' });
      D.pallets.forEach((p) => { if (ids.includes(p.id)) { p.shipment = id; p.spot = null; } });
      F.embarques = 'Todos';
      commit(`Embarque ${id} creado con ${plural(ids.length, 'tarima')}`);
    };
  },
  report() {
    const { id } = route();
    const rows = [['Lote', 'Tarima', 'SSCC', 'Producto', 'Parcela', 'Etapa', 'Ubicacion', 'Destino', 'Cajas', 'Retiro', 'Estado'],
      ...inLot(id).map((p) => [id, p.id, `'${sscc(p)}`, lotOf(id).product, p.parcel, stageOf(p), placeOf(p), p.shipment ? clientOf(shipOf(p.shipment)) : '', BOXES, recallOf(p)?.id || '', recallOf(p) ? taskOf(p) : NORMAL[stageOf(p)]])];
    const csv = '\ufeff' + rows.map((r) => r.map((c) => `"${String(c).replace(/"/g, '""')}"`).join(',')).join('\r\n');
    const a = document.createElement('a');
    a.href = URL.createObjectURL(new Blob([csv], { type: 'text/csv' }));
    a.download = `rastreo-${id}.csv`; a.click();
    setTimeout(() => URL.revokeObjectURL(a.href), 1000);
    toast('Reporte descargado');
  },
  reset() {
    ask('¿Restablecer los datos de ejemplo?', 'Se pierden los cambios que hiciste en este navegador.', 'Restablecer', () => { D = seed(); picked = null; F.stock = null; commit('Datos restablecidos'); });
  },
};
const act = (e) => { const el = e.target.closest('[data-act]'); if (el && !el.disabled) A[el.dataset.act](el); };
document.addEventListener('click', act);
document.addEventListener('keydown', (e) => {
  if ((e.key === 'Enter' || e.key === ' ') && e.target.matches?.('g[data-act]')) { e.preventDefault(); act(e); }
  if (e.key === 'Escape' && picked && !$('dialog').open) A.clear();
});
$('search').onsubmit = (e) => {
  e.preventDefault();
  const code = $('code').value.trim().toUpperCase();
  if (!code) return;
  const box = /^C-(\d{3}-\d{2})-(\d{3})$/.exec(code);
  const pallet = D.pallets.find((p) => p.id === (box ? 'T-' + box[1] : code) || sscc(p) === code.replace(/^\(?00\)?\s*/, ''));
  if (box && !(+box[2] >= 1 && +box[2] <= BOXES)) return toast(`No existe la caja ${code}`);
  if (lotOf(code)) { picked = null; location.hash = '#/rastreo/' + code; }
  else if (shipOf(code)) showShip(code);
  else if (pallet) {
    location.hash = '#/rastreo/' + pallet.lot;
    picked = { key: pallet.id, ids: [pallet.id] };
    render(); showPallet(pallet.id, box ? code : null);
  } else { $('code').select(); return toast(`No encontramos ${code}. Revisa el código e intenta de nuevo.`); }
  $('code').value = '';
};
let last = route().view + route().id;
window.addEventListener('hashchange', () => {
  const now = route().view + route().id;
  if (now === last) return;
  last = now;
  $('code').value = '';
  if (picked && !inLot(route().id || '').some((p) => picked.ids.includes(p.id))) picked = null;
  render(); scrollTo(0, 0); $('main').focus({ preventScroll: true });
});
render();
