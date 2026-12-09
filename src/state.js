import { CLUB_VARIANTS, getSceneVariant } from './story.js';

export const STORAGE_KEY = 'american-day-v1';

export const newState = () => ({
  version: 2,
  started: false,
  completed: false,
  scene: 0,
  player: { name: 'Explorer', avatar: 0, level: 'everyday', mode: 'solo' },
  answers: {},
  savedWords: [],
  arcade: { matchBest: 0, hoopsBest: 0, locker: false, budget: false },
  settings: { sound: false, serbian: false, autoplay: false, voiceRate: 1 },
  host: {
    teams: [{ id: 'a', name: 'Day Shift', score: 0 }, { id: 'b', name: 'Night Shift', score: 0 }],
    duration: 60,
  },
});

const isRecord = value => value !== null && typeof value === 'object' && !Array.isArray(value);
const boundedInteger = (value, min, max, fallback = min) =>
  typeof value === 'number' && Number.isFinite(value)
    ? Math.max(min, Math.min(max, Math.floor(value)))
    : fallback;

const validQuizIndex = (value, scene) => Number.isInteger(value)
  && value >= 0
  && value < (scene.challenge?.options?.length || 0);

function normalizedArcade(raw) {
  return {
    matchBest: boundedInteger(raw?.matchBest, 0, 6),
    hoopsBest: boundedInteger(raw?.hoopsBest, 0, 5),
    locker: raw?.locker === true,
    budget: raw?.budget === true,
  };
}

// Reconstruct the path in story order. A later choice is valid only after every
// earlier scene has a valid choice. Derive branch flags from those choices, never
// from a separately persisted flag or score. This also resolves the club's quiz.
function validatedPath(rawAnswers, scenes) {
  const entries = [];
  const flags = {};
  if (!isRecord(rawAnswers)) return { entries, flags };
  for (let index = 0; index < scenes.length; index++) {
    if (!Object.hasOwn(rawAnswers, index)) break;
    const raw = rawAnswers[index];
    if (!isRecord(raw) || typeof raw.choiceId !== 'string') break;
    const scene = getSceneVariant(scenes[index], flags);
    const choice = scene.choices.find(item => item.id === raw.choiceId);
    if (!choice) break;
    const answer = { choiceId: choice.id, quiz: validQuizIndex(raw.quiz, scene) ? raw.quiz : null };
    entries.push({ index, scene, choice, answer });
    if (choice.flag) flags[choice.flag] = true;
  }
  return { entries, flags };
}

export function normalizeState(raw, scenes = [], glossary = []) {
  const next = newState();
  if (!isRecord(raw) || ![1, 2].includes(raw.version)) return next;

  // Edition 2 tells a different story. Keep preferences and arcade records, but
  // never reinterpret choices made in the previous script as new choices.
  const { entries } = validatedPath(raw.version === 2 ? raw.answers : {}, scenes);
  for (const { index, answer } of entries) next.answers[index] = answer;
  const unlocked = Math.max(0, Math.min(entries.length, scenes.length - 1));
  next.started = raw.version === 2 && (raw.started === true || entries.length > 0);
  next.scene = raw.version === 2 ? boundedInteger(raw.scene, 0, unlocked, unlocked) : 0;
  next.completed = raw.version === 2 && raw.completed === true && scenes.length > 0 && entries.length === scenes.length;

  next.player.name = typeof raw.player?.name === 'string'
    ? raw.player.name.trim().slice(0, 24) || 'Explorer'
    : 'Explorer';
  next.player.avatar = boundedInteger(raw.player?.avatar, 0, 5);
  next.player.level = raw.player?.level === 'challenge' ? 'challenge' : 'everyday';
  next.player.mode = raw.player?.mode === 'classroom' ? 'classroom' : 'solo';

  const knownWords = new Set([
    ...glossary.map(word => word.term),
    ...scenes.map(scene => scene.word?.term),
    ...Object.values(CLUB_VARIANTS).map(scene => scene.word?.term),
  ].filter(term => typeof term === 'string'));
  next.savedWords = [...new Set((Array.isArray(raw.savedWords) ? raw.savedWords : [])
    .filter(term => typeof term === 'string' && knownWords.has(term)))];

  next.arcade = normalizedArcade(raw.arcade);
  next.settings = {
    sound: raw.settings?.sound === true,
    serbian: raw.settings?.serbian === true,
    autoplay: raw.settings?.autoplay === true,
    voiceRate: [0.85, 1, 1.15].includes(raw.settings?.voiceRate) ? raw.settings.voiceRate : 1,
  };
  if (Array.isArray(raw.host?.teams)) {
    next.host.teams = raw.host.teams.filter(team => isRecord(team) && typeof team.name === 'string')
      .slice(0, 6)
      .map((team, index) => ({
        id: String(index),
        name: team.name.trim().slice(0, 24) || `Team ${index + 1}`,
        score: boundedInteger(team.score, 0, 9999),
      }));
  }
  next.host.duration = boundedInteger(raw.host?.duration, 15, 300, 60);
  return next;
}

export function getProgress(state, scenes = []) {
  const stats = { confidence: 10, connection: 10, curiosity: 10 };
  const { entries, flags } = validatedPath(state?.answers, scenes);
  let xp = 0;
  for (const { scene, choice, answer } of entries) {
    xp += 60;
    for (const key of Object.keys(stats)) {
      stats[key] = boundedInteger(stats[key] + boundedInteger(choice.effect?.[key], 0, 5) * 3, 0, 100);
    }
    if (scene.challenge && answer.quiz === scene.challenge.answer) xp += 25;
  }
  const arcade = normalizedArcade(state?.arcade);
  xp += arcade.matchBest * 10 + arcade.hoopsBest * 15 + (arcade.locker ? 40 : 0) + (arcade.budget ? 40 : 0);
  return { stats, flags, xp, count: entries.length };
}

export function recordChoice(state, sceneIndex, choiceId, scenes = []) {
  if (!isRecord(state) || !Number.isInteger(sceneIndex) || sceneIndex < 0 || sceneIndex >= scenes.length) return false;
  if (state.answers?.[sceneIndex]) return false;
  const { entries, flags } = validatedPath(state.answers, scenes);
  if (entries.length !== sceneIndex) return false;
  const scene = getSceneVariant(scenes[sceneIndex], flags);
  if (!scene.choices.some(choice => choice.id === choiceId)) return false;
  if (!isRecord(state.answers)) state.answers = {};
  state.answers[sceneIndex] = { choiceId, quiz: null };
  state.started = true;
  state.completed = false;
  return true;
}

export function recordQuiz(state, sceneIndex, answer, scenes = []) {
  if (!isRecord(state) || !Number.isInteger(sceneIndex) || sceneIndex < 0 || sceneIndex >= scenes.length) return false;
  const raw = state.answers?.[sceneIndex];
  if (!isRecord(raw) || raw.quiz !== null) return false;
  const entry = validatedPath(state.answers, scenes).entries[sceneIndex];
  if (!entry || !validQuizIndex(answer, entry.scene)) return false;
  raw.quiz = answer;
  return true;
}
