/**
 * Recorded, locally served neural narration. No browser speech synthesis,
 * credentials, remote TTS calls, or microphone access.
 */
const AUDIO_ROOT = '/audio/';
const MANIFEST_URL = `${AUDIO_ROOT}manifest.json`;
// 40 ms of silent mono PCM; only used to unlock the same Audio element after a click.
const UNLOCK_WAV = 'data:audio/wav;base64,UklGRqQCAABXQVZFZm10IBAAAAABAAEAQB8AAIA+AAACABAAZGF0YYACAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAA';
const normalizeTerm = (value) => String(value || '').normalize('NFKC').replace(/[’‘]/g, "'").trim().toLocaleLowerCase('en-US');

/**
 * @param {{onState?: (state: {status: string, key: string|null, kind: string|null, message: string, rate: number}) => void}} options
 */
export function createNarrator({ onState = () => {} } = {}) {
  const audio = new Audio();
  audio.preload = 'metadata';
  audio.playsInline = true;
  audio.preservesPitch = true;
  const abort = new AbortController();
  let manifest = null;
  let disposed = false;
  let request = 0;
  let rate = 1;
  let active = { key: null, kind: null };
  let status = 'stopped';
  let unlocking = false;
  let manifestError = null;
  const listeners = [];
  const state = (next, message = '') => {
    status = next;
    if (!disposed) onState({ status: next, ...active, message, rate });
  };
  const listen = (name, handler) => { audio.addEventListener(name, handler); listeners.push([name, handler]); };
  const ready = fetch(MANIFEST_URL, { cache: 'no-cache', signal: abort.signal })
    .then((response) => {
      if (!response.ok) throw new Error(`Narration manifest unavailable (${response.status}).`);
      return response.json();
    })
    .then((value) => {
      if (disposed) return false;
      if (!value || value.version !== 1 || !value.scenes || !value.words) throw new Error('Narration manifest has an unsupported format.');
      manifest = value;
      return true;
    })
    .catch((error) => {
      if (!disposed && error.name !== 'AbortError') manifestError = error;
      return false;
    });

  listen('playing', () => { if (!unlocking && active.key && !disposed) state('playing'); });
  listen('ended', () => { if (!unlocking && active.key && !disposed) state('ended'); });
  listen('error', () => {
    if (!disposed && !unlocking && active.key && status !== 'stopped') state('error', 'This recording could not load. Please try playing it again.');
  });

  function silence({ clear = true } = {}) {
    audio.pause();
    try { audio.currentTime = 0; } catch { /* An unloaded media element may not expose a seekable timeline yet. */ }
    if (clear) { audio.removeAttribute('src'); audio.load(); }
  }

  function resolveScene(scene, kind) {
    const key = typeof scene === 'string' ? scene : scene?.narrationKey || scene?.id;
    const entry = manifest?.scenes?.[key] || manifest?.variants?.[key];
    return { key, kind, url: entry?.[kind] || null };
  }

  function checkedUrl(value) {
    if (typeof value !== 'string') return null;
    try {
      const url = new URL(value, window.location.origin);
      if (url.origin !== window.location.origin || !url.pathname.startsWith(AUDIO_ROOT) || !/\.mp3$/i.test(url.pathname)) return null;
      return url.href;
    } catch { return null; }
  }

  async function play(resolve) {
    if (disposed) return false;
    const token = ++request;
    unlocking = false;
    silence();
    active = { key: null, kind: null };
    state('loading', 'Loading the recorded voice…');
    if (!manifest) await ready;
    if (disposed || token !== request) return false;
    const clip = resolve();
    active = { key: clip?.key || null, kind: clip?.kind || null };
    const url = checkedUrl(clip?.url);
    if (!manifest || !url) {
      state('unavailable', manifestError ? 'Recorded narration is temporarily unavailable. The story is still ready to read.' : 'This passage does not have a recording yet.');
      return false;
    }
    audio.src = url;
    audio.playbackRate = rate;
    audio.defaultPlaybackRate = rate;
    try {
      await audio.play();
      if (disposed || token !== request) return false;
      state('playing');
      return true;
    } catch (error) {
      if (disposed || token !== request || error.name === 'AbortError') return false;
      if (error.name === 'NotAllowedError') state('blocked', 'Tap Play narration to let this browser start the voice.');
      else state('error', 'The recording could not play. Please try again.');
      return false;
    }
  }

  function playScene(scene, { kind = 'scene' } = {}) {
    const supported = ['scene', 'dialogue', 'choices', 'reply'];
    if (!supported.includes(kind)) return Promise.resolve(false);
    return play(() => resolveScene(scene, kind));
  }

  function playWord(term) {
    return play(() => {
      const key = normalizeTerm(term);
      const entry = manifest?.words?.[key] ?? manifest?.words?.[term];
      return { key, kind: 'word', url: typeof entry === 'string' ? entry : entry?.url };
    });
  }

  function playReply(scene, choiceId) {
    return play(() => {
      const key = typeof scene === 'string' ? scene : scene?.narrationKey || scene?.id;
      const entry = manifest?.scenes?.[key] || manifest?.variants?.[key];
      return { key: `${key}:${choiceId}`, kind: 'reply', url: entry?.replies?.[choiceId] };
    });
  }

  function stop() {
    if (disposed) return;
    request += 1;
    unlocking = false;
    silence();
    active = { key: null, kind: null };
    state('stopped');
  }

  function pause() {
    if (disposed) return;
    if (status === 'loading') { stop(); return; }
    if (!active.key || !['playing', 'paused'].includes(status)) return;
    audio.pause();
    state('paused');
  }

  async function resume() {
    if (disposed || !active.key || !audio.getAttribute('src')) return false;
    const token = request;
    if (status === 'ended') audio.currentTime = 0;
    try {
      await audio.play();
      if (disposed || token !== request) return false;
      state('playing');
      return true;
    } catch (error) {
      if (disposed || token !== request || error.name === 'AbortError') return false;
      state(error.name === 'NotAllowedError' ? 'blocked' : 'error', error.name === 'NotAllowedError' ? 'Tap Play narration to start the voice.' : 'The recording could not resume.');
      return false;
    }
  }

  function setRate(value) {
    const next = Number(value);
    if (!Number.isFinite(next)) return rate;
    rate = Math.min(1.15, Math.max(0.85, next));
    audio.playbackRate = rate;
    audio.defaultPlaybackRate = rate;
    return rate;
  }

  /** Call synchronously inside the user's enable/play click, before a transition. */
  async function unlock() {
    if (disposed) return false;
    if (status === 'playing') return true;
    const token = ++request;
    unlocking = true;
    silence();
    active = { key: null, kind: null };
    audio.src = UNLOCK_WAV;
    audio.volume = 1;
    try {
      // Call play before the first await so transient user activation is retained.
      const activation = audio.play();
      await activation;
      if (disposed || token !== request) return false;
      silence();
      unlocking = false;
      state('stopped');
      return true;
    } catch (error) {
      if (disposed || token !== request || error.name === 'AbortError') return false;
      unlocking = false;
      state('blocked', 'Tap Play narration to let this browser start the voice.');
      return false;
    }
  }

  function destroy() {
    if (disposed) return;
    request += 1;
    disposed = true;
    abort.abort();
    listeners.forEach(([name, handler]) => audio.removeEventListener(name, handler));
    silence();
    manifest = null;
  }

  return { ready, playScene, playWord, playReply, unlock, stop, pause, resume, setRate, destroy };
}
