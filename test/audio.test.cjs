const assert = require('node:assert/strict');
const { readFileSync } = require('node:fs');
const { join } = require('node:path');
const { test } = require('node:test');
const { runInNewContext } = require('node:vm');

test('browser speech requires a European Portuguese voice', () => {
  const voices = [{ lang: 'pt-BR' }];
  const spoken = [];
  const window = {
    speechSynthesis: {
      getVoices: () => voices,
      cancel() {},
      speak: (utterance) => spoken.push(utterance),
    },
  };
  class Utterance {
    constructor(text) { this.text = text; }
  }
  runInNewContext(readFileSync(join(__dirname, '../game/audio.js'), 'utf8'), {
    window, SpeechSynthesisUtterance: Utterance,
  });

  assert.equal(window.CafeAudio.speak('Bom dia!'), false);
  assert.equal(spoken.length, 0);
  assert.equal(window.CafeAudio.canSpeak(), false);

  const ptPT = { lang: 'pt-PT' };
  voices.push(ptPT);
  assert.equal(window.CafeAudio.canSpeak(), true);
  assert.equal(window.CafeAudio.speak('Bom dia!'), true);
  assert.equal(spoken.length, 1);
  assert.equal(spoken[0].voice, ptPT);
  assert.equal(spoken[0].lang, 'pt-PT');
});
