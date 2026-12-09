const escape = value => String(value ?? '').replace(/[&<>"']/g, char => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[char]));
const number = value => Math.max(0, Math.floor(Number(value) || 0));

const CAST = [
  { id: 'max', name: 'Max', role: 'THE GOOD GUY', line: 'Popular without trying. Always in your corner.', color: '#dbfa70' },
  { id: 'matt', name: 'Matt', role: 'THE PROBLEM', line: 'Self-declared heartthrob. Actual troublemaker.', color: '#ff8a65' },
  { id: 'garrett', name: 'Garrett', role: 'THE BACKUP', line: 'Stands up to Matt. Takes kidney beans seriously.', color: '#c1d4a0' },
  { id: 'jonny', name: 'Jonny', role: 'THE BRAINS', line: 'Science genius. Acorn on the outside.', color: '#e9c66b' },
  { id: 'graham', name: 'Graham', role: 'THE DOG', line: 'Matt’s dog. Absolutely nobody’s employee.', color: '#b8cbe4' },
];

const MISSIONS = [
  { id: 'stem', icon: 'flask-conical', category: 'SCIENCE LAB', name: 'The acorn experiment.', copy: 'Change one variable. Test a theory. Help the scientist inside the nut.', image: 'scene-stem.webp', color: '#dbfa70' },
  { id: 'football', icon: 'trophy', category: 'FRIDAY NIGHT LIGHTS', name: 'Move the chains.', copy: 'Read the field. Make your move. Handle the pressure.', image: 'scene-football.webp', color: '#ff9b72' },
  { id: 'basketball', icon: 'circle', category: 'THE SCHOOL GYM', name: 'The shot lab.', copy: 'Build the arc. Read your data. Pick the smarter shot.', image: 'scene-court.webp', color: '#eac573' },
  { id: 'weights', icon: 'dumbbell', category: 'THE WEIGHT ROOM', name: 'The coach’s blueprint.', copy: 'Work out the load before the bragging starts.', image: 'scene-court.webp', color: '#a8c4e9' },
  { id: 'diner', icon: 'utensils', category: 'THE DINER', name: 'The burger coalition.', copy: 'Big portions. Real decisions. An unreasonable amount of cheese.', image: 'scene-diner.webp', color: '#ff9b72' },
  { id: 'investigation', icon: 'search', category: 'THE INVESTIGATION', name: 'The schedule switch.', copy: 'Follow the clues. Check the story. Decide what adds up.', image: 'hero.webp', color: '#c9d994' },
];

/** App navigation and state remain owned by app.js. All controls are real app actions. */
export function renderLanding({ state, progress, icon, avatar }) {
  const p = progress || {};
  const started = Boolean(state?.started);
  const action = started ? 'resume' : 'start';
  const evidence = Array.isArray(p.evidence) ? p.evidence.length : 0;
  const items = Array.isArray(p.items) ? p.items.length : 0;
  const decisions = number(p.count);
  const missions = number(p.missionCount);
  const endings = number(p.endingCount);
  const startLabel = started ? (state.completed ? 'Revisit my story' : 'Continue the story') : 'Start my story';

  return `<div class="v3-landing">
    <section class="v3-hero" aria-labelledby="v3-hero-heading">
      <div class="v3-hero-top"><span>${icon('map-pin')} BUBVILLE, USA</span><span>WILDCAT HIGH SCHOOL</span></div>
      <div class="v3-hero-stage">
        <div class="v3-hero-media"><img src="/assets/hero.webp" alt="Max, Matt, Garrett with his kidney beans, Jonny in an acorn mascot costume, and Graham the scruffy dog outside Wildcat High School" width="1672" height="941" fetchpriority="high"><div class="v3-hero-shade"></div></div>
        <div class="v3-hero-copy">
          <div class="v3-kicker"><span></span> A CHOOSE-YOUR-OWN-CHAOS ADVENTURE</div>
          <h1 id="v3-hero-heading">NEW KID.<br>BIG<br><em>TROUBLE.</em></h1>
          <p>A sabotaged festival. An acorn with a plan. A dog who refuses to take orders. Your first day just got interesting.</p>
          <div class="v3-hero-actions"><button class="button primary v3-start" data-action="${action}">${icon('play')} ${startLabel}</button><button class="v3-text-button" data-action="how">How to play ${icon('arrow-up-right')}</button></div>
          <span class="v3-hero-caption">YOUR CHOICES. YOUR ALLIES. YOUR ENDING.</span>
        </div>
      </div>
      <div class="v3-hero-bottom"><span>${icon('headphones')} LISTEN · EXPLORE · DECIDE</span><span>FOUR HUMANS. ONE DOG. AND YOU.</span></div>
    </section>

    <section class="v3-status" aria-label="Your adventure progress">
      <div class="v3-status-intro"><span class="v3-status-mark">${icon(started ? 'bookmark' : 'ticket')}</span><div><span class="v3-label">${started ? (state.completed ? 'YOUR BUBVILLE STORY' : 'YOUR CASE IS OPEN') : 'WELCOME TO THE NEIGHBORHOOD'}</span><strong>${started ? `${decisions} ${decisions === 1 ? 'decision' : 'decisions'} made. The rest is up to you.` : 'Small town. Extremely questionable decisions.'}</strong></div></div>
      ${started ? `<div class="v3-status-stats"><span><strong>${evidence}</strong> clues found</span><span><strong>${missions}</strong> missions cleared</span><span><strong>${number(p.xp)}</strong> XP earned</span></div>` : `<div class="v3-status-note">${icon('git-branch')} Branching paths. Different endings.</div>`}
    </section>

    <section class="v3-cast-section" aria-labelledby="v3-cast-heading">
      <div class="v3-section-heading"><div><div class="v3-kicker">THE WELCOME COMMITTEE IS COMPLICATED</div><h2 id="v3-cast-heading">MEET THE<br><span>USUAL SUSPECTS.</span></h2></div><p>Max has your back. Matt has an ego.<br>Jonny has a robot. Garrett brought beans.<br>Graham is already off the leash.</p></div>
      <div class="v3-cast-grid">${CAST.map(person => `<button class="v3-cast-card" data-action="cast" data-character="${person.name}" aria-label="Meet ${person.name}, ${escape(person.role.toLowerCase())}" style="--cast-accent:${person.color}"><span class="v3-cast-portrait"><img src="/assets/cast-${person.id}.webp" alt="${person.id === 'graham' ? 'Graham, a scruffy terrier with a stolen sneaker' : person.id === 'jonny' ? 'Jonny wearing his acorn mascot costume and holding a robot' : `${person.name}, a fictional teenager at Wildcat High`}" width="1122" height="1402" loading="lazy"><span class="v3-cast-number" aria-hidden="true">${String(CAST.indexOf(person) + 1).padStart(2, '0')}</span><span class="v3-cast-open" aria-hidden="true">${icon('arrow-up-right')}</span></span><span class="v3-cast-info"><span class="v3-label">${person.role}</span><strong>${person.name}</strong><span class="v3-cast-line">${person.line}</span></span></button>`).join('')}</div>
      <p class="v3-aside-note">${icon('sparkles')} Yes, the Wildcats’ mascot is an acorn. Jonny can explain. He has diagrams.</p>
    </section>

    <section class="v3-missions-section" aria-labelledby="v3-missions-heading">
      <div class="v3-section-heading"><div><div class="v3-kicker">GET YOUR HANDS INTO THE STORY</div><h2 id="v3-missions-heading">THIS TOWN<br><span>DOESN’T DO BORING.</span></h2></div><div class="v3-heading-aside"><p>Science, sports, food, and a suspiciously eventful school festival. Pick a mission and get involved.</p><button class="v3-text-button" data-action="nav" data-page="arcade">All missions ${icon('arrow-up-right')}</button></div></div>
      <div class="v3-mission-grid">${MISSIONS.map(mission => `<button class="v3-mission-card" data-action="mission" data-mission="${mission.id}" style="--mission-accent:${mission.color}" aria-label="Play ${escape(mission.name)} ${escape(mission.category.toLowerCase())} mission"><span class="v3-mission-art"><img src="/assets/${mission.image}" alt="" loading="lazy" width="1672" height="941"><span class="v3-mission-badge">${icon(mission.icon)}</span></span><span class="v3-mission-body"><span class="v3-mission-meta">${mission.category}</span><strong class="v3-mission-title">${mission.name}</strong><span class="v3-mission-objective">${mission.copy}</span><span class="v3-mission-footer">PLAY THE MISSION ${icon('arrow-up-right')}</span></span></button>`).join('')}</div>
    </section>

    <section class="v3-case-teaser" aria-labelledby="v3-case-heading">
      <div class="v3-case-copy"><div class="v3-kicker">IT’S ALL CONNECTED. PROBABLY.</div><h2 id="v3-case-heading">DON’T JUST<br>WATCH IT HAPPEN.<br><span>CHANGE THE STORY.</span></h2><p>Choose who to trust. Keep the things you find. Collect evidence before making your call. The route through BubVille belongs to you.</p><div class="v3-case-actions"><button class="button primary" data-action="${action}">${icon('git-branch')} ${started ? 'Back to my story' : 'Make my first move'}</button><button class="v3-text-button" data-action="nav" data-page="wordbook">Open the casebook ${icon('arrow-up-right')}</button></div></div>
      <div class="v3-case-board" aria-label="Tools for your investigation">
        <div class="v3-board-top"><span>${icon('book-open')} YOUR CASE FILE</span><span class="v3-file-status">${started ? 'IN PROGRESS' : 'READY WHEN YOU ARE'}</span></div>
        <button class="v3-board-card" data-action="nav" data-page="wordbook"><span class="v3-board-icon">${icon('scan-search')}</span><span><strong>Follow the evidence.</strong><span>${started ? `${evidence} ${evidence === 1 ? 'clue' : 'clues'} collected · ${items} ${items === 1 ? 'item' : 'items'} in your bag` : 'Clues, useful items, and words worth keeping.'}</span></span>${icon('arrow-up-right')}</button>
        <button class="v3-board-card" data-action="nav" data-page="town"><span class="v3-board-icon">${icon('map')}</span><span><strong>Take a different turn.</strong><span>The school, the stadium, the diner. Explore BubVille.</span></span>${icon('arrow-up-right')}</button>
        <button class="v3-board-card" data-action="nav" data-page="passport"><span class="v3-board-icon">${icon('git-branch')}</span><span><strong>See where you ended up.</strong><span>${started ? `${decisions} decisions · ${endings} ${endings === 1 ? 'ending' : 'endings'} discovered` : 'Your decisions leave a trail. Your ending is earned.'}</span></span>${icon('arrow-up-right')}</button>
        <div class="v3-board-scribble">Trust your instincts.<span>Maybe not Matt’s.</span></div>
      </div>
    </section>

    <section class="v3-closing" aria-labelledby="v3-closing-heading"><img src="/assets/scene-football.webp" alt="Jonny in his acorn costume and Max under the stadium lights while Graham runs away with a field cone" width="1672" height="941" loading="lazy"><div class="v3-closing-shade"></div><div class="v3-closing-copy"><div class="v3-kicker">BUBVILLE IS WAITING.</div><h2 id="v3-closing-heading">LET’S MAKE<br>A TERRIBLE<br><span>FIRST IMPRESSION.</span></h2><p>Or a brilliant one. That part is your call.</p><button class="button primary" data-action="${action}">${icon('play')} ${startLabel}</button></div></section>

    <div class="v3-play-options"><button data-action="host"><span>${icon('monitor')}</span><span><strong>Bring the whole class.</strong><span>One screen. Vote together. Argue about the dog.</span></span>${icon('arrow-up-right')}</button><button data-action="how"><span>${icon('languages')}</span><span><strong>A little help, when you want it.</strong><span>Spoken English, optional Serbian help, your own pace.</span></span>${icon('arrow-up-right')}</button></div>
    <p class="v3-smallprint">A fictional American teen adventure. Your choices and progress stay in this browser. No account needed.</p>
  </div>`;
}
