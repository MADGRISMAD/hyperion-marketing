// Datos inventados. Las fechas se calculan desde hoy para que la demostración no caduque.
const DIA = 864e5;
const hoy = new Date(); hoy.setHours(12, 0, 0, 0);
export const masDias = n => new Date(hoy.getTime() + n * DIA).toISOString().slice(0, 10);
export const diasPara = f => Math.round((new Date(f + 'T12:00') - hoy) / DIA);

export const CASA = 'Casa Abrigo';
export const FOTOS = ['cena', 'cafe', 'cobijas', 'perro', 'lapices', 'corte'];
export const FONDOS = ['sol', 'cielo', 'hoja', 'coral'];

// [id, nombre, marca, alcance, inicio, fin, canjeados]
const C = [
  ['cena', ['Una cena, dos mesas', 'One dinner, two tables'], 'Cocina Teresa', 'Tijuana', -48, 3, 268],
  ['desayunos', ['Desayunos de invierno', 'Winter breakfasts'], 'Café Andrade', 'Tijuana', -27, 18, 412],
  ['cobijas', ['Cobijas para todos', 'Blankets for everyone'], 'Textiles Arce', 'Baja California', -38, 31, 655],
  ['clases', ['Regreso a clases', 'Back to school'], 'Papelería Rubio', 'Tijuana', 7, 44, 0],
  ['huellitas', ['Huellitas', 'Little paws'], 'Veterinaria Nopal', 'Tecate', -13, 60, 94],
  ['corte', ['Corte con causa', 'A cut for a cause'], 'Barbería Olmo', 'Ensenada', -88, -28, 180],
];
// [título, nombre, descripción, foto, fondo, cantidad, precio]
const Q = {
  cena: [['Cena para dos', 'Dinner for two'], ['Una cena aquí y otra en un comedor comunitario.', 'One dinner here and one at a community kitchen.'], 'cena', 'sol', 300, 120],
  desayunos: [['Café y pan dulce', 'Coffee and sweet bread'], ['Tu desayuno invita el de alguien más.', 'Your breakfast pays for someone else’s.'], 'cafe', 'coral', 600, 45],
  cobijas: [['Diez por ciento en cobijas', 'Ten percent off blankets'], ['Por cada cupón, una cobija va a un albergue.', 'Each coupon sends a blanket to a shelter.'], 'cobijas', 'cielo', 900, 60],
  clases: [['Una mochila lista', 'One backpack, ready'], ['Útiles para una niña o un niño de primaria.', 'Supplies for a child in primary school.'], 'lapices', 'sol', 800, 50],
  huellitas: [['Consulta para tu perro', 'A check-up for your dog'], ['Ayuda a vacunar perros sin hogar.', 'Helps vaccinate homeless dogs.'], 'perro', 'hoja', 500, 80],
  corte: [['Corte y barba', 'Haircut and beard'], ['Un corte gratis para alguien que busca trabajo.', 'A free haircut for someone looking for work.'], 'corte', 'coral', 180, 90],
};
const PILA = 'Ana,Bruno,Carmen,Diego,Elsa,Fermín,Gloria,Hugo,Irene,Jaime,Karla,Leonel,Marisol,Nadia,Óscar,Pilar,Ramiro,Sandra,Teo,Ximena'.split(',');
const APELLIDO = 'Villalobos,Castañeda,Iturbe,Arana,Montaño,Rosales,Peralta,Beltrán,Zazueta,Orduño,Meza,Duarte,Quintero,Espinoza,Lizárraga,Cota,Félix,Ochoa,Barragán'.split(',');
const NOMBRES = Array.from({ length: 380 }, (_, i) => PILA[i % 20] + ' ' + APELLIDO[(i * 7 + (i / 20 | 0)) % 19]);
const CIUDADES = ['Tijuana', 'Ensenada', 'Mexicali', 'Tecate', 'Rosarito'];
const correo = n => n.normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase().replace(' ', '.') + '@example.com';

export const donantes = NOMBRES.map((nombre, i) => ({ id: i, nombre, ciudad: CIUDADES[(i * 7) % 5], correo: correo(nombre), tel: `664 555 01${String(i % 100).padStart(2, '0')}` }));

// Los textos de ejemplo guardan [español, inglés]; los que escribe la persona son texto simple
export const inicial = () => ({
  dia: masDias(0), sel: 'cena', como: CASA,
  campanas: C.map(([id, nombre, marca, alcance, i, f]) => ({ id, nombre, marca, alcance, inicio: masDias(i), fin: masDias(f) })),
  cupones: Object.entries(Q).map(([id, [titulo, desc, foto, fondo, cantidad, precio]]) => ({ id, campana: id, titulo, nombre: titulo, desc, foto, fondo, cantidad, precio, lista: '', publicado: id !== 'clases' })),
});

// Canjes repartidos de forma fija: su suma es el total de cada campaña
let s = 7; const azar = () => (s = s * 16807 % 2147483647) / 2147483647;
export const canjes = C.flatMap(([id, , , , i, f, n]) => {
  const ini = Date.now() + i * DIA, fin = Math.min(Date.now() - 36e5, Date.now() + f * DIA);
  return Array.from({ length: n }, (_, k) => {
    const d = new Date(ini + (fin - ini) * ((k + azar() * .8) / n)); d.setHours(9 + azar() * 12, azar() * 60); // de 9 a 21 h
    if (d > Date.now()) d.setDate(d.getDate() - 1);
    return { campana: id, num: String(k + 1).padStart(4, '0'), aut: 'A-' + Math.floor(1e4 + azar() * 89999), fecha: d.getTime(), donante: Math.floor(azar() ** 1.3 * NOMBRES.length), monto: Q[id][5] };
  }).sort((a, b) => a.fecha - b.fecha).map((x, k) => ({ ...x, num: String(k + 1).padStart(4, '0') }));
}).sort((a, b) => b.fecha - a.fecha);
