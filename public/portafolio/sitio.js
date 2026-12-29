// Salas (una por trabajo): al bajar pasan sus proyectos; luego la siguiente se abre hasta cubrir la pantalla y la anterior queda como lomo a la izquierda.
const raiz = document.documentElement;
const salas = [...document.querySelectorAll('.sala')];
const caja = document.querySelector('.salas');
const escena = document.querySelector('.escena');
const cabe = matchMedia('(min-width:1180px) and (min-height:640px) and (prefers-reduced-motion:no-preference)');
const LOMO = () => salas[0].querySelector('.lomo').offsetWidth, ESPERA = .28, ENTRE = .6; // ENTRE: igual que en construir.mjs
const suave = x => x * x * (3 - 2 * x);
// Paradas: una por proyecto. Abrir una sala cuesta 1 pantalla; cambiar de proyecto, ENTRE.
const paradas = [];
let fin = 0;
salas.forEach((sala, i) => {
  const obras = [...sala.querySelectorAll('.obra')];
  if (!obras.length) return paradas.push({ i, ids: [sala.id], y: 0 });
  obras.forEach((obra, j) => {
    fin += j ? ENTRE : 1;
    paradas.push({ i, obra, enlace: sala.querySelectorAll('.indice a')[j], ids: j ? [obra.id] : [obra.id, sala.id], y: fin });
  });
});
const abre = salas.map((_, i) => paradas.find(p => p.i === i).y);
const paso = () => (caja.offsetHeight - innerHeight) / fin;
let pedido = 0;

function elegir(sala, i, y) {
  const suyas = paradas.filter(p => p.i === i && p.obra);
  if (!suyas.length) return;
  const cual = suyas.findLast(p => p.y - ENTRE / 2 <= y) ?? suyas[0];
  if (cual.obra.classList.contains('ve')) return cual.obra;
  for (const p of suyas) {
    p.obra.classList.toggle('ve', p === cual);
    p === cual ? p.enlace.setAttribute('aria-current', 'true') : p.enlace.removeAttribute('aria-current');
  }
  for (const v of ['--f', '--t']) sala.style.setProperty(v, cual.obra.style.getPropertyValue(v));
  return cual.obra;
}

function pintar() {
  pedido = 0;
  if (!cabe.matches) return;
  const ancho = escena.clientWidth, lomo = LOMO(), y = (scrollY - caja.offsetTop) / paso(), n = salas.length;
  salas.forEach((sala, i) => {
    const p = i ? suave(Math.min(1, Math.max(0, (y - (abre[i] - 1) - ESPERA) / (1 - ESPERA)))) : 1;
    const cerrada = ancho - (n - i) * lomo;
    sala.style.transform = `translate3d(${cerrada + (i * lomo - cerrada) * p}px,0,0)`;
    elegir(sala, i, y);
    sala.classList.toggle('abierta', p > .985 && y < (abre[i + 1] ?? Infinity) - 1 + ESPERA + .02);
  });
}
// Apilado (celular): la sala toma el color del proyecto que quedó a la vista
function marcar(sala) {
  const pista = sala.querySelector('.pista'), pasar = sala.querySelector('.pasar');
  if (!pista || cabe.matches) return;
  const i = Math.round(pista.scrollLeft / pista.clientWidth), obras = pista.children, obra = obras[i];
  for (const v of ['--f', '--t']) sala.style.setProperty(v, obra.style.getPropertyValue(v));
  if (!pasar) return;
  pasar.querySelector('span').textContent = pasar.querySelector('span').textContent.replace(/^\d+/, i + 1);
  const [antes, sigue] = pasar.querySelectorAll('button');
  antes.disabled = !i; sigue.disabled = i === obras.length - 1;
}
for (const sala of salas) {
  const pista = sala.querySelector('.pista');
  pista?.addEventListener('scroll', () => marcar(sala), { passive: true });
  sala.querySelector('.pasar')?.addEventListener('click', e => {
    const b = e.target.closest('button');
    if (b) pista.scrollBy({ left: b.dataset.a * pista.clientWidth, behavior: matchMedia('(prefers-reduced-motion:reduce)').matches ? 'instant' : 'smooth' });
  });
}
const pedir = () => { pedido ||= requestAnimationFrame(pintar); };

function ajustar() {
  raiz.classList.toggle('acordeon', cabe.matches);
  if (!cabe.matches) salas.forEach(s => {
    s.style.transform = '';
    s.querySelectorAll('.ve').forEach(x => x.classList.remove('ve'));
    marcar(s);
  });
  pintar();
}
const irA = (k, behavior) => scrollTo({ top: caja.offsetTop + paradas[k].y * paso() + (k && k < paradas.length - 1 ? 2 : 0), behavior });
const busca = hash => paradas.findIndex(p => p.ids.some(id => '#' + id === hash));

cabe.addEventListener('change', ajustar);
addEventListener('scroll', pedir, { passive: true });
addEventListener('resize', () => { pedir(); salas.forEach(marcar); });
document.addEventListener('click', e => {
  const hash = e.target.closest?.('a')?.getAttribute('href'), i = busca(hash);
  if (i < 0 || !cabe.matches) return;
  e.preventDefault();
  history.replaceState(null, '', hash);
  irA(i, 'smooth');
});
// Con teclado: si el foco entra a una sala tapada, se abre.
escena.addEventListener('focusin', e => {
  if (!cabe.matches || e.target.matches('.lomo') || !e.target.matches(':focus-visible')) return;
  const sala = e.target.closest('.sala');
  escena.scrollLeft = escena.scrollTop = sala.scrollLeft = 0;
  if (!sala.classList.contains('abierta')) irA(busca('#' + sala.id), 'instant');
});
ajustar();
const inicial = busca(location.hash);
if (inicial > 0 && cabe.matches) requestAnimationFrame(() => { escena.scrollLeft = 0; irA(inicial, 'instant'); });

// Galería: al bajar, una cinta avanza y la otra regresa. En cuanto alguien la toca, se queda bajo su control.
const cintas = [...document.querySelectorAll('.cinta')];
const mueve = matchMedia('(min-width:760px) and (prefers-reduced-motion:no-preference)');
function deslizar() {
  if (!mueve.matches) return;
  cintas.forEach((c, i) => {
    if (c.libre) return;
    const r = c.getBoundingClientRect(), p = Math.min(1, Math.max(0, (innerHeight * .9 - r.top) / (innerHeight * .9 + r.height * .5)));
    if (r.bottom > -200 && r.top < innerHeight + 200) c.scrollLeft = (c.scrollWidth - c.clientWidth) * (i % 2 ? 1 - p : p);
  });
}
cintas.forEach(c => {
  const soltar = () => { c.libre = true; };
  c.addEventListener('touchstart', soltar, { passive: true });
  c.addEventListener('focusin', soltar);
  c.addEventListener('wheel', e => { if (Math.abs(e.deltaX) > Math.abs(e.deltaY)) soltar(); }, { passive: true });
});
addEventListener('scroll', () => requestAnimationFrame(deslizar), { passive: true });
addEventListener('resize', deslizar);
deslizar();
