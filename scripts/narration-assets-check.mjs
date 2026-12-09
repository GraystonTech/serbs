import assert from 'node:assert/strict';
import { readFileSync, statSync } from 'node:fs';
import { SCENES, GLOSSARY } from '../src/story.js';

const manifest=JSON.parse(readFileSync('dist/audio/manifest.json','utf8'));
const words=[...new Map([...(GLOSSARY||[]),...SCENES.map(scene=>scene.word)].filter(Boolean).map(word=>[word.term,word])).values()];
const normalized=term=>term.normalize('NFKC').replace(/[’‘]/g,"'").trim().toLowerCase();
const expectedClips=SCENES.length*3+SCENES.reduce((sum,scene)=>sum+scene.choices.length,0)+words.length;
assert.equal(manifest.summary.scene,SCENES.length,'Every story passage needs a complete recording.');
assert.equal(manifest.summary.total_clips,expectedClips,'Regenerate all scenes, excerpts, replies, and phrases from the frozen story.');
assert.equal(manifest.clips.length,expectedClips);
assert.equal(manifest.synthetic_voices,true);
assert.equal(manifest.voice_cloning,false);
assert.ok(!Object.hasOwn(manifest.voices,'Graham'),'Graham is a dog, not a human speaker.');
for(const recipe of Object.values(manifest.voices))for(const preset of Object.keys(recipe))assert.match(preset,/^am_/,'Only the selected American male presets are used.');
const urls=new Set(manifest.clips.map(clip=>clip.url));
for(const scene of SCENES){
  const recording=manifest.scenes[scene.narrationKey||scene.id];
  assert.ok(recording,`Missing scene audio: ${scene.id}`);
  for(const kind of ['scene','dialogue','choices'])assert.ok(urls.has(recording[kind]),`${scene.id}: ${kind}`);
  for(const choice of scene.choices)assert.ok(urls.has(recording.replies[choice.id]),`${scene.id}: reply ${choice.id}`);
}
for(const word of words)assert.ok(urls.has(manifest.words[normalized(word.term)]),`Missing phrase: ${word.term}`);
let bytes=0;
for(const clip of manifest.clips){
  assert.match(clip.url,/^\/audio\/[a-z0-9-]+\.mp3$/);
  assert.ok(clip.seconds>=.2&&clip.seconds<=180,`Unexpected duration: ${clip.url}`);
  assert.match(clip.text_sha256,/^[a-f0-9]{64}$/);
  assert.match(clip.fingerprint,/^[a-f0-9]{64}$/);
  assert.equal(statSync('dist'+clip.url).size,clip.bytes,`Missing or incomplete file: ${clip.url}`);
  bytes+=clip.bytes;
}
assert.equal(bytes,manifest.summary.total_bytes);
console.log(`Narration assets verified: ${SCENES.length} passages, ${words.length} phrases, ${expectedClips} complete clips (${(bytes/1e6).toFixed(1)} MB).`);
