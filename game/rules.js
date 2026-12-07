// Café da Esquina — pure rules for the Game-Anything kernel.
// No DOM, no Math.random, no Date: only S and the tools the kernel passes in.
(() => {
  const D = window.CAFE_DATA;
  const CAMPAIGN = D.SHIFTS;
  const START_HEARTS = 3;

  const clamp = (n, lo, hi) => Math.max(lo, Math.min(hi, n));
  const round2 = (n) => Math.round((n + Number.EPSILON) * 100) / 100;
  const shiftOf = (S) => CAMPAIGN[S.shiftIndex] || CAMPAIGN[0];

  function totalPrice(items) {
    return round2(Object.entries(items).reduce((sum, [id, qty]) => {
      const item = D.byId[id];
      return sum + (item ? item.price * qty : 0);
    }, 0));
  }

  function emptyTray() { return {}; }

  function resetCustomer(S) {
    S.customer = null;
    S.tray = emptyTray();
    S.extras = [];
    S.patience = S.patienceMax;
    S.hintShown = false;
    S.dialogue = null;
    S.result = null;
    S.askDone = false;
    S.answer = null;
  }

  function beginShift(S, index, t, keepTotals = true) {
    const shift = CAMPAIGN[clamp(index, 0, CAMPAIGN.length - 1)];
    S.mode = 'campaign';
    S.shiftIndex = clamp(index, 0, CAMPAIGN.length - 1);
    S.target = shift.target;
    S.patienceMax = shift.patience;
    S.hearts = START_HEARTS;
    S.heartsMax = START_HEARTS;
    S.served = 0;
    S.coins = 0;
    S.mistakes = 0;
    S.streak = 0;
    S.bestStreak = 0;
    S.hintsUsed = 0;
    S.queue = shift.customers.slice();
    S.queueIndex = 0;
    S.reviews = [];
    S.shiftResult = null;
    S.phase = 'shiftIntro';
    S.lastAction = null;
    resetCustomer(S);
    if (!keepTotals) {
      S.totalServed = 0; S.totalCoins = 0; S.totalMistakes = 0; S.shiftsWon = 0; S.stars = 0;
    }
    S.events.push({ kind: 'shiftIntro', shift: shift.id });
  }

  function nextCustomer(S, t) {
    S.result = null;
    S.dialogue = null;
    if (S.mode === 'endless') {
      S.customer = randomCustomer(S, t);
      S.patience = S.patienceMax;
      S.hintShown = false;
      S.tray = emptyTray();
      S.extras = [];
      S.askDone = false;
      S.phase = 'playing';
      S.events.push({ kind: 'customer', customerId: S.customer.id });
      return;
    }
    if (S.queueIndex >= S.queue.length) { finishShift(S, S.served >= S.target); return; }
    const customer = D.customersById[S.queue[S.queueIndex]];
    S.queueIndex += 1;
    S.customer = customer || null;
    S.patience = S.patienceMax;
    S.hintShown = false;
    S.tray = emptyTray();
    S.extras = [];
    S.askDone = false;
    S.phase = 'playing';
    S.events.push({ kind: 'customer', customerId: customer ? customer.id : null });
  }

  function randomCustomer(S, t) {
    const pool = D.CUSTOMERS;
    let customer = t.pick(pool);
    if (pool.length > 1 && S.customer && customer.id === S.customer.id) {
      customer = t.pick(pool.filter((c) => c.id !== S.customer.id));
    }
    return customer;
  }

  function exactOrder(S) {
    const c = S.customer;
    if (!c) return false;
    const wantItems = c.items || {};
    const gotItems = S.tray || {};
    const wantKeys = Object.keys(wantItems);
    const gotKeys = Object.keys(gotItems);
    if (wantKeys.length !== gotKeys.length) return false;
    for (const id of wantKeys) if ((gotItems[id] || 0) !== wantItems[id]) return false;
    const wantExtras = (c.extras || []).slice().sort();
    const gotExtras = (S.extras || []).slice().sort();
    if (wantExtras.length !== gotExtras.length) return false;
    return wantExtras.every((id, i) => id === gotExtras[i]);
  }

  function orderRelation(S) {
    const c = S.customer;
    if (!c) return 'mixed';
    const want = c.items || {};
    const got = S.tray || {};
    let missing = false;
    let extra = false;
    for (const id of Object.keys(want)) {
      if ((got[id] || 0) < want[id]) missing = true;
      if ((got[id] || 0) > want[id]) extra = true;
    }
    for (const id of Object.keys(got)) if (!(id in want)) extra = true;
    const wantExtras = new Set(c.extras || []);
    const gotExtras = new Set(S.extras || []);
    for (const id of wantExtras) if (!gotExtras.has(id)) missing = true;
    for (const id of gotExtras) if (!wantExtras.has(id)) extra = true;
    if (missing && !extra) return 'missing';
    if (extra && !missing) return 'extra';
    return 'mixed';
  }

  function addItem(S, id) {
    if (!D.byId[id]) return;
    S.tray[id] = clamp((S.tray[id] || 0) + 1, 0, 4);
    S.events.push({ kind: 'add', item: id });
  }

  function removeItem(S, id) {
    if (!S.tray[id]) return;
    S.tray[id] -= 1;
    if (S.tray[id] <= 0) delete S.tray[id];
    S.events.push({ kind: 'remove', item: id });
  }

  function toggleExtra(S, id) {
    if (!D.extrasById[id]) return;
    const i = S.extras.indexOf(id);
    if (i >= 0) S.extras.splice(i, 1);
    else S.extras.push(id);
    S.events.push({ kind: 'extra', extra: id, on: i < 0 });
  }

  function useHint(S) {
    if (S.hintShown || S.patience <= 1) return;
    S.hintShown = true;
    S.hintsUsed += 1;
    S.patience = Math.max(1, S.patience - 1);
    S.events.push({ kind: 'hint' });
  }

  function serve(S) {
    if (!S.customer) return;
    if (exactOrder(S)) {
      if (S.customer.ask && !S.askDone) {
        S.dialogue = { askId: S.customer.ask, ask: D.ASKS[S.customer.ask], disabled: [], feedback: null };
        S.phase = 'dialogue';
        S.events.push({ kind: 'dialogue', ask: S.customer.ask });
      } else {
        finishSuccess(S);
      }
      return;
    }

    S.mistakes += 1;
    S.streak = 0;
    S.patience = Math.max(0, S.patience - 3);
    const relation = orderRelation(S);
    const text = relation === 'missing' ? 'missing' : relation === 'extra' ? 'extra' : 'mixed';
    S.events.push({ kind: 'wrong', relation: text });
    if (S.patience <= 0) {
      walkout(S, 'tray');
    } else {
      S.result = {
        kind: 'wrong', relation,
        message: text,
        patienceLost: 3,
        customer: { id: S.customer.id, name: S.customer.name, thanks: S.customer.thanks },
      };
      S.phase = 'result';
    }
  }

  function chooseAnswer(S, index) {
    const d = S.dialogue;
    if (!d || !d.ask || !d.ask.options[index]) return;
    if (d.disabled.includes(index)) return;
    const option = d.ask.options[index];
    if (option.ok) {
      S.askDone = true;
      S.result = null;
      S.dialogue = null;
      finishSuccess(S, option);
      return;
    }
    d.disabled.push(index);
    d.feedback = { index, option };
    S.mistakes += 1;
    S.streak = 0;
    S.patience = Math.max(0, S.patience - 2);
    S.events.push({ kind: 'sayWrong', index });
    if (S.patience <= 0) walkout(S, 'dialogue');
    else S.phase = 'dialogue';
  }

  function finishSuccess(S, answer) {
    const c = S.customer;
    if (!c) return;
    const total = totalPrice(c.items || {});
    const tip = round2(Math.max(0, S.patience) * 0.10);
    const earned = round2(total + tip);
    S.served += 1;
    if (S.mode === 'endless') S.endlessScore = S.served;
    S.coins = round2(S.coins + earned);
    S.streak += 1;
    S.bestStreak = Math.max(S.bestStreak, S.streak);
    S.reviews.push({
      customerId: c.id, name: c.name, text: c.text, pl: c.pl,
      lesson: c.lesson, total, tip, earned,
    });
    S.answer = answer ? { pt: answer.pt, pl: answer.pl } : null;
    S.result = {
      kind: 'success', customer: { id: c.id, name: c.name, thanks: c.thanks },
      answer: S.answer,
      total, tip, earned, lesson: c.lesson, orderText: c.text, orderPl: c.pl,
      served: S.served, target: S.target,
    };
    S.phase = 'result';
    S.events.push({ kind: 'served', earned, tip });
  }

  function walkout(S, cause) {
    const c = S.customer;
    S.hearts = Math.max(0, S.hearts - 1);
    S.streak = 0;
    S.result = {
      kind: 'walkout', cause,
      customer: c ? { id: c.id, name: c.name, thanks: c.thanks } : null,
    };
    S.dialogue = null;
    S.phase = 'result';
    S.events.push({ kind: 'walkout', cause, hearts: S.hearts });
  }

  function finishShift(S, won) {
    const shift = shiftOf(S);
    const stars = won ? clamp(S.hearts, 1, 3) : 0;
    S.shiftResult = {
      won, stars, shift: shift.id, label: shift.label, labelPl: shift.pl,
      served: S.served, target: S.target, mistakes: S.mistakes,
      coins: S.coins, bestStreak: S.bestStreak, reviews: S.reviews.slice(),
      hasNext: S.shiftIndex < CAMPAIGN.length - 1,
    };
    if (won) {
      S.totalServed += S.served;
      S.totalCoins = round2(S.totalCoins + S.coins);
      S.totalMistakes += S.mistakes;
      S.shiftsWon += 1;
      S.stars += stars;
      S.bestStreakAll = Math.max(S.bestStreakAll || 0, S.bestStreak);
      S.reviewsAll.push(...S.reviews);
    }
    S.phase = 'shiftEnd';
    S.customer = null;
    S.events.push({ kind: 'shiftEnd', won });
  }

  function finishGame(S) {
    S.final = {
      served: S.totalServed, coins: S.totalCoins, mistakes: S.totalMistakes,
      shifts: S.shiftsWon, stars: S.stars, bestStreak: S.bestStreakAll || S.bestStreak,
      endlessScore: S.endlessScore,
    };
    S.phase = 'gameEnd';
    S.events.push({ kind: 'gameEnd', won: S.mode === 'campaign' ? S.shiftsWon === CAMPAIGN.length : true });
  }

  function resetCampaign(S) {
    S.mode = 'campaign';
    S.shiftIndex = 0;
    S.totalServed = 0; S.totalCoins = 0; S.totalMistakes = 0; S.shiftsWon = 0; S.stars = 0;
    S.bestStreakAll = 0;
    S.endlessScore = 0;
    S.reviewsAll = [];
    S.final = null;
    S.phase = 'shiftIntro';
    S.shiftIndex = 0;
    S.target = CAMPAIGN[0].target;
    S.patienceMax = CAMPAIGN[0].patience;
    beginShift(S, 0, null, false);
  }

  function startEndless(S, t) {
    S.mode = 'endless';
    S.phase = 'playing';
    S.shiftIndex = CAMPAIGN.length - 1;
    S.target = 999;
    S.patienceMax = 7;
    S.hearts = START_HEARTS;
    S.heartsMax = START_HEARTS;
    S.served = 0;
    S.endlessScore = 0;
    S.coins = 0;
    S.mistakes = 0;
    S.streak = 0;
    S.bestStreak = 0;
    S.hintsUsed = 0;
    S.queue = [];
    S.queueIndex = 0;
    S.reviews = [];
    S.reviewsAll = [];
    S.final = null;
    S.shiftResult = null;
    S.customer = null;
    nextCustomer(S, t);
  }

  function advance(S, t) {
    if (S.mode === 'endless') {
      if (S.hearts <= 0) { finishGame(S); return; }
      nextCustomer(S, t);
      return;
    }
    if (!S.result) { nextCustomer(S, t); return; }
    if (S.result.kind === 'success') {
      if (S.served >= S.target) { finishShift(S, true); return; }
      nextCustomer(S, t);
      return;
    }
    if (S.result.kind === 'walkout') {
      if (S.hearts <= 0) { finishShift(S, false); return; }
      nextCustomer(S, t);
      return;
    }
    if (S.result.kind === 'wrong') { S.result = null; S.phase = 'playing'; return; }
  }

  const R = {
    init(seed, t) {
      const S = {
        mode: 'campaign', phase: 'title', shiftIndex: 0, target: CAMPAIGN[0].target,
        patienceMax: CAMPAIGN[0].patience, hearts: START_HEARTS, heartsMax: START_HEARTS,
        served: 0, coins: 0, mistakes: 0, streak: 0, bestStreak: 0, hintsUsed: 0,
        totalServed: 0, totalCoins: 0, totalMistakes: 0, shiftsWon: 0, stars: 0,
        bestStreakAll: 0, endlessScore: 0, queue: [], queueIndex: 0, customer: null,
        tray: emptyTray(), extras: [], patience: CAMPAIGN[0].patience, hintShown: false,
        dialogue: null, result: null, shiftResult: null, final: null,
        reviews: [], reviewsAll: [], askDone: false, lastAction: null, events: [],
      };
      return S;
    },

    actions(S) {
      const out = [];
      const push = (id, extra = {}) => out.push({ id, ...extra });
      if (S.phase === 'title') { push('start', { type: 'start' }); push('endless', { type: 'endless' }); return out; }
      if (S.phase === 'shiftIntro') { push('begin', { type: 'begin' }); return out; }
      if (S.phase === 'playing') {
        for (const item of D.MENU) {
          if ((S.tray[item.id] || 0) < 4) push(`add-${item.id}`, { type: 'add', item: item.id, at: `item-${item.id}` });
        }
        for (const extra of D.EXTRAS) push(`extra-${extra.id}`, { type: 'extra', extra: extra.id, at: `extra-${extra.id}` });
        if (!S.hintShown && S.patience > 1) push('hint', { type: 'hint' });
        if (Object.keys(S.tray).length || S.extras.length) push('serve', { type: 'serve', at: 'serve' });
        for (const id of Object.keys(S.tray)) push(`remove-${id}`, { type: 'remove', item: id });
        return out;
      }
      if (S.phase === 'dialogue' && S.dialogue) {
        S.dialogue.ask.options.forEach((option, index) => {
          if (!S.dialogue.disabled.includes(index)) {
            push(`say-${index}`, { type: 'say', index, at: `say-${index}` });
          }
        });
        if (!S.hintShown && S.patience > 1) push('hint', { type: 'hint' });
        return out;
      }
      if (S.phase === 'result') {
        if (S.result && S.result.kind === 'wrong') push('retry', { type: 'retry' });
        else push('next', { type: 'next' });
        return out;
      }
      if (S.phase === 'shiftEnd') {
        const result = S.shiftResult || {};
        if (result.won && result.hasNext) push('next-shift', { type: 'nextShift' });
        else if (result.won) push('finish', { type: 'finish' });
        else push('retry-shift', { type: 'retryShift' });
        push('play-again', { type: 'playAgain' });
        return out;
      }
      if (S.phase === 'gameEnd') {
        push('play-again', { type: 'playAgain' });
        push('endless', { type: 'endless' });
        return out;
      }
      return out;
    },

    apply(S, act, t) {
      S.events = [];
      S.lastAction = act.id;
      if (act.type === 'start') {
        beginShift(S, 0, t, false);
        return;
      }
      if (act.type === 'begin') {
        nextCustomer(S, t);
        return;
      }
      if (act.type === 'add') { addItem(S, act.item); return; }
      if (act.type === 'remove') { removeItem(S, act.item); return; }
      if (act.type === 'extra') { toggleExtra(S, act.extra); return; }
      if (act.type === 'hint') { useHint(S); return; }
      if (act.type === 'serve') { serve(S); return; }
      if (act.type === 'say') { chooseAnswer(S, act.index); return; }
      if (act.type === 'retry') { S.result = null; S.phase = 'playing'; return; }
      if (act.type === 'next') { advance(S, t); return; }
      if (act.type === 'nextShift') {
        if (S.shiftResult && S.shiftResult.won && S.shiftResult.hasNext) beginShift(S, S.shiftIndex + 1, t, true);
        return;
      }
      if (act.type === 'retryShift') {
        beginShift(S, S.shiftIndex, t, true);
        return;
      }
      if (act.type === 'finish') { finishGame(S); return; }
      if (act.type === 'playAgain') { resetCampaign(S); return; }
      if (act.type === 'endless') { startEndless(S, t); return; }
    },

    status(S) {
      if (S.phase === 'gameEnd') return 'won';
      return 'playing';
    },

    progress(S) {
      if (S.phase === 'gameEnd') return 1;
      if (S.mode === 'endless') return Math.min(1, S.served / 10);
      return Math.min(1, S.served / Math.max(1, S.target));
    },

    phase(S) {
      if (S.mode === 'endless') return 'endless';
      return shiftOf(S).id;
    },

    tags(S, act) {
      if (act.type === 'add') return [`vocab:${act.item}`];
      if (act.type === 'extra') return [`modifier:${act.extra}`];
      if (act.type === 'serve') return ['service'];
      if (act.type === 'say') return ['pragmatics'];
      return [];
    },

    env: {
      observe(S) {
        return {
          phase: S.phase,
          mode: S.mode,
          shift: S.mode === 'campaign' ? shiftOf(S).id : 'endless',
          shiftIndex: S.shiftIndex,
          served: S.served,
          target: S.target,
          hearts: S.hearts,
          patience: S.patience,
          patienceMax: S.patienceMax,
          coins: S.coins,
          streak: S.streak,
          customer: S.customer ? {
            name: S.customer.name,
            text: S.customer.text,
            ...(S.hintShown ? { pl: S.customer.pl, lesson: S.customer.lesson } : {}),
          } : null,
          tray: { ...S.tray },
          extras: S.extras.slice(),
          hintShown: S.hintShown,
          dialogue: S.dialogue ? {
            question: S.dialogue.ask.pt,
            ...(S.hintShown ? { questionPl: S.dialogue.ask.pl } : {}),
            options: S.dialogue.ask.options.map((o) => o.pt),
            disabled: S.dialogue.disabled.slice(),
            feedback: S.dialogue.feedback ? S.dialogue.feedback.option.why : null,
          } : null,
          menu: D.MENU.map((m) => ({ id: m.id, pt: m.pt, pl: m.pl, price: m.price, cat: m.cat })),
          extrasMenu: D.EXTRAS.map((e) => ({ id: e.id, pt: e.pt, pl: e.pl })),
        };
      },
      reward(S) {
        return round2((S.result && S.result.kind === 'success' ? S.result.earned / 10 : 0) - S.patience * 0);
      },
      task({ difficulty }) {
        return { difficulty: clamp(difficulty || 1, 1, 3) };
      },
      setup(S, task, t) {
        const difficulty = clamp((task && task.spec && task.spec.difficulty) || (task && task.difficulty) || 1, 1, 3);
        S.mode = 'campaign';
        S.totalServed = 0; S.totalCoins = 0; S.totalMistakes = 0; S.shiftsWon = 0; S.stars = 0;
        S.reviewsAll = []; S.final = null;
        beginShift(S, difficulty - 1, t, false);
        S.phase = 'playing';
        nextCustomer(S, t);
      },
      verify(S) {
        if (S.phase !== 'gameEnd' && S.phase !== 'shiftEnd') return null;
        const won = S.phase === 'gameEnd'
          ? (S.mode === 'campaign' ? S.shiftsWon === CAMPAIGN.length : true)
          : !!(S.shiftResult && S.shiftResult.won);
        return {
          success: won,
          outcome: won ? 'won' : 'lost',
          score: S.mode === 'endless' ? S.endlessScore : (S.shiftResult ? S.shiftResult.served : S.totalServed),
          metrics: {
            served: S.mode === 'endless' ? S.endlessScore : S.totalServed,
            coins: S.mode === 'endless' ? S.coins : S.totalCoins,
            shifts: S.shiftsWon,
          },
        };
      },
      counterfactual(S) {
        const variants = [{ ...S, _rng: (S._rng ^ 0x5bd1e995) >>> 0 }];
        if (S.queue && S.queue.length - S.queueIndex > 1) {
          const queue = S.queue.slice();
          const i = S.queueIndex;
          const j = Math.min(queue.length - 1, i + 1);
          [queue[i], queue[j]] = [queue[j], queue[i]];
          variants.push({ ...S, queue });
        }
        return variants;
      },
    },
  };

  window.GAME_RULES = R;
})();
