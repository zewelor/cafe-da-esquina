# Café da Esquina — environment card

A deterministic, turn-based language task for the Game-Anything kernel. The agent is a café worker who must turn a
Portuguese A2 order into an exact tray and answer a follow-up question. The observation exposes what a player sees
(the customer's Portuguese text, the menu with Polish glosses, the tray, patience and dialogue options), but **not**
the expected item ids, expected extras or the correct answer index.

| Setting | Value |
|---|---|
| Shifts | 3 authored shifts: breakfast (5 serves, 9 patience), lunch (5, 8), dinner (6, 8) |
| Customers | 20 authored orders; each shift has a queue with room for one or two walkouts |
| Campaign success | Finish all three shifts with at least one heart left |
| Endless mode | `Hora de ponta`, random customer each serve, 7 patience, 3 hearts; ends at 0 hearts |
| Observation | phase, mode, shift, served, target, hearts, patience, patienceMax, coins, streak, customer {name,text} (+ pl/lesson after a paid hint), tray {item: qty}, extras, hintShown, dialogue {question, options, disabled, feedback} (+ questionPl after a paid hint), menu, extrasMenu |
| Actions | `start`, `begin`, `endless`, `add-<item>`, `remove-<item>`, `extra-<extra>`, `hint`, `serve`, `say-0..2`, `retry`, `next`, `next-shift`, `retry-shift`, `finish`, `play-again` |
| Verifier | `env.verify` returns success when the campaign reaches `gameEnd` with all shifts won; `score`/`metrics` report served, coins and shifts |
| Train split | 100000–199999 |
| Held-out | 400000–499999 |
| Showcase | 700000–709999 |
| Difficulty | 1 = breakfast, 2 = lunch, 3 = dinner; `env.setup` begins the matching shift and skips the intro |

## Rules the agent must learn

1. **Vocabulary.** Map spoken pt-PT words to menu cards: *bica* → café, *sandes* → sandes de queijo, *sumo* → sumo de laranja.
2. **Quantities.** Add the requested multiplicity (`dois pastéis`, `duas cervejas`).
3. **Modifiers.** Toggle the exact extras: *sem açúcar*, *com canela*, *para levar*, *sem gelo*, *com/sem manteiga*. An order without extras must have none.
4. **Follow-up.** Choose the option that respects ser/estar/ter, gender/number and formal address.
5. **Patience budget.** A correct tray with a follow-up does not pay until the answer is right. A wrong tray costs 3 patience; at 0 the customer walks out and a heart is lost.

## Commands

```sh
node harness/cli/ga.mjs env games/cafe-da-esquina --seed 400000
node harness/cli/ga.mjs arena games/cafe-da-esquina --split heldout --n 32 --difficulty 1
```

The rules are pure (`game/rules.js`): no DOM, `Math.random` or `Date`. The browser view consumes the same kernel
state, so a browser replay and a headless episode share the same outcomes for the same seed and action sequence.
