/** Раскладка dev-панелей, когда ?debugHints=1 и ?debugPos=1 включены вместе. */

export const HINTS_TOOLBAR_H = 118;
export const POS_TOOLBAR_H = 52;

function queryFlag(name: string): boolean {
  if (!import.meta.env.DEV) return false;
  const q = new URLSearchParams(window.location.search).get(name)?.toLowerCase();
  return q === '1' || q === 'true' || q === 'yes';
}

export function isDebugHintsActive(): boolean {
  return queryFlag('debugHints');
}

export function isDebugPosActive(): boolean {
  return queryFlag('debugPos');
}

/** Верхняя координата панели хитбоксов (под debugHints). */
export function posToolbarTop(): number {
  return isDebugHintsActive() ? HINTS_TOOLBAR_H : 0;
}

/** Суммарная высота всех dev-панелей сверху — клики выше не ставят стрелки/хитбоксы. */
export function combinedDevToolbarHeight(): number {
  let h = 0;
  if (isDebugHintsActive()) h += HINTS_TOOLBAR_H;
  if (isDebugPosActive()) h += POS_TOOLBAR_H;
  return h;
}
