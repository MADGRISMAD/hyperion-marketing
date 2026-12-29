// Equipos mexicanos reales; juegos, marcadores, récords y momios inventados. No se llama a ningún servidor.
import { getSport } from './leagues.js';

// nombre, abreviatura
const TEAMS = [['Harbor City', 'HAR'], ['Norwick', 'NOR'], ['Pine Valley', 'PIN'], ['Eastport', 'EAS'], ['Lakemont', 'LAK'], ['Redstone', 'RED'], ['Granite Bay', 'GRA'], ['Port Ellis', 'POR'], ['Westfield', 'WES'], ['Silver Creek', 'SIL'], ['Dunmore', 'DUN'], ['Clearwater', 'CLE']];
// nombre, siglas, ciudad, fondo y texto de la insignia. Van por parejas de rivales.
const MEXICO = [
  ['Tijuana', 'TIJ', 'Tijuana', '#c8102e', '#fff'], ['Santos', 'SAN', 'Torreón', '#00713a', '#fff'],
  ['Pumas', 'PUM', 'Mexico City', '#10244d', '#ecc977'], ['Cruz Azul', 'CAZ', 'Mexico City', '#0a4ea2', '#fff'],
  ['Monterrey', 'MTY', 'Monterrey', '#0b2a5b', '#fff'], ['Tigres', 'TIG', 'Monterrey', '#fdb913', '#10244d'],
  ['América', 'AME', 'Mexico City', '#ffe11a', '#10244d'], ['Guadalajara', 'GDL', 'Guadalajara', '#d2122e', '#fff'],
  ['Atlas', 'ATL', 'Guadalajara', '#111', '#fff'], ['León', 'LEO', 'León', '#00713a', '#fff'],
  ['Toluca', 'TOL', 'Toluca', '#b5121b', '#fff'], ['Pachuca', 'PAC', 'Pachuca', '#003a78', '#fff'],
];
const PEOPLE = [['Moreno', 'MOR'], ['Okafor', 'OKA'], ['Lindqvist', 'LIN'], ['Tanaka', 'TAN'], ['Alvarez', 'ALV'], ['Byrne', 'BYR'], ['Costa', 'COS']];
const EVENTS = ['Harbor 300', 'Lakemont Open', 'Pine Valley Classic', 'Eastport Cup', 'Norwick Trophy', 'Redstone Series'];
const CHANNELS = ['Channel 4', 'Sports One', 'City TV', 'Coast Sports'];
const PLACES = ['Harbor Stadium', 'North Field', 'Riverside Arena', 'Granite Park', 'Lakeside Center', 'Union Grounds'];
const SOLO = ['Combat', 'Motorsport', 'Individual', 'Multi-sport'];
// Marcador típico de cada deporte: base y margen
const SCORE = { Football: [13, 18], Basketball: [84, 30], 'Baseball & Softball': [1, 7], Hockey: [1, 4], Soccer: [0, 4], Rugby: [10, 20], Other: [2, 9] };
export const MAX = 60;

export function findGames({ sport, from, to }) {
  const info = getSport(sport);
  const seed = [...sport].reduce((n, c) => (n * 31 + c.charCodeAt(0)) >>> 0, 7);
  const pick = (list, n) => list[(seed + n) % list.length];
  const solo = SOLO.includes(info.category) || ['rodeo', 'poker', 'general', 'esports'].includes(sport);
  const soccer = info.category === 'Soccer', games = [];
  for (const day = new Date(from); day <= to && games.length < MAX; day.setDate(day.getDate() + 1)) {
    const n = Math.round(day.getTime() / 864e5);
    const many = [0, 6].includes(day.getDay()) ? 2 : 1; // fines de semana, dos
    for (let k = 0; k < many; k += 1) {
      const date = new Date(day);
      date.setHours(k ? 20 : 13 + ((seed + n * 3) % 6));
      const list = solo ? PEOPLE : TEAMS, a = n * 5 + k * 7, b = a + 1 + (n % (list.length - 2));
      const [base, range] = SCORE[info.category] ?? SCORE.Other;
      const s1 = base + ((seed + n * 11 + k * 5) % range), s2 = base + ((seed + n * 7 + k * 3) % range);
      const edge = soccer ? .5 + ((n + k) % 2) : 1.5 + ((seed + n + k) % 6), won = i => 3 + ((n * 3 + i * 4) % 8);
      const rec = i => soccer ? `${won(i)}–${4 - i}–${10 - won(i)}` : `${won(i)}–${12 - won(i)}`; // en futbol: ganados, empatados, perdidos
      // Cada seis juegos cambian las parejas, así nadie repite rival en la semana
      const j = n + k * 3 - 1, turn = Math.floor(j / 6) + 5, mx = [MEXICO[2 * (j % 6)], MEXICO[2 * ((j + turn) % 6) + 1]];
      games.push({
        id: `${sport}-${n}-${k}`, date, solo, league: info.name, tv: info.ctv, channel: pick(CHANNELS, n * 3 + k),
        place: soccer ? mx[1][2] : pick(PLACES, n + k * 2), records: [rec(0), rec(1)], excitement: 61 + ((seed + n * 13 + k) % 37), out: (n + k) % 4,
        points: solo ? null : soccer ? 2.5 : 2 * base + range + .5, win: [`−${105 + Math.round(edge * 14)}`, `+${100 + Math.round(edge * 12)}`],
        title: solo ? pick(EVENTS, n + k) : null,
        sides: soccer ? mx : [pick(list, a), pick(list, b)],
        score: solo ? ['1st', '2nd'] : [String(s1), String(s1 === s2 ? s2 + 1 : s2)],
        odds: solo ? ['+150', '+220'] : [`−${edge}`, `+${edge}`],
      });
    }
  }
  return games.slice(0, MAX);
}
