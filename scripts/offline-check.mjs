import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { runInNewContext } from 'node:vm';

// Exercise the actual generated worker, not a second implementation of it.
// All requests, cache operations and fetch responses below remain in memory.
const worker = readFileSync(fileURLToPath(new URL('../dist/sw.js', import.meta.url)), 'utf8');
const origin = 'https://classroom.example';
const audioPath = '/audio/offline-check.mp3';
const audioBytes = Uint8Array.from({ length: 16 }, (_, index) => index);

function harness({ cached = true, network = null } = {}) {
  const handlers = new Map();
  const cacheEntries = new Map();
  const fetches = [];
  const puts = [];
  if (cached) cacheEntries.set(origin + audioPath, new Response(audioBytes, {
    headers: { 'Content-Type': 'audio/mpeg', 'Content-Length': '16', 'Content-Encoding': 'identity', 'X-Fixture': 'retained' },
  }));
  const key = request => new URL(typeof request === 'string' ? request : request.url, origin).href;
  const cache = {
    async match(request) { return cacheEntries.get(key(request))?.clone(); },
    async put(request, response) {
      puts.push({ url: key(request), status: response.status });
      cacheEntries.set(key(request), response.clone());
    },
    async addAll() {},
  };
  runInNewContext(worker, {
    URL, Request, Response, Headers,
    self: {
      location: { origin },
      addEventListener(name, handler) { handlers.set(name, handler); },
      skipWaiting: async () => {},
      clients: { claim: async () => {} },
    },
    caches: { open: async () => cache, keys: async () => [], delete: async () => true },
    async fetch(request) {
      fetches.push(request);
      if (!network) throw new Error('Offline fixture: network unavailable');
      return network.clone();
    },
  }, { filename: 'dist/sw.js' });
  return {
    fetches, puts, cache,
    async request(range, { url = origin + audioPath, method = 'GET' } = {}) {
      const headers = range === undefined ? {} : { Range: range };
      const request = new Request(url, { method, headers });
      const waits = [];
      let responsePromise;
      handlers.get('fetch')({
        request,
        respondWith(value) { responsePromise = Promise.resolve(value); },
        waitUntil(value) { waits.push(Promise.resolve(value)); },
      });
      const response = responsePromise ? await responsePromise : undefined;
      await Promise.all(waits);
      return response;
    },
  };
}

test('cached MP3 playback returns the complete recording without a network request', async () => {
  const fixture = harness();
  const response = await fixture.request();
  assert.equal(response.status, 200);
  assert.equal(response.headers.get('Content-Type'), 'audio/mpeg');
  assert.equal(response.headers.get('Content-Length'), '16');
  assert.deepEqual(new Uint8Array(await response.arrayBuffer()), audioBytes);
  assert.equal(fixture.fetches.length, 0);
  assert.equal(fixture.puts.length, 0);
});

for (const [range, start, end] of [
  ['bytes=0-4', 0, 4],
  ['bytes=5-9', 5, 9],
  ['bytes=-4', 12, 15],
  ['bytes=12-', 12, 15],
  ['bytes=15-15', 15, 15],
  ['bytes=13-99', 13, 15],
  ['bytes=-99', 0, 15],
]) {
  test(`cached MP3 range ${range} returns exact bytes and playback headers`, async () => {
    const fixture = harness();
    const response = await fixture.request(range);
    assert.equal(response.status, 206);
    assert.equal(response.headers.get('Content-Range'), `bytes ${start}-${end}/16`);
    assert.equal(response.headers.get('Content-Length'), String(end - start + 1));
    assert.equal(response.headers.get('Accept-Ranges'), 'bytes');
    assert.equal(response.headers.get('Content-Type'), 'audio/mpeg');
    assert.equal(response.headers.get('Content-Encoding'), null);
    assert.equal(response.headers.get('X-Fixture'), 'retained');
    assert.deepEqual(new Uint8Array(await response.arrayBuffer()), audioBytes.slice(start, end + 1));
    assert.equal(fixture.fetches.length, 0, 'A valid cached range must work with no network');
    assert.equal(fixture.puts.length, 0, 'A generated range must not replace the complete cache entry');
    const entire = await fixture.request();
    assert.deepEqual(new Uint8Array(await entire.arrayBuffer()), audioBytes, 'Seeking must preserve the full recording');
  });
}

for (const range of ['bytes=16-20', 'bytes=99-', 'bytes=9-4', 'bytes=-0', 'bytes=9007199254740992-']) {
  test(`unsatisfiable cached range ${range} returns 416 with the full length`, async () => {
    const fixture = harness();
    const response = await fixture.request(range);
    assert.equal(response.status, 416);
    assert.equal(response.headers.get('Content-Range'), 'bytes */16');
    assert.equal((await response.arrayBuffer()).byteLength, 0);
    assert.equal(fixture.fetches.length, 0);
    assert.equal(fixture.puts.length, 0);
  });
}

for (const range of [undefined, 'bytes=0-4']) {
  test(`a network 206 response is never cached (${range || 'no request Range header'})`, async () => {
    const partial = new Response(audioBytes.slice(0, 5), {
      status: 206,
      headers: { 'Content-Type': 'audio/mpeg', 'Content-Range': 'bytes 0-4/16', 'Content-Length': '5' },
    });
    const fixture = harness({ cached: false, network: partial });
    const response = await fixture.request(range);
    assert.equal(response.status, 206);
    assert.deepEqual(new Uint8Array(await response.arrayBuffer()), audioBytes.slice(0, 5));
    assert.equal(fixture.fetches.length, 1);
    assert.equal(fixture.puts.length, 0);
    assert.equal(await fixture.cache.match(origin + audioPath), undefined);
  });
}

test('a full network 200 recording is cached, then used on a subsequent request', async () => {
  const fixture = harness({ cached: false, network: new Response(audioBytes, { headers: { 'Content-Type': 'audio/mpeg' } }) });
  const first = await fixture.request();
  assert.equal(first.status, 200);
  assert.equal(fixture.puts.length, 1);
  assert.equal(fixture.puts[0].status, 200);
  const second = await fixture.request();
  assert.deepEqual(new Uint8Array(await second.arrayBuffer()), audioBytes);
  assert.equal(fixture.fetches.length, 1, 'The second request should read the cached full response');
});

test('a 200 response to a range request does not become a complete-file cache entry', async () => {
  const fixture = harness({ cached: false, network: new Response(audioBytes) });
  assert.equal((await fixture.request('bytes=0-4')).status, 200);
  assert.equal(fixture.puts.length, 0);
});

test('the worker leaves foreign origins and non-GET requests to the browser', async () => {
  const fixture = harness();
  assert.equal(await fixture.request(undefined, { url: 'https://other.example/audio/track.mp3' }), undefined);
  assert.equal(await fixture.request(undefined, { method: 'POST' }), undefined);
  assert.equal(fixture.fetches.length, 0);
  assert.equal(fixture.puts.length, 0);
});
