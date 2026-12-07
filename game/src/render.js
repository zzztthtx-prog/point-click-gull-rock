// Drawing only: the world's state and the current screen in, pixels out. The
// two scenes are painted once each onto offscreen canvases (seeded grain,
// planks, stone, glass), and each frame adds what moves: the fire, the rain,
// Tam's breathing, the cat, Milo's walk, the lamp's beam, the hotspot glints,
// the dialogue box and the inventory strip. A painted look comes from layered
// gradients, soft glows and grain, never from a loaded image.
import { DIALOGUE, FIELD, FONT, FONT_UI, GAME_SUBTITLE, GAME_TITLE, INVENTORY, MILO, PALETTE, SCENE_HEIGHT, WALK } from './config.js';
import { createRandom, randomInt } from './random.js';
import { ITEM_MATCHES, ITEM_OILCAN, SCENE_COTTAGE, SCENE_LAMP } from './world.js';

export const SCREEN_TITLE = 'title';
export const SCREEN_PLAY = 'play';
export const SCREEN_END = 'end';

function roundRect(context, x, y, width, height, radius) {
  context.beginPath();
  context.moveTo(x + radius, y);
  context.arcTo(x + width, y, x + width, y + height, radius);
  context.arcTo(x + width, y + height, x, y + height, radius);
  context.arcTo(x, y + height, x, y, radius);
  context.arcTo(x, y, x + width, y, radius);
  context.closePath();
}

function ellipse(context, x, y, rx, ry) {
  context.beginPath();
  context.ellipse(x, y, rx, ry, 0, 0, Math.PI * 2);
  context.fill();
}

function verticalGradient(context, x, y, height, top, bottom) {
  const gradient = context.createLinearGradient(x, y, x, y + height);
  gradient.addColorStop(0, top);
  gradient.addColorStop(1, bottom);
  return gradient;
}

function radialGlow(context, x, y, radius, color, alpha) {
  const gradient = context.createRadialGradient(x, y, 0, x, y, radius);
  gradient.addColorStop(0, color);
  gradient.addColorStop(1, 'rgba(0,0,0,0)');
  context.globalAlpha = alpha;
  context.fillStyle = gradient;
  context.fillRect(x - radius, y - radius, radius * 2, radius * 2);
  context.globalAlpha = 1;
}

function grain(context, random, width, height, alpha) {
  context.globalAlpha = alpha;
  for (let i = 0; i < 2600; i += 1) {
    const shade = random() > 0.5 ? '255,240,210' : '0,0,0';
    context.fillStyle = `rgba(${shade},${0.05 + random() * 0.08})`;
    context.fillRect(random() * width, random() * height, 1 + random() * 2, 1 + random() * 2);
  }
  context.globalAlpha = 1;
}

function vignette(context, width, height) {
  const gradient = context.createRadialGradient(width / 2, height / 2, height * 0.42, width / 2, height / 2, height * 0.95);
  gradient.addColorStop(0, 'rgba(0,0,0,0)');
  gradient.addColorStop(1, 'rgba(0,0,0,0.42)');
  context.fillStyle = gradient;
  context.fillRect(0, 0, width, height);
}

/** A small framed painting on the wall: a ship, a lighthouse, a gull. */
function wallPainting(context, x, y, width, height, kind) {
  context.fillStyle = '#2a1f14';
  context.fillRect(x - 6, y - 6, width + 12, height + 12);
  context.fillStyle = '#c9a86a';
  context.fillRect(x - 4, y - 4, width + 8, height + 8);
  if (kind === 'ship') {
    context.fillStyle = '#274b63';
    context.fillRect(x, y, width, height);
    context.fillStyle = '#e8d9b0';
    context.beginPath();
    context.moveTo(x + 8, y + height - 22);
    context.lineTo(x + width - 8, y + height - 22);
    context.lineTo(x + width - 16, y + height - 10);
    context.lineTo(x + 16, y + height - 10);
    context.closePath();
    context.fill();
    context.fillStyle = '#f4ead2';
    context.fillRect(x + width / 2 - 2, y + 8, 3, height - 34);
    context.beginPath();
    context.moveTo(x + width / 2 + 1, y + 10);
    context.lineTo(x + width / 2 + 26, y + 26);
    context.lineTo(x + width / 2 + 1, y + 30);
    context.closePath();
    context.fill();
  } else if (kind === 'light') {
    context.fillStyle = '#1c2f45';
    context.fillRect(x, y, width, height);
    context.fillStyle = '#f2cd7e';
    context.beginPath();
    context.arc(x + width - 18, y + 16, 9, 0, Math.PI * 2);
    context.fill();
    context.fillStyle = '#e8d9b0';
    context.fillRect(x + width / 2 - 5, y + 14, 10, height - 30);
    context.beginPath();
    context.moveTo(x + width / 2 - 12, y + 14);
    context.lineTo(x + width / 2 + 12, y + 14);
    context.lineTo(x + width / 2 + 7, y + 4);
    context.lineTo(x + width / 2 - 7, y + 4);
    context.closePath();
    context.fill();
    context.fillStyle = '#274b63';
    context.fillRect(x, y + height - 16, width, 16);
  } else {
    context.fillStyle = '#c98a4b';
    context.fillRect(x, y, width, height);
    context.fillStyle = '#f4ead2';
    context.beginPath();
    context.moveTo(x + 14, y + height - 20);
    context.quadraticCurveTo(x + width / 2, y + 8, x + width - 14, y + height - 24);
    context.quadraticCurveTo(x + width / 2, y + height - 8, x + 14, y + height - 20);
    context.fill();
  }
}

function paintCottageBackground(random) {
  const canvas = document.createElement('canvas');
  canvas.width = FIELD.width;
  canvas.height = FIELD.height;
  const context = canvas.getContext('2d');

  context.fillStyle = verticalGradient(context, 0, 0, SCENE_HEIGHT, PALETTE.wallTop, PALETTE.wallBottom);
  context.fillRect(0, 0, FIELD.width, SCENE_HEIGHT);
  // Wainscot.
  context.fillStyle = '#2c2115';
  context.fillRect(0, 528, FIELD.width, 8);
  context.fillStyle = '#3a2b1a';
  context.fillRect(0, 536, FIELD.width, 24);
  // Floor.
  context.fillStyle = verticalGradient(context, 0, 560, SCENE_HEIGHT - 560, PALETTE.floorTop, PALETTE.floorBottom);
  context.fillRect(0, 560, FIELD.width, SCENE_HEIGHT - 560);
  context.strokeStyle = PALETTE.floorLine;
  context.lineWidth = 2;
  for (let y = 576; y < SCENE_HEIGHT; y += 22) {
    context.beginPath();
    context.moveTo(0, y);
    context.lineTo(FIELD.width, y);
    context.stroke();
  }
  for (let i = 0; i < 40; i += 1) {
    context.fillStyle = `rgba(0,0,0,${0.04 + random() * 0.05})`;
    context.fillRect(random() * FIELD.width, 560 + random() * 88, 40 + random() * 120, 3);
  }

  wallPainting(context, 300, 150, 96, 72, 'ship');
  wallPainting(context, 1080, 60, 72, 56, 'gull');

  // Window: rain glass and a moon.
  context.fillStyle = '#2a1f14';
  roundRect(context, 62, 122, 206, 236, 10);
  context.fill();
  const glass = verticalGradient(context, 70, 130, 220, '#27435e', '#101d2c');
  context.fillStyle = glass;
  context.fillRect(70, 130, 190, 220);
  radialGlow(context, 210, 175, 60, '#cfe6ef', 0.5);
  context.fillStyle = '#e8f2f7';
  context.beginPath();
  context.arc(212, 172, 20, 0, Math.PI * 2);
  context.fill();
  context.strokeStyle = '#2a1f14';
  context.lineWidth = 8;
  context.beginPath();
  context.moveTo(165, 130);
  context.lineTo(165, 350);
  context.moveTo(70, 240);
  context.lineTo(260, 240);
  context.stroke();
  context.fillStyle = '#3a2b1a';
  context.fillRect(58, 350, 214, 14);

  // High shelf with jars and the matches.
  context.fillStyle = PALETTE.woodDark;
  context.fillRect(600, 196, 280, 12);
  context.fillRect(620, 208, 10, 18);
  context.fillRect(850, 208, 10, 18);
  context.fillStyle = '#7a5a3a';
  context.fillRect(630, 158, 34, 38);
  context.fillRect(678, 166, 28, 30);
  context.fillStyle = '#8a6a4a';
  context.fillRect(800, 160, 36, 36);
  context.fillStyle = '#c9a86a';
  context.fillRect(636, 158, 22, 6);

  // Rug.
  context.fillStyle = PALETTE.rug;
  ellipse(context, 575, 600, 165, 32);
  context.strokeStyle = PALETTE.rugTrim;
  context.lineWidth = 4;
  context.beginPath();
  context.ellipse(575, 600, 148, 26, 0, 0, Math.PI * 2);
  context.stroke();
  context.beginPath();
  context.ellipse(575, 600, 96, 16, 0, 0, Math.PI * 2);
  context.stroke();

  // Table.
  context.fillStyle = PALETTE.wood;
  roundRect(context, 330, 440, 230, 18, 6);
  context.fill();
  context.fillStyle = PALETTE.woodDark;
  context.fillRect(348, 458, 14, 102);
  context.fillRect(528, 458, 14, 102);
  context.fillStyle = '#8a6238';
  context.fillRect(360, 420, 40, 20);
  context.fillStyle = '#e8d9b0';
  context.fillRect(368, 424, 24, 12);

  // Barrel.
  context.fillStyle = '#6b4c2e';
  context.beginPath();
  context.moveTo(78, 448);
  context.quadraticCurveTo(70, 500, 78, 556);
  context.lineTo(168, 556);
  context.quadraticCurveTo(176, 500, 168, 448);
  context.closePath();
  context.fill();
  context.strokeStyle = '#3a2412';
  context.lineWidth = 2;
  for (const x of [96, 116, 136, 156]) {
    context.beginPath();
    context.moveTo(x, 448);
    context.lineTo(x, 556);
    context.stroke();
  }
  context.strokeStyle = '#2c2115';
  context.lineWidth = 5;
  context.beginPath();
  context.moveTo(74, 470);
  context.lineTo(172, 470);
  context.moveTo(74, 530);
  context.lineTo(172, 530);
  context.stroke();

  // Fireplace: stone, mantel, dark mouth.
  for (let row = 0; row < 5; row += 1) {
    for (let col = 0; col < 4; col += 1) {
      const shade = 88 + randomInt(random, 0, 26);
      context.fillStyle = `rgb(${shade},${shade - 12},${shade - 26})`;
      const offset = row % 2 === 0 ? 0 : 22;
      context.fillRect(902 + col * 46 + offset - 22, 300 + row * 52, 44, 50);
    }
  }
  context.fillStyle = '#17110a';
  roundRect(context, 950, 430, 86, 130, 8);
  context.fill();
  context.fillStyle = '#3a2b1a';
  context.fillRect(890, 292, 206, 16);
  context.fillStyle = '#c9a86a';
  context.fillRect(906, 268, 60, 22);
  context.fillRect(1020, 268, 60, 22);
  context.fillStyle = '#8a6a4a';
  context.fillRect(912, 272, 48, 14);
  context.fillStyle = '#e8d9b0';
  context.fillRect(1028, 272, 44, 14);

  // Door to the tower stairs.
  context.fillStyle = '#3a2b1a';
  roundRect(context, 1132, 312, 146, 248, 8);
  context.fill();
  context.fillStyle = '#54371d';
  context.fillRect(1144, 324, 122, 236);
  context.strokeStyle = '#2c2115';
  context.lineWidth = 3;
  context.beginPath();
  context.moveTo(1205, 324);
  context.lineTo(1205, 560);
  context.stroke();
  context.fillStyle = PALETTE.brass;
  context.beginPath();
  context.arc(1158, 448, 7, 0, Math.PI * 2);
  context.fill();

  grain(context, random, FIELD.width, SCENE_HEIGHT, 0.5);
  vignette(context, FIELD.width, SCENE_HEIGHT);
  return canvas;
}

function paintLampBackground(random) {
  const canvas = document.createElement('canvas');
  canvas.width = FIELD.width;
  canvas.height = FIELD.height;
  const context = canvas.getContext('2d');

  context.fillStyle = verticalGradient(context, 0, 0, SCENE_HEIGHT, PALETTE.towerTop, PALETTE.towerBottom);
  context.fillRect(0, 0, FIELD.width, SCENE_HEIGHT);
  // Stone courses.
  context.strokeStyle = 'rgba(0,0,0,0.28)';
  context.lineWidth = 2;
  for (let y = 40; y < SCENE_HEIGHT; y += 56) {
    context.beginPath();
    context.moveTo(0, y);
    context.lineTo(FIELD.width, y);
    context.stroke();
  }
  for (let y = 40; y < SCENE_HEIGHT; y += 56) {
    for (let x = (y / 56) % 2 === 0 ? 90 : 30; x < FIELD.width; x += 180) {
      context.beginPath();
      context.moveTo(x, y);
      context.lineTo(x, y + 56);
      context.stroke();
    }
  }
  // Floor.
  context.fillStyle = '#2e3440';
  context.fillRect(0, 560, FIELD.width, SCENE_HEIGHT - 560);
  context.strokeStyle = '#1c2028';
  for (let y = 578; y < SCENE_HEIGHT; y += 22) {
    context.beginPath();
    context.moveTo(0, y);
    context.lineTo(FIELD.width, y);
    context.stroke();
  }

  // Arched sea window.
  context.fillStyle = '#141c26';
  context.beginPath();
  context.moveTo(70, 380);
  context.lineTo(70, 220);
  context.quadraticCurveTo(235, 90, 400, 220);
  context.lineTo(400, 380);
  context.closePath();
  context.fill();
  const sea = verticalGradient(context, 80, 130, 240, '#1d3247', '#0a1420');
  context.fillStyle = sea;
  context.beginPath();
  context.moveTo(80, 370);
  context.lineTo(80, 220);
  context.quadraticCurveTo(235, 104, 390, 220);
  context.lineTo(390, 370);
  context.closePath();
  context.fill();
  context.fillStyle = '#e8f2f7';
  context.beginPath();
  context.arc(300, 188, 17, 0, Math.PI * 2);
  context.fill();
  context.strokeStyle = '#7fb2d9';
  context.lineWidth = 2;
  for (let i = 0; i < 4; i += 1) {
    const y = 300 + i * 18;
    context.beginPath();
    context.moveTo(110 + i * 8, y);
    context.quadraticCurveTo(235, y - 6, 360 - i * 8, y);
    context.stroke();
  }
  context.strokeStyle = '#141c26';
  context.lineWidth = 8;
  context.beginPath();
  context.moveTo(235, 104);
  context.lineTo(235, 370);
  context.moveTo(80, 250);
  context.lineTo(390, 250);
  context.stroke();
  context.fillStyle = '#141c26';
  context.fillRect(60, 370, 350, 14);

  // The great lamp's brass pedestal and housing, shaded so the metal reads.
  context.fillStyle = '#8a6a34';
  context.fillRect(580, 500, 120, 60);
  context.fillStyle = '#a8823e';
  context.fillRect(580, 500, 14, 60);
  context.fillStyle = '#6b5226';
  context.fillRect(686, 500, 14, 60);
  context.fillStyle = '#6b5226';
  context.fillRect(566, 556, 148, 10);
  context.fillStyle = PALETTE.brass;
  context.fillRect(600, 380, 80, 122);
  context.fillStyle = '#a8823e';
  context.fillRect(580, 360, 120, 24);
  context.fillStyle = '#6b5226';
  context.fillRect(560, 340, 160, 22);

  // Logbook desk.
  context.fillStyle = PALETTE.wood;
  context.fillRect(900, 500, 140, 14);
  context.fillStyle = PALETTE.woodDark;
  context.fillRect(912, 514, 12, 46);
  context.fillRect(1016, 514, 12, 46);
  context.fillStyle = '#7a2e2e';
  context.save();
  context.translate(970, 492);
  context.rotate(-0.06);
  context.fillRect(-34, -12, 68, 24);
  context.fillStyle = '#f4ead2';
  context.fillRect(-28, -8, 56, 16);
  context.strokeStyle = '#3a2412';
  context.lineWidth = 1;
  context.beginPath();
  context.moveTo(-20, -2);
  context.lineTo(20, -2);
  context.moveTo(-20, 4);
  context.lineTo(14, 4);
  context.stroke();
  context.restore();

  // Stairs door.
  context.fillStyle = '#1c2836';
  roundRect(context, 1132, 312, 146, 248, 8);
  context.fill();
  context.fillStyle = '#2c3a4d';
  context.fillRect(1144, 324, 122, 236);
  context.strokeStyle = '#141c26';
  context.lineWidth = 3;
  context.beginPath();
  context.moveTo(1205, 324);
  context.lineTo(1205, 560);
  context.stroke();
  context.fillStyle = PALETTE.brass;
  context.beginPath();
  context.arc(1158, 448, 7, 0, Math.PI * 2);
  context.fill();

  // A coil of rope and a hanging wall lantern, so the room is lived in.
  context.strokeStyle = '#8a6a4a';
  context.lineWidth = 7;
  for (const radius of [26, 18, 10]) {
    context.beginPath();
    context.arc(860, 588, radius, 0, Math.PI * 2);
    context.stroke();
  }
  context.strokeStyle = '#2c2115';
  context.lineWidth = 3;
  context.beginPath();
  context.moveTo(1060, 120);
  context.lineTo(1060, 160);
  context.stroke();
  context.fillStyle = '#2c2115';
  context.fillRect(1048, 160, 24, 34);
  context.fillStyle = '#ffe9a8';
  context.fillRect(1052, 166, 16, 22);
  radialGlow(context, 1060, 177, 70, '#ffcf6e', 0.35);

  grain(context, random, FIELD.width, SCENE_HEIGHT, 0.5);
  vignette(context, FIELD.width, SCENE_HEIGHT);
  return canvas;
}

function drawRain(context, random, x, y, width, height, time) {
  context.strokeStyle = 'rgba(190,220,240,0.5)';
  context.lineWidth = 1.5;
  for (let i = 0; i < 26; i += 1) {
    const rx = x + ((random() * width + time * 90) % width);
    const ry = y + ((random() * height + time * 260) % height);
    context.beginPath();
    context.moveTo(rx, ry);
    context.lineTo(rx - 3, ry + 12);
    context.stroke();
  }
}

function drawFlame(context, x, y, size, time) {
  const flicker = Math.sin(time * 9 + x) * 0.12 + Math.sin(time * 23) * 0.06;
  const height = size * (1 + flicker);
  const gradient = context.createRadialGradient(x, y - height * 0.4, 2, x, y - height * 0.3, size);
  gradient.addColorStop(0, PALETTE.fireCore);
  gradient.addColorStop(0.55, PALETTE.fireGlow);
  gradient.addColorStop(1, 'rgba(224,90,40,0)');
  context.fillStyle = gradient;
  context.beginPath();
  context.moveTo(x - size * 0.55, y);
  context.quadraticCurveTo(x - size * 0.6, y - height * 0.7, x, y - height);
  context.quadraticCurveTo(x + size * 0.6, y - height * 0.7, x + size * 0.55, y);
  context.closePath();
  context.fill();
}

function drawMilo(context, milo, time) {
  const { x, y } = milo;
  const bob = milo.walking ? Math.abs(Math.sin(milo.bob)) * MILO.walkBob : Math.sin(time * 2) * 1.2;
  const facing = milo.facing;
  context.save();
  context.translate(x, y - bob);
  context.scale(facing, 1);
  // Shadow.
  context.fillStyle = 'rgba(0,0,0,0.3)';
  ellipse(context, 0, bob + 2, 26, 6);
  // Legs.
  const legSwing = milo.walking ? Math.sin(milo.bob) * 10 : 0;
  context.strokeStyle = '#3a2b1a';
  context.lineWidth = 9;
  context.lineCap = 'round';
  context.beginPath();
  context.moveTo(-6, -34);
  context.lineTo(-6 + legSwing, 0);
  context.moveTo(6, -34);
  context.lineTo(6 - legSwing, 0);
  context.stroke();
  // Raincoat body.
  context.fillStyle = PALETTE.miloCoat;
  context.beginPath();
  context.moveTo(-20, -78);
  context.quadraticCurveTo(0, -86, 20, -78);
  context.lineTo(24, -30);
  context.quadraticCurveTo(0, -22, -24, -30);
  context.closePath();
  context.fill();
  context.fillStyle = PALETTE.miloCoatDark;
  context.fillRect(-20, -56, 40, 4);
  // Buttons.
  context.fillStyle = '#3a2b1a';
  context.beginPath();
  context.arc(0, -66, 2.5, 0, Math.PI * 2);
  context.arc(0, -50, 2.5, 0, Math.PI * 2);
  context.fill();
  // Scarf.
  context.fillStyle = PALETTE.miloScarf;
  context.fillRect(-14, -82, 28, 8);
  context.beginPath();
  context.moveTo(10, -76);
  context.lineTo(20, -58);
  context.lineTo(14, -56);
  context.lineTo(6, -74);
  context.closePath();
  context.fill();
  // Head and sou'wester hat.
  context.fillStyle = PALETTE.miloSkin;
  context.beginPath();
  context.arc(0, -94, 13, 0, Math.PI * 2);
  context.fill();
  context.fillStyle = PALETTE.miloCoat;
  context.beginPath();
  context.arc(0, -97, 14, Math.PI, 0);
  context.fill();
  context.beginPath();
  context.ellipse(0, -98, 20, 6, 0, 0, Math.PI * 2);
  context.fill();
  // Eye.
  context.fillStyle = '#241a10';
  context.beginPath();
  context.arc(6, -94, 2, 0, Math.PI * 2);
  context.fill();
  // Lantern in the forward hand, glowing.
  context.save();
  context.translate(24, -46);
  radialGlow(context, 0, 0, 34, '#ffcf6e', 0.55);
  context.fillStyle = '#2c2115';
  context.fillRect(-6, -10, 12, 18);
  context.fillStyle = '#ffe9a8';
  context.fillRect(-4, -7, 8, 12);
  context.strokeStyle = '#2c2115';
  context.lineWidth = 2;
  context.beginPath();
  context.arc(0, -10, 5, Math.PI, 0);
  context.stroke();
  context.restore();
  context.restore();
}

function drawTam(context, time, flags) {
  // Armchair.
  context.fillStyle = '#5a2e2e';
  roundRect(context, 824, 452, 128, 108, 14);
  context.fill();
  context.fillStyle = '#6e3838';
  roundRect(context, 824, 452, 128, 52, 14);
  context.fill();
  context.fillStyle = '#4a2424';
  context.fillRect(832, 548, 12, 14);
  context.fillRect(932, 548, 12, 14);
  // Body, breathing slowly.
  const breathe = Math.sin(time * 1.4) * 1.5;
  context.fillStyle = PALETTE.tamCoat;
  context.beginPath();
  context.moveTo(848, 520);
  context.quadraticCurveTo(848, 462 + breathe, 888, 460 + breathe);
  context.quadraticCurveTo(928, 462 + breathe, 928, 520);
  context.closePath();
  context.fill();
  // Head, beard and cap.
  context.fillStyle = PALETTE.tamSkin;
  context.beginPath();
  context.arc(888, 442, 17, 0, Math.PI * 2);
  context.fill();
  context.fillStyle = PALETTE.tamBeard;
  context.beginPath();
  context.moveTo(872, 448);
  context.quadraticCurveTo(888, 486, 904, 448);
  context.quadraticCurveTo(888, 458, 872, 448);
  context.fill();
  context.fillStyle = '#2e4a63';
  context.beginPath();
  context.arc(888, 434, 17, Math.PI, 0);
  context.fill();
  context.fillRect(870, 430, 36, 6);
  // Eye and a smile under the beard.
  context.fillStyle = '#241a10';
  context.beginPath();
  context.arc(894, 440, 2, 0, Math.PI * 2);
  context.fill();
  // Pipe, with a wisp of smoke when he is pleased.
  context.strokeStyle = '#3a2b1a';
  context.lineWidth = 4;
  context.beginPath();
  context.moveTo(902, 462);
  context.lineTo(914, 456);
  context.stroke();
  context.fillStyle = '#54371d';
  context.fillRect(912, 450, 10, 9);
  if (flags.lampLit || flags.hasMatches) {
    context.strokeStyle = 'rgba(220,220,220,0.35)';
    context.lineWidth = 2;
    context.beginPath();
    context.moveTo(917, 448);
    context.quadraticCurveTo(922, 430 + Math.sin(time * 2) * 3, 916, 414);
    context.stroke();
  }
}

function drawCat(context, time, flags) {
  const breathe = Math.sin(time * 2.2) * 1.5;
  context.save();
  context.translate(575, 606);
  context.fillStyle = 'rgba(0,0,0,0.25)';
  ellipse(context, 0, 4, 44, 7);
  context.fillStyle = PALETTE.catGrey;
  context.beginPath();
  context.ellipse(0, 0, 42, 15 + breathe * 0.4, 0, 0, Math.PI * 2);
  context.fill();
  context.beginPath();
  context.arc(34, -8, 11, 0, Math.PI * 2);
  context.fill();
  context.fillStyle = PALETTE.catDark;
  context.beginPath();
  context.moveTo(28, -16);
  context.lineTo(31, -26);
  context.lineTo(36, -17);
  context.closePath();
  context.moveTo(38, -17);
  context.lineTo(42, -26);
  context.lineTo(45, -16);
  context.closePath();
  context.fill();
  // Tail curled around.
  context.strokeStyle = PALETTE.catGrey;
  context.lineWidth = 7;
  context.lineCap = 'round';
  context.beginPath();
  context.arc(-14, 4, 16, Math.PI * 0.9, Math.PI * 2.1);
  context.stroke();
  // Closed, content eye.
  context.strokeStyle = '#2c2115';
  context.lineWidth = 2;
  context.beginPath();
  context.arc(36, -8, 3, Math.PI * 1.1, Math.PI * 1.9);
  context.stroke();
  if (flags.catPetted) {
    context.fillStyle = '#e8c268';
    context.font = `16px ${FONT_UI}`;
    context.textAlign = 'center';
    context.fillText('♪', 52, -22 + Math.sin(time * 3) * 2);
  }
  context.restore();
}

function drawStool(context, flags) {
  const x = flags.stoolMoved ? 740 : 660;
  context.fillStyle = '#8a6238';
  context.beginPath();
  context.ellipse(x, 500, 34, 8, 0, 0, Math.PI * 2);
  context.fill();
  context.fillStyle = '#6b4c2e';
  context.fillRect(x - 26, 506, 8, 52);
  context.fillRect(x - 4, 506, 8, 52);
  context.fillRect(x + 18, 506, 8, 52);
}

function drawOilCan(context, flags) {
  if (flags.tookOilCan) return;
  context.save();
  context.translate(455, 428);
  context.fillStyle = '#7a8894';
  roundRect(context, -16, -18, 34, 30, 4);
  context.fill();
  context.fillStyle = '#5a686f';
  context.fillRect(-16, 8, 34, 4);
  context.beginPath();
  context.moveTo(16, -12);
  context.lineTo(30, -22);
  context.lineTo(34, -18);
  context.lineTo(18, -4);
  context.closePath();
  context.fill();
  context.strokeStyle = '#5a686f';
  context.lineWidth = 4;
  context.beginPath();
  context.arc(-2, -18, 8, Math.PI, 0);
  context.stroke();
  context.restore();
}

function drawMatches(context, flags) {
  if (flags.hasMatches) return;
  context.save();
  context.translate(755, 178);
  context.fillStyle = '#a33327';
  context.fillRect(-22, -12, 44, 24);
  context.fillStyle = '#f4ead2';
  context.fillRect(-16, -7, 32, 14);
  context.fillStyle = '#a33327';
  context.font = `bold 9px ${FONT_UI}`;
  context.textAlign = 'center';
  context.fillText('MATCHES', 0, 3);
  context.restore();
}

function drawLamp(context, flags, time) {
  const cx = 640;
  const glassY = 250;
  const glassH = 110;
  // Glass chamber.
  context.save();
  if (flags.lampLit) {
    radialGlow(context, cx, glassY + glassH / 2, 260, '#ffe9a8', 0.85);
    radialGlow(context, cx, glassY + glassH / 2, 130, '#fff6cf', 0.9);
  } else {
    context.fillStyle = 'rgba(207,230,239,0.16)';
    roundRect(context, cx - 62, glassY, 124, glassH, 26);
    context.fill();
  }
  context.strokeStyle = PALETTE.brass;
  context.lineWidth = 5;
  roundRect(context, cx - 62, glassY, 124, glassH, 26);
  context.stroke();
  // Lens rings: two clean Fresnel arcs and a bright inner glow.
  context.strokeStyle = flags.lampLit ? '#fff2c0' : 'rgba(207,230,239,0.55)';
  context.lineWidth = 2.5;
  for (const rx of [20, 34]) {
    context.beginPath();
    context.ellipse(cx, glassY + glassH / 2, rx, 50, 0, 0, Math.PI * 2);
    context.stroke();
  }
  context.strokeStyle = flags.lampLit ? 'rgba(255,242,192,0.8)' : 'rgba(207,230,239,0.35)';
  context.lineWidth = 1.5;
  context.beginPath();
  context.moveTo(cx - 62, glassY + glassH / 2);
  context.lineTo(cx + 62, glassY + glassH / 2);
  context.stroke();
  // The wick and flame.
  if (flags.lampLit) {
    drawFlame(context, cx, glassY + glassH - 8, 46, time);
  } else if (flags.lampOiled) {
    context.fillStyle = '#8a6a2a';
    context.fillRect(cx - 3, glassY + glassH - 22, 6, 22);
  } else {
    context.fillStyle = '#4a3a22';
    context.fillRect(cx - 3, glassY + glassH - 22, 6, 22);
  }
  context.restore();
  // The beam, sweeping the sea when lit.
  if (flags.lampLit) {
    const angle = -0.5 + 0.42 * Math.sin(time * 0.45);
    context.save();
    context.translate(cx, glassY + glassH / 2);
    context.rotate(angle);
    const beam = context.createLinearGradient(0, 0, 620, 0);
    beam.addColorStop(0, 'rgba(255,233,168,0.65)');
    beam.addColorStop(1, 'rgba(255,233,168,0)');
    context.fillStyle = beam;
    context.beginPath();
    context.moveTo(0, -14);
    context.lineTo(620, -120);
    context.lineTo(620, 120);
    context.lineTo(0, 14);
    context.closePath();
    context.fill();
    context.restore();
  }
}

function drawHotspotGlints(context, spots, hover, time) {
  for (const spot of spots) {
    const cx = spot.rect.x + spot.rect.w / 2;
    const cy = spot.rect.y + 8;
    const pulse = 0.55 + 0.35 * Math.sin(time * 3 + spot.rect.x);
    const isHover = hover && hover.id === spot.id;
    const size = isHover ? 12 : 8;
    context.save();
    context.globalAlpha = pulse;
    context.fillStyle = PALETTE.hotspot;
    context.beginPath();
    context.moveTo(cx, cy - size);
    context.quadraticCurveTo(cx + 2, cy - 2, cx + size, cy);
    context.quadraticCurveTo(cx + 2, cy + 2, cx, cy + size);
    context.quadraticCurveTo(cx - 2, cy + 2, cx - size, cy);
    context.quadraticCurveTo(cx - 2, cy - 2, cx, cy - size);
    context.fill();
    context.restore();
    if (isHover) {
      context.save();
      context.strokeStyle = PALETTE.hotspot;
      context.lineWidth = 2;
      context.setLineDash([8, 6]);
      roundRect(context, spot.rect.x - 4, spot.rect.y - 4, spot.rect.w + 8, spot.rect.h + 8, 10);
      context.stroke();
      context.restore();
    }
  }
}

function wrapText(context, text, maxWidth) {
  const words = text.split(' ');
  const lines = [];
  let current = '';
  for (const word of words) {
    const test = current === '' ? word : `${current} ${word}`;
    if (context.measureText(test).width > maxWidth && current !== '') {
      lines.push(current);
      current = word;
    } else current = test;
  }
  if (current !== '') lines.push(current);
  return lines;
}

function drawDialogue(context, state) {
  const line = state.currentLine;
  if (!line) return;
  // The box docks to the side opposite Milo, so the speaker and Milo never
  // stand on top of their own words.
  const { y, width, height } = DIALOGUE;
  const dockLeft = state.milo.x > 620 || line.speaker === 'Old Tam';
  const x = dockLeft ? 24 : FIELD.width - 24 - width;
  context.save();
  context.fillStyle = PALETTE.panel;
  roundRect(context, x, y, width, height, 12);
  context.fill();
  context.strokeStyle = PALETTE.panelEdge;
  context.lineWidth = 2;
  roundRect(context, x, y, width, height, 12);
  context.stroke();
  context.textBaseline = 'alphabetic';
  if (line.speaker) {
    context.fillStyle = PALETTE.gold;
    context.font = `bold 20px ${FONT}`;
    context.textAlign = 'left';
    context.fillText(line.speaker, x + 24, y + 34);
  }
  context.fillStyle = PALETTE.ink;
  context.font = `22px ${FONT}`;
  const shown = line.text.slice(0, Math.floor(state.typedChars));
  const lines = wrapText(context, shown, width - 48);
  lines.forEach((text, index) => {
    context.fillText(text, x + 24, y + 64 + index * 30);
  });
  if (state.typedChars >= line.text.length) {
    context.fillStyle = PALETTE.gold;
    context.font = `18px ${FONT_UI}`;
    context.textAlign = 'right';
    context.fillText('click to continue ▼', x + width - 20, y + height - 12);
  }
  context.restore();
}

function drawItemIcon(context, item, x, y, size) {
  context.save();
  context.translate(x, y);
  if (item.id === ITEM_OILCAN) {
    const full = item.state === 'full';
    context.fillStyle = full ? '#c9a86a' : '#8a97a3';
    roundRect(context, -14, -10, 30, 26, 4);
    context.fill();
    context.fillStyle = '#5a686f';
    context.beginPath();
    context.moveTo(14, -4);
    context.lineTo(26, -14);
    context.lineTo(29, -11);
    context.lineTo(16, 2);
    context.closePath();
    context.fill();
    context.strokeStyle = '#5a686f';
    context.lineWidth = 3;
    context.beginPath();
    context.arc(-1, -10, 7, Math.PI, 0);
    context.stroke();
    if (full) {
      context.fillStyle = '#f2cd7e';
      context.font = `bold 9px ${FONT_UI}`;
      context.textAlign = 'center';
      context.fillText('FULL', 1, 26);
    }
  } else if (item.id === ITEM_MATCHES) {
    context.fillStyle = '#a33327';
    context.fillRect(-16, -11, 32, 22);
    context.fillStyle = '#f4ead2';
    context.fillRect(-12, -6, 24, 12);
    context.fillStyle = '#a33327';
    context.font = `bold 7px ${FONT_UI}`;
    context.textAlign = 'center';
    context.fillText('MATCHES', 0, 2);
  }
  context.restore();
}

function drawInventory(context, state) {
  const { y, height, slots, slotSize, gap } = INVENTORY;
  context.save();
  context.fillStyle = verticalGradient(context, 0, y, height, '#3a2b1a', '#241a10');
  context.fillRect(0, y, FIELD.width, height);
  context.fillStyle = '#c9a86a';
  context.fillRect(0, y, FIELD.width, 3);
  context.fillStyle = PALETTE.inkDim;
  context.font = `bold 15px ${FONT_UI}`;
  context.textAlign = 'left';
  context.textBaseline = 'alphabetic';
  context.fillText('POCKET', 24, y + 32);
  let slotX = 130;
  for (let index = 0; index < slots; index += 1) {
    const item = state.inventory[index];
    const selected = item && state.selected === item.id;
    context.fillStyle = selected ? '#4a3416' : PALETTE.slot;
    roundRect(context, slotX, y + 8, slotSize, slotSize, 8);
    context.fill();
    context.strokeStyle = selected ? PALETTE.gold : PALETTE.slotEdge;
    context.lineWidth = selected ? 3 : 1.5;
    roundRect(context, slotX, y + 8, slotSize, slotSize, 8);
    context.stroke();
    if (item) drawItemIcon(context, item, slotX + slotSize / 2, y + 8 + slotSize / 2 - 2, slotSize);
    slotX += slotSize + gap;
  }
  const selectedItem = state.inventory.find((item) => item.id === state.selected);
  context.fillStyle = selectedItem ? PALETTE.gold : PALETTE.inkDim;
  context.font = `16px ${FONT_UI}`;
  context.textAlign = 'right';
  const hint = selectedItem
    ? `${selectedItem.name} — click something to use it (Esc to put away)`
    : 'Click a thing to pick it up · click a pocket item, then a thing, to use it';
  context.fillText(hint, FIELD.width - 24, y + 32);
  context.restore();
}

function drawCursor(context, state) {
  if (!state.mouse.inside) return;
  const { x, y } = state.mouse;
  const hover = state.hover;
  context.save();
  context.strokeStyle = hover ? PALETTE.gold : 'rgba(244,234,210,0.9)';
  context.lineWidth = 2;
  context.beginPath();
  context.arc(x, y, hover ? 14 : 9, 0, Math.PI * 2);
  context.stroke();
  context.fillStyle = hover ? PALETTE.gold : 'rgba(244,234,210,0.9)';
  context.beginPath();
  context.arc(x, y, 2.5, 0, Math.PI * 2);
  context.fill();
  if (hover) {
    const label = `${hover.verb} — ${hover.label.replace(/^(Talk to|Take|Look at|Look|Pet|Push|Use|Go up|Go down|Read) /, '')}`;
    context.font = `bold 16px ${FONT_UI}`;
    const width = context.measureText(label).width + 22;
    const lx = Math.min(x + 18, FIELD.width - width - 8);
    const ly = Math.max(y - 40, 8);
    context.fillStyle = 'rgba(16,20,28,0.92)';
    roundRect(context, lx, ly, width, 28, 8);
    context.fill();
    context.strokeStyle = PALETTE.gold;
    context.lineWidth = 1;
    roundRect(context, lx, ly, width, 28, 8);
    context.stroke();
    context.fillStyle = PALETTE.ink;
    context.textAlign = 'left';
    context.fillText(label, lx + 11, ly + 19);
  }
  context.restore();
}

function drawTitle(context, time, best) {
  context.save();
  context.fillStyle = 'rgba(8,12,18,0.68)';
  context.fillRect(0, 0, FIELD.width, FIELD.height);
  context.textAlign = 'center';
  context.fillStyle = PALETTE.gold;
  context.font = `italic 30px ${FONT}`;
  context.fillText('a point and click tale of one stormy night', FIELD.width / 2, 168);
  context.fillStyle = PALETTE.ink;
  context.font = `bold 64px ${FONT}`;
  context.fillText('The Last Light', FIELD.width / 2, 248);
  context.fillText('of Gull Rock', FIELD.width / 2, 322);
  context.strokeStyle = PALETTE.gold;
  context.lineWidth = 2;
  context.beginPath();
  context.moveTo(FIELD.width / 2 - 220, 352);
  context.lineTo(FIELD.width / 2 + 220, 352);
  context.stroke();
  context.fillStyle = PALETTE.inkDim;
  context.font = `22px ${FONT}`;
  context.fillText('The great lamp has gone dark. The mail ship Starling is due before dawn.', FIELD.width / 2, 398);
  context.fillText('Talk, look, take — and light the lamp before the rocks find her.', FIELD.width / 2, 432);
  const pulse = 0.6 + 0.4 * Math.sin(time * 2.4);
  context.globalAlpha = pulse;
  context.fillStyle = PALETTE.gold;
  context.font = `bold 26px ${FONT_UI}`;
  context.fillText('— Click to begin —', FIELD.width / 2, 500);
  context.globalAlpha = 1;
  context.fillStyle = PALETTE.inkDim;
  context.font = `16px ${FONT_UI}`;
  context.fillText('Mouse to look and click · M to mute · R to start again', FIELD.width / 2, 560);
  if (best > 0) {
    context.fillStyle = PALETTE.gold;
    context.font = `18px ${FONT_UI}`;
    context.fillText(`Fastest lighting so far: ${best}`, FIELD.width / 2, 596);
  }
  context.restore();
}

function drawEndPanel(context, state) {
  const minutes = Math.floor(state.elapsed / 60);
  const seconds = Math.floor(state.elapsed % 60);
  const timeText = `${minutes}:${String(seconds).padStart(2, '0')}`;
  context.save();
  context.fillStyle = 'rgba(8,12,18,0.72)';
  context.fillRect(0, 0, FIELD.width, FIELD.height);
  const panelX = 340;
  const panelY = 130;
  const panelW = 600;
  const panelH = 380;
  context.fillStyle = PALETTE.panel;
  roundRect(context, panelX, panelY, panelW, panelH, 16);
  context.fill();
  context.strokeStyle = PALETTE.panelEdge;
  context.lineWidth = 2;
  roundRect(context, panelX, panelY, panelW, panelH, 16);
  context.stroke();
  context.textAlign = 'center';
  context.fillStyle = PALETTE.gold;
  context.font = `bold 52px ${FONT}`;
  context.fillText('The End', FIELD.width / 2, panelY + 84);
  context.fillStyle = PALETTE.ink;
  context.font = `24px ${FONT}`;
  context.fillText('Gull Rock shines again.', FIELD.width / 2, panelY + 132);
  context.fillText('The Starling saw the light — and came home.', FIELD.width / 2, panelY + 166);
  context.fillStyle = PALETTE.inkDim;
  context.font = `20px ${FONT_UI}`;
  context.fillText(`Lit the lamp in ${timeText} · ${state.clicks} clicks`, FIELD.width / 2, panelY + 226);
  context.fillText('Milo, apprentice keeper, lit the lamp before dawn.', FIELD.width / 2, panelY + 258);
  context.fillStyle = PALETTE.gold;
  context.font = `bold 20px ${FONT_UI}`;
  context.fillText('Press R to play again', FIELD.width / 2, panelY + 322);
  context.restore();
}

export function createRenderer(canvas, world) {
  const context = canvas.getContext('2d');
  const view = { scale: 1, x: 0, y: 0 };
  const backgrounds = {};
  let rainRandom = createRandom(11);

  function resize() {
    const ratio = window.devicePixelRatio || 1;
    const width = Math.round(window.innerWidth * ratio);
    const height = Math.round(window.innerHeight * ratio);
    canvas.width = width;
    canvas.height = height;
    view.scale = Math.min(width / FIELD.width, height / FIELD.height);
    view.x = (width - FIELD.width * view.scale) / 2;
    view.y = (height - FIELD.height * view.scale) / 2;
  }

  function background(scene) {
    if (!backgrounds[scene]) {
      const random = createRandom(scene === SCENE_COTTAGE ? 7 : 21);
      backgrounds[scene] = scene === SCENE_COTTAGE ? paintCottageBackground(random) : paintLampBackground(random);
    }
    return backgrounds[scene];
  }

  function draw(state, screen, best, time) {
    context.setTransform(1, 0, 0, 1, 0, 0);
    context.fillStyle = PALETTE.backdrop;
    context.fillRect(0, 0, canvas.width, canvas.height);
    context.setTransform(view.scale, 0, 0, view.scale, view.x, view.y);

    context.drawImage(background(state.scene), 0, 0);
    const flags = state.flags;

    if (state.scene === SCENE_COTTAGE) {
      drawRain(context, rainRandom, 72, 132, 186, 216, time);
      drawFlame(context, 993, 556, 30, time);
      drawFlame(context, 975, 556, 20, time + 1.3);
      radialGlow(context, 993, 520, 130, '#ff9a3c', 0.28);
      drawStool(context, flags);
      drawOilCan(context, flags);
      drawMatches(context, flags);
    } else {
      drawRain(context, rainRandom, 82, 130, 306, 240, time);
      drawLamp(context, flags, time);
      if (flags.lampLit) radialGlow(context, 235, 250, 200, '#ffe9a8', 0.2);
    }

    // The dialogue box comes before the characters, so a speaker is never
    // hidden behind their own words: Milo, Tam and the cat stand in front of it.
    drawDialogue(context, state);
    if (state.scene === SCENE_COTTAGE) {
      drawCat(context, time, flags);
      drawTam(context, time, flags);
    }
    drawMilo(context, state.milo, time);
    drawHotspotGlints(context, world.visibleHotspots(), state.hover, time);
    if (screen !== SCREEN_TITLE) drawInventory(context, state);

    if (state.transition) {
      const alpha = state.transition.t < 0.3 ? state.transition.t / 0.3 : 1 - (state.transition.t - 0.3) / 0.3;
      context.fillStyle = `rgba(5,8,12,${Math.max(0, Math.min(1, alpha))})`;
      context.fillRect(0, 0, FIELD.width, FIELD.height);
    }
    if (screen === SCREEN_TITLE) drawTitle(context, time, best);
    if (screen === SCREEN_END || state.endShown) drawEndPanel(context, state);
    drawCursor(context, state);
  }

  resize();
  window.addEventListener('resize', resize);
  return { draw, view };
}
