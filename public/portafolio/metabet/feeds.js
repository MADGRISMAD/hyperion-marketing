// Los 13 datos de la herramienta original (11 sueltos y 2 paquetes). Precios inventados: semana, mes, temporada.
const both = (g, a) => g.sides.map(([, s], i) => `${s} ${a[i]}`).join(', ');
const people = n => `${n} ${n === 1 ? 'player' : 'players'}`;
// clave, nombre, precios, valor de ejemplo, ¿sale en tele?, ¿cabe como línea en el anuncio?
export const FEEDS = [
  ['score', 'Scores', [650, 1900, 5200], g => g.score.join(' – '), true],
  ['odds', 'Odds', [500, 1450, 4000], g => g.sides.map(([, s], i) => `${s} ${g.odds[i]}`).join(', '), false],
  ['names', 'Teams', [400, 1150, 3200], g => g.sides.map(s => s[0]).join(', '), true],
  ['when', 'Schedules', [300, 850, 2400], g => `${g.date.toLocaleDateString('en-US', { weekday: 'short' })} ${g.date.toLocaleTimeString('en-US', { hour: 'numeric', minute: '2-digit' })}, ${g.channel}`, true, true],
  ['table', 'Standings', [350, 1000, 2800], g => both(g, g.records), true, true],
  ['players', 'Players', [450, 1300, 3600], () => 'Names and positions', true],
  ['bio', 'Personal information', [350, 1000, 2800], () => 'Age and home town', true],
  ['stats', 'Stats', [700, 2000, 5600], () => 'Season totals', true],
  ['hurt', 'Injuries', [500, 1450, 4000], g => g.out ? `${people(g.out)} out` : 'Nobody out', true, true],
  ['heat', 'Excitement ratings', [400, 1150, 3200], g => `Excitement ${g.excitement} of 100`, true, true],
  ['media', 'Media assets', [750, 2150, 6000], () => 'Team logos', true],
].map(([key, name, price, value, tv, line]) => ({ key, name, price, value, tv, line: !!line }));
export const PACKS = [
  { name: 'Scores and odds', keys: ['score', 'odds'], price: [950, 2800, 7600] },
  { name: 'Stats and odds', keys: ['stats', 'odds'], price: [1050, 3000, 8400] },
];
export const money = n => '$' + n.toLocaleString('en-US');
// Usa el paquete que más ahorra; los momios solo pueden ir en uno.
export function quote(on, p) {
  const sum = FEEDS.filter(f => on.has(f.key)).reduce((n, f) => n + f.price[p], 0);
  const best = PACKS.filter(k => k.keys.every(x => on.has(x)))
    .map(k => ({ name: k.name, save: k.keys.reduce((n, x) => n + FEEDS.find(f => f.key === x).price[p], 0) - k.price[p] }))
    .sort((a, b) => b.save - a.save)[0];
  return { total: sum - (best?.save ?? 0), pack: best };
}
