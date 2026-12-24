// Keep the existing numeric IDs in stored profiles, invitations and replays.
export const TWILIGHT = 4;
export const LIGHTS = ['Рассвет', 'День', 'Закат', 'Ночь', 'Сумерки'];
export const LIGHT_ICONS = ['dawn', 'sun', 'dusk', 'moon', 'twilight'];
const cycle = [0, 1, 2, TWILIGHT, 3];
export const nextLight = (id) => cycle[(cycle.indexOf(id) + 1) % cycle.length];
export const LAPS = [1, 2, 3, 5, 10, 0];
// Profiles keep the preferred circuit length even when a point-to-point
// course is selected. Apply the route constraint only to an actual race.
export const lapLimit = (value, track) => (!track?.sprint && LAPS.includes(value) ? value : 1);
export const daylight = (value) =>
  Number.isInteger(value) && value >= 0 && value < LIGHTS.length ? value : -1;
export const themeFor = (track, choice) => (daylight(choice) < 0 ? track.theme : choice);
export const lapName = (value, track) =>
  track?.sprint ? 'Спринт' :
    value === 0 ? 'Без лимита' : value + ' ' + (value === 1 ? 'круг' : value < 5 ? 'круга' : 'кругов');
export function courseRules(source, track) {
  return { lapLimit: lapLimit(source?.lapLimit, track), daylight: daylight(source?.daylight) };
}
