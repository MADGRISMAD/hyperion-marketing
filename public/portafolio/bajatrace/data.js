'use strict';
// Todo es de ejemplo: ranchos, clientes, códigos y cantidades son inventados.
const TODAY = '15 dic';
const BOXES = 120; // cajas por tarima
const CLIENTS = {
  otay: { name: 'Otay Produce', city: 'San Diego' },
  frescos: { name: 'Frescos del Valle', city: 'Los Ángeles' },
  norte: { name: 'Mercado Norte', city: 'Phoenix' },
};
const PARTICIPANTS = [
  { name: 'Rancho El Mirador', type: 'Agricultor', city: 'San Quintín' },
  { name: 'Rancho Santa Inés', type: 'Agricultor', city: 'Maneadero' },
  { name: 'Rancho La Joya', type: 'Agricultor', city: 'San Quintín' },
  { name: 'Empaque San Quintín', type: 'Empaque', city: 'San Quintín' },
  { name: 'Fletes Península', type: 'Transporte', city: 'Ensenada' },
  { name: 'Carga Frontera', type: 'Transporte', city: 'Tijuana' },
  ...Object.values(CLIENTS).map((c) => ({ ...c, type: 'Distribuidor' })),
];
function seed() {
  const lots = [
    { id: 'L-2612-049', product: 'Fresa', ranch: 'El Mirador', city: 'San Quintín', date: '15 dic', time: '06:50', parcels: [['Parcela 4', 4]] },
    { id: 'L-2612-048', product: 'Fresa', ranch: 'El Mirador', city: 'San Quintín', date: '14 dic', time: '07:10', parcels: [['Parcela 4', 5], ['Parcela 7', 3]] },
    { id: 'L-2612-047', product: 'Tomate', ranch: 'Santa Inés', city: 'Maneadero', date: '13 dic', time: '07:25', parcels: [['Parcela 1', 7], ['Parcela 2', 5]] },
    { id: 'L-2612-046', product: 'Pepino', ranch: 'La Joya', city: 'San Quintín', date: '14 dic', time: '08:05', parcels: [['Parcela 3', 6]] },
    { id: 'L-2612-045', product: 'Fresa', ranch: 'El Mirador', city: 'San Quintín', date: '12 dic', time: '07:00', parcels: [['Parcela 4', 5], ['Parcela 5', 4]] },
    { id: 'L-2612-044', product: 'Calabacita', ranch: 'Santa Inés', city: 'Maneadero', date: '14 dic', time: '09:15', parcels: [['Parcela 6', 5]] },
    { id: 'L-2612-043', product: 'Tomate', ranch: 'La Joya', city: 'San Quintín', date: '11 dic', time: '07:40', parcels: [['Parcela 1', 6], ['Parcela 2', 4]] },
  ];
  const shipments = [
    { id: 'E-3082', client: 'frescos', carrier: 'Carga Frontera', out: '15 dic, 11:10', eta: 'hoy 18:30', status: 'En camino' },
    { id: 'E-3081', client: 'otay', carrier: 'Fletes Península', out: '14 dic, 17:20', eta: '15 dic, 08:40', status: 'Entregado' },
    { id: 'E-3080', client: 'otay', carrier: 'Fletes Península', out: '15 dic, 12:30', eta: 'hoy 16:15', status: 'En camino' },
    { id: 'E-3079', client: 'otay', carrier: 'Fletes Península', out: '13 dic, 16:00', eta: '13 dic, 20:10', status: 'Entregado' },
    { id: 'E-3078', client: 'norte', carrier: 'Carga Frontera', out: '13 dic, 15:30', eta: '14 dic, 06:45', status: 'Entregado' },
    { id: 'E-3077', client: 'frescos', carrier: 'Carga Frontera', out: '12 dic, 18:00', eta: '13 dic, 01:20', status: 'Entregado' },
    { id: 'E-3076', client: 'otay', carrier: 'Fletes Península', out: '11 dic, 17:45', eta: '11 dic, 21:30', status: 'Entregado' },
  ];
  // por lote: [embarque o lugar, cuántas tarimas], en orden
  const where = {
    'L-2612-049': [['campo', 4]],
    'L-2612-048': [['E-3081', 4], ['E-3082', 2], ['Andén 3', 2]],
    'L-2612-047': [['E-3079', 8], ['E-3078', 4]],
    'L-2612-046': [['E-3080', 6]],
    'L-2612-045': [['E-3077', 9]],
    'L-2612-044': [['Andén 1', 5]],
    'L-2612-043': [['E-3076', 10]],
  };
  const pallets = lots.flatMap((lot) => {
    const parcels = lot.parcels.flatMap(([p, n]) => Array(n).fill(p));
    const spots = where[lot.id].flatMap(([s, n]) => Array(n).fill(s));
    return parcels.map((parcel, i) => {
      const s = spots[i];
      return { id: `T-${lot.id.slice(-3)}-${String(i + 1).padStart(2, '0')}`, lot: lot.id, parcel, shipment: s.startsWith('E-') ? s : null, spot: s.startsWith('A') ? s : null };
    });
  });
  const recalls = [
    { id: 'R-014', lot: 'L-2612-048', parcel: 'Parcela 7', status: 'En revisión', date: '15 dic, 09:20', done: [] },
    { id: 'R-013', lot: 'L-2612-043', parcel: 'Parcela 2', status: 'Cerrado', date: '12 dic, 10:05', done: ['T-043-07', 'T-043-08', 'T-043-09', 'T-043-10'] },
  ];
  return { lots, shipments, pallets, recalls };
}
