const $ = s => document.querySelector(s), $$ = s => [...document.querySelectorAll(s)];
const esc = s => s.replace(/[&<>]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;' })[c]);
const resp = $('#resp'), fondo = $('#fondo'), estado = $('#estado'), log = $('#log');
let yaAbrio = false, anuncio = null, marco = null, inicio = 0, espera;

// Saca el anuncio de la respuesta. También lee JSON escapado dos veces.
function extraer(texto) {
  let j, doble = false;
  try {
    j = JSON.parse(texto);
    if (typeof j === 'string') { doble = true; j = JSON.parse(j); }
  } catch { return { error: 'Esto no es JSON válido. Revisa que la respuesta esté completa, de la primera llave a la última.' }; }
  const b = Array.isArray(j?.seatbid) ? j.seatbid[0]?.bid?.[0] : j;
  if (typeof b?.adm !== 'string') return { error: 'La respuesta no trae anuncio: falta el campo «adm».' };
  if (!b.adm.trim()) return { error: 'El campo «adm» llegó vacío. El servidor contestó, pero sin anuncio.' };
  const lado = (v, d) => Number(v) > 0 ? Math.min(Number(v), 2000) : d;
  return { adm: b.adm, w: lado(b.w, 300), h: lado(b.h, 250), doble };
}

function pintar() {
  const t = resp.value, m = t.match(/"adm"\s*:\s*"(?:\\.|[^"\\])*"?/s) || t.match(/\\"adm\\"\s*:\s*\\"(?:\\\\\\"|\\\\.|[^\\])*(?:\\")?/s);
  if (!m) { fondo.textContent = t + '\n'; return; }
  const k = m[0].match(/^\\?"adm\\?"/)[0];
  fondo.innerHTML = esc(t.slice(0, m.index)) + `<mark>${esc(k)}</mark><b>${esc(m[0].slice(k.length))}</b>` + esc(t.slice(m.index + m[0].length)) + '\n';
  fondo.scrollTop = resp.scrollTop;
}

function anotar(texto, mal) {
  const li = document.createElement('li'), t = document.createElement('time'), s = document.createElement('span');
  t.textContent = ((performance.now() - inicio) / 1000).toFixed(2) + ' s'; s.textContent = texto;
  if (mal) li.className = 'mal';
  li.append(t, s); log.append(li); log.scrollTop = log.scrollHeight;
}

// Corre dentro del marco y avisa qué pasa. El marco está aislado: no puede tocar esta página.
const espia = `<script>(()=>{const s=(t,d)=>parent.postMessage({krab:t,d},'*'),n=u=>String(u).split('/').pop().split('?')[0].slice(0,80)||'recurso';
addEventListener('error',e=>e.target!==window&&e.target.tagName?s('falla',n(e.target.src||e.target.href)):s('error',e.message),true);
document.addEventListener('load',e=>e.target.src&&s('cargo',n(e.target.src)),true);
document.addEventListener('click',e=>{const b=e.target.closest('a,button');if(!b)return;const t=(b.getAttribute('aria-label')||b.textContent).trim().slice(0,60);if(b.matches('a[href]')){e.preventDefault();s('enlace',[t,b.href])}else s('clic',t)},true);
addEventListener('load',()=>{const m=Math.max(document.documentElement.scrollWidth,...[...document.body.querySelectorAll('*')].filter(x=>!x.closest('script,style')&&x.tagName!='IMG').map(x=>x.getBoundingClientRect().right));s('listo',[Math.round(m),innerWidth])})})()<\/script>`;

function correr() {
  $$('.hueco').forEach(h => h.replaceChildren()); marco = null; log.replaceChildren();
  const hueco = $(`.hueco[data-lugar=${$('#lugar').value}]`);
  if (!anuncio) {
    const v = document.createElement('div'); v.className = 'vacio'; v.textContent = 'Aquí va el anuncio';
    hueco.append(v); return;
  }
  inicio = performance.now();
  const caja = document.createElement('div'); caja.className = 'marco';
  marco = document.createElement('iframe');
  marco.sandbox = 'allow-scripts'; marco.title = 'Anuncio'; marco.width = anuncio.w; marco.height = anuncio.h;
  marco.srcdoc = '<!doctype html><meta charset="utf-8">' + espia + anuncio.adm;
  caja.append(marco); hueco.append(caja);
  anotar(`Entró a la nota, ${anuncio.w} × ${anuncio.h}`);
  const cabe = hueco.clientWidth;
  if ($('#mesa').hidden === false && cabe < anuncio.w) anotar(`No cabe: mide ${anuncio.w} px de ancho y aquí hay ${cabe}`, true);
}

addEventListener('message', e => {
  if (!marco || e.source !== marco.contentWindow || !e.data?.krab) return;
  const d = e.data.d;
  switch (e.data.krab) {
    case 'cargo': return anotar(`Cargó ${d}`);
    case 'falla': return anotar(`No se pudo cargar ${d}`, true);
    case 'error': return anotar(`Error en su código: ${d}`, true);
    case 'clic': return anotar(`Clic en «${d}»`);
    case 'enlace': return anotar(`Clic en «${d[0]}». Abriría ${d[1]}`);
    case 'listo': anotar('Terminó de cargar'); if (d[0] > d[1] && marco.clientWidth >= anuncio.w) anotar(`Su contenido se sale ${d[0] - d[1]} px por la derecha`, true);
  }
});

function leer(ir) {
  pintar();
  const x = resp.value.trim() ? extraer(resp.value) : null;
  anuncio = x?.adm ? x : null;
  estado.className = 'estado' + (x?.error ? ' mal' : '');
  estado.textContent = !x ? 'Pega una respuesta o elige una de la lista.' : x.error || (x.doble ? 'Anuncio encontrado. La respuesta venía escapada dos veces y se leyó igual.' : 'Anuncio encontrado.');
  $('#codigo').textContent = anuncio ? anuncio.adm.replace(/(<\/style>|<\/div>|<\/h1>|<\/p>|})(?=\S)/g, '$1\n') : 'Todavía no hay código que mostrar.';
  for (const b of ['#copiar', '#otra', '#enlace']) $(b).disabled = !anuncio;
  $$('#lista button').forEach(b => b.toggleAttribute('aria-current', DATOS.find(i => i.id === b.dataset.id).t === resp.value));
  correr(); if (ir) irAlAnuncio();
}
function irAlAnuncio() {
  const m = $('#mesa'), h = $(`.hueco[data-lugar=${$('#lugar').value}]`);
  if (innerWidth > 900) m.scrollTop += h.getBoundingClientRect().top - m.getBoundingClientRect().top - Math.max(24, (m.clientHeight - h.offsetHeight) / 2);
  else if (yaAbrio) h.scrollIntoView({ block: 'center' });
}
const pulsar = (sel, b) => $$(sel).forEach(x => x.setAttribute('aria-pressed', x === b));
function ancho(v) { $('#nota').classList.toggle('cel', v === 'Celular'); pulsar('[data-ancho]', $(`[data-ancho=${v}]`)); }
function tomar(d, ir) { resp.value = d.t; resp.scrollTop = 0; ancho(d.d); leer(ir); }

function listar() {
  const q = $('#q').value.trim().toLowerCase(), disp = $('#disp').value;
  const r = DATOS.filter(x => (!disp || x.d === disp) && (x.n + ' ' + x.s).toLowerCase().includes(q));
  $('#lista').innerHTML = r.map(x => `<li><button data-id="${x.id}"${x.t === resp.value ? ' aria-current' : ''}><b>${x.n}</b><span>${x.h}</span><span style="text-align:left">${x.s}</span><span style="text-align:right">${x.d}</span></button></li>`).join('') || '<li class="nada">Nada con ese filtro. Prueba con otro nombre o con todos los dispositivos.</li>';
}

async function copiar(b, texto) {
  const antes = b.dataset.t ||= b.textContent;
  try { await navigator.clipboard.writeText(texto); b.textContent = 'Copiado'; } catch { b.textContent = 'No se pudo copiar'; }
  setTimeout(() => b.textContent = antes, 1600);
}
const b64 = s => btoa(String.fromCharCode(...new TextEncoder().encode(s))).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
const deB64 = s => new TextDecoder().decode(Uint8Array.from(atob(s.replace(/-/g, '+').replace(/_/g, '/')), c => c.charCodeAt(0)));

resp.oninput = () => { pintar(); clearTimeout(espera); espera = setTimeout(() => leer(true), 250); };
resp.onscroll = () => fondo.scrollTop = resp.scrollTop;
$('#q').oninput = $('#disp').onchange = listar;
$('#lista').onclick = e => { const b = e.target.closest('button'); if (b) tomar(DATOS.find(x => x.id === b.dataset.id), true); };
$$('[data-ancho]').forEach(b => b.onclick = () => { ancho(b.dataset.ancho); correr(); irAlAnuncio(); });
$$('[data-vista]').forEach(b => b.onclick = () => {
  const c = b.dataset.vista === 'codigo'; pulsar('[data-vista]', b);
  $('#mesa').hidden = c; $('#codigo').hidden = !c; $$('.solo-nota').forEach(x => x.hidden = c);
  if (!c) { correr(); irAlAnuncio(); }
});
$('#lugar').onchange = () => { correr(); irAlAnuncio(); };
$('#otra').onclick = () => { correr(); irAlAnuncio(); };
$('#limpiar').onclick = () => log.replaceChildren();
$('#copiar').onclick = e => copiar(e.currentTarget, anuncio.adm);
$('#enlace').onclick = e => { const d = DATOS.find(x => x.t === resp.value); copiar(e.currentTarget, location.href.split('#')[0] + '#' + (d ? d.id : 'r=' + b64(resp.value))); };

function abrir() {
  const h = location.hash.slice(1);
  if (h.startsWith('r=')) try { resp.value = deB64(h.slice(2)); return leer(true); } catch { /* enlace cortado: abre el ejemplo */ }
  tomar(DATOS.find(x => x.id === h) || DATOS[0], true);
}
addEventListener('hashchange', abrir);
listar(); abrir();
document.fonts.ready.then(() => { irAlAnuncio(); yaAbrio = true; });
