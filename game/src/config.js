// The fixed numbers of Gull Rock: the playfield, the palette, the layout of the
// cottage and the lamp room, and the tuning of Milo's walk and the dialogue.
// Nothing here knows about the browser: it is only numbers and names.
export const FIELD = { width: 1280, height: 720 };

// The scene paints from y 0 to the top of the inventory strip; the strip and the
// dialogue box sit on top of the scene's lower edge.
export const SCENE_HEIGHT = 648;
export const INVENTORY = { y: 648, height: 72, slots: 6, slotSize: 56, gap: 10 };
export const DIALOGUE = { y: 442, width: 560, height: 170 };

export const MILO = { width: 54, height: 108, speed: 260, walkBob: 3 };
export const WALK = { floorY: 606, minX: 90, maxX: 1190 };

export const PALETTE = {
  backdrop: '#0d1520',
  // Cottage wall and floor.
  wallTop: '#5d4a35',
  wallBottom: '#3d2f22',
  floorTop: '#6b4c2e',
  floorBottom: '#4a3018',
  floorLine: '#3a2412',
  rug: '#7a2e2e',
  rugTrim: '#c9a86a',
  fireGlow: '#ff9a3c',
  fireCore: '#ffd23c',
  wood: '#7a5230',
  woodDark: '#54371d',
  brass: '#d8a94e',
  brassBright: '#f2cd7e',
  glass: '#1c2f45',
  glassLight: '#7fb2d9',
  // Lamp room.
  towerTop: '#2c3a4d',
  towerBottom: '#16202e',
  lampGlass: '#cfe6ef',
  beam: '#ffe9a8',
  // Characters.
  miloCoat: '#e8b93b',
  miloCoatDark: '#c9962a',
  miloSkin: '#f2c89b',
  miloHair: '#5a3a22',
  miloScarf: '#b03a2e',
  tamCoat: '#3f5d7a',
  tamBeard: '#d8d2c4',
  tamSkin: '#e8b98f',
  catGrey: '#8a8f98',
  catDark: '#6a6f78',
  // Interface.
  ink: '#f4ead2',
  inkDim: '#cbbd97',
  panel: 'rgba(16, 20, 28, 0.88)',
  panelEdge: '#c9a86a',
  gold: '#e8c268',
  hotspot: '#ffd97a',
  slot: '#2a2118',
  slotEdge: '#6b5636',
  danger: '#e05a4e',
};

export const FONT = '"Georgia", "Times New Roman", serif';
export const FONT_UI = '"Trebuchet MS", "Verdana", sans-serif';

export const STEPS_PER_SECOND = 60;
export const STEP = 1 / STEPS_PER_SECOND;
export const BEST_KEY = 'gull-rock-best-time';
export const TYPEWRITER_CPS = 55;

export const GAME_TITLE = 'The Last Light of Gull Rock';
export const GAME_SUBTITLE = 'a point and click tale of one stormy night';
