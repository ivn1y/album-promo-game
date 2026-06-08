import Phaser from 'phaser';
import { GAME_WIDTH } from '../config';
import { isDebugHintsEnabled } from '../devDebugHints';
import { isDebugPosEnabled } from '../devDebugPos';
import { combinedDevToolbarHeight } from '../devToolbarLayout';
import { CornerNarrationBox } from '../ui/CornerNarrationBox';
import { mountSceneBackground } from '../sceneFlow';
import { setupCityMapNavigation } from './cityMapNavigation';

const FONT = '"VT323", "Courier New", monospace';

const MAP2_INTRO_LINES = [
  {
    speaker: 'Помощник',
    text: 'Вернёмся на карту площади — теперь знаем, куда смотреть. Канава должна быть у нижнего края квартала, за лавкой.',
  },
  {
    speaker: null,
    text: 'Знакомый набросок главной площади. Лавка уже осмотрена, двор проверен — можно перейти на другие части карты.',
  },
  {
    speaker: 'Помощник',
    text: 'Отметим нужные места и пойдём проверять следы.',
  },
];

/** Карта 1 (map1game) после бомжа — хаб навигации между картами 1 / 2 / 3. */
export class Map2Scene extends Phaser.Scene {
  private cornerBox?: CornerNarrationBox;

  constructor() {
    super({ key: 'Map2Scene' });
  }

  preload(): void {
    if (!this.textures.exists('map1game')) {
      this.load.image('map1game', '/assets/scenes/level01/map1game.png');
    }
  }

  create(): void {
    const bg = mountSceneBackground(this, 'map1game', 'Не загрузилась карта площади');
    if (!bg) return;

    this.cornerBox = new CornerNarrationBox(this);
    this.events.once('shutdown', () => {
      this.cornerBox?.destroy();
      this.cornerBox = undefined;
    });

    const startMap = () => {
      setupCityMapNavigation(this, bg, 'Map2Scene');
      if (isDebugHintsEnabled() || isDebugPosEnabled()) {
        this.add
          .text(
            GAME_WIDTH / 2,
            combinedDevToolbarHeight() + 10,
            'Карта 1 · стрелка → карта 2 (дом)\nпотом хитбоксы Shift+тяни · скинь консоль',
            {
              fontFamily: FONT,
              fontSize: '20px',
              color: '#c4a35a',
              align: 'center',
              lineSpacing: 6,
              wordWrap: { width: GAME_WIDTH - 48 },
              backgroundColor: '#0a0a10',
              padding: { x: 12, y: 8 },
            },
          )
          .setOrigin(0.5, 0)
          .setDepth(10005);
      }
    };

    this.cameras.main.fadeIn(800, 0, 0, 0);
    this.cameras.main.once('camerafadeincomplete', () => {
      if (isDebugHintsEnabled() || isDebugPosEnabled()) {
        startMap();
        return;
      }
      this.cornerBox?.show(MAP2_INTRO_LINES, () => startMap());
    });
  }
}
