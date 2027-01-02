// Five small parts: previews on game cards, the crash on the home page, the votes, the game stage and the sign-up pop-ups.
(() => {
const $ = (s, r = document) => r.querySelector(s), all = (s, r = document) => [...r.querySelectorAll(s)];
const calm = matchMedia('(prefers-reduced-motion: reduce)').matches;
const mouse = matchMedia('(hover: hover) and (pointer: fine)').matches;

/* ---------- gameplay previews ---------- */
function preview(card, on) {
  const v = $('video', card); if (!v) return;
  if (on) { if (!v.src) v.src = v.dataset.src; v.play().then(() => card.classList.add('live')).catch(() => {}); }
  else { v.pause(); card.classList.remove('live'); }
}
if (!calm && !navigator.connection?.saveData) {
  if (mouse) for (const c of all('.game-card')) {
    c.addEventListener('pointerenter', () => preview(c, true)); c.addEventListener('pointerleave', () => preview(c, false));
    c.addEventListener('focus', () => preview(c, true)); c.addEventListener('blur', () => preview(c, false));
  }
  else { // no mouse: play the card in the middle of the screen
    const io = new IntersectionObserver(es => es.forEach(e => preview(e.target, e.isIntersecting)), { rootMargin: '-35% 0px -35% 0px' });
    all('.game-card').forEach(c => io.observe(c));
  }
}

/* ---------- home page: the crash, and things to poke ---------- */
const scene = $('#scene');
if (scene) {
  const bubble = $('#bubble'), wreck = $('.wreck', scene), oop = $('.oop', scene), cow = $('.cow', scene);
  let timer;
  const say = (text, el) => {
    const s = scene.getBoundingClientRect(), r = el.getBoundingClientRect();
    bubble.textContent = text;
    bubble.style.left = (r.left + r.width / 2 - s.left) / s.width * 100 + '%';
    bubble.style.top = (r.top - s.top + (el == wreck ? r.height * .45 : 0)) / s.height * 100 + '%';
    bubble.classList.add('on'); clearTimeout(timer); timer = setTimeout(() => bubble.classList.remove('on'), 2600);
  };
  const LINES = {
    wreck: ['Something fell off.', 'Please stop knocking.', 'The door is on the other side.', 'It buffed right out. Mostly.'],
    oop: ['Hi! Is this Paris?', 'I had the map upside down.', 'Do you know anything about engines?', 'Tell nobody about the barn.'],
    cow: ['Moo. Obviously.', 'I was eating.', 'Put me down when you’re ready.', 'Third time this week.'],
  }, turn = {};
  const wobble = el => calm || el.firstElementChild.animate([{ transform: 'rotate(0)' }, { transform: 'rotate(-7deg) scale(1.04)' }, { transform: 'rotate(6deg)' }, { transform: 'rotate(-3deg)' }, { transform: 'rotate(0)' }], { duration: 480, easing: 'ease-out' });
  const ejected = ['slug', 'hen', 'goose', 'cat', 'wheel', 'joystick', 'sheep'];
  const eject = () => { // knock on the ship and something flies out of it
    if (calm) return;
    const name = ejected.push(ejected.shift()) && ejected.at(-1), i = new Image(), dir = Math.random() < .5 ? -1 : 1;
    i.src = $('img', wreck).src.replace('/wreck.', `/${name}.`); i.alt = ''; i.className = 'flying';
    wreck.after(i);
    i.animate([{ transform: 'translate(-50%,0) scale(.2)', opacity: 1 }, { transform: `translate(calc(-50% + ${dir * 90}%),-190%) scale(1) rotate(${dir * 200}deg)`, offset: .5, easing: 'ease-in' }, { transform: `translate(calc(-50% + ${dir * 190}%),60%) scale(1) rotate(${dir * 420}deg)`, opacity: 1, offset: .96 }, { transform: `translate(calc(-50% + ${dir * 190}%),60%) scale(.8)`, opacity: 0 }],
      { duration: 1500, easing: 'cubic-bezier(.2,.7,.4,1)' }).onfinish = () => i.remove();
  };
  for (const el of all('[data-poke]', scene)) el.addEventListener('click', () => {
    const k = el.dataset.poke, l = LINES[k]; turn[k] = turn[k] ?? 0; say(l[turn[k]++ % l.length], el); wobble(el); if (k == 'wreck') eject();
  });

  // The landing. Once per visit; the page underneath is already complete without it.
  let seen = false; try { seen = sessionStorage.getItem('landed'); sessionStorage.setItem('landed', 1); } catch {}
  if (!calm && !seen && !document.hidden) {
    const ship = new Image(); ship.alt = ''; ship.className = 'incoming'; ship.src = $('img', wreck).src.replace('/wreck.', '/saucer.');
    scene.classList.add('landing');
    setTimeout(() => scene.classList.remove('landing'), 4000); // never leave the ship hidden, whatever happens
    const land = () => {
      scene.append(ship);
      const w = scene.clientWidth, h = scene.clientHeight;
      ship.animate([
        { transform: `translate(${-w * .62}px,${-h * .75}px) rotate(18deg) scale(.45)` },
        { transform: `translate(${-w * .4}px,${-h * .2}px) rotate(-14deg) scale(.75)`, offset: .45 },
        { transform: `translate(${-w * .22}px,${-h * .1}px) rotate(24deg) scale(.9)`, offset: .68 },
        { transform: 'translate(0,0) rotate(-14deg) scale(1)' }], { duration: 1500, easing: 'cubic-bezier(.4,.1,.7,1)' }).onfinish = () => {
        ship.remove(); scene.classList.remove('landing');
        scene.animate([0, -9, 7, -5, 3, 0].map(y => ({ translate: `0 ${y}px` })), { duration: 420 });
        for (let i = 0; i < 12; i++) {
          const d = document.createElement('i'), a = Math.PI * (1 + i / 11), r = 90 + Math.random() * 110; d.className = 'dust'; scene.append(d);
          d.animate([{ transform: 'translate(-50%,-50%) scale(.3)', opacity: 1 }, { transform: `translate(calc(-50% + ${Math.cos(a) * r * 1.6}px),calc(-50% + ${Math.sin(a) * r * .7}px)) scale(${1 + Math.random()})`, opacity: 0 }], { duration: 900 + Math.random() * 500, easing: 'ease-out' }).onfinish = () => d.remove();
        }
        oop.animate([{ transform: 'translate(120%,-10%) scale(.4)', opacity: 0 }, { transform: 'translate(60%,-60%) scale(.9)', opacity: 1, offset: .5 }, { transform: 'none' }], { duration: 700, easing: 'ease-out' });
        setTimeout(() => say('Oops.', oop), 650);
      };
    };
    ship.decode().then(land, () => scene.classList.remove('landing'));
  }
}

/* ---------- votes for the next game ---------- */
const votes = $('#votes');
if (votes) {
  const note = $('#vote-note'), cards = all('[data-vote]', votes);
  let mine = {}; try { mine = JSON.parse(localStorage.getItem('ufoops-vote')) || {}; } catch {}
  mine.voter ??= [...crypto.getRandomValues(new Uint8Array(16))].map(b => b.toString(16).padStart(2, '0')).join('');
  const show = list => {
    for (const c of cards) {
      const on = c.dataset.vote == mine.slug, b = $('button', c), g = list?.find(g => g.slug == c.dataset.vote);
      b.setAttribute('aria-pressed', on); b.textContent = on ? 'Voted' : 'Vote';
      if (g) $('span', c).textContent = g.label;
    }
  };
  show();
  // The page itself may be five minutes old.
  fetch('/api/votes').then(r => r.ok ? r.json() : null).then(show).catch(() => {});
  for (const c of cards) $('button', c).addEventListener('click', async () => {
    if (c.dataset.vote == mine.slug) { note.textContent = 'That’s already your vote. Pick another game to move it.'; note.scrollIntoView({ block: 'nearest' }); return; }
    const buttons = cards.map(c => $('button', c)); buttons.forEach(b => b.disabled = true);
    try {
      const r = await fetch('/api/vote/' + c.dataset.vote, { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify({ voter: mine.voter }) });
      const answer = await r.json().catch(() => null);
      if (!r.ok || !answer) { note.textContent = answer?.error || 'Your vote didn’t go through. Reload the page and try again.'; return; }
      mine.slug = c.dataset.vote; try { localStorage.setItem('ufoops-vote', JSON.stringify(mine)); } catch {}
      show(answer); note.textContent = `You voted for ${answer.find(g => g.slug == mine.slug).name}. You can move your vote any time.`;
    } catch { note.textContent = 'We can’t reach the internet from here. Check your connection and try again.'; }
    finally { buttons.forEach(b => b.disabled = false); $('button', c).focus({ preventScroll: true }); note.scrollIntoView({ block: 'nearest' }); }
  });
}

/* ---------- game page ---------- */
// Which games this browser has played. The pop-up part below swaps `before` for one that may ask for a name first.
const games = () => { try { return JSON.parse(localStorage.getItem('ufoops-played')) || []; } catch { return []; } };
let before = go => go();
const stage = $('#stage');
if (stage) {
  const cover = $('#cover'), leave = $('#leave'), full = $('#full'), share = $('#share'), phone = matchMedia('(max-width: 760px), (max-height: 500px)');
  let frame, pushed = false;
  // A play counts at the first click, tap or key inside the game, because on a computer the game loads by itself.
  const count = w => {
    const hits = ['pointerdown', 'keydown'], hit = () => {
      hits.forEach(k => w.removeEventListener(k, hit, true));
      try { localStorage.setItem('ufoops-played', JSON.stringify([...new Set([...games(), stage.dataset.src])])); } catch {}
      fetch(stage.dataset.src.replace('/play/', '/api/played/').replace(/\/$/, ''), { method: 'POST', keepalive: true }).catch(() => {});
    };
    hits.forEach(k => w.addEventListener(k, hit, true));
  };
  const start = () => {
    if (frame) return;
    frame = document.createElement('iframe'); frame.src = stage.dataset.src; frame.title = stage.dataset.name; frame.allow = 'autoplay; fullscreen; gamepad';
    stage.classList.add('loading');
    frame.onload = () => { stage.classList.remove('loading'); cover.hidden = true; if (scrollY < 200 || big()) frame.contentWindow.focus(); count(frame.contentWindow); };
    stage.append(frame);
  };
  const big = () => stage.classList.contains('big');
  const grow = () => { stage.classList.add('big'); document.documentElement.classList.add('locked'); leave.hidden = false; if (!pushed) { history.pushState({ game: 1 }, ''); pushed = true; } };
  // Closing on a phone removes the game, so its music stops too. Asteroid Grill has already saved by then.
  const shrink = () => { stage.classList.remove('big'); document.documentElement.classList.remove('locked'); leave.hidden = true; if (phone.matches && frame) { frame.remove(); frame = null; cover.hidden = false; stage.classList.remove('loading'); } };
  addEventListener('popstate', () => { if (pushed) { pushed = false; shrink(); } });
  leave.addEventListener('click', () => { pushed ? history.back() : shrink(); setTimeout(() => dispatchEvent(new Event('leftgame')), 500); });
  cover.addEventListener('click', () => before(() => { if (phone.matches) grow(); start(); }));
  full.addEventListener('click', () => before(() => {
    start();
    if (stage.requestFullscreen && !phone.matches) stage.requestFullscreen().then(() => frame.contentWindow.focus()).catch(grow); else grow();
  }));
  share.addEventListener('click', async () => {
    const url = $('link[rel=canonical]').href;
    try {
      if (navigator.share && !mouse) return await navigator.share({ title: stage.dataset.name, url });
      await navigator.clipboard.writeText(url); share.textContent = 'Link copied';
    } catch (e) { if (e.name == 'AbortError') return; share.textContent = 'Copy failed'; }
    setTimeout(() => share.textContent = 'Share', 2000);
  });
  if (!phone.matches) queueMicrotask(() => before(start)); // on a computer the game is simply there
}

/* ---------- sign-up pop-ups ---------- */
const hello = $('#pop-hello'), bye = $('#pop-bye'), crew = $('#pop-crew');
if (hello) {
  const DAYS = 14 * 864e5; let memory = {};
  const recall = () => { try { memory = JSON.parse(localStorage.getItem('ufoops-mail')) || memory; } catch {} return memory; };
  const remember = k => { recall()[k] = Date.now(); try { localStorage.setItem('ufoops-mail', JSON.stringify(memory)); } catch {} };
  if ($('#joined')) remember('joined');
  let quietUntil = 0;
  const free = k => { const m = recall(); return !m.joined && !(Date.now() - m[k] < DAYS) && Date.now() > quietUntil; };
  const busy = () => document.hidden || $('dialog[open]') || document.fullscreenElement || $('.stage.big') || /^(INPUT|TEXTAREA)$/.test(document.activeElement?.tagName);
  // The browser would put the cursor in the first field, which throws up a keyboard on phones.
  const open = d => { d.showModal(); if (!mouse) { d.tabIndex = -1; d.focus(); } };
  const offer = (d, k) => { if (free(k) && !busy()) { remember(k); open(d); } };

  // Hello: after the crash has played, never on a game page or on the page after signing up.
  if (!stage && !$('#joined') && !$('.lost') && !$('.plain')) {
    const wait = setInterval(() => { if (!free('hello')) clearInterval(wait); else if (!busy()) { clearInterval(wait); offer(hello, 'hello'); } }, 6000);
  }
  // Goodbye: the mouse heads for the tabs, or a phone player leaves a game or races back to the top.
  let armed = false; setTimeout(() => armed = true, 8000);
  const goodbye = () => { if (armed && !$('#joined')) offer(bye, 'bye'); };
  if (mouse) document.documentElement.addEventListener('mouseleave', e => { if (e.clientY <= 0) goodbye(); });
  else {
    addEventListener('leftgame', () => { armed = true; goodbye(); });
    let y = scrollY, t = 0, deep = false;
    addEventListener('scroll', () => {
      const now = performance.now(), dy = scrollY - y; if (now - t < 90) return;
      if (scrollY > innerHeight * 1.5) deep = true;
      if (deep && now - t < 400 && dy / (now - t) < -3.5) { deep = false; goodbye(); }
      y = scrollY; t = now;
    }, { passive: true });
  }
  // Crew: before a second, different game starts. The game waits until the window closes, whatever the answer.
  before = go => {
    if ($('iframe', stage) || $('dialog[open]') || !free('crew') || !games().some(g => g != stage.dataset.src)) return go();
    remember('crew'); remember('bye'); // one question per visit is enough
    crew.addEventListener('close', go, { once: true }); open(crew);
  };
  for (const b of all('[data-mail]')) b.addEventListener('click', () => open(hello));

  for (const d of [hello, bye, crew]) {
    const form = $('form', d), field = form.email, player = form.player, button = $('.btn', form), oops = $('.oops', form);
    d.addEventListener('close', () => { quietUntil = Date.now() + 30000; });
    d.addEventListener('click', e => { if (e.target == d || e.target.closest('[data-close]')) d.close(); });
    const fail = (text, f = field) => { oops.textContent = text; f.setAttribute('aria-invalid', 'true'); f.focus(); };
    for (const f of [field, player]) f?.addEventListener('input', () => { oops.textContent = ''; f.removeAttribute('aria-invalid'); });
    form.addEventListener('submit', async e => {
      e.preventDefault(); if (button.disabled) return;
      const email = field.value.trim(), name = player?.value.trim();
      if (player && !name) return fail('Oop needs something to call you.', player);
      if (!email || !field.checkValidity()) return fail(email ? 'That doesn’t look like an email address. Check it for typos.' : 'Type your email address first.');
      const label = button.textContent; button.disabled = true; button.textContent = 'Sending…'; oops.textContent = '';
      try {
        const r = await fetch('/api/subscribe', { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify({ email, name, website: form.website.value }) });
        if (!r.ok) return fail((await r.json().catch(() => ({}))).error || 'Something broke on our side. Try again in a minute.');
        remember('joined');
        // Black Hole City asks for a name too, so fill it in there.
        if (name) try { if (!JSON.parse(localStorage.getItem('bhc-name'))) localStorage.setItem('bhc-name', JSON.stringify(name)); } catch {}
        $('.sent strong', d).textContent = email; $('.ask', d).hidden = true; $('.sent', d).hidden = false; d.classList.add('is-sent'); $('.sent h2', d).focus();
      } catch { fail('We can’t reach the internet from here. Check your connection and try again.'); }
      finally { button.disabled = false; button.textContent = label; }
    });
  }
}

/* ---------- Google ads, only when switched on ---------- */
for (const _ of all('ins.adsbygoogle')) (window.adsbygoogle = window.adsbygoogle || []).push({});
})();
