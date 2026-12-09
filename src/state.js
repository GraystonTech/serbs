import * as Story from './story.js';

export const STORAGE_KEY = 'american-day-v1';
export const MISSION_REWARDS = {
  stem: 'stem-experiment', football: 'football-drive', basketball: 'basketball-analysis',
  weights: 'weights-plan', diner: 'diner-receipt', investigation: 'schedule-proof',
};
const LOCATION_IDS = ['home','school','lab','court','gym','diner','stadium'];
const startId = () => Story.START_SCENE || Story.SCENES[0]?.id || 'arrival';
const record = value => value !== null && typeof value === 'object' && !Array.isArray(value);
const integer = (value, min, max, fallback = min) => Number.isFinite(value) ? Math.max(min, Math.min(max, Math.floor(value))) : fallback;
const text = (value, limit = 2000) => typeof value === 'string' ? value.slice(0, limit) : '';
const strings = (value, limit = 100) => Array.isArray(value) ? [...new Set(value.filter(x => typeof x === 'string').map(x => x.slice(0, 100)))].slice(0, limit) : [];
const copyData = value => {
  try { const serialized = JSON.stringify(value); return serialized.length <= 40000 ? JSON.parse(serialized) : null; } catch { return null; }
};

export function newState() {
  return {
    version: 3, started: false, completed: false, nodeId: startId(), route: [startId()], answers: {},
    player: { name: 'Explorer', avatar: 0, level: 'everyday', mode: 'solo' },
    missions: {}, missionDrafts: {}, townFindings: {}, townDrafts: {}, notes: {}, writing: {}, savedWords: [], discoveries: [], endingsSeen: [],
    settings: { sound: false, serbian: false, autoplay: false, voiceRate: 1 },
    host: { teams: [{ id: 'a', name: 'Acorn Research', score: 0 }, { id: 'b', name: 'Bean Defense', score: 0 }], duration: 90 },
  };
}

export function meetsRequirements(requirements, flags = {}) {
  if (!requirements) return true;
  return (!requirements.all?.length || requirements.all.every(id => flags[id]))
    && (!requirements.any?.length || requirements.any.some(id => flags[id]))
    && (!requirements.none?.length || requirements.none.every(id => !flags[id]));
}

function initialProgress(state) {
  const flags = {}, evidence = new Set(), items = new Set();
  for (const [id, result] of Object.entries(state.missions || {})) {
    if (!MISSION_REWARDS[id] || !record(result) || result.completed !== true) continue;
    flags[`mission_${id}`] = true;
    flags[MISSION_REWARDS[id]] = true;
    evidence.add(MISSION_REWARDS[id]);
  }
  for (const location of LOCATION_IDS) {
    const id = `town-observation-${location}`;
    if (state.townFindings?.[id]) { evidence.add(id); flags[id] = true; }
  }
  const initial = Story.STORY_INFO?.initialResources || { cash: 60, minutes: 180 };
  return { flags, evidence, items, resources: { cash: initial.cash ?? 60, minutes: initial.minutes ?? 180 }, entries: [], visited: [] };
}

function applyChoice(progress, choice) {
  for (const flag of [...(choice.flags || []), ...(choice.flag ? [choice.flag] : [])]) progress.flags[flag] = true;
  for (const id of choice.gain?.evidence || []) { progress.evidence.add(id); progress.flags[id] = true; }
  for (const id of choice.gain?.items || []) { progress.items.add(id); progress.flags[id] = true; }
  for (const key of ['cash', 'minutes']) progress.resources[key] -= Math.max(0, Number(choice.cost?.[key]) || 0);
}

function affordable(choice, resources) {
  return ['cash', 'minutes'].every(key => (Number(choice.cost?.[key]) || 0) <= resources[key]);
}

// Rebuild the visited route from known graph edges. Persisted scores, arbitrary
// flags and jumps into unvisited passages are never trusted.
function walk(state, scenes = Story.SCENES) {
  const byId = new Map(scenes.map(scene => [scene.id, scene]));
  const p = initialProgress(state);
  let expected = startId();
  const route = Array.isArray(state.route) ? state.route : [expected];
  for (const nodeId of route.slice(0, scenes.length + 1)) {
    if (nodeId !== expected || !byId.has(nodeId) || p.visited.includes(nodeId)) break;
    const scene = byId.get(nodeId);
    p.visited.push(nodeId);
    if (scene.ending) break;
    const answer = state.answers?.[nodeId];
    const choice = scene.choices?.find(c => c.id === answer?.choiceId);
    if (!choice || !meetsRequirements(choice.requires, p.flags) || !affordable(choice, p.resources)) break;
    const quiz = Number.isInteger(answer.quiz) && answer.quiz >= 0 && answer.quiz < (scene.challenge?.options?.length || 0) ? answer.quiz : null;
    p.entries.push({ nodeId, scene, choice, answer: { choiceId: choice.id, quiz } });
    applyChoice(p, choice);
    expected = choice.next;
    if (!expected) break;
  }
  return p;
}

export function getProgress(state, scenes = Story.SCENES) {
  const p = walk(state, scenes);
  const missionCount = Object.keys(MISSION_REWARDS).filter(id => state.missions?.[id]?.completed === true).length;
  const xp = p.entries.length * 40 + p.entries.filter(entry => entry.scene.challenge && entry.answer.quiz === entry.scene.challenge.answer).length * 15 + missionCount * 120;
  return { ...p, evidence: [...p.evidence], items: [...p.items], count: p.entries.length, xp, missionCount, endingCount: (state.endingsSeen || []).length,
    stats: { evidence: p.evidence.size, missions: missionCount, choices: p.entries.length } };
}

export function choiceStatus(state, nodeId, choice, scenes = Story.SCENES) {
  const p = getProgress(state, scenes);
  if (nodeId !== p.visited.at(-1) || state.answers?.[nodeId]) return { allowed: false, reason: 'This choice is already part of your route.' };
  if (!meetsRequirements(choice.requires, p.flags)) return { allowed: false, reason: choice.requiresHint || 'Find the matching evidence or finish the linked mission to open this option.' };
  if (!affordable(choice, p.resources)) return { allowed: false, reason: 'Your current time or budget does not cover this option.' };
  return { allowed: true, reason: '' };
}

export function recordChoice(state, nodeId, choiceId, scenes = Story.SCENES) {
  const scene = scenes.find(item => item.id === nodeId), choice = scene?.choices?.find(item => item.id === choiceId);
  if (!choice || !choiceStatus(state, nodeId, choice, scenes).allowed) return false;
  state.answers[nodeId] = { choiceId, quiz: null };
  state.started = true;
  return true;
}

export function recordQuiz(state, nodeId, answer, scenes = Story.SCENES) {
  const scene = scenes.find(item => item.id === nodeId), current = state.answers[nodeId];
  if (!current || current.quiz !== null || !Number.isInteger(answer) || answer < 0 || answer >= (scene?.challenge?.options?.length || 0)) return false;
  current.quiz = answer;
  return true;
}

export function advanceStory(state, scenes = Story.SCENES) {
  const p = getProgress(state, scenes), currentId = p.visited.at(-1), entry = p.entries.find(item => item.nodeId === currentId);
  const next = scenes.find(item => item.id === entry?.choice.next);
  if (!next || p.visited.includes(next.id)) return false;
  state.route = [...p.visited, next.id];
  state.nodeId = next.id;
  state.completed = next.ending === true;
  if (state.completed && !state.endingsSeen.includes(next.endingId || next.id)) state.endingsSeen.push(next.endingId || next.id);
  return true;
}

export function rewindStory(state, nodeId, scenes = Story.SCENES) {
  const route = getProgress(state, scenes).visited;
  const index = route.indexOf(nodeId);
  if (index < 0) return false;
  const keep = new Set(route.slice(0, index));
  state.answers = Object.fromEntries(Object.entries(state.answers).filter(([id]) => keep.has(id)));
  state.route = route.slice(0, index + 1);
  state.nodeId = nodeId;
  state.completed = false;
  return true;
}

export function recordMission(state, result) {
  if (!record(result) || !MISSION_REWARDS[result.id]) return false;
  const previous = state.missions[result.id];
  const score = integer(result.score, 0, 100);
  state.missions[result.id] = { id: result.id, completed: true, score: Math.max(score, previous?.score || 0), evidenceId: MISSION_REWARDS[result.id],
    summary: text(result.summary, 1000), artifact: copyData(result.artifact), completedAt: previous?.completedAt || new Date().toISOString() };
  delete state.missionDrafts[result.id];
  return !previous?.completed;
}

export function recordObservation(state, result) {
  if (!record(result) || !LOCATION_IDS.some(id => result.id === `town-observation-${id}`)) return false;
  const first = !state.townFindings[result.id];
  state.townFindings[result.id] = { id: result.id, summary: text(result.summary, 1000), artifact: copyData(result.artifact) };
  return first;
}

export function normalizeState(raw, scenes = Story.SCENES, glossary = Story.GLOSSARY || []) {
  const state = newState();
  if (!record(raw)) return state;
  state.player = {
    name: text(raw.player?.name, 24).trim() || 'Explorer', avatar: integer(raw.player?.avatar, 0, 5),
    level: raw.player?.level === 'challenge' ? 'challenge' : 'everyday', mode: raw.player?.mode === 'classroom' ? 'classroom' : 'solo',
  };
  state.settings = { sound: raw.settings?.sound === true, serbian: raw.settings?.serbian === true, autoplay: raw.settings?.autoplay === true,
    voiceRate: [0.85, 1, 1.15].includes(raw.settings?.voiceRate) ? raw.settings.voiceRate : 1 };
  if (Array.isArray(raw.host?.teams)) state.host.teams = raw.host.teams.filter(team => record(team) && typeof team.name === 'string').slice(0, 6)
    .map((team, index) => ({ id: String(index), name: team.name.trim().slice(0, 24) || `Team ${index + 1}`, score: integer(team.score, 0, 9999) }));
  state.host.duration = integer(raw.host?.duration, 15, 300, 90);
  const knownWords = new Set([...glossary, ...scenes.map(scene => scene.word)].filter(Boolean).map(word => word.term));
  state.savedWords = strings(raw.savedWords).filter(term => knownWords.has(term));
  // A new graph must never reinterpret the old linear story's choices.
  if (raw.version !== 3) return state;
  for (const id of Object.keys(MISSION_REWARDS)) {
    if (raw.missions?.[id]?.completed === true) recordMission(state, { ...raw.missions[id], id });
    if (record(raw.missionDrafts?.[id])) state.missionDrafts[id] = copyData(raw.missionDrafts[id]);
  }
  for (const id of LOCATION_IDS) {
    if (record(raw.townFindings?.[`town-observation-${id}`])) recordObservation(state, { ...raw.townFindings[`town-observation-${id}`], id: `town-observation-${id}` });
    if (record(raw.townDrafts?.[id])) state.townDrafts[id] = copyData(raw.townDrafts[id]);
  }
  state.route = strings(raw.route, scenes.length);
  state.answers = record(raw.answers) ? raw.answers : {};
  const p = walk(state, scenes);
  state.route = p.visited.length ? p.visited : [startId()];
  state.answers = Object.fromEntries(p.entries.map(entry => [entry.nodeId, entry.answer]));
  state.nodeId = state.route.at(-1);
  state.started = raw.started === true || p.entries.length > 0;
  state.completed = scenes.find(scene => scene.id === state.nodeId)?.ending === true;
  const endingIds = new Set(scenes.filter(scene => scene.ending).map(scene => scene.endingId || scene.id));
  state.endingsSeen = strings(raw.endingsSeen).filter(id => endingIds.has(id));
  if (state.completed) { const current = scenes.find(scene => scene.id === state.nodeId); if (!state.endingsSeen.includes(current.endingId || current.id)) state.endingsSeen.push(current.endingId || current.id); }
  for (const bucket of ['notes', 'writing']) if (record(raw[bucket])) state[bucket] = Object.fromEntries(Object.entries(raw[bucket]).slice(0, 80).filter(([id, value]) => /^[a-zA-Z0-9_-]{1,80}$/.test(id) && typeof value === 'string').map(([id, value]) => [id, value.slice(0, 3000)]));
  state.discoveries = strings(raw.discoveries, 30).filter(id => LOCATION_IDS.includes(id));
  return state;
}
