import { animate, stagger } from 'motion';
import confetti from 'canvas-confetti';
import * as Story from './story.js';
import { STORAGE_KEY, newState, normalizeState, getProgress, recordChoice, recordQuiz, advanceStory, rewindStory, recordMission, recordObservation } from './state.js';
import { MISSION_INFO, mountMission } from './missions.js';
import { TOWN_LOCATIONS, mountTownDetails } from './town.js';
import { renderLanding } from './landing.js';
import { createNarrator } from './narration.js';
import { renderStory, renderMissions, renderTown, renderRoute } from './views.js';
import { renderCasebook, exportCasebookText, languageCards } from './casebook.js';
import { $, $$, esc, icon, icons, avatar, pageTop, safeLink } from './ui.js';

const WORDS = [...new Map([...(Story.GLOSSARY||[]),...Story.SCENES.map(scene=>scene.word)].filter(Boolean).map(word=>[word.term,word])).values()];
let state, storageOK = true;
try { state = normalizeState(JSON.parse(localStorage.getItem(STORAGE_KEY))); } catch { state = newState(); }
let page='home', viewId=state.nodeId, world=null, mission=null, townDetails=null, previousFocus=null, audioContext=null;
let caseTab='evidence', writingBrief='claim', wordSearch='', activeMissionId=null, missionReturn='arcade', refreshAfterModal=false;
let toastTimer=null, hostTimer=null, hostRemaining=state.host.duration, hostDeadline=0, projector=false, onboard={...state.player};
let narrationState={status:'stopped',kind:null,key:null,message:''}, narrationTransition=0, renderedViewKey=null, renderSequence=0;
const reduced = () => window.matchMedia('(prefers-reduced-motion: reduce)').matches;
const progress = () => getProgress(state);
const observedPlaces = () => Object.keys(state.townFindings).map(id=>id.replace('town-observation-',''));
const currentScene = () => Story.SCENES.find(scene=>scene.id===viewId) || Story.SCENES[0];

function save() {
  try { localStorage.setItem(STORAGE_KEY,JSON.stringify(state)); }
  catch { if(storageOK)toast('Your work is available this session. This browser could not save it.');storageOK=false; }
}
function toast(message) {
  clearTimeout(toastTimer); const element=$('#toast');element.textContent=message;element.classList.add('show');
  toastTimer=setTimeout(()=>element.classList.remove('show'),4200);
}
function tone(kind='click') {
  if(!state.settings.sound)return;
  try { audioContext??=new(window.AudioContext||window.webkitAudioContext)();audioContext.resume();const now=audioContext.currentTime;
    const notes=kind==='good'?[523.25,659.25,783.99]:kind==='bad'?[220,196]:[440];
    notes.forEach((hz,index)=>{const oscillator=audioContext.createOscillator(),gain=audioContext.createGain();oscillator.type='sine';oscillator.frequency.value=hz;gain.gain.setValueAtTime(0,now+index*.09);gain.gain.linearRampToValueAtTime(.045,now+index*.09+.015);gain.gain.exponentialRampToValueAtTime(.001,now+index*.09+.25);oscillator.connect(gain);gain.connect(audioContext.destination);oscillator.start(now+index*.09);oscillator.stop(now+index*.09+.28);});
  } catch { /* Optional effects do not block the story. */ }
}
function celebrate() { if(!reduced())confetti({particleCount:65,spread:65,origin:{y:.7},colors:['#dbfa70','#ff774e','#a8b8ff'],disableForReducedMotion:true});tone('good'); }

const narrator=createNarrator({onState(next){narrationState=next;updateNarrationUI();if(['error','unavailable','blocked'].includes(next.status))toast(next.message);}});
narrator.setRate(state.settings.voiceRate);
function cancelNarration(){narrationTransition++;narrator.stop();}
function sceneKey(){return page==='story'&&state.started?(currentScene().narrationKey||currentScene().id):null;}
function scheduleNarration(activation=Promise.resolve()) {
  const token=++narrationTransition,key=sceneKey();if(!key||!state.settings.autoplay)return;
  requestAnimationFrame(()=>{
    const transitions=($('#main')?.getAnimations({subtree:true})||[]).filter(animation=>animation.effect?.getComputedTiming().iterations!==Infinity);
    Promise.allSettled([activation,...transitions.map(animation=>animation.finished)]).then(()=>{
      if(token!==narrationTransition||key!==sceneKey()||!state.settings.autoplay||$('.modal'))return;
      narrator.playScene(currentScene());
    });
  });
}
function voiceSettings(context='story') {
  return `<div class="narration-settings"><div class="autoplay-option"><button type="button" class="switch ${state.settings.autoplay?'on':''}" role="switch" aria-checked="${state.settings.autoplay}" data-action="autoplay" aria-label="Autoplay narration"></button><span><strong>Autoplay</strong><small>After each scene transition</small></span></div><label class="voice-speed" for="voice-speed-${context}"><span>Voice speed</span><select id="voice-speed-${context}" data-setting="voice-rate">${[[.85,'0.85× · Slower'],[1,'1× · Natural'],[1.15,'1.15× · Faster']].map(([value,label])=>`<option value="${value}" ${state.settings.voiceRate===value?'selected':''}>${label}</option>`).join('')}</select></label></div>`;
}
function narrationBar() {
  return `<section class="narration-bar" aria-label="Recorded narration"><div class="narration-main"><button class="button narration-play" data-action="narration-play" aria-label="Play narration">${icon('play')}<span>Play narration</span></button><button class="icon-button narration-stop" data-action="narration-stop" aria-label="Stop narration" hidden>${icon('x')}</button><div class="narration-copy"><strong>Hear the scene</strong><span id="narration-status" role="status" aria-live="polite">Natural male voices · headphones welcome</span></div></div>${voiceSettings()}</section>`;
}
function updateNarrationUI() {
  const bar=$('.narration-bar');if(bar)bar.dataset.state=narrationState.status;
  const button=$('[data-action="narration-play"]'),active=narrationState.key===sceneKey()&&narrationState.kind==='scene';
  if(button){const playing=active&&narrationState.status==='playing',paused=active&&narrationState.status==='paused',label=playing?'Pause narration':paused?'Resume narration':'Play narration';button.innerHTML=`${icon(playing?'pause':'play')}<span>${label}</span>`;button.setAttribute('aria-label',label);button.setAttribute('aria-pressed',String(playing));}
  const status=$('#narration-status');if(status)status.textContent=narrationState.message||({playing:'Playing · natural male voice',paused:'Paused · continue when you’re ready',ended:'Finished · replay any time',loading:'Loading the recorded voice…',stopped:'Natural male voices · headphones welcome'})[narrationState.status]||'Ready to play';
  const stop=$('[data-action="narration-stop"]');if(stop)stop.hidden=!['playing','paused','loading'].includes(narrationState.status);
  if(button)icons();
}

function header() {
  const nav=[['home','Your day','sun'],['town','BubVille','map'],['arcade','Missions','flask-conical'],['wordbook','Casebook','file-search']];
  return `<header class="header"><button class="brand" data-action="nav" data-page="home" aria-label="American Day home"><span class="brand-monogram" aria-hidden="true">AM<small>DAY</small></span><span class="brand-name">AMERICAN DAY<small>BUBVILLE. YOUR CALL.</small></span></button><nav class="nav" aria-label="Main navigation">${nav.map(([id,label,symbol])=>`<button class="nav-button ${page===id||(id==='home'&&page==='story')||(id==='arcade'&&page==='mission')?'active':''}" data-action="nav" data-page="${id}" ${page===id?'aria-current="page"':''}>${icon(symbol)}${label}</button>`).join('')}</nav><div class="header-tools"><button class="icon-button" data-action="sound" aria-label="${state.settings.sound?'Turn sound effects off':'Turn sound effects on'}" aria-pressed="${state.settings.sound}" title="Sound effects">${icon(state.settings.sound?'volume-2':'volume-x')}</button><button class="icon-button language-button" data-action="language" aria-label="${state.settings.serbian?'Hide Serbian help':'Show Serbian help'}" aria-pressed="${state.settings.serbian}" title="Serbian help">SR</button><button class="host-button" data-action="host" title="Classroom controls">${icon('monitor')}Host mode</button></div></header>`;
}
function footer() {
  return `<footer class="footer"><div class="footer-brand">${icon('leaf')}WILDCAT HIGH. UNREASONABLE FRIDAY.</div><span>Fictional people. Real things to figure out.</span><button data-action="about">About & sources</button><button data-action="settings">${icon('settings')}Settings</button></footer>`;
}
function missionPage() {
  const info=MISSION_INFO[activeMissionId];
  return `<section class="mission-fullpage">${pageTop(info?.kicker||'FIELD MISSION',info?.title||'Your mission',info?.description||'',`<button class="button light" data-action="leave-mission">${icon('x')}Back to ${missionReturn==='story'?'the story':missionReturn==='town'?'BubVille':'missions'}</button>`)}<div id="mission-root"></div><div id="mission-reward" role="status" aria-live="polite"></div></section>`;
}
function render({scroll=true,gesture=false}={}) {
  const generation=++renderSequence;
  const key=sceneKey(),viewKey=key?`story:${key}`:page==='mission'?`mission:${activeMissionId}`:page;
  const transitioned=renderedViewKey!==viewKey;if(transitioned){cancelNarration();renderedViewKey=viewKey;}
  const activation=transitioned&&key&&state.settings.autoplay&&gesture?narrator.unlock():Promise.resolve();
  world?.dispose();world=null;mission?.dispose();mission=null;
  document.body.classList.toggle('projector-mode',projector);
  const p=progress(),screens={home:()=>renderLanding({state,progress:p,icon,avatar}),story:()=>renderStory({state,progress:p,viewId,narrationBar}),town:()=>renderTown({state,progress:p}),arcade:()=>renderMissions({state,progress:p}),wordbook:()=>renderCasebook({state,progress:p,words:WORDS,tab:caseTab,brief:writingBrief,query:wordSearch}),passport:()=>renderRoute({state,progress:p}),mission:missionPage};
  $('#app').innerHTML=`<div class="shell">${header()}<main id="main" class="${scroll?'view-enter':''}" tabindex="-1">${(screens[page]||screens.home)()}</main>${footer()}</div>`;
  icons();updateNarrationUI();if(scroll)window.scrollTo({top:0,behavior:'instant'});
  if(transitioned&&key&&state.settings.autoplay)scheduleNarration(activation);
  if(!reduced()&&page==='home'&&$('.chapter-card'))animate('.chapter-card',{opacity:[0,1],y:[14,0]},{duration:.4,delay:stagger(.06)});
  if(page==='town')import('./world.js').then(({mountWorld})=>{const element=$('#world');if(!element||page!=='town'||generation!==renderSequence)return;world=mountWorld(element,{onSelect:openLocation,quality:window.innerWidth<700?'low':'high'});world.setVisited?.(observedPlaces());}).catch(()=>{const element=$('#world');if(element&&generation===renderSequence)element.innerHTML='<img src="/assets/hero.webp" alt="Wildcat High campus in BubVille" style="width:100%;height:100%;object-fit:cover">';});
  if(page==='mission')mountActiveMission();
  document.title=`${page==='home'?'Wildcat Friday':page==='story'?currentScene().title:page==='mission'?MISSION_INFO[activeMissionId]?.title:({town:'Explore BubVille',arcade:'Field missions',wordbook:'Your casebook',passport:'Your route'})[page]} — American Day`;
}
function navigate(next) {
  if(!['home','story','town','arcade','wordbook','passport','mission'].includes(next))return;
  closeModal(false,false);if(next==='story'&&!state.started){openOnboarding();return;}
  page=next;if(next==='story')viewId=state.nodeId;render({gesture:true});$('#main')?.focus({preventScroll:true});
}
function openModal(html,{wide=false,onClose=null}={}) {
  cancelNarration();closeModal(false,false);previousFocus=document.activeElement;
  $('#modal-root').innerHTML=`<div class="modal-overlay"><section class="modal ${wide?'wide':''}" role="dialog" aria-modal="true" aria-labelledby="modal-title" tabindex="-1"><button class="modal-close" data-action="close" aria-label="Close dialog">${icon('x')}</button>${html}</section></div>`;
  document.body.style.overflow='hidden';icons();$('.modal').focus();
}
function closeModal(restore=true,refresh=true) {
  townDetails?.dispose();townDetails=null;clearInterval(hostTimer);hostTimer=null;
  $('#modal-root').innerHTML='';document.body.style.overflow='';
  if(refresh&&refreshAfterModal){refreshAfterModal=false;render({scroll:false});}
  if(restore&&previousFocus?.isConnected)previousFocus.focus();previousFocus=null;
}
function openOnboarding() {
  onboard={...state.player};
  openModal(`<div class="eyebrow">${icon('ticket')}WELCOME TO BUBVILLE</div><h2 id="modal-title">You picked quite a Friday.</h2><p class="modal-intro">Wildcat High has a showcase tonight. Jonny is an acorn. Garrett has packed emergency beans. Matt is acting suspicious. Max saved you a place.</p><form id="onboarding-form"><label class="form-label" for="player-name">WHAT SHOULD WE CALL YOU?</label><input id="player-name" class="form-input" maxlength="24" value="${state.player.name==='Explorer'?'':esc(state.player.name)}" placeholder="A nickname works" autocomplete="off"><span class="form-label">PICK YOUR PROFILE</span><div class="avatar-picker">${[0,1,2,3,4,5].map(index=>`<button type="button" class="avatar-choice ${onboard.avatar===index?'selected':''}" data-action="avatar" data-avatar="${index}" aria-label="Avatar ${index+1}" aria-pressed="${onboard.avatar===index}">${avatar(index)}</button>`).join('')}</div><div class="option-row" data-option-group="level">${[['everyday','English with a hand','Serbian help is ready whenever you need it.'],['challenge','Give me the full challenge','More discussion. Defend your decisions.']].map(([id,title,copy])=>`<button type="button" class="option-card ${onboard.level===id?'selected':''}" data-action="level" data-value="${id}" aria-pressed="${onboard.level===id}"><strong>${title}</strong><span>${copy}</span></button>`).join('')}</div><div class="option-row" data-option-group="mode">${[['solo','My own route','Explore and make your own calls.'],['classroom','The whole class','Choose together. Challenge each other’s reasoning.']].map(([id,title,copy])=>`<button type="button" class="option-card ${onboard.mode===id?'selected':''}" data-action="mode" data-value="${id}" aria-pressed="${onboard.mode===id}"><strong>${title}</strong><span>${copy}</span></button>`).join('')}</div>${voiceSettings('onboarding')}<button type="submit" class="button primary full">${icon('play')}Meet Max. Enter BubVille.</button><p class="privacy-note">Your nickname, choices and notes stay in this browser. No account needed.</p></form>`);
}
function openHow() {
  openModal(`<div class="eyebrow">${icon('compass')}YOU’RE IN CHARGE OF THIS VERSION</div><h2 id="modal-title">Follow the interesting problem.</h2><div class="how-steps">${[['git-branch','Choose a route','Help the lab, join the football crew, or head to the court. Later, investigate the paper trail, follow Graham, or work backstage. Your decisions change the ending.'],['flask-conical','Get your hands into it','The six missions ask you to run experiments, make sports decisions, work out a bill, and test evidence. Completing them opens extra story options.'],['file-search','Build your own case','Findings go into your casebook. Write what they show, draft a useful message, and export your work.'],['headphones','Hear the story','Natural male narration includes the dialogue and choices. Autoplay waits for each transition. Pause, replay, or slow it down.'],['map','Explore BubVille','Each stop has details to inspect, an American-culture comparison, and something to discuss or record.'],['rotate-ccw','Try a different version','Your route shows every choice. Rewind any turning point without losing completed missions or notes.']].map(([symbol,title,copy])=>`<div class="how-step"><span class="step-icon">${icon(symbol)}</span><div><strong>${title}</strong><p>${copy}</p></div></div>`).join('')}</div><button class="button primary full" data-action="${state.started?'resume':'start'}">${state.started?'Back to my route':'Let’s get into it'}</button>`);
}
function openMission(id) {
  if(!MISSION_INFO[id])return;
  if(page!=='mission')missionReturn=page==='story'?'story':page==='town'?'town':'arcade';
  closeModal(false,false);activeMissionId=id;page='mission';render({gesture:true});$('#main')?.focus({preventScroll:true});
}
function mountActiveMission() {
  const element=$('#mission-root');if(!element||!MISSION_INFO[activeMissionId])return;
  const id=activeMissionId;
  mission=mountMission(id,element,{sound:tone,context:{saved:state.missionDrafts[id]||null,result:state.missions[id]||null,flags:progress().flags,serbian:state.settings.serbian},
    onChange(draft){if(draft&&typeof draft==='object'){state.missionDrafts[id]=draft;save();}},
    onComplete(result){const first=recordMission(state,result);save();if(first)celebrate();const reward=$('#mission-reward');if(reward){reward.innerHTML=`<div class="mission-reward-bar">${icon('circle-check')}<div><strong>${first?'Evidence added to your casebook.':'Your mission result is saved.'}</strong><p>${esc(result.summary)}</p></div><button class="button primary" data-action="leave-mission">Use what you learned</button><button class="button light" data-action="nav" data-page="wordbook">Open casebook</button></div>`;icons();}toast(first?'Mission complete. New evidence can open story options.':'Result saved. Your best result is kept.');}
  });
}
function openLocation(id) {
  const location=TOWN_LOCATIONS.find(item=>item.id===id);if(!location)return;
  if(!state.discoveries.includes(id)){state.discoveries.push(id);save();}
  world?.setFocus?.(id);world?.setVisited?.(observedPlaces());
  openModal(`<div class="eyebrow">${icon(location.icon||'map-pin')}BUBVILLE FIELDWORK</div><h2 id="modal-title">${esc(location.name)}</h2><div id="town-detail"></div>`,{wide:true});
  refreshAfterModal=true;
  townDetails=mountTownDetails(id,$('#town-detail'),{context:{saved:state.townDrafts[id]||null,serbian:state.settings.serbian},onMission:openMission,
    onChange(draft){state.townDrafts[id]=draft;save();},onEvidence(result){const first=recordObservation(state,result);save();refreshAfterModal=true;toast(first?'Field observation added to your casebook.':'Field observation updated.');}});
}
function openCast(name) {
  const character=Story.CHARACTERS.find(item=>item.name===name);if(!character)return;
  openModal(`<div class="cast-detail"><img src="/assets/cast-${esc(character.id)}.webp" alt="Fictional ${esc(character.name)}${character.id==='graham'?', Matt’s rebellious dog':''}" class="cast-portrait"><div><div class="eyebrow">THE PEOPLE. AND THE DOG.</div><h2 id="modal-title">${esc(character.name)}</h2><h3>${esc(character.role)}</h3><p class="modal-intro">${esc(character.bio)}</p><button class="button primary" data-action="${state.started?'resume':'start'}">${state.started?'Back to the story':'Meet them in the story'}</button></div></div>`,{wide:true});
}
function openSettings() {
  openModal(`<div class="eyebrow">${icon('settings')}SET YOUR PACE</div><h2 id="modal-title">Your kind of Friday.</h2>${voiceSettings('settings')}<div class="settings-row"><div><strong>Sound effects</strong><p>Short sounds for choices and results.</p></div><button class="switch ${state.settings.sound?'on':''}" role="switch" aria-checked="${state.settings.sound}" data-action="sound" aria-label="Sound effects"></button></div><div class="settings-row"><div><strong>Serbian help</strong><p>Translations alongside English when you need them.</p></div><button class="switch ${state.settings.serbian?'on':''}" role="switch" aria-checked="${state.settings.serbian}" data-action="language" aria-label="Serbian language help"></button></div><p class="about-p">Your choices, mission drafts, casebook and preferences save on this device. Another browser starts its own route. Audio is prerecorded and works without a speech-service account.</p><button class="button light" data-action="reset-confirm">Clear this device’s progress</button>`);
}
function openAbout() {
  openModal(`<div class="eyebrow">${icon('leaf')}AN ORIGINAL GRAYSTON EXPERIENCE</div><h2 id="modal-title">Wildcat Friday.</h2><p class="about-p">${esc(Story.STORY_INFO.disclaimer)}</p><p class="about-p">An interactive English and culture experience made for Serbian students. BubVille and Wildcat High are fictional. The acorn mascot, bean emergencies, enormous shared burger, and Matt’s schemes belong to this comedy—not to a claim about every American school.</p><p class="about-p">Original story, simulations and artwork. Built with Three.js, Motion, Lucide, canvas-confetti, and Kokoro neural narration. Synthetic male voices are fictional performances, not voice clones. Graham is a dog; his actions are described by the narrator.</p><p class="about-p">No student accounts, ads, analytics, or paid voice API calls. Work stays in local browser storage. The hosting service may process ordinary connection data.</p><h3 class="about-heading">Follow the facts further</h3><div class="source-list">${(Story.FACT_SOURCES||[]).map(source=>`<a href="${safeLink(source.url)}" target="_blank" rel="noopener noreferrer">${esc(source.title)} · ${esc(source.publisher)}</a>`).join('')}</div><p class="about-p">Simulations simplify reality. Tax, prices, match situations and school documents are labeled fictional learning examples. The weights activity is a supervised fictional planning exercise, not a personalised training programme.</p><p class="about-p"><a href="https://github.com/GraystonTech/serbs" target="_blank" rel="noopener noreferrer">Project source on GitHub</a></p>`,{wide:true});
}

function teamMarkup() { return state.host.teams.map(team=>`<div class="team-row"><strong>${esc(team.name)}</strong><button class="small-button" data-action="team-score" data-id="${esc(team.id)}" data-delta="-10" aria-label="Subtract ten from ${esc(team.name)}">−</button><output>${team.score}</output><button class="small-button" data-action="team-score" data-id="${esc(team.id)}" data-delta="10" aria-label="Add ten to ${esc(team.name)}">+</button></div>`).join(''); }
function formatTime(number) { const value=Math.max(0,Math.ceil(number));return `${Math.floor(value/60)}:${String(value%60).padStart(2,'0')}`; }
function openHost() {
  hostRemaining=state.host.duration;
  openModal(`<div class="eyebrow">${icon('users')}ONE SCREEN. MANY OPINIONS.</div><h2 id="modal-title">Run the room.</h2><p class="modal-intro">Assign a different student to make the call at each turning point. Ask them to explain the tradeoff before the class votes.</p><div class="host-grid"><section class="host-panel"><h3>Discussion timer</h3><output id="timer-face" class="timer-face">${formatTime(hostRemaining)}</output><div class="button-row">${[30,60,90].map(seconds=>`<button class="small-button" data-action="timer-preset" data-seconds="${seconds}">${seconds}s</button>`).join('')}</div><div class="button-row"><button id="timer-toggle" class="button primary" data-action="timer-toggle">${icon('play')}Start</button><button class="button light" data-action="timer-reset">Reset</button></div><p class="host-note">Make a claim. Point to evidence. Invite a challenge.</p></section><section class="host-panel"><h3>Team scoreboard</h3><div id="team-list">${teamMarkup()}</div><form id="team-form"><label class="sr-only" for="team-name">New team name</label><input class="form-input" id="team-name" maxlength="24" placeholder="Add a team"><button class="button light" type="submit">Add team</button></form><p class="host-note">Manual points for reasoning, helpful questions, or teamwork. Voting and scores are managed by the presenter.</p></section></div><div class="settings-row"><div><strong>Class discussion prompts</strong><p>Show the extra conversation brief in each scene.</p></div><button class="switch ${state.player.mode==='classroom'?'on':''}" role="switch" aria-checked="${state.player.mode==='classroom'}" data-action="classroom" aria-label="Classroom prompts"></button></div><div class="settings-row"><div><strong>Projector view</strong><p>Larger story text and choices.</p></div><button class="switch ${projector?'on':''}" role="switch" aria-checked="${projector}" data-action="projector" aria-label="Projector view"></button></div><button class="button light" data-action="fullscreen">${icon('maximize')}Fullscreen</button>`,{wide:true});
}
function timerUpdate() {
  hostRemaining=Math.max(0,(hostDeadline-Date.now())/1000);if($('#timer-face'))$('#timer-face').textContent=formatTime(hostRemaining);
  if(hostRemaining<=0){clearInterval(hostTimer);hostTimer=null;if($('#timer-toggle'))$('#timer-toggle').innerHTML=`${icon('play')}Start`;icons();tone('good');toast('Time to hear the reasoning.');}
}
function showRestart(all=false) {
  openModal(`<div class="eyebrow">${icon('rotate-ccw')}ANOTHER VERSION OF FRIDAY</div><h2 id="modal-title">${all?'Clear this device’s work?':'Start a different route?'}</h2><p class="modal-intro">${all?'This clears your choices, mission results, notes, drafts and settings from this browser. Export your casebook first if you want to keep it.':'Start at Wildcat High again. Your completed missions, casebook, discoveries and endings stay with you.'}</p><div class="button-row"><button class="button light" data-action="close">Keep my route</button><button class="button primary" data-action="reset" data-all="${all}">${all?'Clear this device':'Start another Friday'}</button></div>`);
}
function promptRewind(nodeId) {
  if(!progress().visited.includes(nodeId))return;
  const scene=Story.SCENES.find(item=>item.id===nodeId);
  openModal(`<div class="eyebrow">${icon('git-branch')}CHANGE THE TURNING POINT</div><h2 id="modal-title">Try another move here?</h2><p class="modal-intro">Return to “${esc(scene.title)}” and replace the choices after it. Your notes, completed missions, and discovered endings stay with you.</p><div class="button-row"><button class="button light" data-action="close">Keep this version</button><button class="button primary" data-action="rewind" data-node="${nodeId}">Rewind this choice</button></div>`);
}
function exportWork() {
  const blob=new Blob([exportCasebookText(state,progress())],{type:'text/plain;charset=utf-8'}),url=URL.createObjectURL(blob),link=document.createElement('a');
  link.href=url;link.download='BubVille-Casebook.txt';link.click();setTimeout(()=>URL.revokeObjectURL(url),1000);toast('Your casebook is ready to keep or share.');
}

document.addEventListener('click',async event=>{
  const button=event.target.closest('[data-action]');if(!button||button.disabled)return;
  const action=button.dataset.action;
  if(action==='nav'){navigate(button.dataset.page);return;}
  if(action==='start'){openOnboarding();return;}
  if(action==='resume'){if(!state.started)openOnboarding();else navigate('story');return;}
  if(action==='close'){closeModal();return;}
  if(action==='how'){openHow();return;}
  if(action==='host'){openHost();return;}
  if(action==='about'){openAbout();return;}
  if(action==='cast'){openCast(button.dataset.character);return;}
  if(action==='settings'){openSettings();return;}
  if(action==='sound'||action==='language'){
    const key=action==='sound'?'sound':'serbian';state.settings[key]=!state.settings[key];save();
    if(page!=='mission')render({scroll:false});
    $$(`[data-action="${action}"]`).forEach(element=>{if(element.classList.contains('switch')){element.classList.toggle('on',state.settings[key]);element.setAttribute('aria-checked',String(state.settings[key]));}else{element.setAttribute('aria-pressed',String(state.settings[key]));element.setAttribute('aria-label',action==='sound'?(state.settings.sound?'Turn sound effects off':'Turn sound effects on'):(state.settings.serbian?'Hide Serbian help':'Show Serbian help'));if(action==='sound')element.innerHTML=icon(state.settings.sound?'volume-2':'volume-x');}});icons();
    toast(key==='sound'?(state.settings.sound?'Sound effects on.':'Sound effects off.'):(state.settings.serbian?'Srpska pomoć je uključena.':'Serbian help hidden.'));return;
  }
  if(action==='avatar'){onboard.avatar=Number(button.dataset.avatar);$$('.avatar-choice').forEach(element=>{const selected=Number(element.dataset.avatar)===onboard.avatar;element.classList.toggle('selected',selected);element.setAttribute('aria-pressed',String(selected));});return;}
  if(action==='level'||action==='mode'){onboard[action]=button.dataset.value;$$(`[data-option-group="${action}"] .option-card`).forEach(element=>{const selected=element.dataset.value===onboard[action];element.classList.toggle('selected',selected);element.setAttribute('aria-pressed',String(selected));});return;}
  if(action==='choice'){cancelNarration();if(recordChoice(state,viewId,button.dataset.choice)){tone('good');save();render({scroll:false});$('.reaction')?.scrollIntoView({behavior:'smooth',block:'nearest'});}return;}
  if(action==='quiz'){if(recordQuiz(state,viewId,Number(button.dataset.answer))){save();render({scroll:false});}return;}
  if(action==='next'){if(viewId===state.nodeId&&advanceStory(state)){viewId=state.nodeId;save();render({gesture:true});if(state.completed)celebrate();}return;}
  if(action==='scene'){if(!state.started){openOnboarding();return;}const node=button.dataset.node;if(!progress().visited.includes(node))return;closeModal(false,false);viewId=node;page='story';render({gesture:true});return;}
  if(action==='chapter-preview'){openLocation(button.dataset.location||'school');return;}
  if(action==='location'){openLocation(button.dataset.location);return;}
  if(action==='time'){world?.setPeriod(button.dataset.period);$$('.town-controls button').forEach(element=>element.classList.toggle('active',element===button));return;}
  if(action==='mission'||action==='game'){openMission(button.dataset.mission||button.dataset.game);return;}
  if(action==='leave-mission'){navigate(missionReturn);return;}
  if(action==='case-tab'){caseTab=button.dataset.tab;navigate('wordbook');return;}
  if(action==='writing-brief'){writingBrief=button.dataset.brief;render({scroll:false});return;}
  if(action==='save-word'){const word=button.dataset.word;if(!WORDS.some(item=>item.term===word))return;const exists=state.savedWords.includes(word);state.savedWords=exists?state.savedWords.filter(item=>item!==word):[...state.savedWords,word];save();render({scroll:false});toast(exists?'Phrase removed.':'Phrase saved in your casebook.');return;}
  if(action==='autoplay'){
    state.settings.autoplay=!state.settings.autoplay;save();$$('[data-action="autoplay"]').forEach(element=>{element.classList.toggle('on',state.settings.autoplay);element.setAttribute('aria-checked',String(state.settings.autoplay));});
    if(state.settings.autoplay){const activation=narrator.unlock();if(!$('.modal'))scheduleNarration(activation);toast('Autoplay on. The voice starts after each scene transition.');}else{cancelNarration();toast('Autoplay off.');}return;
  }
  if(action==='narration-play'){narrationTransition++;const active=narrationState.key===sceneKey()&&narrationState.kind==='scene';if(active&&narrationState.status==='playing')narrator.pause();else if(active&&narrationState.status==='paused')narrator.resume();else narrator.playScene(currentScene());return;}
  if(action==='narration-stop'){cancelNarration();return;}
  if(action==='listen-scene'||action==='listen-choices'){narrationTransition++;narrator.playScene(currentScene(),{kind:action==='listen-scene'?'dialogue':'choices'});return;}
  if(action==='listen-reply'){narrationTransition++;narrator.playReply(currentScene(),state.answers[viewId]?.choiceId);return;}
  if(action==='listen-word'){const word=WORDS.find(item=>item.term===button.dataset.word);if(word){narrationTransition++;narrator.playWord(word.term);}return;}
  if(action==='export-casebook'||action==='certificate'){exportWork();return;}
  if(action==='journal'){navigate('passport');return;}
  if(action==='rewind-prompt'){promptRewind(button.dataset.node);return;}
  if(action==='rewind'){if(rewindStory(state,button.dataset.node)){viewId=state.nodeId;save();navigate('story');}return;}
  if(action==='restart'){showRestart(false);return;}
  if(action==='reset-confirm'){showRestart(true);return;}
  if(action==='reset'){
    const all=button.dataset.all==='true',previous=state;state=newState();
    if(!all)for(const key of ['player','settings','savedWords','missions','missionDrafts','townFindings','townDrafts','notes','writing','discoveries','endingsSeen','host'])state[key]=previous[key];
    viewId=state.nodeId;save();navigate('home');if(!all)openOnboarding();else toast('Progress cleared on this device.');return;
  }
  if(action==='team-score'){const team=state.host.teams.find(item=>item.id===button.dataset.id);if(team){team.score=Math.max(0,Math.min(9999,team.score+Number(button.dataset.delta)));save();$('#team-list').innerHTML=teamMarkup();}return;}
  if(action==='timer-preset'||action==='timer-reset'){clearInterval(hostTimer);hostTimer=null;if(action==='timer-preset')state.host.duration=Number(button.dataset.seconds);hostRemaining=state.host.duration;save();$('#timer-face').textContent=formatTime(hostRemaining);$('#timer-toggle').innerHTML=`${icon('play')}Start`;icons();return;}
  if(action==='timer-toggle'){if(hostTimer){clearInterval(hostTimer);hostTimer=null;button.innerHTML=`${icon('play')}Resume`;}else{if(hostRemaining<=0)hostRemaining=state.host.duration;hostDeadline=Date.now()+hostRemaining*1000;hostTimer=setInterval(timerUpdate,200);button.innerHTML=`${icon('pause')}Pause`;}icons();return;}
  if(action==='projector'){projector=!projector;document.body.classList.toggle('projector-mode',projector);button.classList.toggle('on',projector);button.setAttribute('aria-checked',String(projector));return;}
  if(action==='classroom'){state.player.mode=state.player.mode==='classroom'?'solo':'classroom';save();button.classList.toggle('on',state.player.mode==='classroom');button.setAttribute('aria-checked',String(state.player.mode==='classroom'));if(page!=='mission')render({scroll:false});return;}
  if(action==='fullscreen'){try{if(document.fullscreenElement)await document.exitFullscreen();else await document.documentElement.requestFullscreen();}catch{toast('Use your browser’s fullscreen control for the big-screen view.');}return;}
});

document.addEventListener('submit',event=>{
  if(event.target.id==='onboarding-form'){event.preventDefault();state.player={...onboard,name:$('#player-name').value.trim().slice(0,24)||'Explorer'};state.started=true;state.settings.serbian=state.settings.serbian||onboard.level==='everyday';save();navigate('story');tone('good');}
  if(event.target.id==='team-form'){event.preventDefault();if(state.host.teams.length>=6)return;const input=$('#team-name'),name=input.value.trim().slice(0,24);if(!name)return;state.host.teams.push({id:crypto.randomUUID(),name,score:0});save();$('#team-list').innerHTML=teamMarkup();input.value='';}
});
document.addEventListener('input',event=>{
  const target=event.target;
  if(target.dataset.note){state.notes[target.dataset.note]=target.value.slice(0,3000);save();}
  if(target.dataset.writing){state.writing[target.dataset.writing]=target.value.slice(0,3000);save();if($('#draft-count'))$('#draft-count').textContent=`${target.value.trim().split(/\s+/).filter(Boolean).length} words`;}
  if(target.id==='word-search'){wordSearch=target.value;const query=wordSearch.toLocaleLowerCase();$('#word-grid').innerHTML=languageCards(state,WORDS.filter(word=>[word.term,word.meaning,word.serbian].some(value=>String(value).toLocaleLowerCase().includes(query))));icons();}
});
document.addEventListener('change',event=>{if(event.target.matches('[data-setting="voice-rate"]')){const value=Number(event.target.value);if(![.85,1,1.15].includes(value))return;state.settings.voiceRate=value;narrator.setRate(value);save();$$('[data-setting="voice-rate"]').forEach(select=>select.value=String(value));}});
document.addEventListener('keydown',event=>{
  const modal=$('.modal');if(!modal)return;
  if(event.key==='Escape'){event.preventDefault();closeModal();return;}
  if(event.key==='Tab'){const focusable=$$('button:not(:disabled),a[href],input,select,textarea,[tabindex="0"]',modal).filter(element=>element.offsetParent!==null),first=focusable[0],last=focusable.at(-1);if(event.shiftKey&&(document.activeElement===first||document.activeElement===modal)){event.preventDefault();last?.focus();}else if(!event.shiftKey&&document.activeElement===last){event.preventDefault();first?.focus();}}
});
document.addEventListener('click',event=>{if(event.target.classList.contains('modal-overlay'))closeModal();});
document.addEventListener('visibilitychange',()=>{if(document.hidden){narrationTransition++;narrator.pause();}});
window.addEventListener('pagehide',event=>{cancelNarration();world?.dispose();mission?.dispose();closeModal(false,false);if(!event.persisted)narrator.destroy();});
window.addEventListener('pageshow',event=>{if(event.persisted)render({scroll:false});});
render();
if('serviceWorker'in navigator)window.addEventListener('load',()=>navigator.serviceWorker.register('/sw.js').catch(()=>{}));
