# American Day

**One day. Your way.**

American Day is an interactive English and cultural-exchange adventure for Serbian students aged 10–16. Players step into a fictional exchange student's day in Brookfield, meet classmates at Ridgeway High, make choices, practise everyday English, and discover how their decisions shape the story.

The experience has 12 chapters, from breakfast and the school bus to clubs, a diner, a community football evening, and a final reflection. Brookfield, Ridgeway High, the characters, and the events are fictional. The story presents one possible American experience; families, schools, communities, and traditions differ across the United States.

Source repository: [GraystonTech/serbs](https://github.com/GraystonTech/serbs).

## Play alone or host a classroom

| Mode | How it works |
| --- | --- |
| Solo | One learner plays at their own pace on a laptop, tablet, or phone. Progress stays in that browser. |
| Classroom | A host projects one browser, students discuss or vote by raising their hands, and the host selects the class's choice. Team scores are entered manually. |

Classroom mode is designed for a shared screen. It does not provide networked multiplayer, live phone voting, room codes, shared student accounts, or synchronized progress across devices.

The [host guide](docs/host-guide.md) provides a flexible 45–60 minute session plan, teaching suggestions, and a short preflight checklist.

## Inside the experience

- A branching school-day story with recurring characters and callbacks to earlier choices.
- Everyday English and a more discussion-focused challenge mode.
- Optional Serbian Latin-script help alongside the English content.
- An interactive 3D campus with a lightweight visual fallback when WebGL is unavailable.
- English challenges, arcade activities, vocabulary collection, and progress rewards.
- Optional sound and browser-supported pronunciation.
- Classroom controls with team scoring and 30-, 60-, or 90-second discussion timers.
- A printable learner passport/certificate after the day is completed.
- Browser-local saving and an offline cache for supported browsers after a complete successful load.

## Run locally

Requirements: a current Node.js LTS release with npm, and Python 3 for the simple local server.

```sh
npm ci && npm run build
python3 -m http.server 8080 --directory dist
```

Open [http://localhost:8080](http://localhost:8080) in a modern browser. Keep the server terminal open while playing. Do not launch `dist/index.html` directly as a `file://` page: browser modules and the offline service worker require an HTTP origin.

Re-run `npm run build` after editing source files, then refresh the browser.

## Hosting

The frontend is hosted with ChatGPT Sites. This repository does not require or include GitHub Actions workflows. Publishing a new Sites version is separate from committing source to GitHub.

The application is static: it does not require a paid backend, a database, student accounts, API keys, or runtime AI services. Assets, fonts, and application libraries are served with the site.

## Free and open-source foundations

| Tool | Purpose |
| --- | --- |
| Three.js | Interactive 3D school world |
| Motion | Interface animation |
| Lucide | Interface icons |
| canvas-confetti | Celebration effects |
| esbuild | Small static production build |
| Browser APIs | Local progress, optional speech, audio, printing, and offline caching |

Package versions are pinned in `package.json` and `package-lock.json`. Dependency license notices are included with the built assets under `dist/vendor/`.

The four scene illustrations are original generated artwork prepared for this project. Their prompts and provenance are recorded in [visual-assets.md](docs/visual-assets.md).

## Privacy and local progress

Use a nickname or a team name; no real student name, email address, login, or other identifying information is required. Game choices, settings, vocabulary, scores, and the chosen display name are stored locally in the current browser. The app has no application backend that receives these records. The hosting provider may maintain its own ordinary access logs.

Progress is specific to the browser, device, and site address. It does not automatically move between a local copy and the hosted site, different browsers, or different devices. Private browsing, clearing site data, or browser storage restrictions can remove or prevent saves.

Use the in-app reset controls to start over. To remove every local record and downloaded cache for the site, clear its site data in the browser's settings. Resetting one browser does not affect another browser's independent game.

## Offline and browser support

Offline play is a convenience after the entire site has loaded and its service worker has successfully cached the required files in a supported browser. It is not guaranteed on a first visit, after a failed or interrupted load, after clearing site data, or in browsers that block storage or service workers. Open the site while online and verify it offline on the exact classroom laptop and browser before relying on it.

Browser speech voices and pronunciation vary by device; some voices may require a connection. The story remains playable without speech or sound. The 3D world uses WebGL when available and falls back to a lighter campus illustration otherwise. Motion preferences respect the browser's reduced-motion setting.

## Project structure

```text
src/                 Story, interface, state, game, and world modules
dist/                Deployable site and bundled local assets
scripts/             Local build and validation scripts
docs/host-guide.md   Classroom facilitation guide
docs/visual-assets.md Artwork prompts and provenance
.openai/hosting.json ChatGPT Sites deployment configuration
```

## Quick troubleshooting

| Symptom | What to do |
| --- | --- |
| A blank local page | Build first, start the HTTP server, then use `http://localhost:8080`. Check that JavaScript is enabled. |
| No sound | Enable sound in the app after interacting with the page. Check browser and device volume. Speech support is optional. |
| The 3D world is unavailable | Continue using the fallback illustration; the story and learning controls do not depend on WebGL. |
| Progress appears missing | Confirm that the same browser, device, profile, and site address are being used. |
| An older version appears | Refresh while online. If necessary, clear site data and reload; this also removes local progress. |
| Offline loading fails | Reconnect and let the full site load. Use the verified local-server copy if the venue connection is unreliable. |
| A classroom score is different on another laptop | Scores are local to each browser. Use the host's projected browser as the class record. |

