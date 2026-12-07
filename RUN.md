# Café da Esquina

A small browser game for learning **European Portuguese at CEFR A2** while working a café shift in Alfama, Lisbon.
The interface is Polish; the customers, menu and replies are in Portuguese (pt-PT).

## Run it

From the Game-Anything repository root:

```sh
node harness/cli/ga.mjs serve games/cafe-da-esquina
```

Open the printed `http://127.0.0.1:…/game/index.html` URL. You can also open `game/index.html` directly in a browser, or serve the package root with any static server (for example `python3 -m http.server`).
Add `?seed=42` to replay the same endless-mode sequence; the campaign itself is authored and does not change with the seed.

No build step and no external libraries. Fonts and art are bundled. The pt-PT voice lines are pre-generated with Microsoft Edge neural voices (`edge-tts`, Duarte/Raquel) into `game/audio/tts/` — regenerate them with `just tts`. For lines without a bundled recording, speech synthesis requires a pt-PT voice in the browser.

## How to play

1. Read or listen to the customer's order (🔊). **PL** reveals the Polish translation and a short grammar/culture note; it costs 1 patience point.
2. Switch between **Napoje / Jedzenie / Dodatki**, then click products to put them on the tray. Use `+` / `−` in the receipt to change quantities. Click an extra again (or its `×`) to remove it.
3. When the tray matches the order, press **Servir**. Some customers then ask a follow-up question; choose the reply that fits (keyboard `1`–`3` also works).
4. Correct orders earn the price plus a tip. A wrong tray costs 3 patience and lets you retry; losing all patience loses a heart. Three lost hearts end the shift.
5. Serve the target number of customers to finish each of the three shifts: breakfast, lunch and dinner.

There are 20 authored customers across the campaign and an endless **Hora de ponta** mode with random customers.

## What it teaches

- Café vocabulary with pt-PT synonyms: *bica*, *sandes*, *sumo*, *galão*, *meia de leite*, *pastel de nata* (pl. *pastéis de nata*).
- Quantities and agreement: *um/uma*, *dois/duas*, *dois pastéis*, *duas cervejas*.
- Modifiers: *sem açúcar*, *com canela*, *para levar*, *sem gelo*, *com/sem manteiga*.
- Polite ordering: *queria*, *para mim*, *por favor*.
- Grammar in use: *ser / estar / ter*, gender and number agreement, formal address (*pode*, *o senhor/a senhora*), prices (*custa/custam*, *cêntimos*).
- Listening and pronunciation via the browser's pt-PT speech synthesis.

Every result card highlights one pattern from the order, and the **Caderno** keeps all phrases you have served with their translations and a replay button.

## Files

```
ga.json                 Game-Anything manifest and agent API
requirements.json       Requirement contract and scripted checks
design/knowledge.json   Authored domain rules K1–K7
game/index.html         Entry, café scene and UI skeleton
game/style.css          Responsive layout, illustrations, motion
game/data.js            Menu, 20 customers, 15 questions, shifts
game/rules.js           Pure deterministic rules for the kernel
game/main.js            View, interaction, notebook and help
game/audio.js           WebAudio blips + pt-PT speech (pregenerated MP3s, speech-synthesis fallback)
game/audio/tts.js       Manifest: spoken text → pregenerated MP3 (generated, do not edit)
game/audio/tts/         Pre-generated neural voices (pt-PT-Duarte/Raquel, via edge-tts)
game/ga-kernel.js       Game-Anything kernel
game/fonts/             DM Sans and Fraunces (SIL OFL)
```

## Credits

- Game design and code: original work for this project, MIT.
- **DM Sans** and **Fraunces** fonts: SIL Open Font License 1.1; license texts are in `game/fonts/`.
- All scene art is inline SVG and CSS drawn for this game; menu icons are hand-authored SVG.
- Prices, customers and café are fictional; the Portuguese usage notes follow standard pt-PT references listed in `design/knowledge.json`.
