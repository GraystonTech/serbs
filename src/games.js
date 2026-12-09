/** American Day arcade. Original games, no network, accounts, or dependencies. */

const IDIOMS = [
  { id: 'luck', english: 'Break a leg!', serbian: 'Srećno!', hint: 'A friendly way to wish someone good luck before a performance.' },
  { id: 'greeting', english: 'What’s up?', serbian: 'Šta ima?', hint: 'A casual greeting. Nobody is asking you to look at the ceiling.' },
  { id: 'easy', english: 'A piece of cake', serbian: 'Nešto veoma lako', hint: 'An easy task — no actual cake required.' },
  { id: 'wait', english: 'Hang on a second.', serbian: 'Sačekaj trenutak.', hint: 'A request to wait briefly.' },
  { id: 'agree', english: 'Sounds good!', serbian: 'Zvuči dobro!', hint: 'A friendly way to agree with a suggestion.' },
  { id: 'tired', english: 'I’m beat.', serbian: 'Baš sam umoran/umorna.', hint: 'You are very tired, perhaps after a busy school day.' },
];

const MENU = {
  meals: [
    { id: 'burger', name: 'Veggie burger', price: 650, icon: 'burger' },
    { id: 'cheese', name: 'Grilled cheese', price: 500, icon: 'sandwich' },
    { id: 'wrap', name: 'Chicken wrap', price: 600, icon: 'wrap' },
  ],
  drinks: [
    { id: 'water', name: 'Water', price: 0, icon: 'water' },
    { id: 'lemonade', name: 'Lemonade', price: 200, icon: 'lemon' },
    { id: 'shake', name: 'Milkshake', price: 350, icon: 'shake' },
  ],
};

const FOOD_ICONS = {
  burger: '<path d="M4 9a8 8 0 0 1 16 0ZM3 13h18M4 17h16l-1 4H5zM5 9h14M8 5h.01M13 4h.01M16 6h.01"/>',
  sandwich: '<path d="m3 19 9-15 9 15ZM3 19h18M6 15h12M9 11h6"/>',
  wrap: '<path d="m5 9 5 12h4l5-12M5 9c0-8 14-8 14 0ZM8 12l9-3M9 16l6-3"/>',
  water: '<path d="M6 5h12l-2 16H8zM7 10h10M10 2h4"/>',
  lemon: '<path d="M6 7h12l-2 14H8zM7 12h10M13 9l3-7h4"/><circle cx="7" cy="6" r="4"/>',
  shake: '<path d="M6 9h12l-2 12H8zM5 9h14M8 5c0-4 8-4 8 0M6 9V7a2 2 0 0 1 2-2h8a2 2 0 0 1 2 2v2M14 5l2-4"/>',
};

const money = (cents) => `${cents < 0 ? '−' : ''}$${(Math.abs(cents) / 100).toFixed(2)}`;
const clamp = (value, low, high) => Math.min(high, Math.max(low, value));
const shuffled = (items) => {
  const copy = [...items];
  for (let i = copy.length - 1; i > 0; i -= 1) {
    const j = Math.floor(Math.random() * (i + 1));
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  return copy;
};
const icon = (name) => `<svg class="icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${FOOD_ICONS[name] || ''}</svg>`;

/**
 * @param {'match'|'hoops'|'locker'|'budget'} type
 * @param {HTMLElement} container
 * @param {{onComplete?: (result: {type: string, score: number, max: number}) => void, playSound?: (sound: string) => void}} options
 * @returns {{dispose: () => void}}
 */
export function mountGame(type, container, options = {}) {
  if (!(container instanceof HTMLElement)) throw new TypeError('mountGame needs an HTML container.');
  let disposed = false;
  const cleanups = [];
  const sound = (name) => { if (!disposed) options.playSound?.(name); };
  const finish = (score, max) => { if (!disposed) options.onComplete?.({ type, score, max }); };
  const listen = (target, event, handler, config) => {
    target.addEventListener(event, handler, config);
    cleanups.push(() => target.removeEventListener(event, handler, config));
  };
  const state = { get disposed() { return disposed; }, listen, sound, finish, cleanup: (fn) => cleanups.push(fn) };
  container.replaceChildren();
  const games = { match: mountMatch, hoops: mountHoops, locker: mountLocker, budget: mountBudget };
  if (!games[type]) {
    const p = document.createElement('p'); p.textContent = 'This game is unavailable. Please choose another challenge.';
    container.append(p);
  } else {
    games[type](container, state);
  }
  return {
    dispose() {
      if (disposed) return;
      disposed = true;
      cleanups.splice(0).reverse().forEach((fn) => { try { fn(); } catch { /* Continue releasing the other resources. */ } });
      container.replaceChildren();
    },
  };
}

function mountMatch(container, game) {
  let selectedEnglish = null;
  let selectedSerbian = null;
  let complete = false;
  const matched = new Set();
  container.innerHTML = `
    <div class="game-header"><span>Make the connection.</span><output class="game-score" aria-label="Matched phrases">0 / 6 matched</output></div>
    <div class="match-grid">
      <div class="match-column" role="group" aria-label="English phrases"><strong style="font-size:14px;margin-bottom:3px">English</strong>${shuffled(IDIOMS).map((item) => `<button type="button" class="match-button" data-game="english" data-id="${item.id}" aria-pressed="false">${item.english}</button>`).join('')}</div>
      <div class="match-column" role="group" aria-label="Serbian meanings"><strong style="font-size:14px;margin-bottom:3px">Srpski</strong>${shuffled(IDIOMS).map((item) => `<button type="button" class="match-button" data-game="serbian" data-id="${item.id}" aria-pressed="false">${item.serbian}</button>`).join('')}</div>
    </div>
    <p class="game-feedback" role="status" aria-live="polite">Choose an English phrase and its Serbian meaning. Take your time.</p>
    <div class="game-controls"><button type="button" class="button light" data-game="reset">Shuffle &amp; play again</button><span style="font-size:13px;color:var(--muted)">No timer. No penalties.</span></div>`;
  const score = container.querySelector('.game-score');
  const feedback = container.querySelector('.game-feedback');
  function clearSelection() {
    container.querySelectorAll('.match-button.selected').forEach((button) => { button.classList.remove('selected'); button.setAttribute('aria-pressed', 'false'); });
    selectedEnglish = null;
    selectedSerbian = null;
  }
  game.listen(container, 'click', (event) => {
    const button = event.target.closest('button[data-game]');
    if (!button || !container.contains(button)) return;
    if (button.dataset.game === 'reset') {
      // Reuse the existing delegated listener; only reorder the cards.
      matched.clear(); complete = false; clearSelection();
      ['english', 'serbian'].forEach((side) => {
        const column = container.querySelector(`[data-game="${side}"]`).parentElement;
        shuffled([...column.querySelectorAll('button')]).forEach((item) => {
          item.disabled = false; item.classList.remove('matched', 'wrong'); item.removeAttribute('aria-label'); column.append(item);
        });
      });
      score.textContent = '0 / 6 matched'; feedback.textContent = 'Fresh order, same useful phrases. Find your first match.'; game.sound('click');
      return;
    }
    if (complete || button.disabled) return;
    container.querySelectorAll('.match-button.wrong').forEach((item) => item.classList.remove('wrong'));
    const side = button.dataset.game;
    container.querySelectorAll(`[data-game="${side}"]`).forEach((item) => { item.classList.remove('selected'); item.setAttribute('aria-pressed', 'false'); });
    button.classList.add('selected'); button.setAttribute('aria-pressed', 'true');
    if (side === 'english') selectedEnglish = button.dataset.id;
    else selectedSerbian = button.dataset.id;
    game.sound('click');
    if (!selectedEnglish || !selectedSerbian) return;
    if (selectedEnglish === selectedSerbian) {
      const pair = IDIOMS.find((item) => item.id === selectedEnglish);
      matched.add(pair.id);
      container.querySelectorAll(`[data-id="${pair.id}"]`).forEach((item) => {
        item.classList.remove('selected'); item.classList.add('matched'); item.disabled = true;
        item.setAttribute('aria-pressed', 'false'); item.setAttribute('aria-label', `${item.textContent}. Matched correctly.`);
      });
      score.textContent = `${matched.size} / 6 matched`;
      feedback.textContent = `${pair.english} = ${pair.serbian} ${pair.hint}`;
      game.sound('good');
      clearSelection();
      if (matched.size === IDIOMS.length) {
        complete = true;
        feedback.textContent = 'All six connected! You just made everyday English a little less mysterious.';
        game.finish(6, 6);
      }
    } else {
      container.querySelectorAll('.match-button.selected').forEach((item) => item.classList.add('wrong'));
      clearSelection();
      feedback.textContent = 'Not quite a pair. Pick another phrase and meaning — you can try as often as you like.';
      game.sound('bad');
    }
  });
}

function mountLocker(container, game) {
  let completed = false;
  container.innerHTML = `
    <div class="game-header"><span>Three clues. One combination.</span><span class="game-score">Ridgeway locker</span></div>
    <div class="locker-clues" id="locker-clues"><p><strong>First digit:</strong> What number comes after six?</p><p><strong>Second digit:</strong> Twelve minus four.</p><p><strong>Third digit:</strong> Three plus one.</p></div>
    <form data-game="locker-form" autocomplete="off">
      <div class="locker-display" role="group" aria-label="Three-digit locker combination" aria-describedby="locker-clues">${[1, 2, 3].map((n) => `<label><span class="sr-only">Digit ${n}</span><input class="locker-digit" type="text" inputmode="numeric" pattern="[0-9]" maxlength="1" aria-label="Digit ${n}" data-game="digit" data-index="${n - 1}" required autocomplete="off"></label>`).join('')}</div>
      <p class="game-feedback" role="status" aria-live="polite">Read the clues left to right, then enter your three digits.</p>
      <div class="game-controls"><button type="submit" class="button primary" data-game="unlock">Open my locker</button><button type="button" class="button light" data-game="reset">Clear digits</button></div>
    </form>`;
  const inputs = [...container.querySelectorAll('.locker-digit')];
  const feedback = container.querySelector('.game-feedback');
  const submit = container.querySelector('[data-game="unlock"]');
  const reset = container.querySelector('[data-game="reset"]');
  game.listen(container, 'input', (event) => {
    if (!inputs.includes(event.target) || completed) return;
    event.target.value = event.target.value.replace(/\D/g, '').slice(-1);
    inputs.forEach((input) => input.removeAttribute('aria-invalid'));
    const index = inputs.indexOf(event.target);
    if (event.target.value && index < 2) inputs[index + 1].focus();
  });
  game.listen(container, 'keydown', (event) => {
    const index = inputs.indexOf(event.target);
    if (index < 0) return;
    if (event.key === 'Backspace' && !event.target.value && index > 0) inputs[index - 1].focus();
    if (event.key === 'ArrowLeft' && index > 0) { event.preventDefault(); inputs[index - 1].focus(); }
    if (event.key === 'ArrowRight' && index < 2) { event.preventDefault(); inputs[index + 1].focus(); }
  });
  game.listen(container, 'paste', (event) => {
    const index = inputs.indexOf(event.target);
    if (index < 0 || completed) return;
    const digits = (event.clipboardData?.getData('text') || '').replace(/\D/g, '').slice(0, 3 - index);
    if (!digits) return;
    event.preventDefault();
    [...digits].forEach((digit, offset) => { inputs[index + offset].value = digit; });
    inputs[Math.min(2, index + digits.length)].focus();
  });
  game.listen(container.querySelector('form'), 'submit', (event) => {
    event.preventDefault();
    if (completed) return;
    if (inputs.some((input) => !/^\d$/.test(input.value))) {
      feedback.textContent = 'Enter one number in each box.';
      inputs.find((input) => !/^\d$/.test(input.value))?.focus();
      return;
    }
    if (inputs.map((input) => input.value).join('') === '784') {
      completed = true;
      inputs.forEach((input) => { input.readOnly = true; input.style.background = '#d7efda'; });
      feedback.textContent = 'Click! Your locker is open. Seven, eight, four. Ready for your first class?';
      submit.disabled = true; submit.textContent = 'Locker opened'; reset.textContent = 'Try it again';
      game.sound('good'); game.finish(1, 1);
    } else {
      feedback.textContent = 'Still locked. Check each clue in order. “After” means the next number, and “minus” means subtract.';
      inputs.forEach((input, index) => input.setAttribute('aria-invalid', String(input.value !== '784'[index])));
      game.sound('bad');
      inputs.find((input, index) => input.value !== '784'[index])?.focus();
    }
  });
  game.listen(reset, 'click', () => {
    completed = false; inputs.forEach((input) => { input.value = ''; input.readOnly = false; input.style.background = ''; input.removeAttribute('aria-invalid'); });
    submit.disabled = false; submit.textContent = 'Open my locker'; reset.textContent = 'Clear digits';
    feedback.textContent = 'A fresh start. Read each clue and enter its answer.'; inputs[0].focus(); game.sound('click');
  });
}

function mountBudget(container, game) {
  let meal = null;
  let drink = null;
  let tip = 18;
  let completed = false;
  container.innerHTML = `
    <div class="game-header"><span>A meal, a drink &amp; a little math.</span><span class="game-score">Budget ${money(1200)}</span></div>
    <p style="font-size:13px;color:var(--muted);line-height:1.6">This is an imaginary diner. Game prices, a <strong>fictional 5% sales tax</strong>, and your chosen tip are used for practice. Tax and tip are calculated separately on the subtotal and rounded to cents. Real customs and tax rates vary.</p>
    <fieldset style="border:0;padding:0;margin:20px 0 0"><legend style="font-weight:700;font-size:14px">Choose one meal</legend><div class="budget-items" style="margin-top:10px">${MENU.meals.map((item) => `<button type="button" class="menu-item" data-game="meal" data-id="${item.id}" aria-pressed="false">${icon(item.icon)}<strong>${item.name}</strong><span>${money(item.price)}</span></button>`).join('')}</div></fieldset>
    <fieldset style="border:0;padding:0;margin:0"><legend style="font-weight:700;font-size:14px">Choose one drink</legend><div class="budget-items" style="margin-top:10px">${MENU.drinks.map((item) => `<button type="button" class="menu-item" data-game="drink" data-id="${item.id}" aria-pressed="false">${icon(item.icon)}<strong>${item.name}</strong><span>${item.price === 0 ? 'Free · $0.00' : money(item.price)}</span></button>`).join('')}</div></fieldset>
    <fieldset style="border:0;padding:0;margin:0 0 20px"><legend style="font-weight:700;font-size:14px;margin-bottom:10px">Practice tip · percentage of subtotal</legend><div style="display:flex;gap:10px">${[15, 18, 20].map((n) => `<button type="button" class="button ${n === 18 ? 'dark' : 'light'}" data-game="tip" data-tip="${n}" aria-pressed="${n === 18}">${n}%</button>`).join('')}</div></fieldset>
    <div class="receipt" aria-label="Order receipt"><div class="receipt-row"><span>Subtotal</span><output data-total="subtotal">$0.00</output></div><div class="receipt-row"><span>Fictional tax · 5%</span><output data-total="tax">$0.00</output></div><div class="receipt-row"><span data-tip-label>Practice tip · 18%</span><output data-total="tip">$0.00</output></div><div class="receipt-row total"><span>Total</span><output data-total="total">$0.00</output></div><div class="receipt-row"><span data-remaining-label>Budget remaining</span><output data-total="remaining">$12.00</output></div></div>
    <p class="game-feedback" role="status" aria-live="polite">Choose one meal and one drink to build your order.</p>
    <div class="game-controls"><button type="button" class="button primary" data-game="order" disabled>Place my order</button><button type="button" class="button light" data-game="reset">Start again</button></div>`;
  const feedback = container.querySelector('.game-feedback');
  const order = container.querySelector('[data-game="order"]');
  const receipt = container.querySelector('.receipt');
  const calculate = () => {
    const subtotal = (meal?.price || 0) + (drink?.price || 0);
    const tax = Math.round(subtotal * 5 / 100);
    const tipCents = Math.round(subtotal * tip / 100);
    const total = subtotal + tax + tipCents;
    return { subtotal, tax, tip: tipCents, total, remaining: 1200 - total };
  };
  function update() {
    const values = calculate();
    Object.entries(values).forEach(([key, value]) => { container.querySelector(`[data-total="${key}"]`).textContent = money(value); });
    container.querySelector('[data-tip-label]').textContent = `Practice tip · ${tip}%`;
    receipt.classList.toggle('over', values.total > 1200);
    container.querySelector('[data-remaining-label]').textContent = values.total > 1200 ? 'Amount over budget' : 'Budget remaining';
    if (values.remaining < 0) container.querySelector('[data-total="remaining"]').textContent = money(-values.remaining);
    order.disabled = !meal || !drink || completed;
    if (completed) return;
    if (!meal || !drink) feedback.textContent = `Choose ${!meal && !drink ? 'one meal and one drink' : !meal ? 'a meal' : 'a drink'} to finish your order.`;
    else if (values.total > 1200) feedback.textContent = `You’re ${money(values.total - 1200)} over budget. Try a different drink, meal, or practice tip.`;
    else feedback.textContent = `Your order fits! You’ll have ${money(values.remaining)} left. Ready to order in English?`;
  }
  game.listen(container, 'click', (event) => {
    const button = event.target.closest('button[data-game]');
    if (!button || !container.contains(button)) return;
    const action = button.dataset.game;
    if (action === 'reset') {
      meal = null; drink = null; tip = 18; completed = false;
      container.querySelectorAll('[data-game="meal"],[data-game="drink"]').forEach((item) => { item.disabled = false; item.classList.remove('selected'); item.setAttribute('aria-pressed', 'false'); });
      container.querySelectorAll('[data-game="tip"]').forEach((item) => { item.disabled = false; const selected = Number(item.dataset.tip) === tip; item.classList.toggle('dark', selected); item.classList.toggle('light', !selected); item.setAttribute('aria-pressed', String(selected)); });
      order.textContent = 'Place my order'; game.sound('click'); update(); return;
    }
    if (completed) return;
    if (action === 'meal' || action === 'drink') {
      const items = action === 'meal' ? MENU.meals : MENU.drinks;
      const selection = items.find((item) => item.id === button.dataset.id);
      if (!selection) return;
      if (action === 'meal') meal = selection; else drink = selection;
      container.querySelectorAll(`[data-game="${action}"]`).forEach((item) => { const selected = item === button; item.classList.toggle('selected', selected); item.setAttribute('aria-pressed', String(selected)); });
      game.sound('click'); update();
    } else if (action === 'tip') {
      tip = Number(button.dataset.tip);
      container.querySelectorAll('[data-game="tip"]').forEach((item) => { const selected = item === button; item.classList.toggle('dark', selected); item.classList.toggle('light', !selected); item.setAttribute('aria-pressed', String(selected)); });
      game.sound('click'); update();
    } else if (action === 'order' && meal && drink) {
      const values = calculate();
      if (values.total > 1200) { game.sound('bad'); feedback.textContent = `You need to save ${money(values.total - 1200)} before ordering. Change your selection and try again.`; return; }
      completed = true;
      container.querySelectorAll('[data-game="meal"],[data-game="drink"],[data-game="tip"]').forEach((item) => { item.disabled = true; });
      order.disabled = true; order.textContent = 'Order complete';
      feedback.textContent = `Order complete! ${money(values.remaining)} left. Try saying: “Could I have a ${meal.name.toLowerCase()} and ${drink.name.toLowerCase()}, please?”`;
      game.sound('good'); game.finish(1, 1);
    }
  });
}

function mountHoops(container, game) {
  const media = window.matchMedia('(prefers-reduced-motion: reduce)');
  let untimed = media.matches;
  let attempts = 0;
  let baskets = 0;
  let position = 30;
  let inFlight = false;
  let completed = false;
  let animationId = 0;
  let meterElapsed = 0;
  let lastTime = 0;
  let shotStart = 0;
  let shotProgress = 0;
  let shotHit = false;
  let shotOffset = 0;
  let lastShot = false;
  const cleanupObserver = [];
  container.innerHTML = `
    <div class="game-header"><span>Find your rhythm.</span><output class="game-score" aria-live="polite">0 baskets · 0 / 5 shots</output></div>
    <canvas class="game-canvas" tabindex="0" role="img" aria-label="Basketball court. Use the shoot button or press Space while the court is focused. The green target is between 40 and 60 percent.">Basketball timing game. All controls and results are also available as text below.</canvas>
    <div class="shot-meter" aria-hidden="true"><div class="shot-target"></div><div class="shot-marker" style="left:30%"></div></div>
    <p style="font-size:13px;margin-bottom:12px;color:var(--muted)">Green target: <strong>40–60%</strong>. Release in the middle for a basket.</p>
    <div data-untimed style="${untimed ? '' : 'display:none;'}margin-bottom:15px"><label style="display:flex;justify-content:space-between;font-size:13px;font-weight:700">Set your aim <output data-aim-output>30%</output></label><input data-game="aim" type="range" min="0" max="100" value="30" step="1" aria-label="Shot aim, target from 40 to 60 percent" style="width:100%;accent-color:var(--teal);margin-top:10px"></div>
    <div class="game-controls"><button type="button" class="button primary" data-game="shoot">Shoot!</button><button type="button" class="button light" data-game="mode">${untimed ? 'Use timing mode' : 'Use untimed aim'}</button></div>
    <p class="game-feedback" role="status" aria-live="polite">${untimed ? 'Move the aim slider into the green window, then shoot. No quick reactions needed.' : 'Watch the marker. Click Shoot when it reaches the green window. Or focus the court and press Space.'}</p>
    <button type="button" class="button dark" data-game="retry" hidden>Play five more shots</button>`;
  const canvas = container.querySelector('canvas');
  const ctx = canvas.getContext('2d');
  const marker = container.querySelector('.shot-marker');
  const shootButton = container.querySelector('[data-game="shoot"]');
  const modeButton = container.querySelector('[data-game="mode"]');
  const retry = container.querySelector('[data-game="retry"]');
  const feedback = container.querySelector('.game-feedback');
  const score = container.querySelector('.game-score');
  const range = container.querySelector('[data-game="aim"]');
  const untimedPanel = container.querySelector('[data-untimed]');
  let canvasWidth = 640;
  let canvasHeight = 320;

  const requestFrame = () => {
    if (game.disposed || document.hidden || animationId || completed && !inFlight || (!inFlight && untimed)) return;
    animationId = requestAnimationFrame(tick);
  };
  function tick(timestamp) {
    animationId = 0;
    if (game.disposed || document.hidden) return;
    const delta = lastTime ? Math.min(timestamp - lastTime, 50) : 0;
    lastTime = timestamp;
    if (!inFlight && !untimed && attempts < 5) {
      meterElapsed += delta;
      position = 50 + Math.sin(meterElapsed / 700 - 0.4) * 46;
      updateMeter();
    }
    if (inFlight) {
      shotProgress = clamp((timestamp - shotStart) / 1050, 0, 1);
      if (shotProgress >= 1) completeShot();
    }
    draw();
    requestFrame();
  }
  function updateMeter() {
    marker.style.left = `calc(${position}% - 3px)`;
    container.querySelector('[data-aim-output]').textContent = `${Math.round(position)}%`;
  }
  function shoot() {
    if (completed || inFlight || attempts >= 5) return;
    attempts += 1;
    shotHit = position >= 40 && position <= 60;
    shotOffset = shotHit ? 0 : position < 40 ? -52 : 62;
    shotProgress = 0; shotStart = performance.now(); inFlight = true; lastShot = true;
    shootButton.disabled = true; modeButton.disabled = true; range.disabled = true;
    feedback.textContent = `Shot ${attempts} is in the air…`;
    score.textContent = `${baskets} ${baskets === 1 ? 'basket' : 'baskets'} · ${attempts} / 5 shots`;
    game.sound('click');
    if (media.matches) { shotProgress = 1; completeShot(); draw(); }
    else requestFrame();
  }
  function completeShot() {
    inFlight = false;
    if (shotHit) { baskets += 1; game.sound('good'); feedback.textContent = ['Swish! Right on target.', 'In the basket! Nice timing.', 'Nothing but net.'][Math.min(2, baskets - 1)]; }
    else { game.sound('bad'); feedback.textContent = position < 40 ? 'Just short. Try releasing closer to the middle of the green window.' : 'A little long. Aim for the middle of the green window.'; }
    score.textContent = `${baskets} ${baskets === 1 ? 'basket' : 'baskets'} · ${attempts} / 5 shots`;
    if (attempts === 5) {
      completed = true; shootButton.disabled = true; modeButton.disabled = false; retry.hidden = false;
      feedback.textContent = `${baskets} out of 5! ${baskets === 5 ? 'Perfect round. You found your rhythm!' : baskets >= 3 ? 'Nice round. Your team is cheering!' : 'Every shot is practice. Try another round — untimed aim is available, too.'}`;
      game.finish(baskets, 5);
    } else { shootButton.disabled = false; modeButton.disabled = false; range.disabled = false; }
  }
  function changeMode(value) {
    if (inFlight) return;
    untimed = value;
    untimedPanel.style.display = untimed ? '' : 'none';
    modeButton.textContent = untimed ? 'Use timing mode' : 'Use untimed aim';
    if (untimed) { position = Number(range.value); updateMeter(); if (animationId) cancelAnimationFrame(animationId); animationId = 0; }
    feedback.textContent = untimed ? 'Set the slider between 40 and 60, then shoot. Take your time.' : 'Release when the moving marker is inside the green window.';
    requestFrame(); draw();
  }
  game.listen(shootButton, 'click', shoot);
  game.listen(modeButton, 'click', () => { changeMode(!untimed); game.sound('click'); });
  game.listen(range, 'input', () => { position = Number(range.value); updateMeter(); });
  game.listen(canvas, 'keydown', (event) => {
    if (event.code === 'Space' || event.key === ' ') { event.preventDefault(); if (!event.repeat) shoot(); }
  });
  game.listen(retry, 'click', () => {
    attempts = 0; baskets = 0; position = 30; range.value = '30'; inFlight = false; completed = false; shotProgress = 0; lastShot = false;
    meterElapsed = 0; lastTime = 0; shootButton.disabled = false; modeButton.disabled = false; range.disabled = false; retry.hidden = true;
    score.textContent = '0 baskets · 0 / 5 shots'; feedback.textContent = untimed ? 'Fresh round. Set your aim, then take your shot.' : 'Fresh round. Find the green window!';
    updateMeter(); draw(); requestFrame(); game.sound('click'); shootButton.focus();
  });
  game.listen(document, 'visibilitychange', () => {
    if (document.hidden) { if (animationId) cancelAnimationFrame(animationId); animationId = 0; lastTime = 0; }
    else requestFrame();
  });
  const motionChange = (event) => { if (event.matches) { if (inFlight) { shotProgress = 1; completeShot(); } changeMode(true); } };
  media.addEventListener?.('change', motionChange);
  game.cleanup(() => media.removeEventListener?.('change', motionChange));
  function resize() {
    const rect = canvas.getBoundingClientRect();
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    canvasWidth = Math.max(1, rect.width); canvasHeight = Math.max(1, rect.height);
    canvas.width = Math.round(canvasWidth * dpr); canvas.height = Math.round(canvasHeight * dpr);
    draw();
  }
  const observer = new ResizeObserver(resize); observer.observe(canvas);
  game.cleanup(() => { observer.disconnect(); if (animationId) cancelAnimationFrame(animationId); animationId = 0; });
  resize(); requestFrame();

  function draw() {
    if (!ctx || game.disposed) return;
    // Fixed logical scene keeps trajectories readable at every screen size.
    ctx.setTransform(canvas.width / 640, 0, 0, canvas.height / 320, 0, 0);
    ctx.clearRect(0, 0, 640, 320);
    const sky = ctx.createLinearGradient(0, 0, 0, 320); sky.addColorStop(0, '#d6eae2'); sky.addColorStop(1, '#f4edd3');
    ctx.fillStyle = sky; ctx.fillRect(0, 0, 640, 320);
    // Sun, clouds, quiet distant town.
    ctx.fillStyle = '#fff1b8'; ctx.beginPath(); ctx.arc(97, 61, 27, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#ffffffa8'; cloud(250, 48, 1); cloud(397, 72, 0.7);
    ctx.fillStyle = '#bbd2c7'; ctx.fillRect(190, 111, 69, 77); ctx.fillRect(264, 126, 50, 62); ctx.fillRect(320, 101, 85, 87);
    ctx.fillStyle = '#9ebeb3'; for (let x = 200; x < 396; x += 18) { ctx.fillRect(x, 135, 7, 10); ctx.fillRect(x, 154, 7, 10); }
    tree(46, 151, 1.1); tree(601, 144, 1.05); tree(567, 160, 0.66);
    ctx.fillStyle = '#87af93'; ctx.fillRect(0, 187, 640, 133);
    // Fence and its soft patterned links.
    ctx.strokeStyle = '#729a91'; ctx.lineWidth = 1.5;
    for (let x = 0; x < 660; x += 20) { ctx.beginPath(); ctx.moveTo(x, 147); ctx.lineTo(x + 35, 198); ctx.stroke(); ctx.beginPath(); ctx.moveTo(x, 198); ctx.lineTo(x + 35, 147); ctx.stroke(); }
    ctx.lineWidth = 3; ctx.beginPath(); ctx.moveTo(0, 145); ctx.lineTo(640, 145); ctx.moveTo(0, 197); ctx.lineTo(640, 197); ctx.stroke();
    for (let x = 15; x < 640; x += 100) { ctx.beginPath(); ctx.moveTo(x, 145); ctx.lineTo(x, 210); ctx.stroke(); }
    // Painted court with perspective lines.
    ctx.fillStyle = '#e8a27e'; ctx.beginPath(); ctx.moveTo(45, 213); ctx.lineTo(573, 213); ctx.lineTo(640, 320); ctx.lineTo(0, 320); ctx.closePath(); ctx.fill();
    ctx.strokeStyle = '#ffebc4'; ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(60, 223); ctx.lineTo(560, 223); ctx.lineTo(614, 308); ctx.lineTo(23, 308); ctx.closePath(); ctx.stroke();
    ctx.beginPath(); ctx.ellipse(342, 272, 110, 33, 0, 0, Math.PI * 2); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(342, 217); ctx.lineTo(342, 315); ctx.stroke();
    // Backboard, pole, rim and woven net.
    ctx.strokeStyle = '#365d60'; ctx.lineWidth = 7; ctx.beginPath(); ctx.moveTo(535, 244); ctx.lineTo(535, 92); ctx.lineTo(504, 92); ctx.stroke();
    ctx.fillStyle = '#fff8dc'; ctx.fillRect(469, 71, 79, 59); ctx.strokeStyle = '#577b78'; ctx.lineWidth = 3; ctx.strokeRect(469, 71, 79, 59);
    ctx.strokeStyle = '#e87858'; ctx.lineWidth = 3; ctx.strokeRect(490, 96, 30, 25);
    ctx.strokeStyle = '#fff6dc'; ctx.lineWidth = 2;
    for (let i = 0; i <= 4; i++) { ctx.beginPath(); ctx.moveTo(481 + i * 9, 134); ctx.lineTo(489 + i * 5, 158); ctx.stroke(); }
    ctx.beginPath(); ctx.moveTo(481, 141); ctx.lineTo(516, 141); ctx.moveTo(485, 150); ctx.lineTo(513, 150); ctx.moveTo(490, 158); ctx.lineTo(509, 158); ctx.stroke();
    ctx.strokeStyle = '#d66d4f'; ctx.lineWidth = 5; ctx.beginPath(); ctx.ellipse(499, 133, 22, 5, 0, 0, Math.PI * 2); ctx.stroke();
    // Player: friendly original illustration, with an outstretched shooting arm.
    ctx.fillStyle = '#315970'; ctx.fillRect(112, 251, 12, 33); ctx.fillRect(133, 251, 12, 33);
    ctx.fillStyle = '#f5d064'; rounded(107, 214, 44, 44, 10);
    ctx.fillStyle = '#c9916a'; ctx.beginPath(); ctx.arc(129, 195, 18, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#594a3e'; ctx.beginPath(); ctx.arc(129, 191, 18, Math.PI, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#284d58'; rounded(106, 280, 22, 7, 3); rounded(132, 280, 22, 7, 3);
    ctx.strokeStyle = '#c9916a'; ctx.lineWidth = 10; ctx.lineCap = 'round'; ctx.beginPath(); ctx.moveTo(144, 224); ctx.lineTo(inFlight || lastShot ? 160 : 151, inFlight || lastShot ? 188 : 211); ctx.stroke(); ctx.lineCap = 'butt';
    // Flight is a parabola; the result was calculated when the shot was released.
    let ballX = 159, ballY = 201;
    if (inFlight || lastShot) {
      const t = shotProgress;
      ballX = 159 + (499 + shotOffset - 159) * t;
      ballY = 201 + (141 - 201) * t - 400 * t * (1 - t);
      if (t >= 1) ballY = shotHit ? 174 : 244;
    }
    if (!completed || lastShot) basketball(ballX, ballY, 11);
    if (lastShot && !inFlight && shotHit) {
      ctx.fillStyle = '#296b58'; ctx.font = 'bold 21px Arial, sans-serif'; ctx.textAlign = 'center'; ctx.fillText('SWISH!', 498, 51);
    }
    ctx.fillStyle = '#234b4a'; ctx.font = 'bold 12px Arial, sans-serif'; ctx.textAlign = 'left'; ctx.fillText('BROOKFIELD PARK', 20, 29);
    ctx.textAlign = 'right'; ctx.fillText(`${attempts} / 5 SHOTS`, 620, 29);
  }
  function cloud(x, y, scale) { ctx.beginPath(); ctx.ellipse(x, y, 37 * scale, 10 * scale, 0, 0, Math.PI * 2); ctx.ellipse(x - 7 * scale, y - 8 * scale, 15 * scale, 15 * scale, 0, 0, Math.PI * 2); ctx.ellipse(x + 11 * scale, y - 5 * scale, 19 * scale, 13 * scale, 0, 0, Math.PI * 2); ctx.fill(); }
  function tree(x, y, scale) { ctx.fillStyle = '#8b8a67'; ctx.fillRect(x - 4, y, 8, 52 * scale); ctx.fillStyle = '#6c9d7e'; ctx.beginPath(); ctx.ellipse(x, y - 8, 27 * scale, 35 * scale, 0, 0, Math.PI * 2); ctx.fill(); }
  function rounded(x, y, width, height, radius) { ctx.beginPath(); ctx.roundRect(x, y, width, height, radius); ctx.fill(); }
  function basketball(x, y, radius) { ctx.save(); ctx.translate(x, y); ctx.rotate(shotProgress * 4); ctx.fillStyle = '#ee8b4d'; ctx.beginPath(); ctx.arc(0, 0, radius, 0, Math.PI * 2); ctx.fill(); ctx.strokeStyle = '#a6533c'; ctx.lineWidth = 1.4; ctx.stroke(); ctx.beginPath(); ctx.moveTo(-radius, 0); ctx.lineTo(radius, 0); ctx.moveTo(0, -radius); ctx.lineTo(0, radius); ctx.stroke(); ctx.beginPath(); ctx.ellipse(0, 0, radius * 0.45, radius, 0, 0, Math.PI * 2); ctx.stroke(); ctx.restore(); }
}
