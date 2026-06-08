import Phaser from 'phaser';
import { getDay1NightResult } from '../gameState';
import { CornerNarrationBox } from '../ui/CornerNarrationBox';
import { mountSceneBackground, waitForContinue } from '../sceneFlow';
import { showVerticalSliceEndCard } from '../showVerticalSliceEndCard';

function morningLines(): { speaker: string | null; text: string }[] {
  const night = getDay1NightResult();

  if (night === 'win') {
    return [
      { speaker: null, text: 'Утро серое и тревожное. На площади уже толпа — шёпот, крики, запах железа.' },
      { speaker: 'Помощник', text: 'Детектив... В лавке нашли тело. Арина — продавщица. Город в шоке.' },
      { speaker: null, text: 'Вчерашняя кража хлеба казалась мелочью. Сегодня начинается совсем другое дело.' },
      { speaker: 'Помощник', text: 'Похоже, ночная тренировка что-то разбудила. Или город просто больше не молчит.' },
    ];
  }

  return [
    { speaker: null, text: 'Утро тихое. Площадь просыпается без суеты — торговцы, дым из труб, редкие шаги.' },
    { speaker: 'Помощник', text: 'Новых дел нет. Вчерашняя кража закрыта, город живёт как обычно.' },
    { speaker: null, text: 'Слишком спокойно. Детектив ловит себя на мысли, что привык к большему напряжению.' },
    { speaker: 'Помощник', text: 'Может, так и лучше. Здесь жизнь спокойная — вы сами говорили.' },
  ];
}

/** Утро Дня 1 — последствие ночной мини-игры. */
export class Day1MorningScene extends Phaser.Scene {
  private cornerBox?: CornerNarrationBox;

  constructor() {
    super({ key: 'Day1MorningScene' });
  }

  preload(): void {
    if (!this.textures.exists('day1_morning_bg')) {
      this.load.image('day1_morning_bg', '/assets/scenes/level01/map1game.png');
    }
  }

  create(): void {
    const bg = mountSceneBackground(this, 'day1_morning_bg', 'Не загрузилась утренняя сцена');
    if (!bg) return;

    this.cornerBox = new CornerNarrationBox(this);
    this.events.once('shutdown', () => {
      this.cornerBox?.destroy();
      this.cornerBox = undefined;
    });

    this.cameras.main.fadeIn(800, 0, 0, 0);
    this.cameras.main.once('camerafadeincomplete', () => {
      this.cornerBox?.show(morningLines(), () => {
        waitForContinue(this, () => {
          this.cameras.main.fadeOut(900, 0, 0, 0);
          this.cameras.main.once('camerafadeoutcomplete', () => {
            showVerticalSliceEndCard(this, {
              title: 'День 1 завершён.',
              body: 'День 2 и полноценная ночная мини-игра появятся в следующих версиях.',
            });
          });
        });
      });
    });
  }
}
