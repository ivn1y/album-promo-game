import Phaser from 'phaser';
import { isDebugHintsEnabled } from '../devDebugHints';
import { isDebugPosEnabled } from '../devDebugPos';
import { CornerNarrationBox } from '../ui/CornerNarrationBox';
import { mountSceneBackground } from '../sceneFlow';
import { setupCityMapNavigation } from './cityMapNavigation';

const MAP_INTRO = [
  {
    speaker: 'Помощник',
    text: 'Вторая часть карты — переулки и задние дворы. Отсюда видно, куда уходит тропа от лавки.',
  },
];

/** Карта 2 (map2game) — навигация между картами 1 / 2 / 3. */
export class MapView2Scene extends Phaser.Scene {
  private cornerBox?: CornerNarrationBox;

  constructor() {
    super({ key: 'MapView2Scene' });
  }

  preload(): void {
    if (!this.textures.exists('map2game')) {
      this.load.image('map2game', '/assets/scenes/level01/map2game.jpg');
    }
  }

  create(): void {
    const bg = mountSceneBackground(this, 'map2game', 'Не загрузилась карта 2');
    if (!bg) return;

    this.cornerBox = new CornerNarrationBox(this);
    this.events.once('shutdown', () => {
      this.cornerBox?.destroy();
      this.cornerBox = undefined;
    });

    const startMap = () => setupCityMapNavigation(this, bg, 'MapView2Scene');

    this.cameras.main.fadeIn(800, 0, 0, 0);
    this.cameras.main.once('camerafadeincomplete', () => {
      if (isDebugHintsEnabled() || isDebugPosEnabled()) {
        startMap();
        return;
      }
      this.cornerBox?.show(MAP_INTRO, () => startMap());
    });
  }
}
