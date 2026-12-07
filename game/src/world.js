// The rules of Gull Rock, with no drawing and no browser in it: the two scenes,
// their hotspots, Milo's walk, the inventory, the dialogue queue and the puzzle
// chain. step() advances one fixed step; clicks arrive through interact() and
// useItemOn(), and the world answers with dialogue lines and flag changes.
// Everything the renderer paints comes from this state.
import { FIELD, MILO, WALK } from './config.js';
import { LINES, SPEAKER, tamLines } from './story.js';

export const SCENE_COTTAGE = 'cottage';
export const SCENE_LAMP = 'lamp';

export const ITEM_OILCAN = 'oilcan';
export const ITEM_MATCHES = 'matches';

const STEP = 1 / 60;

/** Where Milo stands to use each hotspot, in scene coordinates. */
const HOTSPOTS = {
  cottage: [
    { id: 'window', label: 'Look out the window', verb: 'Look', rect: { x: 70, y: 130, w: 190, h: 220 }, walkTo: 175 },
    { id: 'barrel', label: 'Barrel of lamp oil', verb: 'Use', rect: { x: 75, y: 440, w: 95, h: 120 }, walkTo: 125 },
    { id: 'oilcan', label: 'Take the oil can', verb: 'Take', rect: { x: 420, y: 395, w: 70, h: 55 }, walkTo: 460, visible: (f) => !f.tookOilCan },
    { id: 'cat', label: 'Pet Mackerel', verb: 'Pet', rect: { x: 530, y: 575, w: 90, h: 55 }, walkTo: 575 },
    { id: 'stool', label: 'Push the stool', verb: 'Push', rect: { x: 630, y: 495, w: 80, h: 65 }, walkTo: 670 },
    { id: 'matches', label: 'Matches on the high shelf', verb: 'Take', rect: { x: 600, y: 120, w: 280, h: 110 }, walkTo: 740, visible: (f) => !f.hasMatches },
    { id: 'tam', label: 'Talk to Old Tam', verb: 'Talk', rect: { x: 830, y: 420, w: 120, h: 180 }, walkTo: 800 },
    { id: 'fireplace', label: 'Look at the fire', verb: 'Look', rect: { x: 900, y: 300, w: 180, h: 260 }, walkTo: 990 },
    { id: 'door', label: 'Climb to the lamp room', verb: 'Go up', rect: { x: 1140, y: 320, w: 130, h: 240 }, walkTo: 1200 },
  ],
  lamp: [
    { id: 'seawindow', label: 'Look out to sea', verb: 'Look', rect: { x: 70, y: 120, w: 330, h: 260 }, walkTo: 235 },
    { id: 'lamp', label: 'The great lamp', verb: 'Use', rect: { x: 520, y: 180, w: 240, h: 380 }, walkTo: 640 },
    { id: 'logbook', label: 'Read the keeper’s log', verb: 'Read', rect: { x: 900, y: 420, w: 120, h: 100 }, walkTo: 960 },
    { id: 'stairs', label: 'Go back downstairs', verb: 'Go down', rect: { x: 1140, y: 320, w: 130, h: 240 }, walkTo: 1200 },
  ],
};

export function hotspotAt(scene, x, y) {
  const list = HOTSPOTS[scene] ?? [];
  for (let i = list.length - 1; i >= 0; i -= 1) {
    const spot = list[i];
    if (x >= spot.rect.x && x <= spot.rect.x + spot.rect.w && y >= spot.rect.y && y <= spot.rect.y + spot.rect.h) return spot;
  }
  return null;
}

export function visibleHotspots(scene, flags) {
  return (HOTSPOTS[scene] ?? []).filter((spot) => !spot.visible || spot.visible(flags));
}

function freshFlags() {
  return {
    talkedTam: false,
    tookOilCan: false,
    stoolMoved: false,
    hasMatches: false,
    canFilled: false,
    lampOiled: false,
    lampLit: false,
    catPetted: false,
    lookedWindow: false,
    won: false,
  };
}

export function createWorld(audio) {
  const flags = freshFlags();
  const milo = { x: 300, y: WALK.floorY, targetX: null, facing: 1, walking: false, bob: 0 };
  const state = {
    scene: SCENE_COTTAGE,
    milo,
    inventory: [],
    selected: null,
    flags,
    dialogue: [],
    currentLine: null,
    typedChars: 0,
    transition: null,
    endShown: false,
    clicks: 0,
    elapsed: 0,
    litAt: 0,
    hover: null,
    mouse: { x: -100, y: -100, inside: false },
    startedAt: 0,
  };

  function reset() {
    Object.assign(flags, freshFlags());
    state.scene = SCENE_COTTAGE;
    milo.x = 300;
    milo.targetX = null;
    milo.facing = 1;
    milo.walking = false;
    state.inventory = [];
    state.selected = null;
    state.dialogue = [];
    state.currentLine = null;
    state.typedChars = 0;
    state.transition = null;
    state.endShown = false;
    state.clicks = 0;
    state.elapsed = 0;
    state.litAt = 0;
    state.startedAt = performance.now();
  }

  function say(lines) {
    for (const line of lines) state.dialogue.push(line);
    if (!state.currentLine) nextLine();
  }

  function nextLine() {
    state.currentLine = state.dialogue.shift() ?? null;
    state.typedChars = 0;
    if (state.currentLine) audio.talk();
  }

  /** Advance the open dialogue: finish the typing line, or move to the next. Returns true when a line was open. */
  function advanceDialogue() {
    if (!state.currentLine) return false;
    if (state.typedChars < state.currentLine.text.length) {
      state.typedChars = state.currentLine.text.length;
      return true;
    }
    nextLine();
    if (!state.currentLine && flags.lampLit && !flags.won) {
      flags.won = true;
      state.endShown = true;
      audio.success();
    }
    return true;
  }

  function hasItem(id) {
    return state.inventory.some((item) => item.id === id);
  }

  function oilCanState() {
    const can = state.inventory.find((item) => item.id === ITEM_OILCAN);
    return can ? can.state : null;
  }

  function addItem(id) {
    if (hasItem(id)) return;
    if (id === ITEM_OILCAN) state.inventory.push({ id, name: 'Oil Can', state: 'empty' });
    else if (id === ITEM_MATCHES) state.inventory.push({ id, name: 'Matches', state: 'dry' });
  }

  function setCanFilled() {
    const can = state.inventory.find((item) => item.id === ITEM_OILCAN);
    if (can) can.state = 'full';
  }

  function setCanEmpty() {
    const can = state.inventory.find((item) => item.id === ITEM_OILCAN);
    if (can) can.state = 'empty';
  }

  function walkTo(x, then) {
    const target = Math.min(WALK.maxX, Math.max(WALK.minX, x));
    milo.targetX = target;
    state.pendingAction = then ?? null;
  }

  function doHotspot(spot) {
    const id = spot.id;
    if (state.scene === SCENE_COTTAGE) {
      if (id === 'tam') {
        flags.talkedTam = true;
        say(tamLines(flags));
      } else if (id === 'oilcan') {
        flags.tookOilCan = true;
        addItem(ITEM_OILCAN);
        audio.pickup();
        say(LINES.tookOilCan);
      } else if (id === 'stool') {
        if (!flags.stoolMoved) {
          flags.stoolMoved = true;
          audio.click();
          say(LINES.stoolMoved);
        } else say(LINES.stoolAgain);
      } else if (id === 'matches') {
        if (!flags.stoolMoved) {
          audio.deny();
          say(LINES.matchesTooHigh);
        } else {
          flags.hasMatches = true;
          addItem(ITEM_MATCHES);
          audio.pickup();
          say(LINES.tookMatches);
        }
      } else if (id === 'barrel') {
        if (!flags.tookOilCan) say(LINES.noCanAtBarrel);
        else if (oilCanState() === 'full') say(LINES.canAlreadyFull);
        else {
          flags.canFilled = true;
          setCanFilled();
          audio.pour();
          say(LINES.filledCan);
        }
      } else if (id === 'window') {
        flags.lookedWindow = true;
        say(flags.lampLit ? LINES.windowLookLit : LINES.windowLook);
      } else if (id === 'fireplace') say(LINES.fireplaceLook);
      else if (id === 'cat') {
        if (!flags.catPetted) {
          flags.catPetted = true;
          say(LINES.catFirst);
        } else say(LINES.catAgain);
      } else if (id === 'door') {
        state.transition = { to: SCENE_LAMP, t: 0 };
        say(LINES.stairsUp);
      }
    } else if (state.scene === SCENE_LAMP) {
      if (id === 'lamp') {
        if (flags.lampLit) say(LINES.seaLookLit);
        else if (!flags.lampOiled) say(LINES.lampDry);
        else say(LINES.lampOiledLook);
      } else if (id === 'seawindow') say(flags.lampLit ? LINES.seaLookLit : LINES.seaLook);
      else if (id === 'logbook') say(LINES.logbook);
      else if (id === 'stairs') state.transition = { to: SCENE_COTTAGE, t: 0 };
    }
  }

  function useItemOn(itemId, spot) {
    const id = spot.id;
    if (itemId === ITEM_MATCHES && id === 'lamp' && state.scene === SCENE_LAMP) {
      if (flags.lampLit) say(LINES.seaLookLit);
      else if (!flags.lampOiled) {
        audio.deny();
        say(LINES.matchesOnDryLamp);
      } else {
        flags.lampLit = true;
        state.litAt = state.elapsed;
        audio.success();
        say(LINES.litLamp);
      }
      return;
    }
    if (itemId === ITEM_OILCAN && id === 'lamp' && state.scene === SCENE_LAMP) {
      if (flags.lampLit) say(LINES.seaLookLit);
      else if (flags.lampOiled) say(LINES.lampOiledLook);
      else if (oilCanState() === 'full') {
        flags.lampOiled = true;
        setCanEmpty();
        audio.pour();
        say(LINES.pouredOil);
      } else say(LINES.needOilFirst);
      return;
    }
    if (itemId === ITEM_OILCAN && id === 'lamp') {
      say(LINES.needOilFirst);
      return;
    }
    if (itemId === ITEM_MATCHES && id === 'tam') say(LINES.useMatchesOnTam);
    else if (itemId === ITEM_OILCAN && id === 'tam') say(LINES.useOilOnTam);
    else if (itemId === ITEM_MATCHES && id === 'cat') say(LINES.useMatchesOnCat);
    else if (itemId === ITEM_OILCAN && id === 'cat') say(LINES.useOilOnCat);
    else if (itemId === ITEM_OILCAN && id === 'barrel') say(LINES.useCanOnBarrel);
    else if (itemId === ITEM_MATCHES && id === 'barrel') say(LINES.useMatchesOnBarrel);
    else if (itemId === ITEM_MATCHES && id === 'lamp') say(LINES.matchesOnDryLamp);
    else if (itemId === ITEM_OILCAN && id === 'barrel') say(LINES.useCanOnBarrel);
    else if (id === 'lamp' && state.scene === SCENE_LAMP) {
      if (!flags.lampOiled) say(LINES.needOilFirst);
      else say(LINES.needMatches);
    } else {
      audio.deny();
      say([{ speaker: SPEAKER.MILO, text: 'That will not help here.' }]);
    }
  }

  /** A click on a hotspot: walk there first, then act (or use the selected item). */
  function interact(spot) {
    state.clicks += 1;
    const selected = state.selected;
    if (selected) {
      walkTo(spot.walkTo, () => useItemOn(selected, spot));
      state.selected = null;
      return;
    }
    walkTo(spot.walkTo, () => doHotspot(spot));
  }

  /** A click on empty floor: Milo walks there. */
  function walkToPoint(x, y) {
    if (y < WALK.floorY - 120) return;
    state.clicks += 1;
    walkTo(x, null);
  }

  /** One fixed step: Milo walks, the typewriter types, the transition fades. */
  function step(dt) {
    state.elapsed += dt;
    if (state.transition) {
      state.transition.t += dt;
      if (state.transition.t >= 0.6) {
        state.scene = state.transition.to;
        state.transition = null;
        milo.x = state.scene === SCENE_LAMP ? 1150 : 1200;
        milo.targetX = null;
        milo.walking = false;
      }
      return;
    }
    if (milo.targetX !== null) {
      const distance = milo.targetX - milo.x;
      const stepSize = MILO.speed * dt;
      milo.facing = distance >= 0 ? 1 : -1;
      if (Math.abs(distance) <= stepSize) {
        milo.x = milo.targetX;
        milo.targetX = null;
        milo.walking = false;
        const action = state.pendingAction;
        state.pendingAction = null;
        if (action) action();
      } else {
        milo.x += Math.sign(distance) * stepSize;
        milo.walking = true;
        const before = Math.floor(milo.bob / Math.PI);
        milo.bob += dt * 14;
        if (Math.floor(milo.bob / Math.PI) !== before) audio.step();
      }
    } else {
      milo.walking = false;
      milo.bob = 0;
    }
    if (state.currentLine && state.typedChars < state.currentLine.text.length) {
      state.typedChars = Math.min(state.currentLine.text.length, state.typedChars + dt * 55);
    }
  }

  reset();
  return {
    state,
    reset,
    say,
    advanceDialogue,
    interact,
    walkToPoint,
    step,
    hotspotAt: (x, y) => hotspotAt(state.scene, x, y),
    visibleHotspots: () => visibleHotspots(state.scene, flags),
    hasItem,
    addItem,
    setCanFilled,
    setCanEmpty,
    flags,
  };
}
