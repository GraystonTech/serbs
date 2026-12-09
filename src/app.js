import { animate, stagger } from 'motion';
import confetti from 'canvas-confetti';
import { createIcons, Sun, Sunrise, Play, CirclePlay, Map as MapIcon, BookOpen, Gamepad2, Compass, Volume2, VolumeX, Monitor, Globe, X, School, House, Home, Utensils, Flag, Lock, Check, Sparkles, Users, Heart, Lightbulb, Star, Trophy, Bookmark, Backpack, Clock, Medal, Headphones, Menu, RotateCcw, Download, Coffee, Ticket, Search, Settings, Maximize, Printer, Plus, Minus, Languages, ChevronDown, Footprints, Music, Moon, MessageCircle, ShieldCheck, CircleHelp, CircleCheck, Circle, BookMarked, Pause, GraduationCap, TreePine, Hash, Hand, Smile, Leaf, Palette, Zap, Target, Volleyball, NotebookPen, Bus, MapPin, Plane, Brain, Puzzle, Clapperboard } from 'lucide';
import { SCENES, GLOSSARY, ACHIEVEMENTS, FACT_SOURCES, STORY_INFO, CALLBACKS, CLUB_VARIANTS, CHARACTERS, getEnding, getSceneVariant } from './story.js';
import { STORAGE_KEY, newState, normalizeState, getProgress, recordChoice, recordQuiz } from './state.js';
import { mountGame } from './games.js';
import { renderLanding } from './landing.js';
import { createNarrator } from './narration.js';

const iconSet={Sun,Sunrise,Play,CirclePlay,Map:MapIcon,BookOpen,Gamepad2,Compass,Volume2,VolumeX,Monitor,Globe,X,School,House,Home,Utensils,Flag,Lock,Check,Sparkles,Users,Heart,Lightbulb,Star,Trophy,Bookmark,Backpack,Clock,Medal,Headphones,Menu,RotateCcw,Download,Coffee,Ticket,Search,Settings,Maximize,Printer,Plus,Minus,Languages,ChevronDown,Footprints,Music,Moon,MessageCircle,ShieldCheck,CircleHelp,CircleCheck,Circle,BookMarked,Pause,GraduationCap,TreePine,Hash,Hand,Smile,Leaf,Palette,Zap,Target,Volleyball,NotebookPen,Bus,MapPin,Plane,Brain,Puzzle,Clapperboard};
const $=(s,root=document)=>root.querySelector(s);
const $$=(s,root=document)=>[...root.querySelectorAll(s)];
const esc=v=>String(v??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const icon=(name,extra='')=>`<i data-lucide="${name}" class="icon ${extra}" aria-hidden="true"></i>`;
let state;
let storageOK=true;
try{state=normalizeState(JSON.parse(localStorage.getItem(STORAGE_KEY)),SCENES,GLOSSARY);}catch{state=newState();}
let page='home',world=null,game=null,modalCleanup=null,previousFocus=null,wordFilter='all',wordSearch='',toastTimer=null,hostTimer=null,hostRemaining=state.host.duration,hostDeadline=0,projector=false;
let onboard={...state.player},audioContext=null;
const reduced=()=>window.matchMedia('(prefers-reduced-motion: reduce)').matches;
const progress=()=>getProgress(state,SCENES);
const effectiveScene=i=>getSceneVariant(SCENES[i],progress().flags);
const sceneIcons={morning:'sunrise',breakfast:'coffee',bus:'bus',arrival:'school',classroom:'book-open',class:'book-open',cafeteria:'utensils',clubs:'users',afterschool:'palette',diner:'coffee',stadium:'flag',football:'flag',holidays:'sparkles',reflection:'moon'};
const artFor=s=>['home','night'].includes(s.image)?'/assets/scene-bedroom.webp':s.image==='breakfast'?'/assets/scene-kitchen.webp':['campus','bus'].includes(s.image)?'/assets/hero.webp':['stadium','holidays','diner'].includes(s.image)?'/assets/scene-evening.webp':'/assets/scene-school.webp';
const characterIndex={Max:0,Matt:1,Garrett:2,Jonny:3,Graham:4};
const WORDS=[...new Map([...GLOSSARY,...SCENES.map(s=>s.word),...Object.values(CLUB_VARIANTS).map(s=>s.word)].map(w=>[w.term,w])).values()];
function icons(){createIcons({icons:iconSet,attrs:{class:'icon','stroke-width':1.8}});}
function save(){try{localStorage.setItem(STORAGE_KEY,JSON.stringify(state));}catch{if(storageOK)toast('Progress is available this session. This browser could not save it.');storageOK=false;}}
function toast(message){clearTimeout(toastTimer);const el=$('#toast');el.textContent=message;el.classList.add('show');toastTimer=setTimeout(()=>el.classList.remove('show'),3600);}
function tone(kind='click'){
 if(!state.settings.sound)return;
 try{audioContext??=new(window.AudioContext||window.webkitAudioContext)();audioContext.resume();const now=audioContext.currentTime;const notes=kind==='good'?[523.25,659.25,783.99]:kind==='bad'?[220,196]:[440];notes.forEach((hz,i)=>{const o=audioContext.createOscillator(),g=audioContext.createGain();o.type='sine';o.frequency.value=hz;g.gain.setValueAtTime(0,now+i*.09);g.gain.linearRampToValueAtTime(.07,now+i*.09+.015);g.gain.exponentialRampToValueAtTime(.001,now+i*.09+.25);o.connect(g);g.connect(audioContext.destination);o.start(now+i*.09);o.stop(now+i*.09+.28);});}catch{}
}
function celebrate(){if(!reduced())confetti({particleCount:95,spread:75,origin:{y:.68},colors:['#dbfa70','#ff774e','#a8b8ff','#f1f1e8'],disableForReducedMotion:true});tone('good');}
let narrationState = {status:'stopped',kind:null,key:null,message:''};
let narrationTransition = 0;
let renderedViewKey = null;
const narrator = createNarrator({onState(next) {
 narrationState = next;
 updateNarrationUI();
 if (['error','unavailable','blocked'].includes(next.status)) toast(next.message);
}});
narrator.setRate(state.settings.voiceRate);

function cancelNarration() {
 narrationTransition += 1;
 narrator.stop();
}
function sceneKey() {
 if(page!=='story'||!state.started)return null;
 const scene=effectiveScene(state.scene);
 return scene.narrationKey||scene.id;
}
function scheduleNarration(activation=Promise.resolve()) {
 const token=++narrationTransition;
 const key=sceneKey();
 if(!key||!state.settings.autoplay)return;
 // Read layout only after the new page is painted. Each finite transition must
 // finish before speech starts; a new scene or a modal invalidates this request.
 requestAnimationFrame(()=>{
  const animations=($('#main')?.getAnimations({subtree:true})||[])
   .filter(animation=>animation.effect?.getComputedTiming().iterations!==Infinity);
  Promise.allSettled([activation,...animations.map(animation=>animation.finished)])
   .then(()=>{
    if(token!==narrationTransition||key!==sceneKey()||!state.settings.autoplay||$('.modal'))return;
    narrator.playScene(effectiveScene(state.scene));
   });
 });
}
function voiceSettings(context='story') {
 return `<div class="narration-settings"><div class="autoplay-option"><button type="button" class="switch ${state.settings.autoplay?'on':''}" role="switch" aria-checked="${state.settings.autoplay}" data-action="autoplay" aria-label="Autoplay narration"></button><span><strong>Autoplay</strong><small>After each scene transition</small></span></div><label class="voice-speed" for="voice-speed-${context}"><span>Voice speed</span><select id="voice-speed-${context}" data-setting="voice-rate">${[[.85,'0.85× · Slower'],[1,'1× · Natural'],[1.15,'1.15× · Faster']].map(([value,label])=>`<option value="${value}" ${state.settings.voiceRate===value?'selected':''}>${label}</option>`).join('')}</select></label></div>`;
}
function narrationBar() {
 return `<section class="narration-bar" aria-label="Recorded narration"><div class="narration-main"><button class="button narration-play" data-action="narration-play" aria-label="Play narration">${icon('play')}<span>Play narration</span></button><button class="icon-button narration-stop" data-action="narration-stop" aria-label="Stop narration" title="Stop narration" hidden>${icon('x')}</button><div class="narration-copy"><strong>Hear the whole scene</strong><span id="narration-status" role="status" aria-live="polite">Natural male voices · headphones welcome</span></div></div>${voiceSettings()}</section>`;
}
function updateNarrationUI() {
 const bar=$('.narration-bar');if(bar)bar.dataset.state=narrationState.status;
 const button=$('[data-action="narration-play"]');
 const active=narrationState.key===sceneKey()&&narrationState.kind==='scene';
 if(button){
  const playing=active&&narrationState.status==='playing';
  const paused=active&&narrationState.status==='paused';
  const label=playing?'Pause narration':paused?'Resume narration':'Play narration';
  button.innerHTML=`${icon(playing?'pause':'play')}<span>${label}</span>`;
  button.setAttribute('aria-label',label);
  button.setAttribute('aria-pressed',String(playing));
 }
 const status=$('#narration-status');
 if(status){
  const labels={playing:'Playing · natural male voice',paused:'Paused · continue when you’re ready',ended:'Finished · replay any time',loading:'Loading the recorded voice…',stopped:'Natural male voices · headphones welcome'};
  status.textContent=narrationState.message||labels[narrationState.status]||labels.stopped;
 }
 const stop=$('[data-action="narration-stop"]');
 if(stop)stop.hidden=!['playing','paused','loading'].includes(narrationState.status);
 if(button)icons();
}
function castAvatar(name) {
 const colors=['#dbfa70','#a8b8ff','#ffae70','#9bdfd4','#e6b1dc'];
 return `<span class="cast-avatar" style="--cast-color:${colors[characterIndex[name]??0]}" aria-hidden="true">${esc(name.slice(0,1))}</span>`;
}
function phoneThread(scene) {
 if(!scene.chat?.length)return '';
 return `<section class="phone-thread" aria-label="Story group chat"><div class="phone-heading">${icon('message-circle')}THE GROUP CHAT<span>6 members</span></div>${scene.chat.map(message=>`<div class="chat-message">${castAvatar(message.name)}<div><div class="chat-name">${esc(message.name)}<time class="chat-time">${esc(message.time)}</time></div><p class="chat-text">${esc(message.text)}</p></div></div>`).join('')}</section>`;
}
function avatar(index=0,large=false){
 const profiles=[['#dbfa70','zap'],['#a8b8ff','moon'],['#ffae70','music'],['#9bdfd4','compass'],['#e6b1dc','palette'],['#d5dbcf','target']];
 const [color,symbol]=profiles[index%profiles.length];
 return `<span class="avatar${large?' large':''}" style="background:${color};color:#101113" aria-hidden="true">${icon(symbol)}</span>`;
}
function header(){
 const nav=[['home','Your day','sun'],['town','Explore town','map'],['arcade','The arcade','gamepad-2'],['wordbook','Wordbook','book-open']];
 return `<header class="header"><button class="brand" data-action="nav" data-page="home" aria-label="American Day home"><span class="brand-monogram" aria-hidden="true">AM<small>DAY</small></span><span class="brand-name">AMERICAN DAY<small>24 HOURS. YOUR CALL.</small></span></button><nav class="nav" aria-label="Main navigation">${nav.map(([id,label,i])=>`<button class="nav-button ${page===id||(id==='home'&&page==='story')?'active':''}" data-action="nav" data-page="${id}" ${page===id?'aria-current="page"':''}>${icon(i)}${label}</button>`).join('')}</nav><div class="header-tools"><button class="icon-button" data-action="sound" aria-label="${state.settings.sound?'Turn sound effects off':'Turn sound effects on'}" aria-pressed="${state.settings.sound}" title="Sound effects">${icon(state.settings.sound?'volume-2':'volume-x')}</button><button class="icon-button language-button" data-action="language" aria-label="${state.settings.serbian?'Hide Serbian help':'Show Serbian help'}" aria-pressed="${state.settings.serbian}" title="Serbian language help">SR</button><button class="host-button" data-action="host" title="Classroom controls">${icon('monitor')}Host mode</button></div></header>`;
}
function footer(){return `<footer class="footer"><div class="footer-brand">${icon('sun')} EVERY DAY HAS A STORY. MAKE THIS ONE YOURS.</div><span>A fictional town. Real conversations. An original Grayston experience.</span><button data-action="about">About & sources</button><button data-action="settings">${icon('settings')} Settings</button></footer>`;}
function homePage(){return renderLanding({state,progress:progress(),icon,avatar});}
function statsMarkup(){return `<div class="stats-row">${Object.entries(progress().stats).map(([k,v])=>`<div class="stat-item"><span>${k[0].toUpperCase()+k.slice(1)} <b>${v}</b></span><div class="stat-track"><i style="width:${v}%"></i></div></div>`).join('')}</div>`;}
function storyPage(){
 if(!state.started)return homePage();
 const i=state.scene,s=effectiveScene(i),a=state.answers[i],p=progress(),selected=s.choices.find(c=>c.id===a?.choiceId),help=state.settings.serbian;
 const callbacks=Object.entries(p.flags).filter(([flag])=>CALLBACKS[flag]?.sceneId===s.id).map(([flag])=>CALLBACKS[flag].reply).slice(-2);
 const challenge=s.challenge;
 const quizHTML=challenge&&a?`<section class="quiz-panel" aria-label="English challenge"><div class="eyebrow">${icon('zap')} ENGLISH IN THE WILD · +25 XP</div><h3>${esc(challenge.question)}</h3>${help?`<p class="translation" lang="sr-Latn">${esc(challenge.serbian)}</p>`:''}<div class="quiz-options">${challenge.options.map((o,n)=>`<button class="quiz-option ${a.quiz!==null?(n===challenge.answer?'correct':n===a.quiz?'incorrect':''):''}" data-action="quiz" data-answer="${n}" ${a.quiz!==null?'disabled':''}>${esc(o)} ${a.quiz!==null&&n===challenge.answer?icon('check'):''}</button>`).join('')}</div>${a.quiz!==null?`<p class="quiz-explanation"><strong>${a.quiz===challenge.answer?'You got it! +25 XP.':'A new phrase unlocked.'}</strong> ${esc(challenge.explanation)}</p>`:''}</section>`:'';
 const minigame=s.id==='arrival'?['locker','Your locker awaits','A tiny puzzle. A very important door.']:s.id==='diner'?['budget','Put your ordering skills to work','Build a meal and keep the bill within $12.']:s.id==='afterschool'?(p.flags.club_sports?['hoops','Got a minute for a free throw?','Try five shots on the neighborhood court.']:['match','Take a quick word break.','Match six everyday English phrases before the next part of your Friday.']):null;
 return `<div class="story-shell"><aside class="day-rail" aria-label="Story chapters"><h2 class="rail-heading">YOUR AMERICAN DAY</h2><p class="rail-caption">${p.count} of 12 moments discovered</p>${SCENES.map((sc,n)=>`<button class="rail-item ${n===i?'current':''} ${state.answers[n]?'done':''}" data-action="scene" data-index="${n}" ${n>state.scene&&!state.answers[n]?'disabled':''}><span class="rail-dot">${state.answers[n]?icon('check'):icon(sceneIcons[sc.id]||'sun')}</span><span><small>${esc(sc.time)}</small><strong>${esc(sc.location)}</strong></span></button>`).join('')}<button class="rail-passport" data-action="nav" data-page="passport">${icon('book-marked')}My passport</button></aside><article class="story-main"><div class="scene-visual"><img src="${artFor(s)}" alt="Cinematic artwork of ${esc(s.location)}" fetchpriority="high"><div class="visual-label">${icon('clock')}${esc(s.time)} · ${esc(s.period)}</div><div class="scene-count">MOMENT ${i+1} / 12</div><div class="scene-caption"><div class="eyebrow">${icon('map-pin')}${esc(s.location)}</div><h1>${esc(s.title)}</h1></div></div>${narrationBar()}<div class="scene-body">${s.goal?`<div class="scene-goal">${icon('target')}<span>${esc(s.goal)}</span></div>`:''}<p class="scene-description">${esc(s.description)}</p>${help?`<p class="translation" lang="sr-Latn">${esc(s.serbian)}</p>`:''}<div class="dialogue">${castAvatar(s.character.name)}<div class="speech"><div class="speech-header"><strong>${esc(s.character.name)}</strong><span>${esc(s.character.role)}</span><button class="listen-button" data-action="listen-scene" aria-label="Listen to ${esc(s.character.name)}">${icon('volume-2')}Listen</button></div><p>“${esc(s.character.line)}”</p>${help?`<p class="translation" lang="sr-Latn">${esc(s.character.translation)}</p>`:''}</div></div>${phoneThread(s)}${callbacks.length?`<div class="reaction"><h3>${icon('sparkles')}Your choices carry forward</h3>${callbacks.map(c=>`<p>${esc(c)}</p>`).join('')}</div>`:''}<div class="choice-heading">${a?'YOUR MOMENT, YOUR CHOICE':'WHAT DO YOU SAY?'}<button class="listen-button" data-action="listen-choices" aria-label="Listen to the three choices">${icon('headphones')}Hear choices</button></div><div class="choices">${s.choices.map((c,n)=>`<button class="choice ${a?(a.choiceId===c.id?'selected':'muted'):''}" data-action="choice" data-choice="${esc(c.id)}" ${a?'disabled':''}><span class="choice-letter">${a?.choiceId===c.id?icon('check'):String.fromCharCode(65+n)}</span><span class="choice-text">${esc(c.label)}${help?`<span class="translation" lang="sr-Latn" style="display:block">${esc(c.serbian)}</span>`:''}</span><span class="choice-tag">${esc(c.tag)}</span></button>`).join('')}</div>${selected?`<div class="reaction" role="status"><h3>${icon('check')}THE NEXT BEAT</h3><p>${esc(selected.reply)}</p>${selected.consequence?`<p class="choice-consequence">${icon('footprints')}${esc(selected.consequence)}</p>`:''}<button class="listen-button" data-action="listen-reply">${icon('volume-2')}Hear what happens</button><span class="reward">+60 XP · ${esc(selected.tag)}</span></div>`:''}${quizHTML}${(state.player.mode==='classroom'||state.player.level==='challenge')&&a?`<div class="discussion"><div class="eyebrow">${icon('message-circle')}${state.player.mode==='classroom'?'CLASSROOM CONVERSATION':'TAKE IT FURTHER'}</div><p>${esc(s.discussion.prompt)}</p>${help?`<p class="translation" lang="sr-Latn">${esc(s.discussion.serbian)}</p>`:''}<small>${state.player.level==='challenge'?'Challenge: give your answer in two full English sentences, then ask a follow-up question.':'Try it with a partner. Different experiences are welcome.'}</small></div>`:''}${minigame?`<div class="scene-mini"><div><strong>${minigame[1]}</strong><p>${minigame[2]}</p></div><button class="button light" data-action="game" data-game="${minigame[0]}">Play challenge</button></div>`:''}<div class="scene-bottom"><button class="button ghost" data-action="nav" data-page="passport">${icon('book-marked')}My passport · ${p.xp} XP</button>${a?`<button class="button dark" data-action="next">${i===SCENES.length-1?'Finish your day':'See what happens next'}</button>`:`<span class="sub-note">Choose a reply to continue</span>`}</div><div class="scene-extras"><div class="info-card"><div class="eyebrow">${icon('globe')}A LITTLE CULTURE</div><h3>${esc(s.fact.title)}</h3><p>${esc(s.fact.text)}</p><a href="${esc(s.fact.sourceUrl)}" target="_blank" rel="noopener noreferrer">Explore the source</a></div><div class="info-card"><div class="eyebrow">${icon('book-open')}POCKET THIS PHRASE</div><h3>${esc(s.word.term)}</h3><p>${esc(s.word.meaning)}</p><p class="translation" lang="sr-Latn">${esc(s.word.serbian)}</p><button class="save-word" data-action="save-word" data-word="${esc(s.word.term)}">${icon(state.savedWords.includes(s.word.term)?'check':'bookmark')}${state.savedWords.includes(s.word.term)?'Saved to your wordbook':'Save to my wordbook'}</button></div></div>${statsMarkup()}<p class="sub-note">These are story meters, never a grade or a judgment of your English.</p></div></article></div>`;
}
function pageTop(kicker,title,description){return `<div class="page-top"><div><div class="eyebrow"><span class="little-star">✦</span>${kicker}</div><h1>${title}</h1><p>${description}</p></div><button class="xp-pill" style="border:0" data-action="nav" data-page="passport" aria-label="Open passport, ${progress().xp} experience points">${icon('star')}${progress().xp} XP</button></div>`;}
function townPage(){return `${pageTop('A WHOLE NEW WORLD','Welcome to Brookfield.','Max’s place. The school. The diner. The stadium. Trace the places where your Friday happens.')}<div class="town-stage"><div id="world" style="position:absolute;inset:0"></div><div class="town-label" style="pointer-events:none"><h2>YOUR NEW NEIGHBORHOOD</h2><p>Four places. A lot can happen in between.</p></div><div class="town-controls" aria-label="Time of day"><button class="active" data-action="time" data-period="morning">Morning</button><button data-action="time" data-period="afternoon">Afternoon</button><button data-action="time" data-period="evening">Evening</button></div></div><div class="location-grid">${[['home','house','The host house','The alarm is going off. Max has already changed the plan.'],['school','school','Ridgeway High','Lockers, lunch tables, new friends. Where will you fit in?'],['diner','coffee','The Corner Diner','One menu. Lots of ways to say “Could I have…?”'],['stadium','flag','Friday night lights','A game, a deadline, and a video that still needs an ending.']].map(([id,ic,t,d])=>`<button class="location-card" data-action="location" data-location="${id}">${icon(ic)}<h3>${t}</h3><p>${d}</p></button>`).join('')}</div>`;}
const GAME_INFO={match:{title:'Say what?',kicker:'THE WORD MATCH',description:'“What are you into?” It’s not a trick question. Match six everyday English phrases with their Serbian meanings.',icon:'message-circle',color:'teal'},hoops:{title:'Nothing but net.',kicker:'THE FIVE-SHOT CHALLENGE',description:'A little timing. A little courage. Stop the moving marker in the green zone and sink five free throws.',icon:'volleyball',color:'coral'},locker:{title:'Crack the locker.',kicker:'THE HALLWAY PUZZLE',description:'You’ve got three clues and one locker. Read carefully, find the numbers, and make it to class.',icon:'lock',color:'blue'},budget:{title:'The $12 diner dash.',kicker:'THE ORDERING CHALLENGE',description:'Build your perfect meal. Read the menu, add the pretend tax and tip, and stay inside your budget.',icon:'utensils',color:'yellow'}};
function arcadePage(){return `${pageTop('TAKE FIVE','Meet you at the arcade.','Four quick challenges. Timing, teamwork, words, and the world’s most inconvenient locker.')}<div class="arcade-grid">${Object.entries(GAME_INFO).map(([id,g])=>`<article class="arcade-card"><div class="arcade-visual ${g.color}"><span class="arcade-top-label">${g.kicker}</span>${icon(g.icon)}</div><div class="arcade-info"><h2>${g.title}</h2><p>${g.description}</p><button class="button dark" data-action="game" data-game="${id}">${icon('play')}Let’s play</button><span class="best-score">${id==='match'?`Best: ${state.arcade.matchBest}/6 pairs`:id==='hoops'?`Best: ${state.arcade.hoopsBest}/5 shots`:state.arcade[id]?'Challenge completed':'A fresh challenge'}</span></div></article>`).join('')}</div>`;}
function wordCards(){
 const q=wordSearch.trim().toLocaleLowerCase();const words=WORDS.filter(w=>(wordFilter==='all'||state.savedWords.includes(w.term))&&(!q||[w.term,w.meaning,w.serbian].some(v=>v.toLocaleLowerCase().includes(q))));
 return words.length?words.map(w=>`<article class="word-card"><button class="word-save ${state.savedWords.includes(w.term)?'saved':''}" data-action="save-word" data-word="${esc(w.term)}" aria-label="${state.savedWords.includes(w.term)?'Remove':'Save'} ${esc(w.term)}" aria-pressed="${state.savedWords.includes(w.term)}">${icon(state.savedWords.includes(w.term)?'check':'bookmark')}</button><h2>${esc(w.term)}</h2><p class="meaning">${esc(w.meaning)}</p><p class="serbian" lang="sr-Latn">${esc(w.serbian)}</p><p class="example">${esc(w.example)}</p><button class="word-play" data-action="listen-word" data-word="${esc(w.term)}">${icon('volume-2')}Hear it in English</button></article>`).join(''):`<div class="empty-state"><h2>${q?'No phrases found.':'Your collection starts with one word.'}</h2><p>${q?'Try a different English or Serbian word.':'Tap a bookmark on any phrase to keep it here.'}</p></div>`;
}
function wordbookPage(){return `${pageTop('GOOD WORDS. GREAT CONVERSATIONS.','Your pocket wordbook.','Useful English for your next hello. Save your favorites, hear the words, and try them out loud.')}<div class="wordbook-tools"><input class="search-input" id="word-search" placeholder="Find a word in English or Serbian…" aria-label="Search vocabulary" value="${esc(wordSearch)}" type="search"><button class="tab-button ${wordFilter==='all'?'active':''}" data-action="word-filter" data-filter="all">All ${WORDS.length} phrases</button><button class="tab-button ${wordFilter==='saved'?'active':''}" data-action="word-filter" data-filter="saved">Saved · ${state.savedWords.length}</button></div><div class="word-grid" id="word-grid">${wordCards()}</div>`;}
function isEarned(b){const r=b.rule;if(!r)return false;if(r.type==='choices')return progress().count>=r.count;if(r.type==='scene')return Boolean(state.answers[SCENES.findIndex(s=>s.id===r.sceneId)]);if(r.type==='words')return state.savedWords.length>=r.count;if(r.type==='challenges')return Object.values(state.answers).filter(a=>a.quiz!==null).length>=r.count;return false;}
function ending(){const e=getEnding(progress().flags);return [e.label,e.description,e.title,e.repair,e.contribution];}
function passportPage(){const p=progress(),e=ending();return `${pageTop('A DAY WORTH REMEMBERING','YOUR DAY. ON RECORD.','The choices, the crew, and the ending you helped make. This is your Friday in Brookfield.')}${state.completed?`<section class="outcome"><div class="eyebrow">${icon('sparkles')}YOUR DAY IS COMPLETE · ${e[0]}</div><h2>${esc(e[2])}</h2><p>${esc(e[1])}</p>${e[3]?`<p class="story-ending">${esc(e[3])}</p>`:''}<p><strong>Your contribution:</strong> ${esc(e[4])}</p><button class="button dark" data-action="certificate">${icon('printer')}Print your day certificate</button></section>`:''}<div class="passport-layout"><div class="passport-card"><div class="eyebrow">YOUR BROOKFIELD DAY PASS</div><h2>AMERICAN DAY</h2>${avatar(state.player.avatar)}<div class="player-name">${esc(state.player.name)}</div><p class="subtitle">FROM SERBIA, WITH CURIOSITY</p><div class="passport-xp">${p.xp} <span>EXPERIENCE POINTS</span></div><div class="passport-data"><div><strong>${p.count}/12</strong><span>MOMENTS</span></div><div><strong>${state.savedWords.length}</strong><span>WORDS SAVED</span></div><div><strong>${ACHIEVEMENTS.filter(isEarned).length}</strong><span>BADGES</span></div></div></div><div class="passport-content"><h2>YOU WERE HERE.</h2><div class="stamps">${SCENES.map((s,i)=>`<div class="stamp ${state.answers[i]?'earned':''}" title="${esc(s.title)}${state.answers[i]?' — completed':' — still to discover'}">${icon(sceneIcons[s.id]||'sun')}<span>${esc(s.location.replace('Max’s ','').replace('The ',''))}</span><small>${state.answers[i]?'BEEN THERE':'TO DISCOVER'}</small></div>`).join('')}</div><h2>THE MILESTONES.</h2><div class="badge-grid">${ACHIEVEMENTS.map(b=>`<div class="badge ${isEarned(b)?'earned':''}">${icon(b.icon)}<div><strong>${esc(b.title)}</strong><p>${b.id==='word-collector'?'Save six phrases to your wordbook.':esc(b.description)}</p></div></div>`).join('')}</div><div class="passport-actions"><button class="button dark" data-action="${state.started?'resume':'start'}">${icon('play')}${state.completed?'Revisit your story':state.started?'Continue your day':'Start your day'}</button><button class="button light" data-action="journal">${icon('notebook-pen')}My choices</button>${state.completed?`<button class="button light" data-action="restart">${icon('rotate-ccw')}Try a different day</button>`:''}</div></div></div>`;}
function render({scroll=true,gesture=false}={}){
 const key=sceneKey(),viewKey=key?`story:${key}`:page;
 const transitioned=renderedViewKey!==viewKey;
 if(transitioned){cancelNarration();renderedViewKey=viewKey;}
 const activation=transitioned&&key&&state.settings.autoplay&&gesture?narrator.unlock():Promise.resolve();
 world?.dispose();world=null;
 document.body.classList.toggle('projector-mode',projector);
 const screens={home:homePage,story:storyPage,town:townPage,arcade:arcadePage,wordbook:wordbookPage,passport:passportPage};
 $('#app').innerHTML=`<div class="shell">${header()}<main id="main" class="${scroll?'view-enter':''}" tabindex="-1">${(screens[page]||homePage)()}</main>${footer()}</div>`;
 icons();updateNarrationUI();if(scroll)window.scrollTo({top:0,behavior:'instant'});
 if(transitioned&&key&&state.settings.autoplay)scheduleNarration(activation);
 if(!reduced()&&page==='home')animate('.chapter-card',{opacity:[0,1],y:[14,0]},{duration:.45,delay:stagger(.07)});
 if(page==='town'){import('./world.js').then(({mountWorld})=>{const el=$('#world');if(!el||page!=='town')return;world=mountWorld(el,{onSelect:openLocation,quality:window.innerWidth<700?'low':'high'});}).catch(()=>{$('#world').innerHTML='<img src="/assets/hero.webp" alt="Brookfield school campus" style="width:100%;height:100%;object-fit:cover">';toast('The town illustration is ready. Use the place cards below to explore.');});}
 document.title=`${page==='home'?'You’re the new kid.':page==='story'?effectiveScene(state.scene).title:({town:'Explore Brookfield',arcade:'The arcade',wordbook:'Your wordbook',passport:'Your passport'})[page]} — American Day`;
}
function navigate(next){closeModal();page=next;if(page==='story'&&!state.started){openOnboarding();page='home';return;}render({gesture:true});$('#main')?.focus({preventScroll:true});}
function openModal(html,{wide=false,onClose=null}={}){
 cancelNarration();closeModal(false);previousFocus=document.activeElement;modalCleanup=onClose;
 $('#modal-root').innerHTML=`<div class="modal-overlay"><section class="modal ${wide?'wide':''}" role="dialog" aria-modal="true" aria-labelledby="modal-title" tabindex="-1"><button class="modal-close" data-action="close" aria-label="Close dialog">${icon('x')}</button>${html}</section></div>`;
 document.body.style.overflow='hidden';icons();$('.modal').focus();
}
function closeModal(restore=true){game?.dispose();game=null;modalCleanup?.();modalCleanup=null;clearInterval(hostTimer);hostTimer=null;$('#modal-root').innerHTML='';document.body.style.overflow='';if(restore&&previousFocus?.isConnected)previousFocus.focus();previousFocus=null;}
function openOnboarding(){
 onboard={...state.player};
 openModal(`<div class="eyebrow">${icon('ticket')}YOUR FIRST DAY STARTS HERE</div><h2 id="modal-title">Hey, new kid.</h2><p class="modal-intro">You have 24 hours in Brookfield. Five new friends. One unfinished plan. What do they call you?</p><form id="onboarding-form"><label class="form-label" for="player-name">WHAT SHOULD WE CALL YOU?</label><input id="player-name" name="nickname" class="form-input" maxlength="24" value="${state.player.name==='Explorer'?'':esc(state.player.name)}" placeholder="A nickname is perfect" autocomplete="off"><span class="form-label">PICK YOUR PROFILE</span><div class="avatar-picker">${[0,1,2,3,4,5].map(n=>`<button type="button" class="avatar-choice ${onboard.avatar===n?'selected':''}" data-action="avatar" data-avatar="${n}" aria-label="Avatar ${n+1}" aria-pressed="${onboard.avatar===n}">${avatar(n)}</button>`).join('')}</div><span class="form-label">SET YOUR PACE</span><div class="option-row" data-option-group="level"><button type="button" class="option-card ${onboard.level==='everyday'?'selected':''}" data-action="level" data-value="everyday" aria-pressed="${onboard.level==='everyday'}"><strong>${icon('sun')}Keep it comfortable</strong><span>Friendly phrases. Serbian help whenever you like.</span></button><button type="button" class="option-card ${onboard.level==='challenge'?'selected':''}" data-action="level" data-value="challenge" aria-pressed="${onboard.level==='challenge'}"><strong>${icon('zap')}Push my English</strong><span>More speaking prompts. Ask, explain, and tell a story.</span></button></div><span class="form-label">WHO’S ALONG FOR THE RIDE?</span><div class="option-row" data-option-group="mode"><button type="button" class="option-card ${onboard.mode==='solo'?'selected':''}" data-action="mode" data-value="solo" aria-pressed="${onboard.mode==='solo'}"><strong>${icon('backpack')}Just me</strong><span>Your pace. Your choices.</span></button><button type="button" class="option-card ${onboard.mode==='classroom'?'selected':''}" data-action="mode" data-value="classroom" aria-pressed="${onboard.mode==='classroom'}"><strong>${icon('users')}The whole class</strong><span>One screen. Vote together. Talk it out.</span></button></div>${voiceSettings('onboarding')}<button type="submit" class="button primary full">${icon('play')}Meet Max. Start Friday.</button><p class="privacy-note">Your nickname and progress stay in this browser. No real name or account needed.</p></form>`);
}
function openHow(){openModal(`<div class="eyebrow">${icon('compass')}YOUR QUICK FIELD GUIDE</div><h2 id="modal-title">Less studying. More living.</h2><p class="modal-intro">You’re a visiting student from Serbia. Brookfield is yours for the day.</p><div class="how-steps">${[['message-circle','Pick your reply','Read the scene and choose what you would say. There are different good choices, and your friends remember them.'],['headphones','Let the story talk','Play natural male narration, pause whenever you need, or enable autoplay to hear each new scene after it appears. Choose a comfortable speed.'],['book-open','Collect the good words','Try each English challenge. Tap SR for Serbian help. Save useful phrases to your wordbook.'],['gamepad-2','Take a play break','Explore the 3D town or try four quick arcade challenges. Come back to your story whenever you like.'],['users','Make it a classroom adventure','Project one screen, vote by raising hands, and let the presenter choose. Host mode adds team points and a discussion timer.'],['book-marked','Keep your day','Your progress saves in this browser. Finish all 12 moments for your printable day certificate.']].map(([i,t,p])=>`<div class="how-step"><span class="step-icon">${icon(i)}</span><div><strong>${t}</strong><p>${p}</p></div></div>`).join('')}</div><button class="button primary full" data-action="${state.started?'resume':'start'}">${icon('play')}${state.started?'Back to my day':'I’m ready'}</button>`);}
function openLocation(id){const mapping={home:[0,'The host house','Friday starts at Max’s house: an unfinished video, a bus to catch, and a group chat that is already moving too fast.'],school:[3,'Ridgeway High','A fictional school with room for all kinds of students. Meet your classmates, solve the locker puzzle, and find a club that feels like you.'],diner:[8,'The Corner Diner','Practice ordering politely, talk with your new friends, and try a diner budget challenge. Every price is an invented learning example.'],stadium:[9,'Friday night lights','Some people come for the football. Some for the band. Some for their friends. There’s a place for all of them.']};const [i,t,d]=mapping[id]||mapping.home;openModal(`<div class="eyebrow">${icon('map-pin')}BROOKFIELD FIELD NOTES</div><h2 id="modal-title">${t}</h2><img src="${artFor(SCENES[i])}" alt="Illustrated ${t}" style="width:100%;height:200px;object-fit:cover;border-radius:12px;margin:6px 0 20px"><p class="modal-intro">${d}</p>${state.started&&(state.answers[i]||state.scene>=i)?`<button class="button dark full" data-action="scene" data-index="${i}">Visit this moment</button>`:`<button class="button dark full" data-action="${state.started?'resume':'start'}">${state.started?'Continue your story to get here':'Begin your day in Brookfield'}</button>`}`);}
function openGame(type){
 const info=GAME_INFO[type];if(!info)return;
 openModal(`<div class="eyebrow">${icon(info.icon)}${info.kicker}</div><h2 id="modal-title">${info.title}</h2><p class="modal-intro">${info.description}</p><div id="game-root"></div>`,{wide:type==='hoops'||type==='budget'});
 game=mountGame(type,$('#game-root'),{playSound:tone,onComplete:result=>{if(type==='match')state.arcade.matchBest=Math.max(state.arcade.matchBest,result.score);if(type==='hoops')state.arcade.hoopsBest=Math.max(state.arcade.hoopsBest,result.score);if(type==='locker'||type==='budget')state.arcade[type]=true;save();if(result.score>0)celebrate();const current=page;render({scroll:false});page=current;icons();}});icons();
}
function openHost(){
 hostDeadline=0;
 openModal(`<div class="eyebrow">${icon('monitor')}THE PRESENTER’S DESK</div><h2 id="modal-title">Your classroom. Your show.</h2><p class="modal-intro">One laptop and a projector are all you need. Ask students to raise hands for A, B, or C, then choose together. Team scores are presenter-controlled on this device.</p><div class="host-grid"><div class="host-panel"><h3>Team scoreboard</h3><div id="team-list">${teamMarkup()}</div><form id="team-form" class="team-add"><input id="team-name" aria-label="New team name" placeholder="New team name" maxlength="24"><button class="small-button" type="submit">Add team</button></form><p class="host-note">Award points for a good question, teamwork, or trying a new phrase. Up to six teams.</p></div><div class="host-panel"><h3>Give them a moment</h3><div class="timer-face" id="timer-face" role="timer" aria-label="Discussion timer">${formatTime(hostRemaining)}</div><div class="timer-presets">${[30,60,90].map(n=>`<button class="small-button" data-action="timer-preset" data-seconds="${n}">${n}s</button>`).join('')}</div><div class="timer-controls"><button class="button dark" data-action="timer-toggle" id="timer-toggle">${icon('play')}Start</button><button class="button light" data-action="timer-reset" aria-label="Reset timer">${icon('rotate-ccw')}</button></div><p class="host-note">Try: “Tell a partner what you chose and why.” The timer pauses when this panel closes.</p></div></div><div class="settings-row"><div><strong>Big-screen story view</strong><p>Larger dialogue and choices for the back of the room.</p></div><button class="switch ${projector?'on':''}" role="switch" aria-checked="${projector}" data-action="projector" aria-label="Big-screen story view"></button></div><div class="settings-row"><div><strong>Classroom conversation prompts</strong><p>Add a speaking prompt to every completed story moment.</p></div><button class="switch ${state.player.mode==='classroom'?'on':''}" role="switch" aria-checked="${state.player.mode==='classroom'}" data-action="classroom" aria-label="Classroom conversation prompts"></button></div><div class="settings-row"><div><strong>Fullscreen</strong><p>Use the whole screen for the adventure.</p></div><button class="button light" data-action="fullscreen">${icon('maximize')}Open</button></div><button class="button primary full" data-action="${state.started?'resume':'start'}">${icon('play')}${state.started?'Back to the adventure':'Start the class adventure'}</button>`,{wide:true});
}
function teamMarkup(){return state.host.teams.map(t=>`<div class="team-row"><strong>${esc(t.name)}</strong><button class="small-button" data-action="team-score" data-id="${esc(t.id)}" data-delta="-10" aria-label="Subtract 10 from ${esc(t.name)}">−</button><output aria-label="${esc(t.name)} score">${t.score}</output><button class="small-button" data-action="team-score" data-id="${esc(t.id)}" data-delta="10" aria-label="Add 10 to ${esc(t.name)}">+</button></div>`).join('');}
function formatTime(n){const s=Math.max(0,Math.ceil(n));return `${Math.floor(s/60)}:${String(s%60).padStart(2,'0')}`;}
function timerUpdate(){hostRemaining=Math.max(0,(hostDeadline-Date.now())/1000);if($('#timer-face'))$('#timer-face').textContent=formatTime(hostRemaining);if(hostRemaining<=0){clearInterval(hostTimer);hostTimer=null;$('#timer-toggle').innerHTML=`${icon('play')}Start`;icons();tone('good');toast('Time to share. Let’s hear those ideas.');}}
function openSettings(){openModal(`<div class="eyebrow">${icon('settings')}MAKE YOURSELF COMFORTABLE</div><h2 id="modal-title">Your kind of day.</h2>${voiceSettings('settings')}<div class="settings-row"><div><strong>Sound effects</strong><p>Short sounds for choices, games, and milestones.</p></div><button class="switch ${state.settings.sound?'on':''}" role="switch" aria-checked="${state.settings.sound}" data-action="sound" aria-label="Sound effects"></button></div><div class="settings-row"><div><strong>Serbian language help</strong><p>Show translations alongside the English story.</p></div><button class="switch ${state.settings.serbian?'on':''}" role="switch" aria-checked="${state.settings.serbian}" data-action="language" aria-label="Serbian language help"></button></div><p class="about-p">Progress is saved only in this browser. Another device starts a separate story. Recorded narration uses natural male voices and plays without an account or paid speech service. Your device’s reduced-motion preference is respected.</p><p class="about-p" id="offline-status">${navigator.onLine?'Online now. The app keeps a local offline copy after a complete successful load.':'You appear to be offline. Previously cached content can still work in this browser.'}</p><button class="button light" data-action="reset-confirm">${icon('rotate-ccw')}Clear progress on this device</button>`);}
function openAbout(){openModal(`<div class="eyebrow">${icon('sun')}A DAY MADE FOR DISCOVERY</div><h2 id="modal-title">A small story. A bigger world.</h2><p class="about-p">${esc(STORY_INFO.disclaimer)}</p><p class="about-p">Made especially for English conversation with Serbian students, ages 10–16. You don’t have to be American to be curious about America—and you don’t leave your own culture at the door.</p><p class="about-p">Original story and artwork. Built with Three.js, Motion, Lucide, canvas-confetti, and the open-source Kokoro neural speech engine. The characters and performances are fictional; the voices are synthetic male voices, not imitations of real people. No student accounts, advertising, analytics, paid APIs, or remote score database. Progress, nicknames, and team points stay in this browser. The hosting service may process ordinary connection data.</p><h3 style="margin-top:25px">A few good places to learn more</h3><div class="source-list">${FACT_SOURCES.map(s=>`<a href="${esc(s.url)}" target="_blank" rel="noopener noreferrer">${esc(s.title)} · ${esc(s.publisher)}</a>`).join('')}</div><p class="about-p">Our fictional diner uses its own clearly labeled practice prices and tax assumptions. Celebrations, school schedules, foods, and family life vary. Every student is invited to share their own experience.</p><p class="about-p">An original Grayston experience. <a href="https://github.com/GraystonTech/serbs" target="_blank" rel="noopener noreferrer">View the project on GitHub</a>.</p>`,{wide:true});}
function openCast(name){
 const person=Object.values(CHARACTERS).find(character=>character.name===name);
 if(!person)return;
 openModal(`<div class="eyebrow">${icon('users')}THE PEOPLE IN YOUR FRIDAY</div><div class="cast-profile">${castAvatar(person.name)}<div><h2 id="modal-title">${esc(person.name)}</h2><p class="modal-intro">${esc(person.role)}</p></div></div><p class="about-p">${esc(person.bio)}</p><p class="sub-note">A fictional character in your Brookfield story.</p><button class="button primary full" data-action="${state.started?'resume':'start'}">${icon('play')}${state.started?'Back to my Friday':'Meet the crew in the story'}</button>`);
}
function openJournal(){const entries=Object.keys(state.answers).map(Number).sort((a,b)=>a-b);openModal(`<div class="eyebrow">${icon('notebook-pen')}A FEW THINGS TO REMEMBER</div><h2 id="modal-title">Your day, in your words.</h2><p class="modal-intro">${entries.length?'Here are the choices that made this day yours.':'Your story is waiting for its first hello.'}</p><div class="ending-choices">${entries.map(i=>{const s=effectiveScene(i),c=s.choices.find(c=>c.id===state.answers[i].choiceId);return `<p><strong>${esc(s.time)} · ${esc(s.location)}</strong>${esc(c.label)}</p>`;}).join('')}</div><button class="button dark full" data-action="${state.started?'resume':'start'}">${state.started?'Back to my day':'Start my story'}</button>`);}
function certificate(){if(!state.completed){toast('Finish all 12 story moments to earn your certificate.');return;}$('.certificate')?.remove();const cert=document.createElement('section');cert.className='certificate';const p=progress();cert.innerHTML=`<p>AN AMERICAN DAY TO REMEMBER</p><h1>YOUR FRIDAY. YOUR STORY.</h1><p>This day belongs to</p><h2>${esc(state.player.name)}</h2><p>You helped Max, Matt, Garrett, Jonny, and Graham finish “Our Friday.”<br>You practiced English, made choices, and brought your point of view.</p><div class="cert-stats"><strong>12 moments discovered · ${p.xp} XP · ${state.savedWords.length} phrases saved</strong></div><p>Keep asking good questions. Keep making new connections.</p><p class="cert-small">AMERICAN DAY · AN ORIGINAL GRAYSTON EXPERIENCE<br>A keepsake from a fictional cultural adventure. This is not an academic qualification.</p>`;document.body.append(cert);window.print();}
function showRestart(clearAll=false){openModal(`<div class="eyebrow">${icon('rotate-ccw')}A FRESH PAGE</div><h2 id="modal-title">${clearAll?'Clear this device’s progress?':'Ready for a different day?'}</h2><p class="modal-intro">${clearAll?'This clears your story, saved words, arcade records, and team scores from this browser.':'Start the story again and try a new path. Your arcade records and saved words will stay with you.'}</p><div class="option-row"><button class="button light" data-action="close">Keep my day</button><button class="button dark" data-action="reset" data-all="${clearAll}">${clearAll?'Clear progress':'Start fresh'}</button></div>`);}
document.addEventListener('click',async event=>{
 const b=event.target.closest('[data-action]');if(!b||b.disabled)return;const a=b.dataset.action;
 if(a==='nav'){navigate(b.dataset.page);return;}
 if(a==='start'){openOnboarding();return;}
 if(a==='resume'){if(!state.started)openOnboarding();else{closeModal();page='story';render({gesture:true});}return;}
 if(a==='close'){closeModal();return;}
 if(a==='how'){openHow();return;}
 if(a==='host'){openHost();return;}
 if(a==='about'){openAbout();return;}
 if(a==='cast'){openCast(b.dataset.character);return;}
 if(a==='settings'){openSettings();return;}
 if(a==='sound'||a==='language'){
   const key=a==='sound'?'sound':'serbian';state.settings[key]=!state.settings[key];save();if(a==='sound'){tone('good');toast(state.settings.sound?'Sound effects on.':'Sound effects off.');}else toast(state.settings.serbian?'Srpska pomoć je uključena.':'Serbian help hidden. Tap SR whenever you need it.');
   render({scroll:false});$$(`[data-action="${a}"]`).forEach(el=>{if(el.classList.contains('switch')){el.classList.toggle('on',state.settings[key]);el.setAttribute('aria-checked',state.settings[key]);}});return;
 }
 if(a==='avatar'){onboard.avatar=Number(b.dataset.avatar);$$('.avatar-choice').forEach(el=>{const on=Number(el.dataset.avatar)===onboard.avatar;el.classList.toggle('selected',on);el.setAttribute('aria-pressed',on);});return;}
 if(a==='level'||a==='mode'){onboard[a]=b.dataset.value;$$(`[data-option-group="${a}"] .option-card`).forEach(el=>{const selected=el.dataset.value===onboard[a];el.classList.toggle('selected',selected);el.setAttribute('aria-pressed',selected);});return;}
 if(a==='choice'){
  cancelNarration();const choices=SCENES.map((s,i)=>effectiveScene(i));if(recordChoice(state,state.scene,b.dataset.choice,choices)){tone('good');save();const y=window.scrollY;render({scroll:false});window.scrollTo({top:y,behavior:'instant'});const reaction=$('.choices + .reaction');reaction?.scrollIntoView({behavior:'instant',block:'nearest'});}return;
 }
 if(a==='quiz'){const choices=SCENES.map((s,i)=>effectiveScene(i));if(recordQuiz(state,state.scene,Number(b.dataset.answer),choices)){tone(Number(b.dataset.answer)===effectiveScene(state.scene).challenge.answer?'good':'bad');save();render({scroll:false});}return;}
 if(a==='next'){
  if(!state.answers[state.scene])return;
  if(state.scene>=SCENES.length-1){const missing=SCENES.findIndex((s,i)=>!state.answers[i]);if(missing>=0){state.scene=missing;toast('One more part of your day is waiting.');}else{state.completed=true;page='passport';celebrate();}}else state.scene++;save();render({gesture:true});return;
 }
 if(a==='scene'){const n=Number(b.dataset.index);const firstMissing=SCENES.findIndex((s,i)=>!state.answers[i]);if(n<0||n>=12||(firstMissing>=0&&n>firstMissing&&!state.answers[n])){toast('That part of your day is still ahead. Keep exploring.');return;}state.scene=n;save();closeModal();page='story';render({gesture:true});return;}
 if(a==='chapter-preview'){const n=Number(b.dataset.index);if(state.started&&(state.answers[n]||state.scene>=n)){state.scene=n;save();navigate('story');}else openLocation(n===0?'home':n===9?'stadium':'school');return;}
 if(a==='location'){openLocation(b.dataset.location);return;}
 if(a==='time'){world?.setPeriod(b.dataset.period);$('.town-stage').dataset.period=b.dataset.period;$$('.town-controls button').forEach(el=>el.classList.toggle('active',el===b));return;}
 if(a==='game'){openGame(b.dataset.game);return;}
 if(a==='save-word'){const w=b.dataset.word;if(!WORDS.some(x=>x.term===w)&&!SCENES.some(x=>x.word.term===w))return;const had=state.savedWords.includes(w);state.savedWords=had?state.savedWords.filter(x=>x!==w):[...state.savedWords,w];save();render({scroll:false});toast(had?'Removed from your saved phrases.':'A good phrase for your pocket. Saved!');return;}
 if(a==='autoplay'){
  state.settings.autoplay=!state.settings.autoplay;save();
  $$('[data-action="autoplay"]').forEach(el=>{el.classList.toggle('on',state.settings.autoplay);el.setAttribute('aria-checked',String(state.settings.autoplay));});
  if(state.settings.autoplay){const activation=narrator.unlock();if(!$('.modal'))scheduleNarration(activation);toast('Autoplay on. Narration starts after each scene transition.');}
  else{cancelNarration();toast('Autoplay off. Use Play narration whenever you want.');}
  return;
 }
 if(a==='narration-play'){
  narrationTransition+=1;
  const active=narrationState.key===sceneKey()&&narrationState.kind==='scene';
  if(active&&narrationState.status==='playing')narrator.pause();
  else if(active&&narrationState.status==='paused')narrator.resume();
  else narrator.playScene(effectiveScene(state.scene));
  return;
 }
 if(a==='narration-stop'){cancelNarration();return;}
 if(a==='listen-scene'||a==='listen-choices'){
  narrationTransition+=1;narrator.playScene(effectiveScene(state.scene),{kind:a==='listen-scene'?'dialogue':'choices'});return;
 }
 if(a==='listen-reply'){narrationTransition+=1;narrator.playReply(effectiveScene(state.scene),state.answers[state.scene]?.choiceId);return;}
 if(a==='listen-word'){const w=WORDS.find(w=>w.term===b.dataset.word);if(w){narrationTransition+=1;narrator.playWord(w.term);}return;}
 if(a==='word-filter'){wordFilter=b.dataset.filter;render({scroll:false});return;}
 if(a==='certificate'){certificate();return;}
 if(a==='journal'){openJournal();return;}
 if(a==='restart'){showRestart(false);return;}
 if(a==='reset-confirm'){showRestart(true);return;}
 if(a==='reset'){const all=b.dataset.all==='true',old=state;state=newState();if(!all){state.player={...old.player};state.settings={...old.settings};state.savedWords=old.savedWords;state.arcade=old.arcade;state.host=old.host;}save();closeModal();page='home';render();if(!all)openOnboarding();else toast('A fresh start. Progress on this device is cleared.');return;}
 if(a==='team-score'){const t=state.host.teams.find(t=>t.id===b.dataset.id);if(t){t.score=Math.max(0,t.score+Number(b.dataset.delta));save();$('#team-list').innerHTML=teamMarkup();}return;}
 if(a==='timer-preset'||a==='timer-reset'){clearInterval(hostTimer);hostTimer=null;if(a==='timer-preset')state.host.duration=Number(b.dataset.seconds);hostRemaining=state.host.duration;hostDeadline=0;save();$('#timer-face').textContent=formatTime(hostRemaining);$('#timer-toggle').innerHTML=`${icon('play')}Start`;icons();return;}
 if(a==='timer-toggle'){if(hostTimer){clearInterval(hostTimer);hostTimer=null;b.innerHTML=`${icon('play')}Resume`;}else{if(hostRemaining<=0)hostRemaining=state.host.duration;hostDeadline=Date.now()+hostRemaining*1000;hostTimer=setInterval(timerUpdate,200);b.innerHTML=`${icon('pause')}Pause`;}icons();return;}
 if(a==='projector'){projector=!projector;document.body.classList.toggle('projector-mode',projector);b.classList.toggle('on',projector);b.setAttribute('aria-checked',projector);return;}
 if(a==='classroom'){state.player.mode=state.player.mode==='classroom'?'solo':'classroom';save();b.classList.toggle('on',state.player.mode==='classroom');b.setAttribute('aria-checked',state.player.mode==='classroom');render({scroll:false});return;}
 if(a==='fullscreen'){try{if(document.fullscreenElement)await document.exitFullscreen();else if(document.documentElement.requestFullscreen)await document.documentElement.requestFullscreen();else toast('Use your browser’s fullscreen command for the big-screen view.');}catch{toast('Use your browser’s fullscreen command for the big-screen view.');}return;}
});
document.addEventListener('submit',event=>{
 if(event.target.id==='onboarding-form'){event.preventDefault();const name=$('#player-name').value.trim().slice(0,24);state.player={...onboard,name:name||'Explorer'};state.started=true;state.scene=0;state.settings.serbian=state.settings.serbian||onboard.level==='everyday';save();closeModal();page='story';render({gesture:true});tone('good');}
 if(event.target.id==='team-form'){event.preventDefault();if(state.host.teams.length>=6){toast('Six teams are ready. Let’s play!');return;}const input=$('#team-name'),name=input.value.trim().slice(0,24);if(!name)return;state.host.teams.push({id:crypto.randomUUID(),name,score:0});save();$('#team-list').innerHTML=teamMarkup();input.value='';input.focus();}
});
document.addEventListener('change',event=>{
 if(event.target.matches('[data-setting="voice-rate"]')){
  const value=Number(event.target.value);if(![.85,1,1.15].includes(value))return;
  state.settings.voiceRate=value;narrator.setRate(value);save();
  $$('[data-setting="voice-rate"]').forEach(select=>select.value=String(value));
 }
});
document.addEventListener('visibilitychange',()=>{if(document.hidden){narrationTransition+=1;narrator.pause();}});
document.addEventListener('input',event=>{if(event.target.id==='word-search'){wordSearch=event.target.value;$('#word-grid').innerHTML=wordCards();icons();}});
document.addEventListener('keydown',event=>{
 const modal=$('.modal');if(!modal)return;
 if(event.key==='Escape'){event.preventDefault();closeModal();return;}
 if(event.key==='Tab'){const focusable=$$('button:not(:disabled),a[href],input,select,textarea,[tabindex="0"]',modal).filter(el=>el.offsetParent!==null);const first=focusable[0],last=focusable.at(-1);if(event.shiftKey&&(document.activeElement===first||document.activeElement===modal)){event.preventDefault();last?.focus();}else if(!event.shiftKey&&document.activeElement===last){event.preventDefault();first?.focus();}}
});
document.addEventListener('click',event=>{if(event.target.classList.contains('modal-overlay'))closeModal();});
window.addEventListener('pagehide',event=>{cancelNarration();world?.dispose();closeModal(false);if(!event.persisted)narrator.destroy();});
window.addEventListener('pageshow',event=>{if(event.persisted)render({scroll:false});});
render();
if('serviceWorker'in navigator){window.addEventListener('load',()=>navigator.serviceWorker.register('/sw.js').catch(()=>{}));}
