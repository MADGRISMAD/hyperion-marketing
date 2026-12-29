// Respuestas de ejemplo. Marcas, sitios y campañas son inventados.
const pieza = (css, html, js) => `<style>*{box-sizing:border-box;margin:0}body{font:500 15px/1.3 system-ui,sans-serif;overflow:hidden}button{font:inherit;cursor:pointer;border:0}${css}</style>${html}<script>${js}</script>`;
const bid = (crid, w, h, adm) => ({ id: crid + '-8f21', seatbid: [{ bid: [{ crid, w, h, adm }] }] });

const naranjo = pieza(
  'body{background:#f7c531;color:#3b1a06}.f{height:152px;overflow:hidden}.f img{width:300px;display:block;transition:transform .7s cubic-bezier(.2,.8,.2,1)}h1{font-size:22px;letter-spacing:-.02em;padding:10px 14px 8px}.b{display:flex;gap:6px;padding:0 14px}.b button{background:#fbe08d;border-radius:16px;padding:7px 10px}.b [aria-pressed=true]{background:#fff}.b .ir{margin-left:auto;background:#3b1a06;color:#fff}',
  '<div class="f"><img src="img/fruta.webp" alt="Fruta en un mercado"></div><h1>Naranja, $32 el kilo</h1><div class="b"><button>Naranja</button><button>Pera</button><button>Chabacano</button></div>',
  `const f=[["Naranja, $32 el kilo","translate(160px,-126px) scale(2.1)"],["Pera, $48 el kilo","translate(120px,-24px) scale(2.3)"],["Chabacano, $90 el kilo","translate(-110px,-100px) scale(2.2)"]],b=[...document.querySelectorAll("button")];let i=0;const ver=n=>{i=n;document.querySelector("h1").textContent=f[n][0];document.querySelector("img").style.transform=f[n][1];b.forEach((x,k)=>x.setAttribute("aria-pressed",k==n))};b.forEach((x,k)=>x.onclick=()=>{clearInterval(t);ver(k)});const t=setInterval(()=>ver((i+1)%3),3200);ver(0)`);

const abril = pieza(
  'body{display:flex;background:#12382c;color:#fff;height:150px}img{width:250px;height:150px;object-fit:cover}div{padding:20px 22px;flex:1}h1{font-size:23px;line-height:1.1;letter-spacing:-.02em}p{margin-top:16px;display:flex;justify-content:space-between;align-items:center}a{background:#fff;color:#12382c;text-decoration:none;font-weight:700;padding:9px 14px;border-radius:6px}',
  '<img src="img/cafe.webp" alt="Barra de una cafetería"><div><h1>El segundo café va por nuestra cuenta</h1><p><span>Termina en <b>09:59</b></span><a href="https://cafeabril.example/promo">Ver sucursales</a></p></div>',
  'let s=599;setInterval(()=>{s=Math.max(0,s-1);document.querySelector("b").textContent=String(s/60|0).padStart(2,0)+":"+String(s%60).padStart(2,0)},1000)');

const teresa = pieza(
  'body{height:250px;color:#fff;background:#1c120c url(img/cocina.webp) center/cover;display:flex;flex-direction:column;justify-content:flex-end}div{background:#1c120c;padding:13px 16px 15px}h1{font-size:21px;letter-spacing:-.02em}p{display:flex;align-items:center;gap:10px;margin-top:10px}button{width:34px;height:34px;border-radius:50%;background:#4a3527;color:#fff;font-size:19px}a{margin-left:auto;background:#fff;color:#1c120c;text-decoration:none;font-weight:700;padding:9px 14px;border-radius:6px}',
  '<div><h1>Aparta tu mesa para hoy</h1><p><button aria-label="Menos">−</button><span>2 personas</span><button aria-label="Más">+</button><a href="https://cocinateresa.example/mesa">Apartar</a></p></div>',
  'let n=2;const[a,b]=document.querySelectorAll("button"),v=d=>{n=Math.min(9,Math.max(1,n+d));document.querySelector("span").textContent=n+(n==1?" persona":" personas")};a.onclick=()=>v(-1);b.onclick=()=>v(1)');

const olmo = pieza(
  'body{background:#fff;border:1px solid #bbb;height:250px;color:#222}img{width:100%;height:120px;background:#ddd}h1{font-size:22px;padding:14px 16px 4px;letter-spacing:-.02em}p{padding:0 16px;width:340px}',
  '<img src="img/taladro.webp" alt="Taladro"><h1>Taladro en oferta</h1><p>Llévatelo hoy por <b>precio</b> pesos</p>',
  'document.querySelector("b").textContent=catalogo.taladro.precio');

const DATOS = [
  { id: 'naranjo', n: 'Mercado Naranjo', s: 'lagaceta.example', d: 'Computadora', h: '13:42', r: bid('naranjo-300x250', 300, 250, naranjo) },
  { id: 'abril', n: 'Café Abril', s: 'diariodelsur.example', d: 'Computadora', h: '13:05', r: bid('abril-600x150', 600, 150, abril) },
  { id: 'teresa', n: 'Cocina Teresa', s: 'recetasdecasa.example', d: 'Celular', h: '12:18', r: bid('teresa-300x250', 300, 250, teresa), doble: true },
  { id: 'olmo', n: 'Ferretería Olmo', s: 'lagaceta.example', d: 'Celular', h: '11:50', r: bid('olmo-300x250', 300, 250, olmo) },
  { id: 'huerto', n: 'Huerto Rubio', s: 'diariodelsur.example', d: 'Celular', h: '09:27', r: bid('huerto-300x250', 300, 250, '') },
].map(x => ({ ...x, t: x.doble ? JSON.stringify(JSON.stringify(x.r)) : JSON.stringify(x.r, null, 2) }));
