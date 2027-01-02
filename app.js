{
  const $ = id => document.getElementById(id);
  const intro = $('intro'), bc = $('bc'), world = $('world'), deck = $('deck'), tabs = $('tabs');
  const arts = [...document.querySelectorAll('#details article')];
  const N = arts.length;
  const calm = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const mod = (a, n) => ((a % n) + n) % n;

  // 앞면 그림. 작품의 로고나 실제 화면만 보인다
  const art = id => `<img src="c-${id}.jpg" alt="" draggable="false">`;

  // 카드 만들기: 앞면은 그림, 뒷면은 제목
  let flipped = null, entering = false;
  // 멈춰 선 맨 앞 카드, 또는 열어 둔 글의 첫 그림만 움직인다
  const settle = () => {
    if (entering || document.hidden || !app.hidden) return LIVE.off();
    if (open) return LIVE.on(open.querySelector('.hero'), open.id);
    const i = list[mod(Math.round(pos), list.length)], c = cards[i];
    if (view !== 'cards' || raf || y0 !== null && moved || flipped === c) return LIVE.off();
    LIVE.on(c.querySelector('.face'), arts[i].id, auto && list.length > 1 ? next : null);
    tint(Math.round(pos));
  };
  // 카드의 움직임이 한 번 끝나면 다음 카드로 넘어간다. 손을 대고 있으면 기다린다
  let auto = !calm, held = false;
  const ring = $('auto').querySelectorAll('circle')[1];
  const next = () => { if (held || view !== 'cards' || flipped || deck.contains(document.activeElement) && document.activeElement.matches(':focus-visible')) return false; step(1); return true; };
  LIVE.progress = k => { ring.style.strokeDashoffset = 100 - 100 * k; };
  $('auto').hidden = calm;
  $('auto').onclick = () => { auto = !auto; $('auto').setAttribute('aria-pressed', auto); $('auto').setAttribute('aria-label', auto ? '저절로 넘기기 멈추기' : '저절로 넘기기'); LIVE.progress(0); LIVE.off(); settle(); };
  const TINT = { gnomon: '#3f6ec2', triad: '#7d9a45', hangeoreum: '#86bfa4', homes: '#22aba6', beer: '#e0a23c', rates: '#3f8fc0', africa: '#e08a3a', steel: '#d9743a', campus: '#5fc0b8', eighteen: '#c2913a', council: '#f2a465', worknever: '#5078c8', pub: '#3fa277', watchfloor: '#3a86ad', shanghai: '#f2604f', scp: '#a5823a', bapjip: '#d6434a', election: '#6a6be0', clip: '#b8975a', about: '#e8806a' };
  const tint = i => { world.style.setProperty('--a', TINT[arts[list[mod(i, list.length)]].id]); world.style.setProperty('--z', TINT[arts[list[mod(i + 1, list.length)]].id]); };
  const flip = c => {
    if (flipped === c) return;
    flipped?.classList.remove('back');
    flipped = c;
    c?.classList.add('back');
    settle();
  };
  const cards = arts.map((a, i) => {
    const d = a.dataset, c = document.createElement('a'), name = a.querySelector('h2').textContent;
    c.className = 'card';
    c.href = '#' + a.id;
    c.draggable = false;
    c.setAttribute('aria-label', `${name}. ${d.line}`);
    c.innerHTML = `<span class="turn"><span class="face">${art(a.id)}</span><span class="face rear" style="background:${d.c};color:${d.t}"><b>${name}</b><span class="sub">${d.line}</span><span class="more">한 번 더 누르면 글이 열립니다</span></span></span>`;
    c.addEventListener('focus', () => { if (c.matches(':focus-visible')) turnTo(list.indexOf(i)); });
    c.addEventListener('click', e => {
      e.preventDefault();
      if (moved) return;
      const at = list.indexOf(i);
      if (e.detail === 0) return go(a.id);
      if (mod(Math.round(goal), list.length) !== at) return turnTo(at);
      if (flipped === c) go(a.id); else flip(c);
    });
    deck.append(c);

    a.style.setProperty('--c', d.c);
    a.querySelector('.hero').innerHTML = art(a.id);
    a.setAttribute('role', 'dialog');
    a.setAttribute('aria-label', name);
    const x = document.createElement('button');
    x.className = 'x';
    x.type = 'button';
    x.setAttribute('aria-label', '닫기');
    x.innerHTML = '<svg viewBox="0 0 18 18"><path d="M2 2 16 16M16 2 2 16"/></svg>';
    x.onclick = () => go('cards');
    a.prepend(x);
    a.querySelectorAll('.toc button').forEach(b => { b.onclick = () => $(b.dataset.to).scrollIntoView({ behavior: calm ? 'auto' : 'smooth' }); });
    return c;
  });
  let list = arts.map((_, i) => i);

  // 카드 더미의 자리. d=0이 맨 앞, 클수록 뒤, 음수면 아래로 빠져나가는 중
  let W = 0, H = 0, S = 0, top = 0, pos = 0, goal = 0, raf = 0, last = 0, moved = false;
  const measure = () => {
    const w = world.clientWidth || innerWidth, h = world.clientHeight || innerHeight;
    const room = h - 64 - 88;
    // 신용카드 크기 명함 규격 86×54mm
    W = Math.min(w * .88, 620, room / 1.925 * 86 / 54);
    H = W * 54 / 86;
    S = Math.max(H, Math.min(H * 1.5, (room - H) / .925));
    top = 64 + (room - H - S * .925) / 2 + S * .925;
    for (const c of cards) { c.style.width = W + 'px'; c.style.height = H + 'px'; c.style.marginLeft = -W / 2 + 'px'; c.style.top = top + 'px'; }
    draw();
  };
  const draw = () => {
    const n = list.length;
    cards.forEach((c, id) => {
      const i = list.indexOf(id);
      let d = i < 0 ? 99 : mod(i - pos, n);
      if (i >= 0 && d > n - 1) d -= n;
      const show = d < 5.6;
      c.style.visibility = show ? 'visible' : 'hidden';
      if (!show) return;
      const y = d >= 0 ? -S * (.36 * d - .035 * d * d) : -d * (H * 1.9);
      const s = d >= 0 ? 1 - .085 * d : 1 - .35 * d;
      c.style.transform = `translate3d(0,${y.toFixed(1)}px,0) scale(${s.toFixed(4)})`;
      c.style.opacity = d > 4.6 ? Math.max(0, 5.6 - d) : 1;
      c.style.zIndex = Math.round(200 - d * 10);
    });
  };
  let speed = 11;
  const tick = t => {
    const dt = Math.min(.04, (t - last) / 1000 || .016);
    last = t;
    pos += (goal - pos) * (1 - Math.exp(-dt * speed));
    if (Math.abs(goal - pos) < .002) { pos = goal; raf = 0; speed = 11; draw(); settle(); return; }
    draw();
    raf = requestAnimationFrame(tick);
  };
  const run = () => {
    if (calm) { pos = goal; draw(); settle(); return; }
    if (!raf) { last = performance.now(); raf = requestAnimationFrame(tick); settle(); }
  };
  const turnTo = i => {
    const n = list.length;
    let d = mod(i - goal, n);
    if (d > n / 2) d -= n;
    goal = Math.round(goal + d);
    if (Math.abs(d) > .01) flip(null);
    run();
  };
  const step = n => { flip(null); goal = Math.round(goal) + n; run(); };

  // 종류별로 골라 보기
  const sort = g => {
    for (const b of tabs.children) b.setAttribute('aria-pressed', b.textContent === g);
    const next = arts.map((_, i) => i).filter(i => g === '전체' || arts[i].dataset.g === g);
    flip(null);
    if (next.length === list.length) return;
    list = next;
    cancelAnimationFrame(raf); raf = 0;
    pos = goal = 0;
    draw();
    settle();
    if (!calm) deck.animate?.([{ filter: 'blur(14px)', opacity: .2 }, { filter: 'blur(0px)', opacity: 1 }], { duration: 380, easing: 'cubic-bezier(.2,.7,.2,1)' });
  };
  for (const g of ['전체', ...new Set(arts.map(a => a.dataset.g))]) {
    const b = document.createElement('button');
    b.type = 'button';
    b.textContent = g;
    b.setAttribute('aria-pressed', g === '전체');
    b.onclick = () => sort(g);
    tabs.append(b);
  }

  // 손가락과 마우스로 넘기기
  let y0 = null, p0 = 0, yl = 0, tl = 0, v = 0;
  deck.addEventListener('pointerdown', e => {
    if (e.button) return;
    held = true;
    y0 = yl = e.clientY; p0 = pos; tl = e.timeStamp; v = 0; moved = false;
  });
  deck.addEventListener('pointermove', e => {
    if (y0 === null) return;
    const dy = e.clientY - y0;
    if (!moved && Math.abs(dy) < 8) return;
    if (!moved) { moved = true; flip(null); deck.classList.add('drag'); deck.setPointerCapture?.(e.pointerId); cancelAnimationFrame(raf); raf = 0; }
    v = (e.clientY - yl) / Math.max(1, e.timeStamp - tl);
    yl = e.clientY; tl = e.timeStamp;
    pos = goal = p0 + dy / (H * 1.1);
    draw();
    settle();
  });
  const drop = () => {
    held = false;
    if (y0 === null) return;
    y0 = null;
    deck.classList.remove('drag');
    if (!moved) return;
    const far = pos - p0;
    goal = Math.abs(far) < .5 && Math.abs(v) > .25 ? Math.round(p0) + Math.sign(v) : Math.round(pos + v * .6);
    run();
    setTimeout(() => { moved = false; }, 60);
  };
  deck.addEventListener('pointerup', drop);
  deck.addEventListener('pointercancel', drop);
  let acc = 0, lock = 0;
  deck.addEventListener('wheel', e => {
    e.preventDefault();
    const now = e.timeStamp;
    if (now < lock) return;
    acc += e.deltaY;
    if (Math.abs(acc) > 30) { step(Math.sign(acc)); acc = 0; lock = now + 260; }
  }, { passive: false });
  addEventListener('keydown', e => {
    if (e.key === 'Escape' && view.length > 5) go(app.hidden ? 'cards' : view);
    if (view !== 'cards') return;
    if (e.key === 'ArrowDown' || e.key === 'ArrowRight') { e.preventDefault(); step(1); }
    if (e.key === 'ArrowUp' || e.key === 'ArrowLeft') { e.preventDefault(); step(-1); }
  });

  // 화면 전환: '' 명함, 'cards' 카드 더미, 그 밖에는 세부 내용
  let view = null, open = null;
  const anim = (el, frames, ms, easing) => {
    if (calm || !el.animate) return Promise.resolve();
    return el.animate(frames, { duration: ms, easing, fill: 'both' }).finished.catch(() => {});
  };
  const clear = el => el.getAnimations?.().forEach(a => a.cancel());

  const enter = async () => {
    entering = true;
    pos = goal - 3.2; speed = 4.2; draw();
    anim(intro.querySelector('p'), [{ opacity: 1 }, { opacity: 0 }], 160, 'linear');
    for (const el of bc.querySelectorAll('span,.mk')) anim(el, [{ opacity: 1 }, { opacity: 0, offset: .55 }, { opacity: 0 }], 850, 'ease-in');
    // 카드의 왼쪽 아래 짙은 곳이 화면 가운데로 오도록 다가간다
    tilt.hold();
    const w = bc.offsetWidth, h = bc.offsetHeight, cx = bc.offsetLeft + w / 2, cy = bc.offsetTop + h / 2;
    const k = 9 * Math.max(innerWidth / w, innerHeight / h);
    const dx = innerWidth / 2 - cx + k * w * .35, dy = innerHeight / 2 - cy - k * h * .12;
    const at = (rx, ry, x, y, s) => `perspective(900px) rotateX(${rx}deg) rotateY(${ry}deg) translate(${x}px,${y}px) scale(${s})`;
    setTimeout(() => { entering = false; run(); if (calm) settle(); }, calm ? 0 : 560);
    await anim(bc, [{ transform: at(tilt.rx, tilt.ry, 0, 0, 1) }, { transform: at(0, 0, dx, dy, k) }], 850, 'cubic-bezier(.75,0,.6,1)');
    await anim(intro, [{ opacity: 1 }, { opacity: 0 }], 200, 'linear');
    if (view !== '') { intro.style.display = 'none'; tilt.sleep(); }
  };
  const leave = () => {
    intro.style.display = '';
    tilt.wake();
    for (const el of [intro, bc, ...bc.querySelectorAll('span,.mk'), intro.querySelector('p')]) clear(el);
    anim(bc, [{ transform: 'scale(4)', opacity: 0 }, { transform: 'none', opacity: 1 }], 420, 'cubic-bezier(.2,.7,.2,1)').then(() => clear(bc));
  };
  const edge = i => {
    const r = cards[i].getBoundingClientRect();
    return `inset(${Math.max(0, r.top)}px ${Math.max(0, innerWidth - r.right)}px ${Math.max(0, innerHeight - r.bottom)}px ${Math.max(0, r.left)}px round ${Math.min(innerWidth * .046, 26)}px)`;
  };
  const show = (a, quick) => {
    const i = arts.indexOf(a);
    if (!list.includes(i)) sort('전체');
    turnTo(list.indexOf(i));
    open = a;
    a.classList.add('on');
    a.scrollTop = 0;
    world.inert = true;
    if (!quick) anim(a, [{ clipPath: edge(i) }, { clipPath: 'inset(0px 0px 0px 0px round 0px)' }], 460, 'cubic-bezier(.3,0,.1,1)').then(() => clear(a));
    a.querySelector('.x').focus({ preventScroll: true });
  };
  const hide = async () => {
    const a = open, i = arts.indexOf(a);
    open = null;
    flip(null);
    world.inert = false;
    cards[i].focus({ preventScroll: true });
    await anim(a, [{ clipPath: 'inset(0px 0px 0px 0px round 0px)', opacity: 1 }, { clipPath: edge(i), opacity: 1, offset: .8 }, { clipPath: edge(i), opacity: 0 }], 400, 'cubic-bezier(.3,0,.1,1)');
    if (open !== a) a.classList.remove('on');
    clear(a);
  };
  // 실제 앱을 예시 데이터로 여는 창
  const app = $('app');
  const launch = a => {
    app.querySelector('iframe')?.remove();
    app.hidden = !a;
    if (!a) return;
    const name = a.querySelector('h2').textContent, f = document.createElement('iframe');
    app.querySelector('b').textContent = name;
    f.title = `${name} 예시`;
    f.src = a.querySelector('[data-app]').dataset.app;
    app.append(f);
    app.querySelector('button').focus();
  };
  app.querySelector('button').onclick = () => go(view);
  const move = hash => {
    const name = hash.replace(/-app$/, '');
    const host = name !== hash && arts.find(x => x.id === name && x.querySelector('[data-app]'));
    if (host || !app.hidden) launch(host || null);
    const a = arts.find(x => x.id === name);
    const next = a ? a.id : name === 'cards' ? 'cards' : '';
    if (next === view) return;
    const was = view;
    view = next;
    if (open && open !== a) hide();
    if (next === '') { world.inert = true; if (was !== null) leave(); return; }
    if (was === '') {
      world.inert = false;
      if (a) intro.style.display = 'none'; else enter();
    } else if (was === null) { intro.style.display = 'none'; world.inert = false; }
    if (a) show(a, was === null || was === '');
  };
  const route = hash => {
    move(hash);
    if (view === '') { if (intro.style.display !== 'none') tilt.wake(); } else if (intro.style.display === 'none') tilt.sleep();
    settle();
  };
  const go = name => {
    route(name);
    const h = name === '' ? '' : '#' + name;
    if (location.hash !== h) { if (h) location.hash = h; else { try { history.pushState(null, '', location.pathname + location.search); } catch { location.hash = ''; } } }
  };
  const tilt = LIVE.card(intro, bc);
  bc.onclick = () => { if (!tilt.dragged) go('cards'); };
  $('home').onclick = e => { e.preventDefault(); go(''); };
  addEventListener('hashchange', () => route(location.hash.slice(1)));
  addEventListener('popstate', () => route(location.hash.slice(1)));
  addEventListener('resize', measure);
  document.addEventListener('visibilitychange', settle);

  measure();
  route(location.hash.slice(1));
}
