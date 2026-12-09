const escape = value => String(value ?? '').replace(/[&<>"']/g, char => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[char]));

/** The cinematic home screen. The app owns all navigation and game state. */
export function renderLanding({ state, progress, icon }) {
  const p = progress || { count: 0, xp: 0 };
  const started = Boolean(state?.started);
  const action = started ? 'resume' : 'start';
  const friends = [
    { name: 'Max', color: '#dbfa70' },
    { name: 'Matt', color: '#9cc7f4' },
    { name: 'Garrett', color: '#ff9b72' },
    { name: 'Jonny', color: '#c6b0ec' },
    { name: 'Graham', color: '#8ed6bd' },
  ];
  const chapters = [
    { index: 0, label: 'BEFORE THE BELL', title: 'Alarm. Hoodie. Go.', copy: 'A new room. A new routine. Your first move.', image: 'scene-bedroom.webp' },
    { index: 3, label: 'THE SCHOOL DAY', title: 'Find your people.', copy: 'The hallway is loud. Your next hello matters.', image: 'scene-school.webp' },
    { index: 6, label: 'AFTER THE BELL', title: 'This is your thing.', copy: 'A club, a crew, a plan you didn’t see coming.', image: 'hero.webp' },
    { index: 9, label: 'WHEN THE LIGHTS COME ON', title: 'Make it a night.', copy: 'The game. The group chat. The story you’ll tell.', image: 'scene-evening.webp' },
  ];
  return `<div class="landing">
    <section class="cinema-hero" aria-labelledby="hero-title">
      <img class="cinema-hero-image" src="/assets/hero.webp" alt="Five teenage friends walking toward an American high school and yellow bus on a hazy morning" fetchpriority="high">
      <div class="cinema-hero-shade"></div>
      <div class="hero-topline"><span>${icon('map-pin')} BROOKFIELD, USA</span><span>A STORY YOU PLAY</span></div>
      <div class="cinema-hero-copy">
        <div class="hero-overline"><span class="hero-rule"></span> ONE DAY. EVERY CHOICE IS YOURS.</div>
        <h1 id="hero-title">YOU’RE<br>THE NEW<br><span>KID.</span></h1>
        <p>Five new friends. A film due tonight. A Friday that refuses to go to plan.</p>
        <div class="hero-actions">
          <button class="button primary hero-start" data-action="${action}">${icon('play')} ${started ? state.completed ? 'Revisit my day' : 'Continue my day' : 'Start my day'}</button>
          <button class="hero-how" data-action="how">${icon('circle-play')} How this plays</button>
        </div>
        <div class="hero-footnote">ENGLISH OUT IN THE REAL WORLD.</div>
      </div>
      <div class="hero-episode"><span>TONIGHT’S MISSION</span><strong>60 SECONDS.<br>MAKE IT COUNT.</strong><span>SERBIA ${icon('globe')} USA</span></div>
      <div class="hero-bottomline"><span>${icon('headphones')} LISTEN. CHOOSE. GET INTO IT.</span><span>NO ACCOUNT REQUIRED</span></div>
    </section>

    <div class="day-status-strip">
      <div class="day-status-title">${icon(started ? 'bookmark' : 'ticket')}<span>${started ? 'YOUR DAY IS WAITING' : 'YOUR ALL-DAY PASS'}<strong>${started ? `${p.count} / 12 moments discovered` : 'One American day. Your version.'}</strong></span></div>
      <div class="day-status-details"><span><strong>12</strong> STORY MOMENTS</span><span><strong>5</strong> NEW FRIENDS</span><span>${icon('users')} SOLO OR WHOLE CLASS</span></div>
      ${started ? `<div class="day-status-xp">${icon('star')} ${p.xp} XP</div>` : ''}
    </div>

    <section class="episode-section" aria-labelledby="episode-heading">
      <div class="section-heading"><div><div class="eyebrow">THIS DAY HAS RANGE</div><h2 id="episode-heading">YOUR FIRST DAY.<br>ANYTHING BUT ORDINARY.</h2></div><p>A morning that starts with “hey.”<br>A night that ends with “remember when?”</p></div>
      <div class="chapter-grid filmstrip">${chapters.map(chapter => {
        const discovered = Boolean(state?.answers?.[chapter.index]);
        const available = started && (discovered || state.scene >= chapter.index);
        return `<button class="chapter-card" data-action="chapter-preview" data-index="${chapter.index}" aria-label="${escape(chapter.title)} ${discovered ? 'Discovered chapter' : available ? 'Available chapter' : 'Preview this part of the day'}"><div class="chapter-art"><img src="/assets/${chapter.image}" alt="" loading="lazy"><span class="chapter-time">${chapter.label}</span><span class="chapter-lock">${icon(discovered ? 'check' : available ? 'play' : 'lock')}</span></div><div class="chapter-content"><h3>${chapter.title}</h3><p>${chapter.copy}</p><span class="chapter-status">${discovered ? 'YOU WERE HERE' : available ? 'PICK UP YOUR STORY' : 'COMING UP IN YOUR DAY'}</span></div></button>`;
      }).join('')}</div>
    </section>

    <section class="crew-section" aria-labelledby="crew-heading"><div class="crew-intro"><div class="eyebrow">THE GROUP CHAT STARTS HERE</div><h2 id="crew-heading">MEET YOUR PEOPLE.</h2><p>Different personalities. Different plans.<br>One more place at the table.</p></div><div class="crew-line">${friends.map(friend => `<button class="crew-person" data-action="cast" data-character="${friend.name}" aria-label="Meet ${friend.name}"><span class="crew-initial" style="--cast-color:${friend.color}" aria-hidden="true">${friend.name[0]}</span><strong>${friend.name}</strong></button>`).join('')}</div></section>

    <section class="after-hours" aria-labelledby="after-hours-heading"><img src="/assets/scene-evening.webp" alt="Teenage friends sharing a conversation outside a glowing diner at night" loading="lazy"><div class="after-hours-shade"></div><div class="after-hours-copy"><div class="eyebrow">THE BEST PART? YOU’RE IN IT.</div><h2 id="after-hours-heading">ONE FRIDAY.<br>MAKE THE FINAL CUT.</h2><p>Catch the bus. Find your crew. Save the film. Bring a little of Serbia into the frame.</p><button class="button primary" data-action="${action}">${icon('play')} ${started ? 'Back to my story' : 'Let’s make a day of it'}</button></div></section>

    <section class="play-options" aria-label="More ways to play"><button class="play-option" data-action="nav" data-page="town"><span class="play-option-icon">${icon('map')}</span><span><strong>TAKE THE LONG WAY HOME.</strong><span>Explore your new neighborhood in 3D.</span></span>${icon('compass')}</button><button class="play-option" data-action="nav" data-page="arcade"><span class="play-option-icon">${icon('gamepad-2')}</span><span><strong>GOT A MINUTE?</strong><span>Quick games. A few good words. Your high score.</span></span>${icon('zap')}</button><button class="play-option" data-action="host"><span class="play-option-icon">${icon('monitor')}</span><span><strong>MAKE IT A WHOLE-CLASS THING.</strong><span>One screen. Vote together. See where it goes.</span></span>${icon('users')}</button></section>
    <p class="landing-smallprint">A fictional exchange day made for curious minds in Serbia. Your choices and progress stay in this browser.</p>
  </div>`;
}
