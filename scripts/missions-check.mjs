import assert from 'node:assert/strict';
import { MISSION_INFO, simulateCart, footballGain, advanceDrive, shotTrajectory, expectedPoints, rackTotal, dinerTotal, splitCents, validScheduleProof, mountMission } from '../src/missions.js';

let checks=0;
function check(name,fn){fn();checks++;console.log(`✓ ${name}`);}
check('Six missions expose the story’s exact evidence contracts',()=>{
 assert.deepEqual(Object.keys(MISSION_INFO),['stem','football','basketball','weights','diner','investigation']);
 assert.deepEqual(Object.values(MISSION_INFO).map(v=>v.evidenceId),['stem-experiment','football-drive','basketball-analysis','weights-plan','diner-receipt','schedule-proof']);
});
check('Cart data changes only the modeled input and stops below friction',()=>{
 const low=simulateCart({force:2,mass:2}),high=simulateCart({force:4,mass:2}),heavy=simulateCart({force:4,mass:4});
 assert(high.distance>low.distance);assert(heavy.distance<high.distance);assert.equal(high.mass,low.mass);
 assert.equal(simulateCart({force:1,mass:4,surface:'rough'}).distance,0);
 assert.equal(simulateCart({force:3,mass:2}).distance,2.22);
});
check('Downs reset at the target, fail after four, and never add yards beyond the goal',()=>{
 const drive={position:60,target:70,down:1,firstDowns:0};
 let reset=advanceDrive({...drive,down:4},10);assert.equal(reset.down,1);assert.equal(reset.turnover,false);assert.equal(reset.firstDowns,1);assert.equal(reset.target,80);
 assert.equal(advanceDrive({...drive,down:4},3).turnover,true);
 const td=advanceDrive({position:96,target:100,down:4,firstDowns:2},12);assert.equal(td.position,100);assert.equal(td.gain,4);assert.equal(td.touchdown,true);assert.equal(td.turnover,false);
 assert(footballGain('box','deep','right','left')>footballGain('box','run','right','left'));
});
const arcs={};
check('Both basketball distances have achievable descending scoring arcs inside the UI ranges',()=>{
 for(const distance of [4,6]){for(let angle=30;angle<=75&&!arcs[distance];angle++)for(let speed=5;speed<=11;speed=Math.round((speed+.1)*10)/10){const arc=shotTrajectory(angle,speed,distance);if(arc.hit){arcs[distance]={angle,speed};break;}}assert(arcs[distance],`No valid arc at ${distance} m`);}
 assert.equal(shotTrajectory(30,5,6).hit,false);
});
check('Basketball plan maximizes the stated expectation under the three-outside-attempt constraint',()=>{
 const allowed=Array.from({length:8},(_,two)=>({two,value:expectedPoints(two,10-two)})).sort((a,b)=>b.value-a.value);
 assert.equal(allowed[0].two,7);assert.equal(allowed[0].value,13.4);
});
check('Rack arithmetic includes the bar and distinguishes balance from total weight',()=>{
 assert.deepEqual(rackTotal([5],[5]),{left:5,right:5,total:30,balanced:true});
 assert.equal(rackTotal([10],[]).total,30);assert.equal(rackTotal([10],[]).balanced,false);
 assert.equal(rackTotal([5,2.5],[2.5,5]).total,35);
});
check('Five-person diner receipt rounds tax and tip separately and preserves every cent',()=>{
 const receipt=dinerTotal();assert.deepEqual(receipt,{subtotal:4175,tax:209,tip:752,total:5136});
 const shares=splitCents(receipt.total,5);assert.deepEqual(shares,[1028,1027,1027,1027,1027]);assert.equal(shares.reduce((a,b)=>a+b,0),receipt.total);assert.equal(6000-receipt.total,864);
 for(let total=1;total<1000;total++){const parts=splitCents(total,5);assert.equal(parts.reduce((a,b)=>a+b,0),total);assert(Math.max(...parts)-Math.min(...parts)<=1);}
});
check('Schedule proof rejects dog-only, rumors, extra anchors, wrong times, and wrong order',()=>{
 const timeline=['revision','handouts','dog','compare'],corrections={stem:'18:10',basketball:'18:25',football:'18:40'},anchors=['master','handout','witness'];
 assert.equal(validScheduleProof(anchors,timeline,corrections),true);
 for(const selected of [['dog'],['master','handout','rumor'],[...anchors,'dog']])assert.equal(validScheduleProof(selected,timeline,corrections),false);
 assert.equal(validScheduleProof(anchors,[...timeline].reverse(),corrections),false);assert.equal(validScheduleProof(anchors,timeline,{...corrections,stem:'18:40'}),false);
});

// Minimal event surface deliberately avoids a DOM library. These tests drive the
// actual delegated handlers and persisted snapshots, including incorrect inputs.
class Surface {
 constructor(){this.listeners=new Map();this.innerHTML='';}
 addEventListener(type,fn){this.listeners.set(type,fn);}
 removeEventListener(type,fn){if(this.listeners.get(type)===fn)this.listeners.delete(type);}
 querySelector(){return null;}
 querySelectorAll(){return [];}
 contains(){return true;}
 replaceChildren(){this.innerHTML='';}
 emit(type,target){this.listeners.get(type)?.({target});}
}
globalThis.HTMLElement=Surface;
globalThis.document={getElementById:()=>true,head:{append(){}},createElement:()=>({})};
globalThis.window={matchMedia:()=>({matches:true})};
function harness(id,saved){const surface=new Surface();let snapshot,results=[];const controller=mountMission(id,surface,{context:{saved},onChange:v=>snapshot=v,onComplete:r=>results.push(r)});return {surface,controller,get state(){return snapshot;},results,input(key,value){surface.emit('input',{dataset:{bind:key},type:'text',value:String(value)});},array(key,index,value){surface.emit('input',{dataset:{array:key,index:String(index)},type:'text',value:String(value)});},check(key,value,checked=true){surface.emit('change',{dataset:{check:key},type:'checkbox',value,checked});},click(m,extra={}){const button={dataset:{m,...extra},disabled:false};button.closest=()=>button;surface.emit('click',button);}};}
check('STEM rejects untested conclusions, saves an artifact, resumes, and completes only once',()=>{
 const h=harness('stem');h.click('advance');assert.equal(h.state.stage,0);h.input('prediction','More fan force should move the cart farther.');h.click('advance');h.click('advance');assert.equal(h.state.stage,1);
 h.input('force',4);h.click('trial');h.input('force',5);h.click('trial');h.click('advance');assert.equal(h.state.stage,2);
 const trials=h.state.data.trials;h.input('difference',(trials.at(-1).distance-trials[0].distance).toFixed(2));h.input('farthest','2');h.input('note','The cart moved farther as fan force increased.');h.click('advance');h.click('advance');assert.equal(h.results.length,1);assert.equal(h.results[0].evidenceId,'stem-experiment');
 const resumed=harness('stem',h.state);assert.match(resumed.surface.innerHTML,/Artifact saved/);resumed.controller.dispose();h.controller.dispose();assert.equal(h.surface.listeners.size,0);
});
check('Football is winnable by reading the changing defense and produces a 40-yard scorebook',()=>{
 const h=harness('football');h.click('advance');for(let i=0;i<12&&!h.state.data.drive.touchdown;i++){const defense=['deep','box','press','balanced'][i%4],strong=['middle','left','right','middle'][i%4];h.click('play-type',{play:defense==='deep'?'quick':'deep'});h.input('lane',strong==='left'?'right':'left');h.click('snap');}
 assert(h.state.data.drive.touchdown);h.click('advance');h.input('yards',40);h.input('points',6);h.input('note','I attacked open lanes when the defense crowded forward.');h.click('advance');assert.equal(h.results[0].artifact.plays.reduce((sum,p)=>sum+p.gain,0),40);h.controller.dispose();
});
check('Basketball requires both distances and the constrained plan before completion',()=>{
 const h=harness('basketball');for(const distance of [4,6]){h.input('angle',arcs[distance].angle);h.input('speed',arcs[distance].speed);h.click('shoot');}
 assert.deepEqual(h.state.data.made,[4,6]);h.click('advance');h.input('closeValue',1.4);h.input('longValue',1.2);h.input('twoAttempts',8);h.input('expected',13.6);h.click('advance');assert.equal(h.state.stage,1);h.input('twoAttempts',7);h.input('expected',13.4);h.click('advance');h.input('note','More two point shots fit the evidence but three outside attempts meet the coach request.');h.click('advance');assert.equal(h.results.length,1);h.controller.dispose();
});
check('Weights requires sequence, both balanced builds, and a valid twenty-minute plan',()=>{
 const saved={id:'weights',version:1,stage:0,data:{order:['warm','check','practice','recover','reset']}};const h=harness('weights',saved);h.click('advance');h.click('add-plate',{side:'left',weight:'10'});h.click('verify-rack');assert.equal(h.state.data.builds.length,0);h.click('remove-plate',{side:'left',index:'0'});for(const side of ['left','right'])h.click('add-plate',{side,weight:'5'});h.click('verify-rack');for(const side of ['left','right'])for(const weight of ['5','2.5'])h.click('add-plate',{side,weight});h.click('verify-rack');assert.equal(h.state.stage,2);h.input('practiceMinutes',10);h.input('note','Please check that the demonstration space and setup are ready.');h.click('advance');assert.equal(h.results.length,1);h.controller.dispose();
});
check('Diner rejects a wrong requested drink and wrong sums, then saves five exact payments',()=>{
 const h=harness('diner');h.input('shareCount',5);['lemonade','water','water','juice','shake'].forEach((drink,i)=>h.array('drinks',i,drink));h.click('advance');assert.equal(h.state.stage,0);h.array('drinks',2,'cola');h.click('advance');for(const [key,value]of Object.entries({subtotal:41.75,tax:2.09,tip:7.52,total:51.36}))h.input(key,value);h.click('advance');assert.equal(h.state.stage,2);[10.28,10.27,10.27,10.27,10.27].forEach((v,i)=>h.array('shares',i,v));h.input('orderText','Could we please split these five payments separately?');h.click('advance');assert.equal(h.results[0].artifact.total,5136);assert.equal(h.results[0].artifact.payments.length,5);h.controller.dispose();
});
check('Investigation preserves the fair correction and the authoritative four-event timeline',()=>{
 const h=harness('investigation');for(const [key,value]of Object.entries({stem:'18:10',basketball:'18:25',football:'18:40'}))h.input(key,value);h.check('missing','Jonny');h.check('missing','Garrett');h.click('advance');h.click('move',{list:'timeline',index:'3',direction:'-1',item:'handouts'});h.click('move',{list:'timeline',index:'0',direction:'1',item:'dog'});h.click('move',{list:'timeline',index:'1',direction:'1',item:'dog'});h.click('advance');assert.equal(h.state.stage,2);for(const source of ['master','handout','witness'])h.check('selected',source);h.input('correction','The current board lists Acorn Lab at 6:10, basketball at 6:25, and football at 6:40. Please restore Jonny and Garrett and correct the handouts.');h.click('advance');assert.equal(h.results.length,1);assert.deepEqual(h.results[0].artifact.timeline.map(e=>e.time),['12:20 PM','12:31 PM','4:27 PM','4:42 PM']);h.controller.dispose();
});
console.log(`${checks} mission checks passed.`);

const {TOWN_LOCATIONS,mountTownDetails}=await import('../src/town.js');
check('Town exposes seven useful destinations and all six mission handoffs',()=>{
 assert.deepEqual(TOWN_LOCATIONS.map(p=>p.id),['home','school','lab','court','gym','diner','stadium']);
 assert.deepEqual(TOWN_LOCATIONS.flatMap(p=>p.missions).sort(),Object.keys(MISSION_INFO).sort());
 for(const place of TOWN_LOCATIONS){assert(place.culture.every(f=>f.sourceUrl.startsWith('https://')));assert(place.activityPrompt.length>20);}
});
function townHarness(id,saved,serbian=false){const surface=new Surface();let state,results=[];const controller=mountTownDetails(id,surface,{context:{saved,serbian},onChange:s=>state=s,onEvidence:r=>results.push(r)});return {surface,controller,results,get state(){return state;},input(key,value){surface.emit('input',{dataset:{townBind:key},type:'text',value:String(value)});},note(value){surface.emit('input',{dataset:{townNote:'note'},value});},click(town,extra={}){const button={dataset:{town,...extra}};button.closest=()=>button;surface.emit('click',button);}};}
check('Town does not award observations for merely opening a stop; all models save actual input',()=>{
 for(const id of TOWN_LOCATIONS.map(p=>p.id)){
  const h=townHarness(id);h.click('save');assert.equal(h.results.length,0);
  if(id==='home')for(const item of ['notebook','pencil','water'])h.click('pack',{item});
  if(id==='school'){h.click('document',{document:'blue'});h.click('document',{document:'orange'});h.input('time','18:10');}
  if(id==='lab'){h.input('force',4);h.click('measure');}
  if(id==='court'){h.click('zone',{zone:'inside'});h.click('zone',{zone:'outside'});}
  if(id==='gym'){h.input('left',5);h.input('right',5);}
  if(id==='diner'){h.input('portions',5);h.input('cost','4.80');}
  if(id==='stadium'){h.input('gain',7);h.input('remaining',3);}
  h.click('save');assert.equal(h.results.length,0);h.note('I checked the model and recorded my own observation.');h.click('save');
  assert.equal(h.results.length,1);assert.equal(h.results[0].id,'town-observation-'+id);assert(h.results[0].artifact.modelResult);assert.equal(h.results[0].artifact.kind,'student-observation');
  if(id==='lab')assert.deepEqual(h.results[0].artifact.modelResult,{forceN:4,massKg:2,surface:'smooth',durationSeconds:2,distanceMetres:3.22});
  const resumed=townHarness(id,h.state);assert(resumed.surface.innerHTML.includes(h.state.note));h.controller.dispose();resumed.controller.dispose();assert.equal(h.surface.listeners.size,0);
 }
});
check('Town respects Serbian help and bounds malformed restored model inputs',()=>{
 const english=townHarness('home');assert(!english.surface.innerHTML.includes('sveska'));english.click('lens',{lens:'speak'});assert(!english.surface.innerHTML.includes('lang="sr-Latn"'));english.controller.dispose();
 const bilingual=townHarness('home',null,true);assert(bilingual.surface.innerHTML.includes('sveska'));bilingual.click('lens',{lens:'speak'});assert(bilingual.surface.innerHTML.includes('lang="sr-Latn"'));bilingual.controller.dispose();
 for(const [id,input] of [['lab',{force:'not-a-number',measured:'yes'}],['gym',{left:999,right:{x:1}}],['diner',{portions:-500}],['school',{document:'not-a-document',seen:['blue',{},null]}]]){
  const h=townHarness(id,{id,version:1,input});assert(!h.surface.innerHTML.includes('NaN'));assert(!h.surface.innerHTML.includes('[object Object]'));h.controller.dispose();
 }
});
console.log(`${checks} combined mission and town checks passed.`);
