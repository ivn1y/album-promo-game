import Phaser from 'phaser';
import { GAME_HEIGHT, GAME_WIDTH } from './config';
import { screenToTextureUV } from './devDebugPos';
import { combinedDevToolbarHeight, HINTS_TOOLBAR_H } from './devToolbarLayout';
import type { HintGlyph, SceneHintSpec } from './ui/sceneHints';

export type { HintGlyph, SceneHintSpec } from './ui/sceneHints';

/** Dev: `?debugHints=1` — расстановка подсказок; управление кнопками на экране (удобно на Mac). */
export function isDebugHintsEnabled(): boolean {
  if (!import.meta.env.DEV) return false;
  const q = new URLSearchParams(window.location.search).get('debugHints')?.toLowerCase();
  return q === '1' || q === 'true' || q === 'yes';
}

type HintKind = 'question' | 'arrowDown' | 'arrowRight' | 'arrowLeft';

const KIND_META: Record<HintKind, { glyph: HintGlyph; label: string }> = {
  question: { glyph: '?', label: '?' },
  arrowDown: { glyph: '▼', label: '▼' },
  arrowRight: { glyph: '▶', label: '▶' },
  arrowLeft: { glyph: '◀', label: '◀' },
};

const UI_DEPTH = 10020;

function coverScale(bg: Phaser.GameObjects.Image): number {
  return Math.max(GAME_WIDTH / bg.width, GAME_HEIGHT / bg.height);
}

function uvToScreen(bg: Phaser.GameObjects.Image, u: number, v: number): { x: number; y: number } {
  const sc = coverScale(bg);
  return {
    x: GAME_WIDTH / 2 + (u - 0.5) * bg.width * sc,
    y: GAME_HEIGHT / 2 + (v - 0.5) * bg.height * sc,
  };
}

function round3(n: number): number {
  return Math.round(n * 1000) / 1000;
}

function formatHintsCode(hints: SceneHintSpec[]): string {
  const lines = hints.map((h) => {
    const off =
      h.offsetY !== undefined && h.offsetY !== 0 ? `, offsetY: ${h.offsetY}` : '';
    return `  { id: '${h.id}', glyph: '${h.glyph}', u: ${h.u}, v: ${h.v}, fontSize: ${h.fontSize}${off} },`;
  });
  return `const SCENE_HINTS: SceneHintSpec[] = [\n${lines.join('\n')}\n];`;
}

/**
 * Панель сверху + клик по кадру (без Shift). Mac: клавиши E = в консоль, Delete = отмена.
 */
export function enableDebugHintPicker(
  scene: Phaser.Scene,
  bg: Phaser.GameObjects.Image,
  sceneLabel?: string,
): void {
  if (!isDebugHintsEnabled()) return;

  const label = sceneLabel ?? scene.scene.key;
  const texW = Math.round(bg.width);
  const texH = Math.round(bg.height);

  const hints: SceneHintSpec[] = [];
  const visuals: Phaser.GameObjects.GameObject[] = [];
  const uiNodes: Phaser.GameObjects.GameObject[] = [];
  let nextId = 1;
  let kind: HintKind = 'question';
  let fontSize = 28;
  let offsetY = 0;
  let placeMode = true;

  let statusText!: Phaser.GameObjects.Text;
  let modeBtnText!: Phaser.GameObjects.Text;
  let sizeValText!: Phaser.GameObjects.Text;
  let offYValText!: Phaser.GameObjects.Text;
  const kindBtnBgs: Partial<Record<HintKind, Phaser.GameObjects.Rectangle>> = {};

  const refreshStatus = (): void => {
    const m = KIND_META[kind];
    statusText.setText(
      `${m.glyph} · ${fontSize}px · Y${offsetY >= 0 ? '+' : ''}${offsetY} · в сцене: ${hints.length}`,
    );
    modeBtnText?.setText(placeMode ? 'Режим: ВКЛ' : 'Режим: ВЫКЛ');
    sizeValText.setText(String(fontSize));
    offYValText.setText(String(offsetY));
    for (const k of Object.keys(KIND_META) as HintKind[]) {
      const r = kindBtnBgs[k];
      if (r) r.setFillStyle(k === kind ? 0x3a5a8a : 0x1a2838, k === kind ? 1 : 0.92);
    }
  };

  const spawnVisual = (h: SceneHintSpec): void => {
    const { x, y } = uvToScreen(bg, h.u, h.v);
    const ty = y + (h.offsetY ?? 0);
    const t = scene.add
      .text(x, ty, h.glyph, {
        fontFamily: '"VT323", "Courier New", monospace',
        fontSize: `${h.fontSize}px`,
        color: '#c4a35a',
        stroke: '#000000',
        strokeThickness: Math.max(3, Math.round(h.fontSize / 8)),
      })
      .setOrigin(0.5)
      .setDepth(10005)
      .setAlpha(0.85);

    const tag = scene.add
      .text(x + 14, ty - 14, h.id, {
        fontFamily: 'monospace',
        fontSize: '10px',
        color: '#88bbff',
        backgroundColor: '#000000aa',
        padding: { x: 2, y: 1 },
      })
      .setDepth(10006);

    visuals.push(t, tag);
  };

  let toastText: Phaser.GameObjects.Text | null = null;

  const showToast = (message: string, color = '#b8f0c8'): void => {
    toastText?.destroy();
    toastText = scene.add
      .text(GAME_WIDTH / 2, combinedDevToolbarHeight() + 12, message, {
        fontFamily: 'system-ui, -apple-system, sans-serif',
        fontSize: '14px',
        color,
        backgroundColor: '#0a1020ee',
        padding: { x: 12, y: 8 },
        align: 'center',
        wordWrap: { width: GAME_WIDTH - 80 },
      })
      .setOrigin(0.5, 0)
      .setDepth(UI_DEPTH + 5);
    scene.time.delayedCall(3500, () => {
      toastText?.destroy();
      toastText = null;
    });
  };

  const logAll = (): void => {
    if (hints.length === 0) {
      const msg = 'Пока нет подсказок — включи «Режим: ВКЛ» и кликни по карте (не по панели)';
      console.log(`[debugHints] ${msg}`);
      showToast(msg, '#f0c8b8');
      return;
    }
    const code = formatHintsCode(hints);
    const json = JSON.stringify(hints, null, 2);
    console.log(`[debugHints] ${label} — ${hints.length} шт.`);
    console.log(code);
    console.log('[debugHints] JSON:', json);

    const payload = `${code}\n\n${json}`;
    if (navigator.clipboard?.writeText) {
      navigator.clipboard.writeText(payload).then(
        () => showToast(`Скопировано в буфер (${hints.length} шт.) · консоль тоже`),
        () => showToast('В консоли браузера (F12) · буфер недоступен', '#f0e0b8'),
      );
    } else {
      showToast('Смотри консоль браузера (F12 → Console)', '#f0e0b8');
    }
  };

  const removeLast = (): void => {
    if (hints.length === 0) return;
    hints.pop();
    visuals.pop()?.destroy();
    visuals.pop()?.destroy();
    refreshStatus();
  };

  const placeAt = (worldX: number, worldY: number): void => {
    const { u, v } = screenToTextureUV(bg, worldX, worldY);
    const glyph = KIND_META[kind].glyph;
    const spec: SceneHintSpec = {
      id: `hint${nextId++}`,
      glyph,
      u: round3(u),
      v: round3(v),
      fontSize,
      ...(offsetY !== 0 ? { offsetY } : {}),
    };
    hints.push(spec);
    spawnVisual(spec);
    console.log(`[debugHints] +${spec.id} ${glyph} u=${spec.u} v=${spec.v}`);
    refreshStatus();
  };

  const makeBtn = (
    x: number,
    y: number,
    w: number,
    h: number,
    text: string,
    onClick: () => void,
    fontSizePx = 15,
  ): Phaser.GameObjects.Text => {
    const rect = scene.add
      .rectangle(x, y, w, h, 0x1a2838, 0.95)
      .setStrokeStyle(1, 0x5a7aaa, 0.8)
      .setDepth(UI_DEPTH)
      .setInteractive({ useHandCursor: true });

    const txt = scene.add
      .text(x, y, text, {
        fontFamily: 'system-ui, -apple-system, sans-serif',
        fontSize: `${fontSizePx}px`,
        color: '#e8f0ff',
      })
      .setOrigin(0.5)
      .setDepth(UI_DEPTH + 1)
      .setInteractive({ useHandCursor: true });

    const fire = (
      _pointer: Phaser.Input.Pointer,
      _lx: number,
      _ly: number,
      event?: Phaser.Types.Input.EventData,
    ) => {
      event?.stopPropagation();
      onClick();
    };
    rect.on('pointerdown', fire);
    txt.on('pointerdown', fire);

    uiNodes.push(rect, txt);
    return txt;
  };

  // --- Панель управления (кликай мышью, Shift не нужен) ---
  const panelBg = scene.add
    .rectangle(GAME_WIDTH / 2, HINTS_TOOLBAR_H / 2, GAME_WIDTH, HINTS_TOOLBAR_H, 0x060a12, 0.92)
    .setDepth(UI_DEPTH - 1)
    .setStrokeStyle(1, 0x3a5a8a, 0.5)
    .setInteractive();
  panelBg.on(
    'pointerdown',
    (
      _p: Phaser.Input.Pointer,
      _lx: number,
      _ly: number,
      event?: Phaser.Types.Input.EventData,
    ) => {
      event?.stopPropagation();
    },
  );
  uiNodes.push(panelBg);

  const titleText = scene.add
    .text(16, 10, `[debugHints] ${label} · ${texW}×${texH}`, {
      fontFamily: 'system-ui, -apple-system, sans-serif',
      fontSize: '13px',
      color: '#8ab4f8',
    })
    .setDepth(UI_DEPTH + 1);
  uiNodes.push(titleText);

  statusText = scene.add
    .text(16, 30, '', {
      fontFamily: 'system-ui, -apple-system, sans-serif',
      fontSize: '13px',
      color: '#c8d8f0',
    })
    .setDepth(UI_DEPTH + 1);

  uiNodes.push(statusText);

  const rowY = 54;
  const kinds: HintKind[] = ['question', 'arrowDown', 'arrowRight', 'arrowLeft'];
  let kx = 52;
  for (const k of kinds) {
    const w = 44;
    const rect = scene.add
      .rectangle(kx, rowY, w, 32, 0x1a2838, 0.95)
      .setStrokeStyle(1, 0x5a7aaa, 0.8)
      .setDepth(UI_DEPTH)
      .setInteractive({ useHandCursor: true });
    const txt = scene.add
      .text(kx, rowY, KIND_META[k].label, {
        fontFamily: '"VT323", monospace',
        fontSize: '22px',
        color: '#e8d4a8',
      })
      .setOrigin(0.5)
      .setDepth(UI_DEPTH + 1)
      .setInteractive({ useHandCursor: true });
    const pick = (p: Phaser.Input.Pointer) => {
      p.event?.stopPropagation();
      kind = k;
      refreshStatus();
    };
    rect.on('pointerdown', pick);
    txt.on('pointerdown', pick);
    kindBtnBgs[k] = rect;
    uiNodes.push(rect, txt);
    kx += w + 8;
  }

  makeBtn(248, rowY, 36, 32, '−', () => {
    fontSize = Math.max(12, fontSize - 4);
    refreshStatus();
  });
  sizeValText = scene.add
    .text(292, rowY, '28', {
      fontFamily: 'monospace',
      fontSize: '14px',
      color: '#fff',
    })
    .setOrigin(0.5)
    .setDepth(UI_DEPTH + 1);
  uiNodes.push(sizeValText);
  makeBtn(326, rowY, 36, 32, '+', () => {
    fontSize = Math.min(72, fontSize + 4);
    refreshStatus();
  });

  makeBtn(388, rowY, 36, 32, '↑', () => {
    offsetY -= 4;
    refreshStatus();
  });
  offYValText = scene.add
    .text(432, rowY, '0', {
      fontFamily: 'monospace',
      fontSize: '14px',
      color: '#fff',
    })
    .setOrigin(0.5)
    .setDepth(UI_DEPTH + 1);
  uiNodes.push(offYValText);
  makeBtn(466, rowY, 36, 32, '↓', () => {
    offsetY += 4;
    refreshStatus();
  });

  const row2 = 92;
  modeBtnText = makeBtn(118, row2, 168, 28, 'Режим: ВКЛ', () => {
    placeMode = !placeMode;
    refreshStatus();
  }, 12);

  makeBtn(318, row2, 130, 28, 'В консоль', () => logAll(), 13);
  makeBtn(468, row2, 90, 28, 'Отмена', () => removeLast(), 13);

  refreshStatus();

  const onPointerDown = (
    pointer: Phaser.Input.Pointer,
    currentlyOver: Phaser.GameObjects.GameObject[],
  ) => {
    if (!placeMode) return;
    if (pointer.worldY < combinedDevToolbarHeight() + 4) return;
    if (currentlyOver.length > 0) return;
    placeAt(pointer.worldX, pointer.worldY);
  };

  const onKeyDown = (ev: KeyboardEvent): void => {
    if (ev.key === 'e' || ev.key === 'E' || ev.key === 'у' || ev.key === 'У') {
      logAll();
      return;
    }
    if (ev.key === 'Backspace' || ev.key === 'Delete') {
      removeLast();
    }
  };

  scene.input.on('pointerdown', onPointerDown);
  scene.input.keyboard?.on('keydown', onKeyDown);

  console.log(
    `[debugHints] ${label}: панель сверху — кнопки мышью; клик по кадру = ставить; E = консоль; Delete = отмена`,
  );

  scene.events.once('shutdown', () => {
    scene.input.off('pointerdown', onPointerDown);
    scene.input.keyboard?.off('keydown', onKeyDown);
    toastText?.destroy();
    for (const n of uiNodes) n.destroy();
    for (const v of visuals) v.destroy();
  });
}
