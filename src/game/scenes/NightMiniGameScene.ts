import Phaser from 'phaser';
import { setDay1NightResult } from '../gameState';
import { CornerNarrationBox } from '../ui/CornerNarrationBox';
import { ChoiceMenu } from '../ui/ChoiceMenu';
import { mountSceneBackground, transitionToScene } from '../sceneFlow';

const INTRO_LINES = [
  { speaker: null, text: 'Сон накатывает не сразу. Тёмная комната расплывается — стены уходят в чёрный зал.' },
  { speaker: null, text: 'Перед вами — разрозненные образы дня: мешок, двор, лицо бродяги, карта площади.' },
  { speaker: 'Помощник', text: 'Соберите цепочку, детектив. Это всего лишь тренировка — город любит проверять память.' },
];

const WIN_LINES = [
  { speaker: null, text: 'Образы складываются в ясную линию: кража → двор → канава → хлеб. Разум отвечает чётко.' },
  { speaker: null, text: 'Вы просыпаетесь с тяжестью в груди — будто предчувствие, что завтра будет не так спокойно.' },
];

const LOSE_LINES = [
  { speaker: null, text: 'Мысли расползаются. Цепочка рвётся, улики тускнеют — вы отпускаете день, не дожав до конца.' },
  { speaker: null, text: 'Сон мягкий и пустой. Утром, кажется, город снова будет дышать ровно.' },
];

const NIGHT_CHOICES = [
  { id: 1, text: 'Собрать цепочку улик' },
  { id: 2, text: 'Отпустить мысль и уснуть' },
];

/** Первая ночная мини-игра (пока выбор, без механики). */
export class NightMiniGameScene extends Phaser.Scene {
  private cornerBox?: CornerNarrationBox;
  private choiceMenu?: ChoiceMenu;

  constructor() {
    super({ key: 'NightMiniGameScene' });
  }

  preload(): void {
    if (!this.textures.exists('night_minigame_bg')) {
      this.load.image('night_minigame_bg', '/assets/scenes/level01/homenight.jpg');
    }
  }

  create(): void {
    const bg = mountSceneBackground(this, 'night_minigame_bg', 'Не загрузилась ночная сцена');
    if (!bg) return;

    this.cornerBox = new CornerNarrationBox(this);
    this.choiceMenu = new ChoiceMenu(this);
    this.events.once('shutdown', () => {
      this.cornerBox?.destroy();
      this.cornerBox = undefined;
      this.choiceMenu?.destroy();
      this.choiceMenu = undefined;
    });

    this.cameras.main.fadeIn(800, 0, 0, 0);
    this.cameras.main.once('camerafadeincomplete', () => {
      this.cornerBox?.show(INTRO_LINES, () => this.showChoices());
    });
  }

  private showChoices(): void {
    this.choiceMenu?.show(NIGHT_CHOICES, (id) => {
      const won = id === 1;
      setDay1NightResult(won ? 'win' : 'lose');
      this.cornerBox?.show(won ? WIN_LINES : LOSE_LINES, () => {
        transitionToScene(this, 'Day1MorningScene');
      });
    });
  }
}
