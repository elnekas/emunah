export const installed=[10,11,12,13,14,15,16];
// Runtime arrangements: study geography never registers a timed film.
export const sceneryOnly=[13,16];
export const installedFilms=installed.filter(id=>!sceneryOnly.includes(id));
