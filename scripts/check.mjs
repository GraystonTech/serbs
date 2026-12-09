import test from 'node:test';
import assert from 'node:assert/strict';
import { existsSync, readdirSync, readFileSync } from 'node:fs';
import * as Story from '../src/story.js';
import { newState, normalizeState, getProgress, recordChoice, recordQuiz, choiceStatus, advanceStory, rewindStory, recordMission, recordObservation, MISSION_REWARDS } from '../src/state.js';

const {SCENES,START_SCENE}=Story;
const byId=new Map(SCENES.map(scene=>[scene.id,scene]));
const clone=value=>JSON.parse(JSON.stringify(value));
const endingNodes=SCENES.filter(scene=>scene.ending);
const allMissions=()=>{const state=newState();for(const id of Object.keys(MISSION_REWARDS))recordMission(state,{id,score:90,summary:`Completed ${id}`,artifact:{result:1}});return state;};
const gateFlags=[...new Set(SCENES.flatMap(scene=>(scene.choices||[]).flatMap(choice=>Object.values(choice.requires||{}).filter(Array.isArray).flat())))].sort();
function semanticRoutes(withMissions=false) {
  const stack=[withMissions?allMissions():newState()],seen=new Set(),endings=new Map();let decisions=0;
  while(stack.length){
    const state=stack.pop(),p=getProgress(state),scene=byId.get(state.nodeId);
    const key=`${scene.id}|${gateFlags.filter(flag=>p.flags[flag]).join(',')}|${p.resources.cash}|${p.resources.minutes}`;
    if(seen.has(key))continue;seen.add(key);
    assert.ok(seen.size<150000,'The route model unexpectedly expanded beyond the validation bound.');
    if(scene.ending){if(!endings.has(scene.id))endings.set(scene.id,state);continue;}
    const choices=scene.choices.filter(choice=>choiceStatus(state,scene.id,choice).allowed);
    assert.ok(choices.length,`Dead end at ${scene.id}: ${key}`);
    for(const choice of choices){const next=clone(state);assert.equal(recordChoice(next,scene.id,choice.id),true);assert.equal(advanceStory(next),true,`${scene.id}/${choice.id} must have a valid next node`);assert.ok(getProgress(next).resources.cash>=0);assert.ok(getProgress(next).resources.minutes>=0);stack.push(next);decisions++;}
  }
  return {seen,endings,decisions};
}
let freeRoutes,missionRoutes;

test('The authored world has unique scenes, the requested cast and six endings',()=>{
  assert.ok(SCENES.length>=30);assert.equal(byId.size,SCENES.length);assert.ok(byId.has(START_SCENE));assert.equal(endingNodes.length,6);
  assert.deepEqual(Story.CHARACTERS.map(character=>character.name),['Max','Matt','Garrett','Jonny','Graham']);
  assert.match(Story.CHARACTERS.find(character=>character.name==='Graham').bio,/dog|terrier/i);
  assert.match(JSON.stringify(Story.STORY_INFO),/BubVille/);assert.match(JSON.stringify(Story.STORY_INFO),/Wildcat High/);
});
test('Every graph edge exists, every scene is reachable, and the authored graph is acyclic',()=>{
  const active=new Set(),done=new Set();
  function visit(id){assert.ok(byId.has(id),`Unknown node ${id}`);assert.ok(!active.has(id),`Cycle at ${id}`);if(done.has(id))return;active.add(id);const scene=byId.get(id);if(!scene.ending){assert.ok(scene.choices?.length>=2);for(const choice of scene.choices)visit(choice.next);}active.delete(id);done.add(id);}
  visit(START_SCENE);assert.equal(done.size,SCENES.length);
});
test('Scene content, bilingual choices and culture sources are complete',()=>{
  const choiceIds=new Set();
  for(const scene of SCENES){assert.ok(scene.title&&scene.description&&scene.serbian,scene.id);assert.ok(scene.character?.line,scene.id);assert.ok(scene.fact?.text&&scene.fact.sourceUrl?.startsWith('https://'),scene.id);
    for(const choice of scene.choices||[]){assert.ok(!choiceIds.has(choice.id),choice.id);choiceIds.add(choice.id);assert.ok(choice.label&&choice.serbian&&choice.reply,choice.id);}
    if(scene.challenge){assert.ok(Number.isInteger(scene.challenge.answer));assert.ok(scene.challenge.options[scene.challenge.answer]);}
  }
  const source=readFileSync('src/story.js','utf8');assert.doesNotMatch(source,/Brookfield|Ridgeway/);
});
test('All reachable story states have an available choice without completing any mission',()=>{
  freeRoutes=semanticRoutes(false);assert.ok(freeRoutes.endings.size>=2);console.log(`Validated ${freeRoutes.seen.size} free-play states / ${freeRoutes.decisions} available decisions / ${freeRoutes.endings.size} endings.`);
});
test('All six endings can be reached with legitimate choices and mission evidence',()=>{
  missionRoutes=semanticRoutes(true);assert.equal(missionRoutes.endings.size,6);console.log(`Validated ${missionRoutes.seen.size} mission-enabled states / ${missionRoutes.decisions} available decisions.`);
});
test('Story choices are immutable until an explicit rewind, and forward jumps are rejected',()=>{
  const state=newState(),scene=byId.get(START_SCENE);assert.equal(advanceStory(state),false);
  assert.equal(recordChoice(state,scene.id,'invented-choice'),false);assert.equal(recordChoice(state,scene.id,scene.choices[0].id),true);
  const before=getProgress(state).xp;assert.equal(recordChoice(state,scene.id,scene.choices[1].id),false);assert.equal(getProgress(state).xp,before);
  assert.equal(recordChoice(state,endingNodes[0].id,'anything'),false);
});
test('Quiz attempts cannot create progress or be farmed',()=>{
  const state=newState();assert.equal(recordQuiz(state,START_SCENE,0),false);
  const completed=[...missionRoutes.endings.values()].find(saved=>getProgress(saved).entries.some(entry=>entry.scene.challenge));
  assert.ok(completed);const copy=clone(completed),entry=getProgress(copy).entries.find(item=>item.scene.challenge);
  assert.equal(recordQuiz(copy,entry.nodeId,99),false);assert.equal(recordQuiz(copy,entry.nodeId,entry.scene.challenge.answer),true);
  const xp=getProgress(copy).xp;assert.equal(recordQuiz(copy,entry.nodeId,0),false);assert.equal(getProgress(copy).xp,xp);
});
test('Rewinding trims future choices and branch evidence while retaining earned mission work',()=>{
  const state=clone([...missionRoutes.endings.values()][0]),p=getProgress(state),target=p.visited[3];
  state.notes.test='Keep my reasoning';const endings=[...state.endingsSeen];assert.equal(rewindStory(state,target),true);
  assert.equal(state.nodeId,target);assert.equal(state.completed,false);assert.equal(state.route.length,4);assert.equal(state.answers[target],undefined);
  assert.equal(getProgress(state).entries.length,3);assert.equal(getProgress(state).missionCount,6);assert.equal(state.notes.test,'Keep my reasoning');assert.deepEqual(state.endingsSeen,endings);
});
test('Mission replay preserves best performance and never duplicates evidence or XP',()=>{
  const state=newState();assert.equal(recordMission(state,{id:'stem',score:85,summary:'First result'}),true);const xp=getProgress(state).xp;
  assert.equal(recordMission(state,{id:'stem',score:20,summary:'Second result'}),false);assert.equal(state.missions.stem.score,85);assert.equal(getProgress(state).xp,xp);
  assert.deepEqual(getProgress(state).evidence,['stem-experiment']);assert.equal(recordMission(state,{id:'unknown',score:99}),false);
});
test('Town observations produce separate findings and never fabricate mission proof',()=>{
  const state=newState();assert.equal(recordObservation(state,{id:'town-observation-school',summary:'I compared the board.'}),true);
  assert.equal(getProgress(state).flags['town-observation-school'],true);assert.equal(getProgress(state).flags['schedule-proof'],undefined);assert.equal(getProgress(state).missionCount,0);
  assert.equal(recordObservation(state,{id:'schedule-proof',summary:'Invalid reward'}),false);
});
test('Every reached ending survives a save and reload with the same route and flags',()=>{
  for(const original of missionRoutes.endings.values()){const restored=normalizeState(clone(original));assert.equal(restored.nodeId,original.nodeId);assert.equal(restored.completed,true);assert.deepEqual(restored.route,original.route);assert.deepEqual(getProgress(restored).flags,getProgress(original).flags);assert.deepEqual(getProgress(restored).resources,getProgress(original).resources);}
});
test('Old linear saves migrate preferences, never reinterpret old answers as new branches',()=>{
  const state=normalizeState({version:2,started:true,completed:true,scene:11,answers:{0:{choiceId:'morning-plan'}},player:{name:'Mila'},settings:{autoplay:true,voiceRate:.85,serbian:true}});
  assert.equal(state.version,3);assert.equal(state.started,false);assert.equal(state.completed,false);assert.equal(state.player.name,'Mila');assert.equal(state.settings.autoplay,true);assert.equal(state.settings.voiceRate,.85);assert.deepEqual(state.answers,{});assert.deepEqual(state.route,[START_SCENE]);
});
test('Corrupt saves cannot jump to an ending, preserve invented flags, or inject huge results',()=>{
  const state=normalizeState({version:3,started:true,completed:true,nodeId:endingNodes[0].id,route:[START_SCENE,endingNodes[0].id],answers:{[START_SCENE]:{choiceId:'made-up'}},flags:{'schedule-proof':true},missions:{fake:{completed:true,score:1e9}},player:{avatar:999,name:'a'.repeat(100)},settings:{voiceRate:20}});
  assert.equal(state.completed,false);assert.equal(state.nodeId,START_SCENE);assert.equal(getProgress(state).flags['schedule-proof'],undefined);assert.equal(getProgress(state).missionCount,0);assert.equal(state.player.name.length,24);assert.equal(state.player.avatar,5);assert.equal(state.settings.voiceRate,1);
});
test('Casebook notes, writing and bounded mission drafts survive reload',()=>{
  const state=newState();state.notes['orange-handout']='Times differ. Motive is still a question.';state.writing.boundary='Put Jonny back in the credits.';state.missionDrafts.stem={id:'stem',version:1,stage:1,data:{trials:[{force:3}]}};
  const restored=normalizeState(clone(state));assert.deepEqual(restored.notes,state.notes);assert.deepEqual(restored.writing,state.writing);assert.deepEqual(restored.missionDrafts,state.missionDrafts);
});
test('No GitHub Actions workflow has been added',()=>{
  const directory='.github/workflows';assert.ok(!existsSync(directory)||readdirSync(directory).length===0);
});
