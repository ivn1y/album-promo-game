import Phaser from 'phaser';
import { CornerNarrationBox } from '../ui/CornerNarrationBox';
import { mountSceneBackground, transitionToScene, waitForContinue } from '../sceneFlow';

const CASE_CLOSE_LINES = [
  { speaker: null, text: 'В переулке нашли разорванный мешок и куски хлеба — тот самый, что пропал с полок лавки.' },
  { speaker: 'Помощник', text: 'Следы обуви совпадают с отпечатками у задней двери. Виновник — местный бездомный. Дело простое.' },
  { speaker: null, text: 'Хозяин лавки кричал на всех подряд, но теперь хотя бы знает, куда делся товар. Бродягу отпустили с предупреждением.' },
  { speaker: 'Помощник', text: 'Первое дело закрыто. Неплохое начало для тихого города.' },
  { speaker: null, text: 'Солнце садится. Пора возвращаться в комнату, которую для вас сняли на площади.' },
];

/** Завершение расследования кражи хлеба. */
export class CaseCloseScene extends Phaser.Scene {
  private cornerBox?: CornerNarrationBox;

  constructor() {
    super({ key: 'CaseCloseScene' });
  }

  preload(): void {
    if (!this.textures.exists('case_close_bg')) {
      this.load.image('case_close_bg', '/assets/scenes/level01/rob1.3.jpg');
    }
  }

  create(): void {
    const bg = mountSceneBackground(this, 'case_close_bg', 'Не загрузилась сцена закрытия дела');
    if (!bg) return;

    this.cornerBox = new CornerNarrationBox(this);
    this.events.once('shutdown', () => {
      this.cornerBox?.destroy();
      this.cornerBox = undefined;
    });

    this.cameras.main.fadeIn(800, 0, 0, 0);
    this.cameras.main.once('camerafadeincomplete', () => {
      this.cornerBox?.show(CASE_CLOSE_LINES, () => {
        waitForContinue(this, () => transitionToScene(this, 'Day1EveningScene'));
      });
    });
  }
}
