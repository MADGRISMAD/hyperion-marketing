'use strict';
// Everything here is made up except the photos (see README). Rectangles are [x, y, width, height] on a 320 px wide page.
const DATES = ['Dec 22', 'Dec 24', 'Dec 26', 'Dec 28'];
const PUBLISHERS = {
  harbor: { name: 'Harbor Daily', face: 'caslon', color: '#12304f', site: 'harbordaily.example' },
  table: { name: 'Table & Co', face: 'young', color: '#7a2432', site: 'tableandco.example' },
  summit: { name: 'Summit Weekly', face: 'barlow caps', color: '#1b1b1b', site: 'summitweekly.example' },
  garage: { name: 'Garage Post', face: 'barlow', color: '#a8321c', site: 'garagepost.example' },
  city: { name: 'City Notes', face: 'caslon', color: '#2d4a3e', site: 'citynotes.example' },
};
const AD = [16, 330, 288, 150];
// history: for each date, the rectangles that cover the article ad, one per entry in `over`. recheck: what the next check finds.
const PAGES = [
  { id: 'waterfront-line', pub: 'harbor', title: 'Waterfront line reopens after two years', text: 'The first visitors arrived before eight and stayed for most of the morning, taking the long way back.', photos: [503, 1067],
    ad: { name: 'Kite Bank', line: 'Save for the city you want', photo: 1067 }, over: [{ kind: 'sticky video', name: 'Vela Outdoor', photo: 1011, bidder: 'Northbid' }],
    history: [[], [], [[40, 372, 280, 120]], [[40, 372, 280, 120]]], recheck: [] },
  { id: 'first-ferry', pub: 'harbor', title: 'The café that opens before the first ferry', text: 'By six the windows are already fogged and the long table is full of people who know each other by order.', photos: [42, 1060],
    ad: { name: 'Orla Cameras', line: 'Look twice', photo: 823 }, over: [{ kind: 'corner video', name: 'Field Shirts', photo: 535, bidder: 'Peerline' }, { kind: 'bottom banner', name: 'Kite Bank', photo: 133, bidder: 'Northbid' }],
    history: [[], [[170, 346, 150, 90]], [[170, 346, 150, 90]], [[170, 346, 150, 90], [0, 440, 320, 60]]], recheck: [] },
  { id: 'keep-salad', pub: 'table', title: 'A salad that still holds at dinner', text: 'Dress the cabbage first, then wait. Ten minutes makes the difference between crisp and soft.', photos: [488, 292],
    ad: { name: 'Alder Coffee', line: 'Slow mornings, sorted', photo: 431 }, over: [{ kind: 'bottom banner', name: 'Moss Tea', photo: 225, bidder: 'Admesh' }],
    history: [[[0, 440, 320, 60]], [[0, 440, 320, 60]], [[0, 410, 320, 80]], [[0, 410, 320, 80]]], recheck: [[0, 452, 320, 60]] },
  { id: 'berry-season', pub: 'table', title: 'What to do with too many strawberries', text: 'Freeze a third, cook a third, and eat the rest standing up in the kitchen before anyone asks.', photos: [1080, 429],
    ad: { name: 'Moss Tea', line: 'A quieter cup', photo: 365 }, over: [{ kind: 'corner video', name: 'Alder Coffee', photo: 63, bidder: 'Admesh' }],
    history: [[[180, 400, 140, 100]], [[180, 400, 140, 100]], [], []], recheck: [] },
  { id: 'winter-ridge', pub: 'summit', title: 'What the winter ridge teaches slow climbers', text: 'Snow settles late on the north side, and the path you see at noon is not the one you get at four.', photos: [684, 251],
    ad: { name: 'Orla Cameras', line: 'Look twice', photo: 823 }, over: [{ kind: 'corner video', name: 'Alder Coffee', photo: 63, bidder: 'Northbid' }],
    history: [[], [[160, 390, 160, 100]], [[160, 390, 160, 100]], [[160, 390, 160, 100]]], recheck: [] },
  { id: 'green-sedan', pub: 'garage', title: 'The green sedan nobody wanted to sell', text: 'It sat in the yard for eleven years before anyone asked about the engine.', photos: [1071, 133],
    ad: { name: 'Field Shirts', line: 'Made to be worn out', photo: 535 }, over: [{ kind: 'bottom banner', name: 'Kite Bank', photo: 133, bidder: 'Peerline' }],
    history: [[[0, 420, 320, 80]], [[0, 420, 320, 80]], [[0, 450, 320, 60]], [[0, 450, 320, 60]]], recheck: [] },
  { id: 'evening-view', pub: 'city', title: 'Eleven rooftops worth the climb', text: 'Start with the castle wall at sunset, then work your way down through the old gardens.', photos: [1040, 1015],
    ad: { name: 'Moss Tea', line: 'A quieter cup', photo: 365 }, over: [{ kind: 'corner video', name: 'Vela Outdoor', photo: 1015, bidder: 'Admesh' }],
    history: [[], [], [], [[220, 440, 100, 70]]], recheck: [] },
];
