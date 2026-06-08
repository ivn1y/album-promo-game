import Phaser from 'phaser';
import { mountSceneBackground, transitionToScene, waitForContinue } from '../sceneFlow';

/** Стол с делом — без диалога, клик → назад в комнату. */
export class HomeDeskScene extends Phaser.Scene {
  constructor() {
    super({ key: 'HomeDeskScene' });
  }

  preload(): void {
    if (!this.textures.exists('home_desk_bg')) {
      this.load.image('home_desk_bg', '/assets/scenes/level01/rob1.3.jpg');
    }
  }

  create(): void {
    const bg = mountSceneBackground(this, 'home_desk_bg', 'Не загрузился стол с делом');
    if (!bg) return;

    this.cameras.main.fadeIn(600, 0, 0, 0);
    this.cameras.main.once('camerafadeincomplete', () => {
      waitForContinue(this, () => transitionToScene(this, 'HomeNightScene'));
    });
  }
}
