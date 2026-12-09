import test from 'node:test';
import assert from 'node:assert/strict';
import { existsSync, readdirSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { dirname, join } from 'node:path';
import {
  SCENES, GLOSSARY, CLUB_VARIANTS, CALLBACKS, FACT_SOURCES, getSceneVariant,
} from '../src/story.js';
import {
  newState, normalizeState, getProgress, recordChoice, recordQuiz,
} from '../src/state.js';

const root = dirname(dirname(fileURLToPath(import.meta.url)));
const reload = state => normalizeState(JSON.parse(JSON.stringify(state)), SCENES, GLOSSARY);
const clubIndex = SCENES.findIndex(scene => scene.id === 'clubs');
const branchIndex = SCENES.findIndex(scene => scene.id === 'afterschool');

function playTo(stop, club = 'sports', withQuizzes = false) {
  const state = newState();
  for (let index = 0; index <= stop; index++) {
    const scene = getSceneVariant(SCENES[index], getProgress(state, SCENES).flags);
    const choice = index === clubIndex ? scene.choices.find(item => item.flag === `club_${club}`) : scene.choices[0];
    assert.equal(recordChoice(state, index, choice.id, SCENES), true);
    if (withQuizzes && scene.challenge) assert.equal(recordQuiz(state, index, scene.challenge.answer, SCENES), true);
    state.scene = Math.min(index + 1, SCENES.length - 1);
  }
  return state;
}

test('the narrative graph has complete choices, valid learning checks and reachable callbacks', () => {
  assert.equal(SCENES.length, 12);
  assert.equal(new Set(SCENES.map(scene => scene.id)).size, SCENES.length);
  const ids = new Map(SCENES.map((scene, index) => [scene.id, index]));
  const flags = new Map();
  for (const [index, scene] of SCENES.entries()) {
    assert.equal(scene.choices.length, 3, scene.id);
    assert.equal(new Set(scene.choices.map(choice => choice.id)).size, 3, scene.id);
    for (const choice of scene.choices) {
      if (choice.flag) flags.set(choice.flag, index);
      assert.ok(['confidence', 'connection', 'curiosity'].every(key => Number.isInteger(choice.effect[key]) && choice.effect[key] >= 0));
      assert.ok(Object.values(choice.effect).reduce((sum, value) => sum + value, 0) <= 5);
    }
    assert.match(scene.fact.sourceUrl, /^https:\/\//);
  }
  for (const [club, scene] of Object.entries(CLUB_VARIANTS)) {
    assert.ok(flags.has(`club_${club}`), `No path to ${club}`);
    assert.equal(scene.choices.length, 3);
    for (const [index, choice] of scene.choices.entries()) {
      assert.equal(choice.id, SCENES[branchIndex].choices[index].id);
      assert.deepEqual(choice.effect, SCENES[branchIndex].choices[index].effect);
    }
  }
  for (const scene of [...SCENES, ...Object.values(CLUB_VARIANTS)]) {
    if (!scene.challenge) continue;
    const challenge = scene.challenge;
    assert.ok(challenge.options.length >= 2);
    assert.equal(new Set(challenge.options).size, challenge.options.length);
    assert.ok(Number.isInteger(challenge.answer) && challenge.answer >= 0 && challenge.answer < challenge.options.length);
    assert.ok(challenge.question && challenge.serbian && challenge.explanation);
  }
  for (const [flag, callback] of Object.entries(CALLBACKS)) {
    assert.ok(flags.has(flag), `Callback flag ${flag} cannot be earned`);
    assert.ok(ids.has(callback.sceneId), `Callback target ${callback.sceneId} does not exist`);
    assert.ok(ids.get(callback.sceneId) > flags.get(flag), `Callback ${flag} must follow its choice`);
    assert.ok(callback.reply);
  }
  assert.equal(new Set(GLOSSARY.map(word => word.term)).size, GLOSSARY.length);
  assert.equal(FACT_SOURCES.length, 6);
});

for (const club of ['sports', 'art', 'games']) {
  test(`${club}: all 12 moments and 10 checks retain the correct branch and XP through reloads`, () => {
    let state = newState();
    let checks = 0;
    for (const [index, baseScene] of SCENES.entries()) {
      const flags = getProgress(state, SCENES).flags;
      const scene = getSceneVariant(baseScene, flags);
      if (index === branchIndex) assert.equal(scene.title, CLUB_VARIANTS[club].title);
      const choice = index === clubIndex ? scene.choices.find(item => item.flag === `club_${club}`) : scene.choices[0];
      // The application passes effective scenes to mutations, but base scenes to
      // progress and hydration. Exercise that exact combination here.
      const effectiveScenes = SCENES.map(item => getSceneVariant(item, flags));
      assert.equal(recordChoice(state, index, choice.id, effectiveScenes), true);
      if (scene.challenge) {
        assert.equal(recordQuiz(state, index, scene.challenge.answer, effectiveScenes), true);
        checks++;
      }
      state.scene = Math.min(index + 1, SCENES.length - 1);
      const before = getProgress(state, SCENES);
      const beforeAnswers = structuredClone(state.answers);
      state = reload(state);
      assert.deepEqual(getProgress(state, SCENES), before);
      assert.deepEqual(state.answers, beforeAnswers);
    }
    state.completed = true;
    state = reload(state);
    assert.equal(state.completed, true);
    assert.equal(checks, 10);
    assert.equal(getProgress(state, SCENES).count, 12);
    assert.equal(getProgress(state, SCENES).xp, 970);
    assert.equal(state.answers[branchIndex].quiz, CLUB_VARIANTS[club].challenge.answer);
    assert.deepEqual(Object.keys(getProgress(state, SCENES).flags).filter(flag => flag.startsWith('club_')), [`club_${club}`]);
  });
}

test('each club grades its own question, including a wrong answer that is right in another branch', () => {
  for (const club of ['sports', 'art', 'games']) {
    const state = playTo(branchIndex, club);
    const correct = CLUB_VARIANTS[club].challenge.answer;
    const otherAnswer = (correct + 1) % 3;
    const before = getProgress(state, SCENES).xp;
    assert.equal(recordQuiz(state, branchIndex, otherAnswer, SCENES), true);
    assert.equal(getProgress(state, SCENES).xp, before);
    assert.equal(reload(state).answers[branchIndex].quiz, otherAnswer);
    assert.equal(recordQuiz(state, branchIndex, correct, SCENES), false);
  }
});

test('repeated choices and quiz answers cannot award a second reward', () => {
  const state = newState();
  assert.equal(recordChoice(state, 0, SCENES[0].choices[0].id, SCENES), true);
  assert.equal(recordQuiz(state, 0, SCENES[0].challenge.answer, SCENES), true);
  const before = structuredClone(state);
  const progress = getProgress(state, SCENES);
  for (let attempt = 0; attempt < 5; attempt++) {
    assert.equal(recordChoice(state, 0, SCENES[0].choices[1].id, SCENES), false);
    assert.equal(recordQuiz(state, 0, SCENES[0].challenge.answer, SCENES), false);
  }
  assert.deepEqual(state, before);
  assert.deepEqual(getProgress(state, SCENES), progress);
  assert.equal(progress.xp, 85);
});

test('invalid indices, nonexistent choices and skipped prerequisites cannot advance the story', () => {
  const state = newState();
  for (const index of [-1, 0.5, '0', NaN, Infinity, 12, 999]) {
    assert.equal(recordChoice(state, index, SCENES[0].choices[0].id, SCENES), false);
    assert.equal(recordQuiz(state, index, 0, SCENES), false);
  }
  assert.equal(recordChoice(state, 0, 'invented-choice', SCENES), false);
  assert.equal(recordChoice(state, branchIndex, 'after-try', SCENES), false);
  assert.equal(recordQuiz(state, 0, 0, SCENES), false);
  assert.equal(getProgress(state, SCENES).count, 0);
  assert.equal(recordChoice(state, 0, SCENES[0].choices[0].id, SCENES), true);
  for (const answer of [-1, 0.5, '0', null, undefined, NaN, Infinity, 3]) {
    assert.equal(recordQuiz(state, 0, answer, SCENES), false);
  }
  assert.equal(state.answers[0].quiz, null);
});

test('hydration requires every scene for completion and discards answers beyond a broken path', () => {
  const state = playTo(10, 'games', true);
  state.completed = true;
  state.scene = 11;
  assert.equal(reload(state).completed, false);
  assert.equal(getProgress(reload(state), SCENES).count, 11);
  assert.equal(recordChoice(state, 11, SCENES[11].choices[0].id, SCENES), true);
  state.completed = true;
  assert.equal(reload(state).completed, true);
  delete state.answers[3];
  const restored = reload(state);
  assert.equal(restored.completed, false);
  assert.equal(restored.scene, 3);
  assert.equal(getProgress(restored, SCENES).count, 3);
  assert.equal(restored.answers[branchIndex], undefined);
  assert.equal(getProgress(state, SCENES).count, 3);
  assert.equal(recordQuiz(state, branchIndex, 2, SCENES), false);
});

test('saved phrases survive reload for every branch, with duplicates and unknown words removed', () => {
  const state = newState();
  const branchWords = Object.values(CLUB_VARIANTS).map(scene => scene.word.term);
  state.savedWords = [...branchWords, GLOSSARY[0].term, branchWords[1], 'not a story phrase', null, 42];
  const restored = reload(state);
  assert.deepEqual(new Set(restored.savedWords), new Set([...branchWords, GLOSSARY[0].term]));
  assert.equal(restored.savedWords.filter(term => term === branchWords[1]).length, 1);
});

test('corrupted persisted values produce bounded integer counters and safe defaults', () => {
  const raw = {
    version: 2, started: 'yes', completed: true, scene: Infinity,
    player: { name: '  ' + 'X'.repeat(80), avatar: 3.9, level: 'expert', mode: 'network' },
    answers: { 0: { choiceId: SCENES[0].choices[0].id, quiz: 0.5 }, 99: { choiceId: 'x', quiz: 1 } },
    arcade: { matchBest: 999, hoopsBest: -1, locker: 'true', budget: 1 },
    settings: { sound: 'true', serbian: true },
    host: { teams: [{ name: 'A', score: 999999 }, { name: 'B', score: 7.8 }, { name: 'C', score: '100' }, null], duration: -1 },
  };
  const restored = normalizeState(raw, SCENES, GLOSSARY);
  assert.equal(restored.player.avatar, 3);
  assert.equal(restored.player.name.length, 24);
  assert.equal(restored.player.level, 'everyday');
  assert.equal(restored.player.mode, 'solo');
  assert.equal(restored.answers[0].quiz, null);
  assert.equal(restored.completed, false);
  assert.equal(restored.started, true);
  assert.equal(restored.scene, 1);
  assert.deepEqual(restored.arcade, { matchBest: 6, hoopsBest: 0, locker: false, budget: false });
  assert.deepEqual(restored.host.teams.map(team => team.score), [9999, 7, 0]);
  assert.equal(restored.host.duration, 15);
  assert.deepEqual(restored.settings, { sound: false, serbian: true, autoplay: false, voiceRate: 1 });
  assert.ok(Object.values(getProgress(restored, SCENES).stats).every(value => Number.isInteger(value) && value >= 0 && value <= 100));
  assert.equal(getProgress(restored, SCENES).xp, 120);
  for (const value of [NaN, Infinity, -Infinity, '5', true, [], {}]) {
    const corrupt = { ...newState(), arcade: { matchBest: value, hoopsBest: value }, player: { avatar: value }, host: { duration: value } };
    const clean = normalizeState(corrupt, SCENES, GLOSSARY);
    assert.equal(clean.arcade.matchBest, 0);
    assert.equal(clean.arcade.hoopsBest, 0);
    assert.equal(clean.player.avatar, 0);
    assert.equal(clean.host.duration, 60);
    assert.equal(getProgress(corrupt, SCENES).xp, 0);
  }
});

test('all rewards remain finite and capped at the published arcade limits', () => {
  const state = playTo(11, 'sports', true);
  state.arcade = { matchBest: 1e10, hoopsBest: 1e10, locker: true, budget: true };
  const progress = getProgress(state, SCENES);
  assert.equal(progress.xp, 1185);
  assert.ok(Object.values(progress.stats).every(value => Number.isInteger(value) && value >= 10 && value <= 100));
  assert.deepEqual(reload(state).arcade, { matchBest: 6, hoopsBest: 5, locker: true, budget: true });
});

test('unknown versions reset cleanly and new sessions do not share mutable progress', () => {
  for (const raw of [null, [], 'saved', 42, { version: 9, completed: true }, { version: '1' }]) {
    assert.deepEqual(normalizeState(raw, SCENES, GLOSSARY), newState());
  }
  const first = newState();
  first.host.teams[0].score = 50;
  first.savedWords.push(GLOSSARY[0].term);
  first.arcade.budget = true;
  assert.equal(newState().host.teams[0].score, 0);
  assert.deepEqual(newState().savedWords, []);
  assert.equal(newState().arcade.budget, false);
});

test('the project contains no GitHub Actions workflow files', () => {
  const workflows = join(root, '.github', 'workflows');
  const files = [];
  const walk = path => {
    for (const entry of readdirSync(path, { withFileTypes: true })) {
      const location = join(path, entry.name);
      if (entry.isDirectory()) walk(location);
      else files.push(location);
    }
  };
  if (existsSync(workflows)) walk(workflows);
  assert.deepEqual(files, [], 'This side project must not create GitHub Actions workflows.');
});


test('edition 1 keeps preferences but cannot award choices from the rewritten story', () => {
  const old = playTo(11, 'art', true);
  old.version = 1;
  old.completed = true;
  old.player.name = 'Max';
  old.settings = { sound: true, serbian: true };
  old.arcade.hoopsBest = 3;
  const restored = reload(old);
  assert.equal(restored.version, 2);
  assert.equal(restored.started, false);
  assert.equal(restored.completed, false);
  assert.equal(restored.scene, 0);
  assert.deepEqual(restored.answers, {});
  assert.equal(restored.player.name, 'Max');
  assert.equal(restored.arcade.hoopsBest, 3);
  assert.deepEqual(restored.settings, { sound: true, serbian: true, autoplay: false, voiceRate: 1 });
});

test('autoplay remains opt-in and narration speed persists within supported values', () => {
  const state = newState();
  assert.equal(state.settings.autoplay, false);
  state.settings.autoplay = true;
  for (const rate of [0.85, 1, 1.15]) {
    state.settings.voiceRate = rate;
    assert.equal(reload(state).settings.voiceRate, rate);
    assert.equal(reload(state).settings.autoplay, true);
  }
  for (const invalid of [NaN, Infinity, -1, 99, '0.85', null]) {
    state.settings.voiceRate = invalid;
    assert.equal(reload(state).settings.voiceRate, 1);
  }
  state.settings.autoplay = 'true';
  assert.equal(reload(state).settings.autoplay, false);
});
