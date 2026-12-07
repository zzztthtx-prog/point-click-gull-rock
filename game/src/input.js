// Input only: the mouse and the keyboard, translated into what the player means.
// It converts a screen point into the game's own 1280x720 coordinates, finds
// the hotspot under the pointer (and the label the cursor shows for it), and
// routes clicks: dialogue first, then the inventory strip, then a hotspot,
// then the floor to walk to. Keyboard: Tab cycles the hotspots, Space or Enter
// advances dialogue, Esc puts an item away, M mutes, R restarts at the end.
import { FIELD, INVENTORY, SCENE_HEIGHT } from './config.js';

export const ACTION_CONFIRM = 1;
export const ACTION_PAUSE = 2;

export function createInput(canvas, world, audio, callbacks) {
  const state = world.state;
  let actions = 0;

  function toGameCoordinates(event) {
    const rect = canvas.getBoundingClientRect();
    const scale = Math.min(rect.width / FIELD.width, rect.height / FIELD.height);
    const offsetX = (rect.width - FIELD.width * scale) / 2;
    const offsetY = (rect.height - FIELD.height * scale) / 2;
    return {
      x: (event.clientX - rect.left - offsetX) / scale,
      y: (event.clientY - rect.top - offsetY) / scale,
    };
  }

  function slotAt(x, y) {
    if (y < INVENTORY.y || y > INVENTORY.y + INVENTORY.height) return -1;
    let slotX = 130;
    for (let index = 0; index < INVENTORY.slots; index += 1) {
      if (x >= slotX && x <= slotX + INVENTORY.slotSize) return index;
      slotX += INVENTORY.slotSize + INVENTORY.gap;
    }
    return -1;
  }

  function updateHover(point) {
    state.mouse = { x: point.x, y: point.y, inside: true };
    if (state.currentLine || point.y >= SCENE_HEIGHT) {
      state.hover = null;
      return;
    }
    state.hover = world.hotspotAt(point.x, point.y);
  }

  canvas.addEventListener('mousemove', (event) => {
    updateHover(toGameCoordinates(event));
  });
  canvas.addEventListener('mouseleave', () => {
    state.mouse.inside = false;
    state.hover = null;
  });

  canvas.addEventListener('mousedown', (event) => {
    audio.ensure();
    const point = toGameCoordinates(event);
    if (callbacks.onFirstClick) callbacks.onFirstClick();
    if (state.currentLine) {
      world.advanceDialogue();
      return;
    }
    if (callbacks.isTitle() || callbacks.isEnd()) {
      actions |= ACTION_CONFIRM;
      return;
    }
    const slot = slotAt(point.x, point.y);
    if (slot >= 0) {
      const item = state.inventory[slot];
      if (item) {
        state.selected = state.selected === item.id ? null : item.id;
        audio.click();
      }
      return;
    }
    const spot = world.hotspotAt(point.x, point.y);
    if (spot) {
      audio.click();
      world.interact(spot);
      return;
    }
    world.walkToPoint(point.x, point.y);
  });

  window.addEventListener('keydown', (event) => {
    if (event.repeat) return;
    if (event.key === 'm' || event.key === 'M') {
      const muted = audio.toggleMute();
      if (callbacks.onMute) callbacks.onMute(muted);
    } else if (event.key === 'Escape') {
      state.selected = null;
    } else if (event.key === ' ' || event.key === 'Enter') {
      event.preventDefault();
      if (state.currentLine) world.advanceDialogue();
      else actions |= ACTION_CONFIRM;
    } else if (event.key === 'r' || event.key === 'R') {
      if (callbacks.isEnd()) callbacks.onRestart();
    } else if (event.key === 'Tab') {
      event.preventDefault();
      const spots = world.visibleHotspots();
      if (spots.length === 0) return;
      const current = spots.findIndex((spot) => state.hover && spot.id === state.hover.id);
      const next = spots[(current + 1) % spots.length];
      state.hover = next;
      state.mouse = { x: next.rect.x + next.rect.w / 2, y: next.rect.y + next.rect.h / 2, inside: true };
    }
  });

  return {
    takeActions() {
      const taken = actions;
      actions = 0;
      return taken;
    },
  };
}
