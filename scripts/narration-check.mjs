import assert from 'node:assert/strict';
import { createNarrator } from '../src/narration.js';

const manifest = {
  version: 1,
  scenes: {
    morning: { scene: '/audio/morning.mp3', dialogue: '/audio/morning-dialogue.mp3', choices: '/audio/morning-choices.mp3', replies: { hello: '/audio/hello.mp3' } },
    bus: { scene: '/audio/bus.mp3' },
    'club-sport': { scene: '/audio/club-sport.mp3' },
  },
  words: { "what's up?": '/audio/whats-up.mp3', "i'm stuck on...": '/audio/stuck.mp3' },
};
const defer = () => { let resolve, reject; const promise = new Promise((yes, no) => { resolve = yes; reject = no; }); return { promise, resolve, reject }; };
class MockAudio extends EventTarget {
  static instances = [];
  constructor() { super(); this.src = ''; this.currentTime = 0; this.paused = true; this.calls = []; this.playQueue = []; MockAudio.instances.push(this); }
  play() { this.calls.push({ operation: 'play', source: this.src }); this.paused = false; return this.playQueue.length ? this.playQueue.shift() : Promise.resolve(); }
  pause() { this.calls.push({ operation: 'pause', source: this.src }); this.paused = true; }
  load() { this.calls.push({ operation: 'load', source: this.src }); }
  getAttribute(name) { return name === 'src' ? this.src || null : null; }
  removeAttribute(name) { if (name === 'src') this.src = ''; }
}
globalThis.Audio = MockAudio;
globalThis.window = { location: { origin: 'https://american-day.example' } };
let fetchImplementation;
globalThis.fetch = (...args) => fetchImplementation(...args);
const response = (value = manifest) => ({ ok: true, status: 200, json: async () => value });
function setup(customFetch) {
  fetchImplementation = customFetch || (async () => response());
  const states = [];
  const narrator = createNarrator({ onState: (value) => states.push(value) });
  return { narrator, states, audio: MockAudio.instances.at(-1) };
}
let passed = 0;
async function test(name, run) { await run(); passed += 1; console.log(`PASS ${name}`); }

await test('Cancelling before the manifest resolves never starts stale speech', async () => {
  const gate = defer(); const { narrator, audio, states } = setup(() => gate.promise);
  const play = narrator.playScene({ id: 'morning' }); narrator.stop();
  gate.resolve(response()); assert.equal(await play, false);
  assert.equal(audio.calls.filter((call) => call.operation === 'play').length, 0);
  assert.equal(states.at(-1).status, 'stopped'); narrator.destroy();
});

await test('Rapid scene changes play only the newest request, through one Audio element', async () => {
  const gate = defer(); const initialCount = MockAudio.instances.length;
  const { narrator, audio } = setup(() => gate.promise);
  const first = narrator.playScene({ id: 'morning' }); const second = narrator.playScene({ id: 'bus' });
  gate.resolve(response()); assert.equal(await first, false); assert.equal(await second, true);
  assert.equal(MockAudio.instances.length, initialCount + 1);
  assert.deepEqual(audio.calls.filter((call) => call.operation === 'play').map((call) => call.source), ['https://american-day.example/audio/bus.mp3']);
  narrator.destroy();
});

await test('Changing scene stops a playing clip before starting another', async () => {
  const { narrator, audio } = setup(); await narrator.ready;
  await narrator.playScene({ id: 'morning' }); const firstPlay = audio.calls.findIndex((call) => call.operation === 'play');
  await narrator.playScene({ id: 'bus' }); const next = audio.calls.slice(firstPlay + 1);
  assert.ok(next.findIndex((call) => call.operation === 'pause') < next.findIndex((call) => call.operation === 'play'));
  assert.equal(audio.src, 'https://american-day.example/audio/bus.mp3'); narrator.destroy();
});

await test('Pause and resume retain the selected clip and playback position', async () => {
  const { narrator, audio, states } = setup(); await narrator.ready; await narrator.playScene({ id: 'morning' });
  audio.currentTime = 7.25; narrator.pause(); assert.equal(states.at(-1).status, 'paused'); assert.equal(audio.paused, true);
  assert.equal(await narrator.resume(), true); assert.equal(audio.currentTime, 7.25); assert.equal(states.at(-1).status, 'playing');
  narrator.destroy();
});

await test('Autoplay policy rejection is reported and manual replay can recover', async () => {
  const { narrator, audio, states } = setup(); await narrator.ready;
  audio.playQueue.push(Promise.reject(Object.assign(new Error('Gesture required'), { name: 'NotAllowedError' })));
  assert.equal(await narrator.playScene({ id: 'morning' }), false); assert.equal(states.at(-1).status, 'blocked');
  assert.equal(await narrator.resume(), true); assert.equal(states.at(-1).status, 'playing'); narrator.destroy();
});

await test('Rate controls preserve pitch and remain within the supported range', async () => {
  const { narrator, audio } = setup(); assert.equal(narrator.setRate(1.15), 1.15); assert.equal(audio.playbackRate, 1.15);
  assert.equal(narrator.setRate(3), 1.15); assert.equal(narrator.setRate(0.1), 0.85); assert.equal(narrator.setRate(NaN), 0.85);
  assert.equal(audio.preservesPitch, true); narrator.destroy();
});

await test('Variant keys, separate dialogue, replies and normalized words resolve correctly', async () => {
  const { narrator, audio } = setup(); await narrator.ready;
  await narrator.playScene({ id: 'afterschool', narrationKey: 'club-sport' }); assert.ok(audio.src.endsWith('/club-sport.mp3'));
  await narrator.playScene({ id: 'morning' }, { kind: 'dialogue' }); assert.ok(audio.src.endsWith('/morning-dialogue.mp3'));
  await narrator.playReply({ id: 'morning' }, 'hello'); assert.ok(audio.src.endsWith('/hello.mp3'));
  await narrator.playWord('What’s up?'); assert.ok(audio.src.endsWith('/whats-up.mp3'));
  await narrator.playWord('I’m stuck on…'); assert.ok(audio.src.endsWith('/stuck.mp3')); narrator.destroy();
});

await test('Missing or external recordings never fall back to another voice provider', async () => {
  const { narrator, audio, states } = setup(async () => response({ ...manifest, scenes: { morning: { scene: 'https://other.example/voice.mp3' }, broken: { scene: 'http://[' } } }));
  await narrator.ready; assert.equal(await narrator.playScene({ id: 'morning' }), false); assert.equal(states.at(-1).status, 'unavailable');
  assert.equal(await narrator.playScene({ id: 'broken' }), false); assert.equal(states.at(-1).status, 'unavailable');
  assert.equal(audio.calls.filter((call) => call.operation === 'play').length, 0); narrator.destroy();
});

await test('Unlock starts synchronously and cannot erase a subsequent scene request', async () => {
  const { narrator, audio } = setup(); await narrator.ready;
  const gate = defer(); audio.playQueue.push(gate.promise); const unlock = narrator.unlock();
  assert.ok(audio.calls.some((call) => call.operation === 'play' && call.source.startsWith('data:audio/wav')));
  const play = narrator.playScene({ id: 'bus' }); gate.resolve(); await unlock; await play;
  assert.equal(audio.src, 'https://american-day.example/audio/bus.mp3'); assert.equal(audio.paused, false); narrator.destroy();
});

await test('Destroy cancels pending work and prevents future playback', async () => {
  const gate = defer(); const { narrator, audio, states } = setup(() => gate.promise);
  const play = narrator.playScene({ id: 'morning' }); narrator.destroy(); const count = states.length;
  gate.resolve(response()); assert.equal(await play, false); assert.equal(await narrator.playWord('What’s up?'), false);
  assert.equal(states.length, count); assert.equal(audio.calls.filter((call) => call.operation === 'play').length, 0);
});
console.log(`Narration checks passed: ${passed}.`);
