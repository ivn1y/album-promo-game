import Phaser from 'phaser';
import { CornerNarrationBox } from '../ui/CornerNarrationBox';
import { mountSceneBackground, transitionToScene, waitForContinue } from '../sceneFlow';

const EVENING_LINES = [
  { speaker: null, text: 'Комната скромная: узкая кровать, свеча, окно на тёмную площадь. Город затихает.' },
  { speaker: null, text: 'Детектив сидит у стола и перебирает записи первого дня.' },
  { speaker: null, text: 'Раньше я расследовал совсем другие дела.' },
  { speaker: 'Помощник', text: 'Здесь жизнь спокойная. Люди привыкли, что ничего серьёзного не случается.' },
  { speaker: null, text: 'Эдвин улыбается — слишком спокойно для человека, который весь день таскался по уликам.' },
  { speaker: 'Помощник', text: 'Отдыхайте. Ночью иногда снятся странные вещи — говорят, это город проверяет новичков.' },
  { speaker: null, text: 'Свеча догорает. Детектив ложится спать.' },
];

/** Вечерний переход после закрытия дела. */
export class Day1EveningScene extends Phaser.Scene {
  private cornerBox?: CornerNarrationBox;

  constructor() {
    super({ key: 'Day1EveningScene' });
  }

  preload(): void {
    if (!this.textures.exists('day1_evening_bg')) {
      this.load.image('day1_evening_bg', '/assets/scenes/level01/boardhome.jpg');
    }
  }

  create(): void {
    const bg = mountSceneBackground(this, 'day1_evening_bg', 'Не загрузилась вечерняя сцена');
    if (!bg) return;

    this.cornerBox = new CornerNarrationBox(this);
    this.events.once('shutdown', () => {
      this.cornerBox?.destroy();
      this.cornerBox = undefined;
    });

    this.cameras.main.fadeIn(800, 0, 0, 0);
    this.cameras.main.once('camerafadeincomplete', () => {
      this.cornerBox?.show(EVENING_LINES, () => {
        waitForContinue(this, () => transitionToScene(this, 'NightMiniGameScene'));
      });
    });
  }
}
