// The screenshot scenes behind ?shot=cottage|lamp|ending|title. Each one puts the
// real world into a state a real play-through reaches — the same flags, the same
// inventory, the same dialogue queue — and then the renderer paints it, so the
// frame is what the game really looks like at that moment, with the same seed
// always giving the same frame.
import { LINES, tamLines } from './story.js';
import { ITEM_MATCHES, ITEM_OILCAN, SCENE_COTTAGE, SCENE_LAMP } from './world.js';
import { SCREEN_END, SCREEN_PLAY, SCREEN_TITLE } from './render.js';

/** Place Milo and point the mouse at a hotspot, so the hover label shows. */
function pose(world, x, facing, hoverSpot) {
  const state = world.state;
  state.milo.x = x;
  state.milo.facing = facing;
  state.milo.targetX = null;
  state.milo.walking = false;
  if (hoverSpot) {
    state.mouse = { x: hoverSpot.rect.x + hoverSpot.rect.w / 2, y: hoverSpot.rect.y + hoverSpot.rect.h / 2, inside: true };
    state.hover = hoverSpot;
  } else {
    // No pointer in the frame: the custom cursor stays hidden.
    state.mouse = { x: -100, y: -100, inside: false };
    state.hover = null;
  }
}

function giveEarlyGame(world) {
  world.flags.talkedTam = true;
  world.flags.tookOilCan = true;
  world.flags.stoolMoved = true;
  world.flags.hasMatches = true;
  world.addItem(ITEM_OILCAN);
  world.addItem(ITEM_MATCHES);
}

export function stageShot(name, world) {
  world.reset();
  const state = world.state;

  if (name === 'lamp') {
    giveEarlyGame(world);
    world.flags.canFilled = true;
    world.flags.lampOiled = true;
    // The can is empty again: its oil is already in the lamp.
    world.setCanEmpty();
    state.scene = SCENE_LAMP;
    world.say(LINES.lampOiledLook);
    const lamp = world.hotspotAt(640, 300);
    pose(world, 560, 1, lamp);
    return { screen: SCREEN_PLAY };
  }

  if (name === 'ending') {
    giveEarlyGame(world);
    world.flags.canFilled = true;
    world.flags.lampOiled = true;
    world.flags.lampLit = true;
    world.flags.won = true;
    world.setCanEmpty();
    state.scene = SCENE_LAMP;
    state.endShown = true;
    state.clicks = 41;
    state.elapsed = 214;
    pose(world, 480, 1, null);
    return { screen: SCREEN_PLAY };
  }

  if (name === 'title') {
    pose(world, 300, 1, null);
    return { screen: SCREEN_TITLE };
  }

  // The cover: the cottage, mid-errand, Tam mid-sentence, two things in the pocket.
  giveEarlyGame(world);
  world.say(tamLines(world.flags));
  const tam = world.hotspotAt(890, 500);
  pose(world, 780, 1, tam);
  return { screen: SCREEN_PLAY };
}
