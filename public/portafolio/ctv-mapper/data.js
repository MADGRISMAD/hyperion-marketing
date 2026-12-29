'use strict';
// Sample data. The companies are real; every volume, ID, request and run is made up.
// tone recolors a one-color logo so it reads on its cover
const PROPERTIES = {
  Hulu: { logo: 'hulu', plate: '#1ce783', tone: 'black' }, 'Disney+': { logo: 'disney', plate: '#0f2f73' }, ESPN: { logo: 'espn', plate: '#c8102e', tone: 'white' },
  Fubo: { logo: 'fubo', plate: '#f4f4f2' }, ABC: { logo: 'abc', plate: '#d9dce3' }, MLB: { logo: 'mlb', plate: '#0a2a56' },
};
const DEVICES = { 'Fire TV': 'firetv', Roku: 'roku', 'Samsung TV': 'samsung', LG: 'lg', Vizio: 'vizio' };
const STEPS = [
  ['VideoByte', 'Read the request'], ['VideoByte', 'Find or create the app'], ['Kargo', 'Find the property'],
  ['Kargo', 'Find or create the ad slot'], ['Kargo', 'Set the ad slot to tag'], ['Kargo', 'Push live'],
  ['Kargo', 'Approve in-stream video for direct'], ['VideoByte', 'Submit compliance with the Kargo tag'], ['VideoByte', 'Map the request to the app'],
];
function seed() {
  // [bundle, device, ad requests, app exists, ad slot exists]
  const requests = [
    ['com.hulu.plus', 'Fire TV', 4820316, 0, 1], ['com.disney.disneyplus.roku', 'Roku', 3164902, 0, 0], ['com.espn.samsungtv', 'Samsung TV', 2401775, 1, 1],
    ['com.fubo.roku', 'Roku', 1918240, 0, 0], ['com.abc.abcplayer', 'Fire TV', 1309118, 1, 1], ['com.livetv.channel7.firetv', 'Fire TV', 1102467, 0, 0],
    ['com.mlb.lgtv', 'LG', 884031, 1, 0], ['com.hulu.vizio', 'Vizio', 652390, 1, 1], ['com.espn.tvapp', '', 402118, 1, 0],
    ['com.disney.lgtv', 'LG', 301560, 0, 1], ['com.fubo.samsungtv', 'Samsung TV', 215044, 1, 1],
  ].map(([bundle, device, volume, app, slot], i) => ({ id: `rq-${1042 + i}`, bundle, device, volume, app: !!app, slot: !!slot, picked: true, status: 'pending', flaky: bundle === 'com.fubo.roku' }));
  const old = (bundle, prop, device, volume, app, slot, error) => ({ id: 'x-' + bundle + device, bundle, prop, device, volume, app: !!app, slot: !!slot, status: error ? 'failed' : 'published', step: error ? 3 : 9, error: error || '' });
  const runs = [
    { id: 'run-117', at: '2026-12-27T16:12:00', status: 'done', items: [old('com.hulu.roku', 'Hulu', 'Roku', 3920410, 1, 0), old('com.espn.gtv', 'ESPN', 'Fire TV', 2754008, 0, 0), old('com.abc.roku', 'ABC', 'Roku', 1120350, 1, 1), old('com.mlb.firetv', 'MLB', 'Fire TV', 710226, 0, 0)] },
    { id: 'run-116', at: '2026-12-24T10:40:00', status: 'done', items: [old('com.disney.samsungtv', 'Disney+', 'Samsung TV', 2110902, 1, 0), old('com.fubo.firetv', 'Fubo', 'Fire TV', 976540, 0, 1, 'Kargo did not answer in time. Nothing was pushed live.')] },
  ];
  const rules = [['hulu', 'Hulu'], ['disney', 'Disney+'], ['espn', 'ESPN'], ['fubo', 'Fubo'], ['mlb', 'MLB'], ['com.abc', 'ABC']].map(([text, prop]) => ({ text, prop }));
  return { requests, runs, rules };
}
