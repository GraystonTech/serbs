# American Day — Wildcat Friday

A branching English-and-culture adventure in **BubVille**, at **Wildcat High School**.

Live: https://amday.graystontechnologies.com/

Max has your back. Matt has a scheme. Garrett has an emergency container of cooked kidney beans. Jonny is a scientist inside the school's acorn mascot costume. Graham is Matt's dog and has no interest in following his owner's plan.

## The experience

- A graph-based story with 36 scenes, 93 choices, separate STEM, football and basketball routes, a second investigation/support/backstage fork, resource tradeoffs, evidence-gated choices and six endings.
- Six full-page practical missions: controlled experiments, football strategy, basketball arcs and expected values, supervised-session planning and balanced plate math, a five-person diner bill, and a source/timeline investigation.
- Seven explorable town locations with inspect, speak and culture activities; Three.js rendering with an illustrated fallback.
- A casebook that keeps evidence, actual mission data, students' observations, drafts and useful language. Exports include the work itself.
- Prerecorded male neural narration for every story passage, dialogue, choice, consequence and phrase; transition-aware autoplay, pause/resume and speed controls.
- English/Serbian support, presenter-managed classroom teams and discussion timer, and local progress that can be rewound or replayed.

The people and their exaggerated personalities are fictional. The dog does not speak. The giant burger is shared. School, sports, food and exercise examples identify their assumptions and sources.

## Develop

Requires a current Node.js runtime with ESM support.

```sh
npm ci
npm run build
npm run check
```

Serve `dist` with a static web server. In ChatGPT Sites' managed environment use `sites-preview start` with the absolute checkout path. Hosting is declared by `.openai/hosting.json`; source and deployments are managed through Sites. **No GitHub Actions workflow is used.**

## Source map

| File | Responsibility |
| --- | --- |
| `src/story.js` | Authored scenes, graph edges, cast, evidence, phrases, sources and endings |
| `src/state.js` | Validated routes, choice/resource rules, save migration, replay and mission results |
| `src/app.js` | Navigation, narration scheduling, classroom tools and event handling |
| `src/views.js` | Story, town, mission library and route views |
| `src/casebook.js` | Evidence, student writing, vocabulary and export |
| `src/missions.js` | Six simulations and practical tasks |
| `src/town.js`, `src/world.js` | Interactive place activities and the 3D/fallback town |
| `src/narration.js` | Single-player prerecorded audio runtime |
| `scripts/generate-narration.py` | Reproducible local Kokoro voice generation |
| `scripts/build.mjs` | Static build and versioned offline cache |

## Verification

Checks exercise graph reachability and all endings, resource constraints, replay, migration and corrupted saves, the six mission models and full activity progression, narration cancellation/playback behavior, and offline audio range handling. Browser review covers interaction and layout separately.

## Privacy and runtime costs

No student accounts, advertising, analytics, paid voice API, or backend database. Nicknames, mission work and casebooks remain in this browser's local storage. Browser storage can be cleared or evicted; export important work. The hosting provider may process ordinary connection information.

Fonts, images, libraries and MP3s are served locally. Audio generation is an offline build task, not a visitor-side API call. No speech model weights or lossless voice cache are shipped.

See `docs/host-guide.md`, `docs/content-sources.md`, `docs/visual-assets.md` and `docs/narration.md` for classroom use and provenance.
