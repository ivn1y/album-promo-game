import Phaser from 'phaser';
import { mountSceneBackground, transitionToScene, waitForContinue } from '../sceneFlow';

/** Третья ветка ночи — заглушка, назначение уточним позже. */
export class NightBranchStubScene extends Phaser.Scene {
  constructor() {
    super({ key: 'NightBranchStubScene' });
  }

  preload(): void {
    if (!this.textures.exists('night_branch_stub_bg')) {
      this.load.image('night_branch_stub_bg', '/assets/scenes/level01/homenight.jpg');
    }
  }

  create(): void {
    const bg = mountSceneBackground(this, 'night_branch_stub_bg', 'Не загрузилась ветка 3');
    if (!bg) return;

    this.cameras.main.fadeIn(600, 0, 0, 0);
    this.cameras.main.once('camerafadeincomplete', () => {
      waitForContinue(this, () => transitionToScene(this, 'HomeNightScene'));
    });
  }
}
