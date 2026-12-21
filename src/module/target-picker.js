import { log } from './settings.js';

const COLOR = 0xffc107;

/** Client (screen) coordinates → canvas (scene) coordinates; handles pan, zoom and a rotated stage. */
function sceneFromClient(ev) {
  if (typeof canvas.canvasCoordinatesFromClient === 'function') {
    return canvas.canvasCoordinatesFromClient({ x: ev.clientX, y: ev.clientY });
  }
  return canvas.stage.worldTransform.applyInverse(new PIXI.Point(ev.clientX, ev.clientY));
}

/** Topmost visible token under a scene point. */
function tokenAt(point) {
  const list = canvas.tokens?.placeables ?? [];
  for (let i = list.length - 1; i >= 0; i--) {
    const t = list[i];
    if (!t?.visible && !game.user.isGM) continue;
    const b = t.bounds ?? new PIXI.Rectangle(t.document.x, t.document.y, t.w, t.h);
    if (b.contains(point.x, point.y)) return t;
  }
  return null;
}

/** Grid-centre snap like Foundry's own placement; Shift places freely. */
function snapPoint(point, free) {
  const M = CONST.GRID_SNAPPING_MODES;
  if (free || !M || typeof canvas.grid?.getSnappedPoint !== 'function' || canvas.grid.isGridless) {
    return { x: point.x, y: point.y };
  }
  return canvas.grid.getSnappedPoint(point, { mode: M.CENTER });
}

/**
 * Let the GM click a point on the canvas.
 *
 * Left-click picks; right-click or Esc cancels. Clicks outside the canvas
 * (windows, sidebar) are left alone. Wheel zoom keeps working. A ring of
 * `rangeFt` around `origin` is drawn when both are given.
 *
 * Replaces Sequencer's crosshair, which is built on MeasuredTemplate and
 * logs deprecation warnings on Foundry v14.
 *
 * @param {object} [opts]
 * @param {{x:number,y:number}} [opts.origin]  ring centre (usually the caster's centre)
 * @param {number} [opts.rangeFt]              ring radius in scene units
 * @returns {Promise<{x:number, y:number, token: Token|null}|null>} the (grid-snapped) point and the token under the cursor, or null when cancelled
 */
export function pickTarget({ origin = null, rangeFt = null } = {}) {
  if (!canvas?.ready || !canvas.stage) return Promise.resolve(null);

  return new Promise((resolve) => {
    const parent = canvas.controls ?? canvas.interface ?? canvas.stage;
    const gridSize = canvas.dimensions?.size ?? 100;
    const lineWidth = Math.max(2, gridSize * 0.04);

    let ring = null;
    if (origin && Number.isFinite(rangeFt) && rangeFt > 0 && canvas.dimensions?.distance) {
      const radius = (rangeFt / canvas.dimensions.distance) * gridSize;
      ring = new PIXI.Graphics();
      ring.eventMode = 'none';
      ring.lineStyle(lineWidth, COLOR, 0.8);
      ring.beginFill(COLOR, 0.05);
      ring.drawCircle(origin.x, origin.y, radius);
      ring.endFill();
      parent.addChild(ring);
    }

    const reticle = new PIXI.Graphics();
    reticle.eventMode = 'none';
    parent.addChild(reticle);

    const view = canvas.app?.view;
    const prevCursor = view?.style?.cursor ?? '';
    if (view?.style) view.style.cursor = 'crosshair';

    const draw = (ev) => {
      const raw = sceneFromClient(ev);
      const token = tokenAt(raw);
      reticle.clear();
      reticle.lineStyle(lineWidth, COLOR, 0.95);
      if (token) {
        const b = token.bounds ?? new PIXI.Rectangle(token.document.x, token.document.y, token.w, token.h);
        reticle.drawRect(b.x, b.y, b.width, b.height);
        return;
      }
      const p = snapPoint(raw, ev.shiftKey);
      const r = gridSize * 0.35;
      reticle.beginFill(COLOR, 0.15);
      reticle.drawCircle(p.x, p.y, r);
      reticle.endFill();
      reticle.moveTo(p.x - r * 1.4, p.y).lineTo(p.x + r * 1.4, p.y);
      reticle.moveTo(p.x, p.y - r * 1.4).lineTo(p.x, p.y + r * 1.4);
    };

    const onCanvas = (ev) => ev.target === view || ev.target?.id === 'board';

    let done = false;
    const finish = (result) => {
      if (done) return;
      done = true;
      window.removeEventListener('pointermove', onMove, true);
      window.removeEventListener('pointerdown', onDown, true);
      window.removeEventListener('contextmenu', onContext, true);
      window.removeEventListener('keydown', onKey, true);
      Hooks.off('canvasTearDown', hookId);
      try { reticle.destroy(); } catch (_) {}
      try { ring?.destroy(); } catch (_) {}
      if (view?.style) view.style.cursor = prevCursor;
      log('target picked', result ? { x: result.x, y: result.y, token: result.token?.name ?? null } : 'cancelled');
      resolve(result);
    };

    const onMove = (ev) => { if (onCanvas(ev)) draw(ev); };
    const onDown = (ev) => {
      if (!onCanvas(ev) || (ev.button !== 0 && ev.button !== 2)) return;
      // Keep Foundry from selecting, dragging or opening the token HUD.
      ev.stopImmediatePropagation();
      ev.preventDefault();
      if (ev.button === 2) return finish(null);
      const raw = sceneFromClient(ev);
      const point = snapPoint(raw, ev.shiftKey);
      finish({ x: point.x, y: point.y, token: tokenAt(raw) });
    };
    const onContext = (ev) => { if (onCanvas(ev)) ev.preventDefault(); };
    const onKey = (ev) => {
      if (ev.key !== 'Escape') return;
      ev.stopImmediatePropagation();
      ev.preventDefault();
      finish(null);
    };
    const hookId = Hooks.on('canvasTearDown', () => finish(null));

    window.addEventListener('pointermove', onMove, true);
    window.addEventListener('pointerdown', onDown, true);
    window.addEventListener('contextmenu', onContext, true);
    window.addEventListener('keydown', onKey, true);
  });
}
