# American Day recorded narration

American Day plays original English narration from MP3 files served with the site. The browser does not run a text-to-speech model, call a paid voice API, select a device voice, request a microphone, or upload student text. Every voice is an openly available synthetic male preset or a blend of presets. None is a clone or recording of the real people who supplied the cast names.

## What the listener hears

A full scene recording reads its title, scene description, character dialogue, group-chat context where present, and its decision labels with prerequisite hints. Separate recordings support replaying only the character dialogue, the decision options, an individual choice response, or a vocabulary item with its meaning and example sentence. The recordings are in English. The visible Serbian translations remain available for reading.

The final `dist/audio/manifest.json` is authoritative for clip URLs, durations, voices, text fingerprints, build settings, and total asset size. It uses content-derived filenames, so a changed line receives a new recording URL and cannot silently reuse an old cached clip.

## Voice direction

| Role | Kokoro voice recipe |
| --- | --- |
| Narrator | `am_michael` |
| Max | `am_puck` |
| Matt | `am_fenrir` |
| Garrett | 70% `am_michael`, 30% `am_fenrir` |
| Jonny | 65% `am_puck`, 35% `am_fenrir` |
| Graham | A dog: actions described by the narrator; no human speech |

These recipes use the American male presets rated most favorably among the model's male voices in the maintainer's [voice documentation](https://huggingface.co/hexgrad/Kokoro-82M/blob/main/VOICES.md). Voice quality is subjective; the grades describe training-data quality and quantity rather than a listening guarantee. Narration is synthesized at normal speed, with natural punctuation pauses, a brief pause between speakers, and consistent loudness. The player offers 0.85×, 1×, and 1.15× playback while preserving pitch.

## Browser runtime

`src/narration.js` exports:

```js
const narrator = createNarrator({ onState });
await narrator.ready;

// In a real click handler, before scheduling a transition:
await narrator.unlock();

await narrator.playScene(scene); // full scene
await narrator.playScene(scene, { kind: 'dialogue' });
await narrator.playScene(scene, { kind: 'choices' });
await narrator.playReply(scene, choice.id);
await narrator.playWord(word.term);

narrator.pause();
await narrator.resume();
narrator.setRate(0.85);
narrator.stop();
narrator.destroy();
```

The runtime reuses one `Audio` element. Starting a new passage pauses and clears the old one. A monotonically increasing request token cancels stale asynchronous playback after navigation, modal opening, stopping, or another play request. It resolves the effective scene using `scene.narrationKey || scene.id`; every branching passage has its own key and recording.

`onState` receives `{ status, key, kind, message, rate }`. Status is `loading`, `playing`, `paused`, `stopped`, `ended`, `blocked`, `unavailable`, or `error`. A missing recording is reported without substituting a browser voice. Only MP3 URLs under the same site's `/audio/` directory can play through this runtime.

Autoplay is controlled by the application and begins only after the user enables it. The application waits for the scene transition to finish before calling `playScene`. Browser policy can still require a direct Play click, especially after a refresh, on mobile devices, or after browser settings change. `unlock()` calls `play()` synchronously inside the user's click on a short silent recording using the same Audio element; a rejected play operation produces a clear `blocked` state rather than an unhandled promise rejection.

## Rebuilding recordings

The generator reads the final `SCENES`, `CLUB_VARIANTS`, and `GLOSSARY` exports directly from `src/story.js`. Do not generate audio from an earlier draft. It validates cast membership and keys, creates speech segments, concatenates full-scene recordings, compresses them, checks durations, writes the manifest atomically, and then removes obsolete MP3s. Lossless segment caching makes subsequent builds regenerate only changed text or voice settings.

Use a separate Python 3.12 virtual environment. The generation environment used for this build includes:

- `kokoro-onnx==0.6.1`
- `onnxruntime==1.32.0` with `CPUExecutionProvider`
- `soundfile==0.13.1`
- `misaki==0.9.4`
- `spacy==3.8.18` with the official `en_core_web_sm==3.8.0` package
- `espeakng-loader==0.2.4`, `phonemizer==3.6.0`, `num2words`, `regex`, and `addict`
- FFmpeg with the MP3 encoder

Misaki runs with `trf=False` and American English pronunciation, with an eSpeak fallback for unusual words. Installing the minimal non-transformer dependency set avoids downloading GPU, PyTorch, or transformer packages that this CPU workflow does not use.

Download the full-precision model and voice pack from the maintainer's [model-files-v1.1 release](https://github.com/thewh1teagle/kokoro-onnx/releases/tag/model-files-v1.1). Keep them outside this repository. The generator checks their published SHA-256 values before inference:

| File | SHA-256 |
| --- | --- |
| `kokoro-v1.0.onnx` | `beb0d1848dee9a49da392cc3df26958d46cfa35d321edf434f52949153f0df3a` |
| `voices-v1.0.bin` | `bca610b8308e8d99f32e6fe4197e7ec01679264efed0cac9140fe9c29f1fbf7d` |

```sh
python scripts/generate-narration.py \
  --model-dir /absolute/path/to/kokoro-models \
  --cache-dir /absolute/path/to/speech-cache \
  --threads 4
```

Run `--plan-only` to verify the source plan without loading a model. The default includes all choice replies; `--skip-replies` is available for a deliberately smaller rebuild. `--phonemizer espeak` selects the simpler front end explicitly, but the delivered recordings use Misaki. Any change to the front end, speaker blend, source text, or synthesis settings changes the clip fingerprints.

Each delivered clip is mono MP3 at 24 kHz and 96 kbps. Loudness normalization targets −18 LUFS and a −2 dBTP ceiling. No neural model weights, voice-pack weights, virtual environment, or lossless WAV cache are shipped with the website.

## Verification

Run:

```sh
node scripts/narration-check.mjs
node scripts/narration-assets-check.mjs
```

The runtime checks exercise stale-request cancellation before the manifest resolves, rapid navigation, replacement of an actively playing clip, pause/resume position, browser autoplay rejection and recovery, rate limits, variant and glossary lookup, same-origin URL restrictions, the unlock race, and destruction during a pending load. They use mock Audio and fetch implementations and make no voice-service calls.

The asset checks require complete coverage of every scene, dialogue excerpt, choice list, individual response and glossary phrase. They verify the selected male presets, content fingerprints, file sizes and manifest totals. The generator checks that audio is finite, non-empty, and encoded with a plausible duration; fingerprints connect each output to the exact source and voice recipe. These structural and playback checks do not replace listening to the recordings for preferred delivery, pronunciation, or acting style.

## Open-source provenance

- [Kokoro ONNX](https://github.com/thewh1teagle/kokoro-onnx): MIT license.
- [Kokoro-82M model](https://huggingface.co/hexgrad/Kokoro-82M): Apache 2.0 license.
- [Misaki pronunciation engine](https://github.com/hexgrad/misaki): Apache 2.0 license.
- [ONNX Runtime](https://github.com/microsoft/onnxruntime): MIT license.
- [spaCy](https://github.com/explosion/spaCy): MIT license; its English model is a build-time pronunciation dependency.
- [eSpeak NG](https://github.com/espeak-ng/espeak-ng): GPL-3.0-or-later; used only by the local pronunciation toolchain, never distributed as a site runtime.

The original BubVille story supplies all spoken text. Choice consequences use the narrator, and the four human characters retain distinct male performances. Model and software references identify the tools that generated the recordings; they are not endorsements of this project.
