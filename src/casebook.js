import { esc, icon, pageTop } from './ui.js';
import * as Story from './story.js';

export const WRITING_BRIEFS = [
  { id:'claim', title:'Make a claim that survives a question.', tag:'STEM / EVIDENCE', prompt:'Jonny wants to announce that the new setup works better. Use one actual result from a mission. What changed, what stayed the same, and what does the result let you claim?', starter:'Our result was… The comparison is fair because… One thing it does not prove is…', example:'The rover travelled farther when we increased the force while keeping its mass the same. That supports a claim about this model, not every real rover.', check:['Name a result or observation.','Identify the fair comparison.','Include one limit to your claim.'] },
  { id:'boundary', title:'Handle Matt without becoming Matt.', tag:'REAL CONVERSATION', prompt:'Matt interrupts and tells the group that Jonny “barely helped.” Write what you would actually say in the chat. Keep it short enough that someone would read it.', starter:'That’s not the full story…', example:'Jonny built the rig and ran the tests. Put his name back on the slide. We can sort out the rest of the credits together.', check:['State something you can support.','Make one clear request.','Skip insults and personal attacks.'] },
  { id:'coach', title:'Call the next play. Defend the downside.', tag:'SPORTS / DECISIONS', prompt:'Choose a decision from the football or basketball mission. Explain the goal, the tradeoff, and what would make you change your mind. A confident guess is still a guess.', starter:'I’d choose… because… The risk is… If… then I’d change to…', example:'I’d take the reliable short gain because we need to keep the drive alive. The tradeoff is using another down. If the defence closes the middle, I’d reconsider.', check:['Say which choice you made.','Explain the tradeoff.','Name a condition that changes the decision.'] },
  { id:'bill', title:'Send the group one useful message.', tag:'DINER / EVERYDAY MATH', prompt:'The table has a giant cheeseburger, sides, and a receipt nobody wants to read. Write a message explaining your mission total and how the group should split it. State your assumptions.', starter:'The total is… That includes… If we split it…', example:'The total includes the food, the fictional tax, and the tip we selected. An equal split only works if everyone agrees; otherwise, we should separate individual extras first.', check:['Include the total from your receipt.','Say what is included.','Explain who pays which share.'] },
];

export function evidenceMeta(id) {
  const known = Story.EVIDENCE_INFO?.[id];
  if (known) return typeof known === 'string' ? { label: known, description: '' } : known;
  if (id.startsWith('town-observation-')) return { label: `${id.replace('town-observation-','').replace(/[-_]/g,' ')} · field observation`, description: 'A comparison you recorded while exploring BubVille.' };
  const missions = {
    'stem-experiment': ['Controlled experiment', 'Your rover trial data and a comparison you can defend.'],
    'football-drive': ['Play-call analysis', 'A completed drive with decisions about downs and distance.'],
    'basketball-analysis': ['Shot analysis', 'Your tested shot settings and the result of your decisions.'],
    'weights-plan': ['Training-room blueprint', 'Your fictional supervised session and balanced plate calculation.'],
    'diner-receipt': ['The diner receipt', 'Your shared order, assumptions, and money calculation.'],
    'schedule-proof': ['Verified timeline', 'Documents placed in an order that separates a claim from proof.'],
  };
  const entry = missions[id];
  return { label: entry?.[0] || id.replace(/[-_]/g, ' '), description: entry?.[1] || 'Found through your choices in BubVille.' };
}

export function artifactText(result) {
  const a=result?.artifact;if(!a||typeof a!=='object')return '';
  const cash=value=>'$'+(Number(value)/100).toFixed(2);
  const lines=[];
  if(result.id==='stem') {
    lines.push(`Variable tested: ${a.variable}`,`Prediction: ${a.prediction}`,'Trial | Force (N) | Mass (kg) | Surface | Distance (m)');
    (a.trials||[]).forEach((row,index)=>lines.push(`${index+1} | ${row.force} | ${row.mass} | ${row.surface} | ${row.distance}`));
    lines.push(`Distance change: ${a.change} m`,`Your explanation: ${a.note||''}`);
  } else if(result.id==='football') {
    lines.push(`Total gain: ${a.totalYards} yards`,`First downs: ${a.firstDowns}`,`Touchdown: ${a.points} points`);
    (a.plays||[]).forEach((row,index)=>lines.push(`Play ${index+1}: ${Object.entries(row).filter(([key,value])=>typeof value!=='object').map(([key,value])=>`${key.replace(/([A-Z])/g,' $1')}: ${value}`).join(' · ')}`));
    lines.push(`Your reasoning: ${a.note||''}`);
  } else if(result.id==='basketball') {
    lines.push('Successful shots | Distance (m) | Angle (degrees) | Release speed (m/s)');
    (a.successfulArcs||[]).forEach((row,index)=>lines.push(`${index+1} | ${row.distance} | ${row.angle} | ${row.speed}`));
    lines.push(`Two-point attempts: ${a.twoAttempts}`,`Three-point attempts: ${a.threeAttempts}`,`Expected points in this model: ${a.expectedPoints}`,`Your explanation: ${a.note||''}`);
  } else if(result.id==='weights') {
    const labels={warm:'Warm up',check:'Check the setup',practice:'Supervised light practice',recover:'Recover and check in',reset:'Reset the room'};
    lines.push(`Session order: ${(a.order||[]).map(key=>labels[key]||key).join(' / ')}`);
    (a.builds||[]).forEach((row,index)=>lines.push(`Rack ${index+1}: ${Object.entries(row).map(([key,value])=>`${key}: ${Array.isArray(value)?value.join(' + '):value}`).join(' · ')}`));
    for(const [key,value] of Object.entries(a.schedule||{}))lines.push(`${key.replace('Minutes','')}: ${value} minutes`);
    lines.push(`Your question for the coach: ${a.coachQuestion||''}`);
  } else if(result.id==='diner') {
    lines.push(`Burger: ${cash(a.order?.burger)}`,`Fries: ${cash(a.order?.fries)}`,`Drinks: ${(a.order?.drinks||[]).join(', ')}`,`Subtotal: ${cash(a.subtotal)}`,`Fictional tax: ${cash(a.tax)}`,`Selected practice tip: ${cash(a.tip)}`,`Total: ${cash(a.total)}`);
    (a.payments||[]).forEach((payment,index)=>lines.push(`Person ${index+1}: ${cash(payment)}`));
    lines.push(`Your payment request: ${a.request||''}`);
  } else if(result.id==='investigation') {
    for(const [event,time] of Object.entries(a.officialTimes||{}))lines.push(`${event}: ${time}`);
    lines.push(`Restored credit: ${(a.restoredCredit||[]).join(', ')}`);
    (a.timeline||[]).forEach(row=>lines.push(`${row.time} · ${row.event}`));
    lines.push(`Sources: ${(a.sources||[]).join(', ')}`,`Your correction: ${a.correction||''}`);
  } else if(a.kind==='student-observation') {
    const names={home:'Max’s place',school:'Wildcat High School',lab:'The Acorn Lab',court:'BubVille Courts',gym:'Wildcat Training Room',diner:'Bub’s Burger Diner',stadium:'Wildcat Field'};
    const labels={packed:'Packed priorities',document:'Document shown',seen:'Compared',time:'Verified time',force:'Fan force (N)',measured:'Short test recorded',zone:'Shot zone',left:'Left plates (kg)',right:'Right plates (kg)',portions:'People sharing',cost:'Burger-only share ($)',gain:'Gain (yards)',remaining:'Yards still needed'};
    lines.push(`Location: ${names[a.locationId]||a.locationId}`);
    for(const [key,value] of Object.entries(a.input||{}))lines.push(`${labels[key]||key}: ${Array.isArray(value)?value.join(', '):typeof value==='boolean'?(value?'yes':'no'):value}`);
    const resultLabels={forceN:'Fan force (N)',massKg:'Cart mass (kg)',durationSeconds:'Duration (seconds)',distanceMetres:'Distance (metres)',surface:'Surface'};
    for(const [key,value] of Object.entries(a.modelResult||{}))lines.push(`${resultLabels[key]||key.replace(/([A-Z])/g,' $1')}: ${Array.isArray(value)?value.join(', '):typeof value==='object'?Object.entries(value).map(([label,answer])=>`${label}: ${answer}`).join(', '):value}`);
    lines.push(`Your observation: ${a.note||''}`);
    if(a.comparison)lines.push(`Your cultural comparison: ${a.comparison}`);
  } else {
    for(const [key,value] of Object.entries(a))if(typeof value==='string'||typeof value==='number')lines.push(`${key.replace(/([A-Z])/g,' $1')}: ${value}`);
  }
  return lines.join('\n');
}

function evidenceCards(state, progress) {
  return `<div class="v3-evidence-grid">${progress.evidence.map((id, index) => {
    const meta = evidenceMeta(id), result = Object.values(state.missions).find(item => item.evidenceId === id), observation = state.townFindings?.[id];
    const report=artifactText(result||observation);
    return `<article class="v3-evidence-card"><span class="v3-evidence-tag">${result ? 'FIELD TEST' : observation ? 'TOWN OBSERVATION' : 'STORY FINDING'} · ${String(index + 1).padStart(2,'0')}</span><h3>${esc(meta.label || meta.title)}</h3><p>${esc(result?.summary || observation?.summary || meta.description || meta.text)}</p>${result ? `<div class="evidence-status">${icon('circle-check')}Mission completed · your work is recorded</div>` : ''}${report?`<details class="artifact-details"><summary>Open your results and explanation</summary><pre class="artifact-report">${esc(report)}</pre></details>`:''}<label class="note-label" for="note-${esc(id)}">What does this actually show?</label><textarea id="note-${esc(id)}" data-note="${esc(id)}" rows="3" maxlength="3000" placeholder="Separate what you observed from what you suspect.">${esc(state.notes[id] || '')}</textarea><small class="saved-note">Saved on this device as you write.</small></article>`;
  }).join('') || `<div class="empty-state"><h2>No evidence. Yet.</h2><p>Choices and completed missions add findings here. Start with the schedule investigation or follow Graham’s trail in the story.</p><button class="button primary" data-action="mission" data-mission="investigation">${icon('file-search')}Open the investigation</button></div>`}</div>`;
}

function writingStudio(state, selectedId) {
  const brief = WRITING_BRIEFS.find(item => item.id === selectedId) || WRITING_BRIEFS[0];
  return `<div class="writing-layout"><nav class="writing-briefs" aria-label="Writing briefs">${WRITING_BRIEFS.map(item => `<button class="writing-brief ${item.id===brief.id?'active':''}" data-action="writing-brief" data-brief="${item.id}" aria-pressed="${item.id===brief.id}"><small>${item.tag}</small><strong>${item.title}</strong>${state.writing[item.id]?.trim() ? `<span>${icon('check')}Draft saved</span>` : ''}</button>`).join('')}</nav><article class="writing-desk"><div class="eyebrow">${brief.tag}</div><h2>${brief.title}</h2><p>${brief.prompt}</p><label for="writing-draft">Your take</label><textarea id="writing-draft" data-writing="${brief.id}" rows="7" maxlength="3000" placeholder="${esc(brief.starter)}">${esc(state.writing[brief.id] || '')}</textarea><div class="writing-status"><span id="draft-count">${(state.writing[brief.id] || '').trim().split(/\s+/).filter(Boolean).length} words</span><span>Saved on this device</span></div><div class="self-check"><h3>Before you send it</h3>${brief.check.map((item,index)=>`<label><input type="checkbox" aria-label="${esc(item)}"><span>${item}</span></label>`).join('')}</div><details class="model-take"><summary>Compare with one possible response</summary><p>${brief.example}</p><small>This is an example. Your answer can be different and still work.</small></details><button class="button light" data-action="export-casebook">${icon('download')}Export your casebook</button></article></div>`;
}

function languageDesk(state, words, query) {
  const term = query.toLocaleLowerCase();
  const filtered = words.filter(word => [word.term,word.meaning,word.serbian].some(value => String(value).toLocaleLowerCase().includes(term)));
  return `<div class="language-intro"><div><h2>Words you can use immediately.</h2><p>Hear a phrase, find where it fits, then use it in your own message. Your drafts live in the writing desk.</p></div><input class="search-input" type="search" id="word-search" aria-label="Search useful language" placeholder="Find a phrase…" value="${esc(query)}"></div><div class="word-grid" id="word-grid">${languageCards(state,filtered)}</div>`;
}

export function languageCards(state, words) {
  return words.map(word=>`<article class="word-card"><button class="word-save ${state.savedWords.includes(word.term)?'saved':''}" data-action="save-word" data-word="${esc(word.term)}" aria-label="${state.savedWords.includes(word.term)?'Remove':'Save'} ${esc(word.term)}" aria-pressed="${state.savedWords.includes(word.term)}">${icon(state.savedWords.includes(word.term)?'check':'bookmark')}</button><h2>${esc(word.term)}</h2><p class="meaning">${esc(word.meaning)}</p><p class="serbian" lang="sr-Latn">${esc(word.serbian)}</p><p class="example">${esc(word.example)}</p><button class="word-play" data-action="listen-word" data-word="${esc(word.term)}">${icon('volume-2')}Hear it</button><button class="word-play" data-action="case-tab" data-tab="writing">${icon('notebook-pen')}Use it in a message</button></article>`).join('') || '<p class="empty-state">No matching phrases. Try a different word.</p>';
}

export function renderCasebook({state,progress,words,tab='evidence',brief='claim',query=''}) {
  const notes = Object.values(state.notes).filter(note=>note.trim()).length;
  return `${pageTop('YOUR CASE. YOUR WORDS.','Make it make sense.','Evidence you found. Decisions you can explain. Messages worth sending.',`<button class="button light" data-action="export-casebook">${icon('download')}Export</button>`)}<div class="casebook-stats"><span>${progress.evidence.length} findings</span><span>${notes} field notes</span><span>${Object.values(state.writing).filter(value=>value.trim()).length} drafts</span><span>${progress.missionCount}/6 missions</span></div><nav class="casebook-tabs" aria-label="Casebook sections">${[['evidence','Evidence board','file-search'],['writing','Writing desk','notebook-pen'],['language','Useful language','message-circle']].map(([id,label,symbol])=>`<button class="tab-button ${tab===id?'active':''}" data-action="case-tab" data-tab="${id}" aria-pressed="${tab===id}">${icon(symbol)}${label}</button>`).join('')}</nav><section class="v3-casebook">${tab==='writing'?writingStudio(state,brief):tab==='language'?languageDesk(state,words,query):evidenceCards(state,progress)}</section>`;
}

export function exportCasebookText(state, progress) {
  const lines = [`AMERICAN DAY — BUBVILLE CASEBOOK`, `Student: ${state.player.name}`, '', 'EVIDENCE & FIELD NOTES'];
  for (const id of progress.evidence) { const meta=evidenceMeta(id),result=Object.values(state.missions).find(item=>item.evidenceId===id)||state.townFindings?.[id];lines.push(`\n${meta.label || meta.title}`,result?.summary||meta.description||meta.text||'');if(result)lines.push(artifactText(result));lines.push(`Field note: ${state.notes[id] || '(No note added)'}`); }
  lines.push('\nYOUR WRITING');
  for (const brief of WRITING_BRIEFS) if (state.writing[brief.id]) lines.push(`\n${brief.title}`,state.writing[brief.id]);
  lines.push('\nYOUR ROUTE');
  for (const entry of progress.entries) lines.push(`${entry.scene.time} · ${entry.scene.title}`,`Choice: ${entry.choice.label}`,`Result: ${entry.choice.reply}`,'');
  lines.push('A fictional Wildcat High adventure. Notes are the student’s own work.');
  return lines.join('\n');
}
