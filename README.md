[![make.fun · best-point-and-click-game-20261206-2000](https://make.fun/badge/best-point-and-click-game-20261206-2000.svg)](https://make.fun/bounty/best-point-and-click-game-20261206-2000)
[![rank](https://make.fun/badge/best-point-and-click-game-20261206-2000/zzztthtx-prog/point-click-gull-rock/rank.svg)](https://make.fun/bounty/best-point-and-click-game-20261206-2000)
[![reward](https://make.fun/badge/best-point-and-click-game-20261206-2000/zzztthtx-prog/point-click-gull-rock/reward.svg)](https://make.fun/bounty/best-point-and-click-game-20261206-2000)

# The Last Light of Gull Rock

A point and click adventure for the make.fun best point and click game bounty.
You are Milo, apprentice keeper of Gull Rock lighthouse. On a stormy night the
great lamp has gone dark, and the mail ship *Starling* is due before dawn.
Talk to Old Tam, gather what the lamp needs, and light it before the rocks
find her.

## How to play

- **Mouse**: click a thing to walk to it and use it. Hovering a thing shows
  what clicking will do. Click a pocket item, then a thing, to use the item
  on it.
- **Keyboard**: Tab cycles the hotspots, Space or Enter advances dialogue,
  Esc puts a pocket item away, M mutes, R starts again after the end.
- The lamp needs oil and a flame, in that order. Tam knows the details — and
  remembers what you have already done.

## Play it

```sh
node serve.ts
# open http://localhost:8080
```

`game/` is plain static files: `game/index.html` opens in a desktop browser
and plays with no network request. All art is painted on canvas and all sound
is synthesised with the Web Audio API; nothing is loaded from anywhere else.

## Layout

- `game/src/config.js` — the fixed numbers: field, palette, layout, tuning.
- `game/src/random.js` — the seeded random generator behind the scenes.
- `game/src/story.js` — every line of dialogue and flavour text, Tam's memory.
- `game/src/world.js` — the rules: scenes, hotspots, walking, inventory, puzzles.
- `game/src/render.js` — the painting: backgrounds, characters, dialogue, inventory.
- `game/src/input.js` — mouse and keyboard, translated into what the player means.
- `game/src/audio.js` — sound without sound files: music box, rain, effects.
- `game/src/shots.js` — the screenshot scenes behind `?shot=`.
- `game/src/main.js` — boot and the one loop.

Screenshots are staged through `?shot=cottage|lamp|ending|title` (see
`shots.json`): each one puts the real world into a state a real play-through
reaches, then paints it.

## Hand in

```sh
mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts
```

`main.ts` copies `game/` and `screenshots/` to `/output` and writes
`/output/dossier.json` with the vendored make.fun library.

## License

MIT. See `LICENSE`.
