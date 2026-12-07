// Boot and the one loop: input is read every frame, the world advances in fixed
// 1/60 s steps, and the renderer paints what is there. The game moves between
// three screens: title, play and the end panel. The intro lines play once the
// game starts, and the best lighting time is kept in local storage.
//
// ?seed=N fixes the scene grain. ?shot=cottage|lamp|ending|title (with &seed=N)
// stages that scene instead of running the loop, paints it twice and sets
// window.__shotReady for a screenshot.
import { BEST_KEY, STEP } from './config.js';
import { createRandom } from './random.js';
import { createWorld } from './world.js';
import { LINES } from './story.js';
import { ACTION_CONFIRM, createInput } from './input.js';
import { createAudio } from './audio.js';
import { SCREEN_END, SCREEN_PLAY, SCREEN_TITLE, createRenderer } from './render.js';
import { stageShot } from './shots.js';

const MAX_FRAME = 0.25;

const params = new URLSearchParams(window.location.search);
const shot = params.get('shot');
const seedParam = Number.parseInt(params.get('seed') ?? '', 10);
const seed = Number.isInteger(seedParam) ? seedParam : Math.floor(Math.random() * 4294967296);
void createRandom(seed);

const canvas = document.getElementById('game');
const status = document.getElementById('status');
const audio = createAudio();
const world = createWorld(audio);
const renderer = createRenderer(canvas, world);
// A read-only handle for automated play-testing; it changes nothing in the game.
window.__world = world;

function readBest() {
  try {
    return window.localStorage.getItem(BEST_KEY) ?? '';
  } catch {
    return '';
  }
}

function saveBest(value) {
  try {
    window.localStorage.setItem(BEST_KEY, value);
  } catch {
    // Storage can be off (private windows): the best time then lasts this visit only.
  }
}

function formatTime(totalSeconds) {
  const minutes = Math.floor(totalSeconds / 60);
  const seconds = Math.floor(totalSeconds % 60);
  return `${minutes}:${String(seconds).padStart(2, '0')}`;
}

function runShot(name) {
  const scene = stageShot(name, world);
  // The staged dialogue shows in full: the typewriter only advances in the
  // running loop, which a shot does not run.
  if (world.state.currentLine) world.state.typedChars = world.state.currentLine.text.length;
  let painted = 0;
  function paint() {
    renderer.draw(world.state, scene.screen, readBest(), 3.0);
    painted += 1;
    if (painted < 2) requestAnimationFrame(paint);
    else window.__shotReady = true;
  }
  requestAnimationFrame(paint);
}

function runGame() {
  let screen = SCREEN_TITLE;
  let best = readBest();
  let accumulator = 0;
  let last = performance.now();
  let introPlayed = false;

  const input = createInput(canvas, world, audio, {
    isTitle: () => screen === SCREEN_TITLE,
    isEnd: () => screen === SCREEN_END || world.state.endShown,
    onFirstClick: () => {
      if (screen === SCREEN_TITLE && !introPlayed) {
        introPlayed = true;
      }
    },
    onRestart: () => {
      world.reset();
      screen = SCREEN_PLAY;
      introPlayed = true;
      world.say(LINES.intro);
      announce('Playing again. The lamp is dark.');
    },
    onMute: (muted) => announce(muted ? 'Sound off.' : 'Sound on.'),
  });

  // Screen readers (and anyone watching the page's text) hear the screen changes.
  function announce(message) {
    status.textContent = message;
  }

  function startGame() {
    world.reset();
    screen = SCREEN_PLAY;
    introPlayed = true;
    world.say(LINES.intro);
    announce('Playing. The lamp is dark, and the Starling is due before dawn.');
  }

  function handleActions() {
    const actions = input.takeActions();
    if (actions & ACTION_CONFIRM && screen === SCREEN_TITLE) startGame();
    else if (actions & ACTION_CONFIRM && (screen === SCREEN_END || world.state.endShown)) {
      world.reset();
      screen = SCREEN_PLAY;
      world.say(LINES.intro);
      announce('Playing again.');
    }
  }

  function frame(now) {
    requestAnimationFrame(frame);
    accumulator += Math.min((now - last) / 1000, MAX_FRAME);
    last = now;
    handleActions();
    if (screen === SCREEN_PLAY) {
      while (accumulator >= STEP) {
        world.step(STEP);
        accumulator -= STEP;
      }
      if (world.state.endShown && screen !== SCREEN_END) {
        screen = SCREEN_END;
        const time = formatTime(world.state.elapsed);
        if (!best || time < best) {
          best = time;
          saveBest(best);
        }
        announce(`The lamp is lit. Gull Rock shines again, in ${time}.`);
      }
    } else {
      accumulator = 0;
    }
    renderer.draw(world.state, screen, best, now / 1000);
  }

  // Leaving the tab mutes the music box rather than letting it play unseen.
  document.addEventListener('visibilitychange', () => {
    if (document.hidden && !audio.muted) audio.toggleMute();
  });

  announce('The Last Light of Gull Rock. Click to begin.');
  requestAnimationFrame(frame);
}

if (shot) runShot(shot);
else runGame();
