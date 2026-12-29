import { CASA, FOTOS, FONDOS, canjes, donantes, diasPara, inicial, masDias } from './datos.js';

const $ = (q, e = document) => e.querySelector(q), $$ = (q, e = document) => [...e.querySelectorAll(q)];
const lee = k => { try { return localStorage.getItem(k); } catch { return null; } };
const guarda = (k, v) => { try { localStorage.setItem(k, v); } catch { /* sin almacenamiento: la sesión sigue en memoria */ } };

let en = (new URLSearchParams(location.search).get('lang') ?? lee('givpon-idioma')) === 'en';
const t = (es, ing) => en ? ing : es, tx = v => Array.isArray(v) ? v[+en] : v;
const h = v => String(tx(v) ?? '').replace(/[&<>"']/g, c => `&#${c.charCodeAt()};`);
const loc = () => t('es-MX', 'en-US');
const num = n => n.toLocaleString('en-US'), dinero = n => '$' + num(n);
const fecha = (f, o = { day: 'numeric', month: 'short' }) => new Date(f.length ? f + 'T12:00' : f).toLocaleDateString(loc(), o).replace('.', '');
const cuando = ms => {
  const d = new Date(ms), n = -diasPara(new Date(ms - d.getTimezoneOffset() * 6e4).toISOString().slice(0, 10));
  const hora = d.toLocaleTimeString(loc(), { hour: 'numeric', minute: '2-digit', hourCycle: 'h23' });
  return (n <= 0 ? t('Hoy', 'Today') : n === 1 ? t('Ayer', 'Yesterday') : fecha(ms)) + ', ' + hora;
};

let e = inicial();
try { const g = JSON.parse(lee('givpon')); if (g?.dia === e.dia) e = g; } catch { /* datos dañados: se usan los de ejemplo */ }
const salva = () => guarda('givpon', JSON.stringify(e));

/* Consultas */
const deCampana = id => canjes.filter(c => c.campana === id);
const visibles = () => e.campanas.filter(c => e.como === CASA || c.marca === e.como);
const cuponDe = id => e.cupones.find(q => q.campana === id);
const info = c => {
  const x = deCampana(c.id), faltan = diasPara(c.fin), empieza = diasPara(c.inicio);
  const k = faltan < 0 ? 'fin' : empieza > 0 ? 'prog' : faltan <= 7 ? 'vence' : 'activa';
  const dias = n => n === 0 ? t('hoy', 'today') : n === 1 ? t('mañana', 'tomorrow') : t(`en ${n} días`, `in ${n} days`);
  const texto = { fin: t('Terminada', 'Ended'), prog: t('Empieza ', 'Starts ') + dias(empieza), vence: t('Vence ', 'Ends ') + dias(faltan), activa: t(`Quedan ${faltan} días`, `${faltan} days left`) }[k];
  return { canjes: x, n: x.length, monto: x.reduce((a, b) => a + b.monto, 0), faltan, k, texto };
};

/* Piezas */
const cupon = (q, marca, vacio = '') => `<article class="cupon f-${h(q.fondo)}"><img src="${q.foto.startsWith('data:') ? q.foto : `img/${h(q.foto)}.webp`}" alt="" width="900" height="540"><div class="cue"><h3>${h(q.titulo) || vacio}</h3><p>${h(q.desc)}</p><b>${dinero(+q.precio || 0)}</b></div><div class="tal"><img src="img/qr.svg" alt="${t('Código QR de ejemplo', 'Sample QR code')}" width="92" height="92"><span>${h(marca)}</span></div></article>`;
const orden = {};
function tabla(id, cols, filas, vacio) {
  const o = orden[id] ??= { k: null, d: 1 };
  if (o.k != null) { const v = cols[o.k].v; filas = [...filas].sort((a, b) => { const x = v(a), y = v(b); return o.d * (typeof x === 'number' ? x - y : String(x).localeCompare(y, loc())); }); }
  if (!filas.length) return `<p class="vacio">${vacio}</p>`;
  const max = +(ver[id] ?? 20);
  return `<table><thead><tr>${cols.map((c, i) => `<th${c.n ? ' class="n"' : ''} aria-sort="${o.k === i ? (o.d > 0 ? 'ascending' : 'descending') : 'none'}"><button data-orden="${id},${i}">${c.t}<svg viewBox="0 0 10 12" aria-hidden="true"><path d="M5 1 9 5H1z"/><path d="M5 11 1 7h8z"/></svg></button></th>`).join('')}</tr></thead><tbody>${filas.slice(0, max).map(f => `<tr>${cols.map(c => `<td data-t="${c.t}"${c.n ? ' class="n"' : ''}>${(c.h ?? (x => h(c.v(x))))(f)}</td>`).join('')}</tr>`).join('')}</tbody></table>${filas.length > max ? `<button class="btn b mas" data-mas="${id}">${t(`Mostrar más (faltan ${num(filas.length - max)})`, `Show more (${num(filas.length - max)} left)`)}</button>` : ''}`;
}
const ver = {};
const baja = (n, cols, filas) => { // celdas que empiezan con = + - @ se neutralizan para que Excel no las ejecute
  const c = v => `"${String(v).replace(/^[=+\-@]/, "'$&").replace(/"/g, '""')}"`;
  const a = document.createElement('a'); a.href = URL.createObjectURL(new Blob(['\ufeff' + [cols.map(x => x.t), ...filas.map(f => cols.map(x => tx(x.v(f))))].map(r => r.map(c).join(',')).join('\r\n')], { type: 'text/csv' }));
  a.download = n + '.csv'; a.click(); setTimeout(() => URL.revokeObjectURL(a.href), 1e3);
};
let reloj; const avisa = m => { const a = $('#aviso'); a.textContent = m; a.classList.add('va'); clearTimeout(reloj); reloj = setTimeout(() => a.classList.remove('va'), 3200); };

/* Barra */
const marcas = () => [...new Set(e.campanas.map(c => c.marca))];
function barra(r) {
  const l = [['', t('Campañas', 'Campaigns')], ['cupones', t('Cupones', 'Coupons')], ['donantes', t('Donantes', 'Donors')], ['canjes', t('Canjes', 'Redemptions')]];
  const act = { tabla: '', nueva: '', cupon: 'cupones' }[r] ?? r;
  $('#barra').innerHTML = `<a class="logo" href="#/"><img src="img/corazon.png" alt="" width="86" height="74">GIVPON</a><nav aria-label="${t('Secciones', 'Sections')}">${l.map(([u, n]) => `<a href="#/${u}"${u === act ? ' aria-current="page"' : ''}>${n}</a>`).join('')}</nav>
<details class="quien"><summary>${h(e.como)}</summary><div><fieldset><legend>${t('Ver como', 'View as')}</legend>${[CASA, ...marcas()].map(m => `<label><input type="radio" name="como" value="${h(m)}"${m === e.como ? ' checked' : ''}>${h(m)}</label>`).join('')}</fieldset><button data-idioma lang="${t('en', 'es')}">${t('English', 'Español')}</button><button data-reinicia>${t('Volver a los datos de ejemplo', 'Reset the sample data')}</button></div></details>
<a class="btn" href="#/nueva">${t('Nueva campaña', 'New campaign')}</a>`;
}

/* Mundo: la altura de cada caja es el tiempo que le queda */
const enCielo = () => visibles().map(c => ({ c, i: info(c) })).filter(x => x.i.faltan >= 0).sort((a, b) => a.i.faltan - b.i.faltan).slice(0, 6);
export function alturas(dias) {
  const sep = dias.length > 1 ? .8 / (dias.length - 1) : 0, r = [];
  dias.forEach((d, k) => r.push(Math.max(Math.min(1, d / 75), k ? r[k - 1] + sep : 0)));
  const m = Math.max(1, ...r); return r.map(x => x / m);
}
const etiqueta = ({ c, i }) => `<b>${h(c.nombre)}</b>${i.texto}${i.n ? ` · <strong>${dinero(i.monto)}</strong>` : ''}`;
function mundo() {
  const v = visibles(), total = v.reduce((a, c) => a + info(c).monto, 0), fuera = v.filter(c => info(c).faltan >= 0).length - enCielo().length;
  if (!v.some(c => c.id === e.sel)) e.sel = (enCielo()[0]?.c ?? v[0])?.id;
  return `<div class="mundo"><section class="cielo" aria-label="${t('Campañas activas', 'Active campaigns')}"><h1>${dinero(total)}</h1><p class="sub">${t('juntados. Mientras más abajo va la caja, menos días le quedan.', 'raised. The lower the box, the fewer days it has left.')}</p><div class="cajas"></div><p class="suelo"><a class="btn" href="#/tabla">${t('Ver como tabla', 'View as a table')}</a><span>${fuera > 0 ? t(`${fuera} más en la tabla. `, `${fuera} more in the table. `) : ''}${t('Datos de ejemplo', 'Sample data')}</span></p></section><aside class="panel hoja" aria-live="polite"></aside></div>`;
}
function acomoda() {
  const l = enCielo(), a = alturas(l.map(x => x.i.faltan)), caja = $('.cajas'); if (!caja) return;
  $$('.pz', caja).forEach(p => l.some(x => x.c.id === p.dataset.sel) || p.remove());
  l.forEach((x, k) => {
    let p = $$('.pz', caja).find(q => q.dataset.sel === x.c.id);
    if (!p) { p = document.createElement('button'); p.className = 'pz'; p.dataset.sel = x.c.id; p.innerHTML = '<img src="img/paracaidas.webp" alt="" width="210" height="341"><span></span>'; caja.append(p); }
    p.style.setProperty('--t', a[k].toFixed(3)); p.style.setProperty('--x', (l.length > 1 ? k / (l.length - 1) : .3).toFixed(3));
    p.setAttribute('aria-pressed', x.c.id === e.sel); $('span', p).innerHTML = etiqueta(x);
  });
  panel();
}
function panel() {
  const c = e.campanas.find(x => x.id === e.sel), p = $('.panel'); if (!p) return;
  if (!c) { p.innerHTML = `<h2>${t('Sin campañas', 'No campaigns')}</h2><p class="de">${t('Crea la primera y aparece aquí.', 'Create the first one and it shows up here.')}</p><a class="btn" href="#/nueva">${t('Nueva campaña', 'New campaign')}</a>`; return; }
  const i = info(c), q = cuponDe(c.id);
  p.innerHTML = `<h2>${h(c.nombre)}</h2><p class="de">${t('Con', 'With')} ${h(c.marca)}, ${fecha(c.inicio)} ${t('a', 'to')} ${fecha(c.fin)}</p>
${q ? `<a class="abre" href="#/cupon/${h(q.id)}" aria-label="${t('Editar el cupón', 'Edit the coupon')} ${h(q.titulo)}">${cupon(q, c.marca)}</a>
<dl><div><dt>${t('juntados', 'raised')}</dt><dd>${dinero(i.monto)}</dd></div><div><dt>${t(`de ${num(q.cantidad)} canjeados`, `of ${num(q.cantidad)} redeemed`)}</dt><dd>${num(i.n)}</dd></div></dl>`
    : `<div class="vacio"><p>${t('Esta campaña todavía no tiene cupón. Sin él no puede juntar nada.', 'This campaign has no coupon yet. It can’t raise anything without one.')}</p><a class="btn sol" href="#/cupon/nuevo?c=${encodeURIComponent(c.id)}">${t('Crear cupón', 'Create coupon')}</a></div>`}
${i.n ? `<ul class="ultimos">${i.canjes.slice(0, 3).map(x => `<li><b>${x.num}</b><span>${cuando(x.fecha)}</span>${dinero(x.monto)}</li>`).join('')}</ul><a class="liga" href="#/canjes?c=${encodeURIComponent(c.id)}">${t(`Ver los ${num(i.n)} canjes`, `See all ${num(i.n)} redemptions`)}</a>` : q ? `<p class="nada">${t('Los canjes aparecen aquí en cuanto empiece.', 'Redemptions show up here once it starts.')}</p>` : ''}
<form class="ampliar" hidden novalidate><label for="nf">${t('Nueva fecha de cierre', 'New end date')}</label><div><input id="nf" type="date" value="${c.fin}" min="${masDias(0)}" required><button class="btn">${t('Guardar', 'Save')}</button></div><p class="error" id="nfe" role="alert"></p></form>
<button class="btn abrir" data-ampliar>${i.k === 'fin' ? t('Reabrir campaña', 'Reopen campaign') : t('Ampliar fecha', 'Extend the date')}</button>`;
}

/* Tablas */
const colsCamp = () => [
  { t: t('Campaña', 'Campaign'), v: c => tx(c.nombre), h: c => `<button class="liga" data-ir="${h(c.id)}">${h(c.nombre)}</button>` }, { t: t('Marca aliada', 'Partner'), v: c => c.marca }, { t: t('Alcance', 'Reach'), v: c => c.alcance },
  { t: t('Inicio', 'Start'), v: c => c.inicio, h: c => fecha(c.inicio) }, { t: t('Fin', 'End'), v: c => c.fin, h: c => fecha(c.fin) },
  { t: t('Estado', 'Status'), v: c => info(c).texto, h: c => `<span class="est ${info(c).k}">${info(c).texto}</span>` },
  { t: t('Canjeados', 'Redeemed'), n: 1, v: c => info(c).n, h: c => num(info(c).n) }, { t: t('Monto', 'Amount'), n: 1, v: c => info(c).monto, h: c => dinero(info(c).monto) }];
const colsCan = () => [{ t: t('Cupón', 'Coupon'), v: c => c.num, h: c => `<b>${c.num}</b>` }, { t: t('Campaña', 'Campaign'), v: c => tx(e.campanas.find(x => x.id === c.campana)?.nombre) }, { t: t('Autorización', 'Authorization'), v: c => c.aut }, { t: t('Fecha', 'Date'), v: c => c.fecha, h: c => cuando(c.fecha) }, { t: t('Donante', 'Donor'), v: c => donantes[c.donante].nombre }, { t: t('Monto', 'Amount'), n: 1, v: c => c.monto, h: c => dinero(c.monto) }];
const colsDon = () => [{ t: t('Nombre', 'Name'), v: d => d.nombre, h: d => `<b>${d.nombre}</b>` }, { t: t('Ciudad', 'City'), v: d => d.ciudad }, { t: t('Correo', 'Email'), v: d => d.correo, h: d => d.correo.replace('@', '<wbr>@') }, { t: t('Teléfono', 'Phone'), v: d => d.tel }, { t: t('Cupones', 'Coupons'), n: 1, v: d => d.n }, { t: t('Monto', 'Amount'), n: 1, v: d => d.monto, h: d => dinero(d.monto) }];
const misCanjes = () => { const v = new Set(visibles().map(c => c.id)); return canjes.filter(c => v.has(c.campana)); };
const misDonantes = () => { const m = new Map(); for (const c of misCanjes()) { const d = m.get(c.donante) ?? { ...donantes[c.donante], n: 0, monto: 0 }; d.n++; d.monto += c.monto; m.set(c.donante, d); } return [...m.values()].sort((a, b) => b.monto - a.monto); };
const plano = s => String(s).normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase();
let busca = '', filtro = '';
const filas = { // columnas y filas que se ven, y que también se descargan
  tabla: () => [colsCamp(), visibles(), 'campanas'],
  canjes: () => [colsCan(), misCanjes().filter(c => !filtro || c.campana === filtro), 'canjes'],
  donantes: () => [colsDon(), misDonantes().filter(d => plano(d.nombre + d.ciudad + d.correo).includes(plano(busca))), 'donantes'],
};
const suma = l => dinero(l.reduce((a, b) => a + b.monto, 0));
const resumen = { tabla: l => t(`${dinero(l.reduce((a, c) => a + info(c).monto, 0))} juntados en ${l.length} campañas`, `${dinero(l.reduce((a, c) => a + info(c).monto, 0))} raised across ${l.length} campaigns`), canjes: l => t(`${num(l.length)} canjes suman ${suma(l)}`, `${num(l.length)} redemptions add up to ${suma(l)}`), donantes: l => l.length === 1 ? t(`1 persona ha dado ${suma(l)}`, `1 person has given ${suma(l)}`) : t(`${num(l.length)} personas han dado ${suma(l)}`, `${num(l.length)} people have given ${suma(l)}`) };
const hoja = (r, titulo, extra = '') => { return `<section class="hoja lista"><header><div><h1>${titulo}</h1><p class="res"></p></div>${extra}<button class="btn b" data-baja="${r}">${t('Descargar', 'Download')}</button></header><div class="datos"></div><p class="nota">${t('Datos de ejemplo', 'Sample data')}</p></section>`; };
const llena = r => { const [c, l] = filas[r](); $('.res').textContent = resumen[r](l); $('.datos').innerHTML = tabla(r, c, l, r === 'donantes' ? t('Nadie coincide con esa búsqueda.', 'No one matches that search.') : r === 'canjes' ? t('Esta campaña todavía no tiene canjes.', 'This campaign has no redemptions yet.') : t('Todavía no hay campañas.', 'There are no campaigns yet.')); };

/* Cupones */
const lista = () => { const l = e.cupones.filter(q => visibles().some(c => c.id === q.campana)); return `<section class="hoja lista"><header><div><h1>${t('Cupones', 'Coupons')}</h1><p class="res">${t(`${l.length} cupones, ${l.filter(q => q.publicado).length} publicados`, `${l.length} coupons, ${l.filter(q => q.publicado).length} published`)}</p></div><a class="btn" href="#/cupon/nuevo">${t('Nuevo cupón', 'New coupon')}</a></header><ul class="cupones">${l.map(q => { const c = e.campanas.find(x => x.id === q.campana); return `<li><a class="abre" href="#/cupon/${h(q.id)}">${cupon(q, c.marca)}</a><p><b>${h(c.nombre)}</b>${q.publicado ? t('Publicado', 'Published') : t('Borrador', 'Draft')}</p></li>`; }).join('')}</ul><p class="nota">${t('Datos de ejemplo', 'Sample data')}</p></section>`; };
let bor;
const campo = (n, et, x = '', cl = '') => `<div class="campo ${cl}"><label for="${n}">${et}</label><input id="${n}" name="${n}" ${x} aria-describedby="${n}-e"><p class="error" id="${n}-e"></p></div>`;
const NF = { cena: ['Cocina', 'Kitchen'], cafe: ['Café', 'Coffee'], cobijas: ['Cobijas', 'Blankets'], perro: ['Perro', 'Dog'], lapices: ['Lápices', 'Pencils'], corte: ['Barbería', 'Barber'] }, NC = { sol: ['Amarillo', 'Yellow'], cielo: ['Celeste', 'Sky blue'], hoja: ['Verde', 'Green'], coral: ['Coral', 'Coral'] };
function editor(id, p) {
  const v = visibles(), q = e.cupones.find(x => x.id === id);
  if (!q && id !== 'nuevo') return `<section class="hoja forma"><h1>${t('Ese cupón no existe', 'That coupon doesn’t exist')}</h1><p><a class="liga" href="#/cupones">${t('Ver todos los cupones', 'See all coupons')}</a></p></section>`;
  bor = q ? { ...q, titulo: tx(q.titulo), nombre: tx(q.nombre), desc: tx(q.desc) } : { id: null, campana: p.get('c') ?? (v.find(c => !cuponDe(c.id)) ?? v[0])?.id, titulo: '', nombre: '', desc: '', foto: 'cena', fondo: 'sol', cantidad: 100, precio: 50, lista: '', publicado: false };
  const a = (k, x = '') => `value="${h(bor[k])}" autocomplete="off" ${x}`;
  return `<form class="hoja forma editor" data-form="cupon" novalidate><div class="campos"><h1>${q ? t('Editar cupón', 'Edit coupon') : t('Nuevo cupón', 'New coupon')}</h1>
<div class="campo ancho"><label for="campana">${t('Campaña', 'Campaign')}</label><select id="campana" name="campana">${v.map(c => `<option value="${h(c.id)}"${c.id === bor.campana ? ' selected' : ''}>${h(c.nombre)}, ${h(c.marca)}</option>`).join('')}</select></div>
${campo('titulo', t('Título', 'Title'), a('titulo', 'maxlength="40" required'))}${campo('nombre', t('Nombre interno', 'Internal name'), a('nombre', 'maxlength="60"'))}
<div class="campo ancho"><label for="desc">${t('Descripción', 'Description')}</label><textarea id="desc" name="desc" rows="2" maxlength="110">${h(bor.desc)}</textarea></div>
${campo('precio', t('Precio de venta', 'Sell price'), a('precio', 'type="number" min="1" max="100000" inputmode="numeric" required'))}${campo('cantidad', t('Cupones por emitir', 'Coupons to issue'), a('cantidad', 'type="number" min="1" max="100000" inputmode="numeric" required'))}
${campo('lista', t('Lista de correo', 'Mailing list'), a('lista', `maxlength="60" placeholder="${t('Vecinos de la colonia', 'Neighbors')}"`), 'ancho')}
<fieldset class="ancho"><legend>${t('Imagen principal', 'Main image')}</legend><div class="fotos">${FOTOS.map(f => `<label><input type="radio" name="foto" value="${f}"${f === bor.foto ? ' checked' : ''}><img src="img/${f}.webp" alt="${h(NF[f])}" width="900" height="540"></label>`).join('')}<label class="sube"><input type="file" accept="image/*" name="archivo"><span>${t('Subir foto', 'Upload')}</span></label></div><p class="error" id="archivo-e"></p></fieldset>
<fieldset class="ancho"><legend>${t('Fondo', 'Background')}</legend><div class="fondos">${FONDOS.map(f => `<label class="f-${f}"><input type="radio" name="fondo" value="${f}"${f === bor.fondo ? ' checked' : ''}><span>${h(NC[f])}</span></label>`).join('')}</div></fieldset></div>
<div class="previa"><h2>${t('Así lo recibe la gente', 'What people receive')}</h2><div class="muestra"></div><p class="acc"><button class="btn" name="que" value="publicar">${bor.publicado ? t('Guardar cambios', 'Save changes') : t('Publicar', 'Publish')}</button>${bor.publicado ? '' : `<button class="btn b" name="que" value="guardar">${t('Guardar borrador', 'Save draft')}</button>`}<a class="liga" href="#/cupones">${t('Cancelar', 'Cancel')}</a></p></div></form>`;
}
const previa = () => { const m = $('.muestra'), c = m && e.campanas.find(x => x.id === bor.campana); if (m) m.innerHTML = cupon(bor, c?.marca ?? '', t('Título del cupón', 'Coupon title')) + (c ? `<p>${t('Válido del', 'Valid from')} ${fecha(c.inicio)} ${t('al', 'to')} ${fecha(c.fin)}</p>` : ''); };

const nueva = () => `<form class="hoja forma" data-form="campana" novalidate><div class="campos"><h1>${t('Nueva campaña', 'New campaign')}</h1>
${campo('nombre', t('Nombre', 'Name'), 'maxlength="50" required autocomplete="off"', 'ancho')}${campo('marca', t('Marca aliada', 'Partner brand'), `maxlength="40" required autocomplete="off" list="lm" value="${e.como === CASA ? '' : h(e.como)}"`)}<datalist id="lm">${marcas().map(m => `<option value="${h(m)}">`).join('')}</datalist>${campo('alcance', t('Alcance', 'Reach'), `maxlength="40" autocomplete="off" placeholder="${t('Ciudad o estado', 'City or state')}"`)}
${campo('inicio', t('Empieza', 'Starts'), `type="date" required value="${masDias(0)}"`)}${campo('fin', t('Termina', 'Ends'), `type="date" required value="${masDias(30)}"`)}
<p class="acc ancho"><button class="btn">${t('Crear campaña', 'Create campaign')}</button><a class="liga" href="#/">${t('Cancelar', 'Cancel')}</a></p></div><img class="deco" src="img/paracaidas.webp" alt="" width="210" height="341"></form>`;

/* Rutas */
let antes;
function pinta() {
  const [ruta, qs] = location.hash.slice(2).split('?'), [r, id] = ruta.split('/'), p = new URLSearchParams(qs), m = $('#contenido');
  document.documentElement.lang = t('es', 'en'); $('.saltar').textContent = t('Saltar al contenido', 'Skip to content'); barra(r);
  if (r === 'canjes') filtro = visibles().some(c => c.id === p.get('c')) ? p.get('c') : '';
  const v = { '': mundo, tabla: () => hoja('tabla', t('Campañas', 'Campaigns'), `<a class="btn b" href="#/">${t('Ver el mundo', 'View the world')}</a>`), cupones: lista, cupon: () => editor(id, p), nueva,
    donantes: () => hoja('donantes', t('Donantes', 'Donors'), `<input type="search" id="busca" value="${h(busca)}" placeholder="${t('Buscar persona', 'Search people')}" aria-label="${t('Buscar persona', 'Search people')}">`),
    canjes: () => hoja('canjes', t('Canjes', 'Redemptions'), `<select id="filtro" aria-label="${t('Campaña', 'Campaign')}"><option value="">${t('Todas las campañas', 'All campaigns')}</option>${visibles().map(c => `<option value="${h(c.id)}"${c.id === filtro ? ' selected' : ''}>${h(c.nombre)}</option>`).join('')}</select>`) }[r] ?? mundo;
  m.innerHTML = v(); if (filas[r]) llena(r); if (v === mundo) acomoda(); previa();
  document.title = ($('h1', m)?.textContent ?? '') + ', Givpon';
  if (antes !== undefined && antes !== r + id) { scrollTo(0, 0); m.focus({ preventScroll: true }); } antes = r + id;
}
addEventListener('hashchange', pinta);

/* Acciones */
const falla = (f, k, m) => { const i = f.elements[k], p = $(`#${k}-e`, f); p.textContent = m; m ? i.setAttribute('aria-invalid', 'true') : i.removeAttribute?.('aria-invalid'); return !!m; };
document.addEventListener('click', ev => {
  const b = ev.target.closest('button,a'), q = $('.quien[open]'); if (q && !ev.target.closest('.quien')) q.open = false;
  const d = b?.dataset; if (!d) return;
  if (d.sel) { e.sel = d.sel; salva(); $$('.pz').forEach(p => p.setAttribute('aria-pressed', p === b)); panel(); if (innerWidth < 1180) $('.panel').scrollIntoView({ behavior: matchMedia('(prefers-reduced-motion:reduce)').matches ? 'auto' : 'smooth' }); }
  if (d.ir) { e.sel = d.ir; salva(); location.hash = '#/'; }
  if ('ampliar' in d) { $('.ampliar').hidden = false; b.hidden = true; $('#nf').focus(); }
  if (d.orden) { const [id, k] = d.orden.split(','), o = orden[id]; o.d = o.k === +k ? -o.d : 1; o.k = +k; llena(id); $(`[data-orden="${d.orden}"]`).focus(); }
  if (d.mas) { ver[d.mas] = (ver[d.mas] ?? 20) + 50; llena(d.mas); }
  if (d.baja) { const [c, l, n] = filas[d.baja](); baja('givpon-' + n, c, l); avisa(t(`Se descargaron ${num(l.length)} filas`, `Downloaded ${num(l.length)} rows`)); }
  if ('idioma' in d) { en = !en; guarda('givpon-idioma', en ? 'en' : 'es'); pinta(); }
  if ('reinicia' in d) { e = inicial(); salva(); pinta(); avisa(t('Listo, volvieron los datos de ejemplo', 'Done, the sample data is back')); }
});
document.addEventListener('keydown', ev => { const q = $('.quien[open]'); if (ev.key === 'Escape' && q) { q.open = false; $('summary', q).focus(); } });
document.addEventListener('input', ev => {
  const i = ev.target;
  if (i.id === 'busca') { busca = i.value; llena('donantes'); }
  if (i.closest('[data-form=cupon]') && i.name in bor && i.type !== 'file') { bor[i.name] = i.value; previa(); }
  if (i.getAttribute('aria-invalid')) falla(i.form, i.name, '');
});
document.addEventListener('change', ev => {
  const i = ev.target;
  if (i.id === 'filtro') { filtro = i.value; ver.canjes = 20; llena('canjes'); }
  if (i.name === 'como') { e.como = i.value; salva(); pinta(); avisa(t('Ahora ves Givpon como ', 'You now see Givpon as ') + e.como); }
  if (i.name === 'archivo' && i.files[0]) {
    const u = URL.createObjectURL(i.files[0]), m = new Image(), er = $('#archivo-e'); er.textContent = '';
    m.onload = () => { const c = document.createElement('canvas'); c.width = 900; c.height = 540; const k = Math.max(900 / m.width, 540 / m.height); c.getContext('2d').drawImage(m, (900 - m.width * k) / 2, (540 - m.height * k) / 2, m.width * k, m.height * k); bor.foto = c.toDataURL('image/jpeg', .8); $$('[name=foto]').forEach(x => x.checked = false); previa(); URL.revokeObjectURL(u); };
    m.onerror = () => { er.textContent = t('No se pudo abrir esa imagen. Prueba con una JPG o PNG.', 'That image couldn’t be opened. Try a JPG or PNG.'); URL.revokeObjectURL(u); }; m.src = u;
  }
});
document.addEventListener('submit', ev => {
  ev.preventDefault(); const f = ev.target, d = Object.fromEntries(new FormData(f)), falta = t('Escribe este dato.', 'Fill this in.');
  if (f.matches('.ampliar')) {
    const c = e.campanas.find(x => x.id === e.sel), v = $('#nf').value;
    const m = !v ? t('Elige una fecha.', 'Pick a date.') : v < masDias(0) ? t('Elige hoy o una fecha posterior.', 'Pick today or a later date.') : v <= c.inicio ? t('Debe terminar después de empezar.', 'It must end after it starts.') : '';
    $('#nfe').textContent = m; if (m) return $('#nf').focus();
    c.fin = v; salva(); acomoda(); avisa(t('Nueva fecha: ', 'New date: ') + fecha(v)); $('.abrir').focus({ preventScroll: true }); if (innerWidth < 1180) scrollTo({ top: 0, behavior: 'smooth' }); // para ver subir la caja
  }
  if (f.dataset.form === 'campana') {
    const mal = [falla(f, 'nombre', d.nombre.trim() ? '' : falta), falla(f, 'marca', d.marca.trim() ? '' : falta), falla(f, 'inicio', d.inicio ? '' : falta), falla(f, 'fin', !d.fin ? falta : d.fin <= d.inicio ? t('Debe terminar después de empezar.', 'It must end after it starts.') : d.fin < masDias(0) ? t('Elige hoy o una fecha posterior.', 'Pick today or a later date.') : '')];
    if (mal.includes(true)) return $('[aria-invalid]', f).focus();
    const id = 'c' + Date.now(); e.campanas.push({ id, nombre: d.nombre.trim(), marca: d.marca.trim(), alcance: d.alcance.trim(), inicio: d.inicio, fin: d.fin }); if (e.como !== CASA) e.como = d.marca.trim(); e.sel = id; salva(); location.hash = '#/'; avisa(t('Campaña creada', 'Campaign created'));
  }
  if (f.dataset.form === 'cupon') {
    const ent = v => /^\d+$/.test(v) && +v >= 1 && +v <= 1e5 ? '' : t('Un número entero, de 1 a 100,000.', 'A whole number, 1 to 100,000.'), n = canjes.filter(c => c.campana === bor.campana).length;
    const mal = [falla(f, 'titulo', d.titulo.trim() ? '' : falta), falla(f, 'precio', ent(d.precio)), falla(f, 'cantidad', ent(d.cantidad) || (+d.cantidad < n ? t(`Ya se canjearon ${n}; emite al menos esos.`, `${n} are already redeemed; issue at least that many.`) : ''))];
    if (mal.includes(true)) return $('[aria-invalid]', f).focus();
    const pub = ev.submitter?.value !== 'guardar', q = { ...bor, id: bor.id ?? 'q' + Date.now(), titulo: d.titulo.trim(), nombre: d.nombre.trim() || d.titulo.trim(), desc: d.desc.trim(), precio: +d.precio, cantidad: +d.cantidad, publicado: bor.publicado || pub };
    const o = e.cupones.find(x => x.id === q.id); for (const k of ['titulo', 'nombre', 'desc']) if (o && tx(o[k]) === q[k]) q[k] = o[k];
    e.cupones = [...e.cupones.filter(x => x.id !== q.id), q]; e.sel = q.campana; salva(); location.hash = '#/cupones'; avisa(pub ? t('Cupón publicado', 'Coupon published') : t('Borrador guardado', 'Draft saved'));
  }
});
pinta();
