import Phaser from 'phaser';
import { CornerNarrationBox } from '../ui/CornerNarrationBox';
import { mountSceneBackground, transitionToScene, waitForContinue } from '../sceneFlow';

const DITCH_LINES = [
  { speaker: null, text: 'Канава за лавкой узкая и сырая. На глине — свежие вмятины и белая крошка, будто кто-то недавно тащил мешок.' },
  { speaker: 'Помощник', text: 'Следы тяжёлые, шаги неровные — как у человека, который тащит груз и боится оглянуться.' },
  { speaker: null, text: 'Тропа уходит вдоль стены к задним переулкам. Бомж не врал: кто-то выносил товар сюда, мимо витрины.' },
  { speaker: 'Помощник', text: 'Пойдём по следу, пока дождь не смыл улики.' },
];

/** Канава за лавкой — проверка следа после разговора с бомжом. */
export class DitchScene extends Phaser.Scene {
  private cornerBox?: CornerNarrationBox;

  constructor() {
    super({ key: 'DitchScene' });
  }

  preload(): void {
    if (!this.textures.exists('ditch_bg')) {
      this.load.image('ditch_bg', '/assets/scenes/level01/rob1.2.jpg');
    }
  }

  create(): void {
    const bg = mountSceneBackground(this, 'ditch_bg', 'Не загрузилась сцена канавы');
    if (!bg) return;

    this.cornerBox = new CornerNarrationBox(this);
    this.events.once('shutdown', () => {
      this.cornerBox?.destroy();
      this.cornerBox = undefined;
    });

    this.cameras.main.fadeIn(800, 0, 0, 0);
    this.cameras.main.once('camerafadeincomplete', () => {
      this.cornerBox?.show(DITCH_LINES, () => {
        waitForContinue(this, () => transitionToScene(this, 'CaseCloseScene'));
      });
    });
  }
}
