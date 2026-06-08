/** Минимальное состояние сюжета (пока без сохранений). */

export type NightMiniGameResult = 'win' | 'lose';

let day1NightResult: NightMiniGameResult | null = null;

export function setDay1NightResult(result: NightMiniGameResult): void {
  day1NightResult = result;
}

export function getDay1NightResult(): NightMiniGameResult | null {
  return day1NightResult;
}

export function resetGameState(): void {
  day1NightResult = null;
}
