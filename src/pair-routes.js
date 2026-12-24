import { Track, ROUTES, PLACES, ICE_PASS } from './tracks.js';

// Local tandem runs have distinct replay IDs. Do not extend TRACKS or
// PLACES: their indices are shared by existing rooms, records and the cup.
function reverse(id, source, tip) {
  const route = ROUTES[source];
  const [start, ...rest] = route.points;
  return new Track(id, {
    ...route,
    localPair: true,
    source,
    name: route.name + ' · Реверс',
    points: [start, ...rest.reverse()],
    tip,
  });
}
export const PAIR_ROUTES = [
  reverse(5, 1, 'После разгона держи зазор на первой дуге. Место для перекладки оставь напарнику.'),
  reverse(6, 2, 'Длинная дуга с обратным входом. Сократи зазор перед связкой шпилек.'),
];
export const PLAYBACK_PLACES = [...PLACES, ...PAIR_ROUTES, ICE_PASS];
