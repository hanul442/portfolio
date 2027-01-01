{
  const el = (tag, cls, html) => { const e = document.createElement(tag); if (cls) e.className = cls; if (html !== undefined) e.innerHTML = html; if (tag === 'button') e.type = 'button'; return e; };
  const stage = id => document.querySelector(`#d-${id} .play`);
  const out = () => { const o = el('div', 'out'); o.setAttribute('aria-live', 'polite'); return o; };
  const press = (list, on) => list.forEach(b => b.setAttribute('aria-pressed', b === on));

  // 화면 살펴보기: 번호를 누르면 그 자리로 다가간다
  document.querySelectorAll('.shot').forEach(s => {
    const box = s.querySelector('.in'), lis = [...s.querySelectorAll('li')];
    const pins = lis.map((li, i) => {
      const b = el('button', 'pin', `<span>${i + 1}</span>`);
      b.setAttribute('aria-label', `${i + 1}번 ${li.querySelector('b').textContent}`);
      b.style.left = li.dataset.x + '%';
      b.style.top = li.dataset.y + '%';
      b.onclick = () => pick(i, b.getAttribute('aria-pressed') !== 'true' || !near);
      box.append(b);
      return b;
    });
    let near = false;
    const pick = (i, zoom) => {
      near = zoom;
      const z = zoom ? (s.clientWidth < 760 ? 1.9 : 1.4) : 1;
      const at = v => Math.min(0, Math.max((1 - z) * 100, 50 - v * z));
      box.style.transform = `translate(${at(+lis[i].dataset.x)}%,${at(+lis[i].dataset.y)}%) scale(${z})`;
      box.style.setProperty('--k', 1 / z);
      press(pins, pins[i]);
      lis.forEach((l, j) => l.classList.toggle('on', j === i));
    };
    s.querySelector('ol').setAttribute('aria-live', 'polite');
    pick(0, false);
  });

  // 그노몬: 위원 12명의 실제 판단 (현대차, 2026-12-30)
  {
    const won = n => n.toLocaleString('ko-KR') + '원';
    const S = [
      ['파', '파동·구조 분석가', 'u', '고점과 저점이 그리는 모양과 꺾이는 자리를 봅니다.', 49, 308750, 0, 0],
      ['기', '기술 데스크', 'u', '차트 지표와 가격 모양을 종합합니다.', 0, 0, 1, 0],
      ['추', '추세·모멘텀 PM', 'm', '오르는 흐름이 이어지는지 봅니다.', 45, 0, 0, 1],
      ['수', '거래량·수급 분석가', 'm', '거래량과 외국인, 기관이 사고파는 흐름을 봅니다.', 45, 0, 0, 2],
      ['실', '실적·밸류에이션 분석가', 'm', '회사가 버는 돈과, 주가가 비싼지 싼지를 봅니다.', 45, 0, 0, 3],
      ['뉴', '이벤트·뉴스 분석가', 'm', '공시와 뉴스, 앞으로 있을 일정을 봅니다.', 48, 0, 0, 4],
      ['시', '시장 데스크', 'm', '시장 전체와 비교해 이 종목이 강한지 봅니다.', 0, 0, 1, 1],
      ['급', '수급 데스크', 'm', '누가 사고 누가 파는지 봅니다.', 0, 0, 1, 2],
      ['펀', '펀더멘털 데스크', 'm', '실적과 가치 평가를 봅니다.', 0, 0, 1, 3],
      ['공', '공시·뉴스 데스크', 'm', '공시와 뉴스를 봅니다.', 0, 0, 0, 5],
      ['업', '자동차 전문위원', 'w', '판매 대수와 환율, 관세처럼 업종에서 주가를 움직이는 것을 봅니다.', 56, 338000, 1, 4],
      ['평', '평균회귀 PM', 'w', '너무 오르거나 내려서 되돌아올 때인지 봅니다.', 55, 339833, 0, 6],
    ];
    const SIDE = { u: '강세, 오를 쪽', m: '중립, 지켜보자', w: '약세, 내릴 쪽' };
    const arc = el('div', 'arc', '<p>2 : 8 : 2</p>'), o = out();
    const bs = S.map(([g, name, k, see, p, line, inner, n]) => {
      const a = Math.PI * (1 - n / (inner ? 4 : 6)), r = inner ? 25 : 42.5;
      const b = el('button', k, g);
      b.style.left = 50 + r * Math.cos(a) + '%';
      b.style.top = (48 - r * Math.sin(a)) / .56 + '%';
      b.setAttribute('aria-label', `${name}, ${SIDE[k]}`);
      b.onclick = () => {
        press(bs, b);
        o.innerHTML = `<b>${name}: ${SIDE[k]}</b><p>${see}</p>`
          + (p ? `<p>맞을 확률은 스스로 ${p}%로 적었습니다.${line ? ` 종가가 ${won(line)} ${k === 'u' ? '아래' : '위'}로 닫히면 틀렸다고 인정합니다.` : ''}</p>` : '')
          + '<small>자세한 근거는 그노몬의 심층 리포트에 있습니다. 투자 권유가 아닙니다.</small>';
      };
      arc.append(b);
      return b;
    });
    stage('gnomon').append(arc, o);
    bs[0].click();
  }

  // TRIAD: 군대 부호 (게임에서 쓰는 그림 그대로)
  {
    const F = [{ d: 'M-18-12H18V12H-18Z', x: 18, y: 12, t: -12, b: 12, c: '#8fc4ff' }, { d: 'M0-19L19 0 0 19-19 0Z', x: 9.5, y: 9.5, t: -19, b: 19, c: '#ff9d94' }];
    const X = f => `<path d="M${-f.x}${-f.y}L${f.x} ${f.y}M${f.x} ${-f.y}L${-f.x} ${f.y}"/>`, O = '<rect x="-9" y="-5" width="18" height="10" rx="5"/>';
    const T = [
      ['보병', f => X(f), 'sq', '거점을 차지하고 건물을 장악하는 주력입니다.'],
      ['전차', () => O, '', '화력과 장갑이 가장 셉니다. 대신 골목에 숨은 대전차팀에 약합니다.'],
      ['장갑차', f => X(f) + O, '', '보병의 X와 기갑의 타원을 겹친 모양입니다. 빠르게 움직이며 적 보병을 누릅니다.'],
      ['대전차팀', f => `<path d="M${-f.x} ${f.y}L0 ${f.t} ${f.x} ${f.y}"/>`, 'tm', '전차 사냥꾼입니다. 건물이나 잔해 안에서 쏘면 25% 더 세집니다.'],
      ['공병', () => '<path d="M-7 4V-3H7V4M0-3V4"/>', 'sq', '벽을 뚫고 땅굴을 파고 건물을 무너뜨립니다.'],
      ['박격포', () => '<circle cy="5" r="2.2"/><path d="M0 2.8V-7M-3-4L0-7 3-4"/>', 'tm', '아군이 보고 있는 곳이면 직접 보이지 않아도 쏩니다.'],
    ];
    let side = 0, kind = 0;
    const row = (names, set) => { const r = el('div', 'chips'); const bs = names.map((n, i) => { const b = el('button', '', n); b.onclick = () => { set(i); press(bs, b); draw(); }; r.append(b); return b; }); press(bs, bs[0]); return r; };
    const o = el('div', 'sym'); o.setAttribute('aria-live', 'polite');
    const draw = () => {
      const f = F[side], [name, g, size, say] = T[kind], ty = f.t - 4;
      const dot = size === 'sq' ? `<circle class="k" cy="${ty}" r="2.1"/>` : size === 'tm' ? `<circle cy="${ty - 1}" r="2.6"/><path d="M-3.4 ${ty + 2.4}L3.4 ${ty - 4.4}"/>` : '';
      o.innerHTML = `<svg viewBox="-24 -30 48 52" role="img" aria-label="${name} 부호"><path d="${f.d}" fill="${f.c}"/>${g(f)}${dot}</svg><div><b>${side ? '빨간' : '파란'} 편 ${name}</b><p>${say}</p>${size ? `<small>위의 표시는 ${size === 'sq' ? '점 하나, 분대' : '빗금 친 동그라미, 조'} 크기라는 뜻입니다.</small>` : ''}</div>`;
    };
    const a = row(['파란 편', '빨간 편'], i => { side = i; }), b = row(T.map(t => t[0]), i => { kind = i; });
    b.style.marginTop = '8px';
    stage('triad').append(a, b, o);
    draw();
  }

  // 18분 상황실: "핵인가?"
  {
    const root = stage('eighteen');
    const A = [
      ['"탄두 확인 안 됐습니다. 핵 배제 못 합니다."', '확인된 것만 말했습니다', '대통령은 모르는 채로 결정해야 합니다. 마지막 기록에는 "미확인"으로 남습니다.'],
      ['"핵으로 가정하고 움직이셔야 합니다."', '대통령이 지하 벙커로 내려갑니다', '"대통령께서 핵으로 가정하고 PEOC로 내려가신다." 잠시 뒤 표적 도시에 지금 경보를 울리라는 지시가 떨어집니다. 쏜 쪽을 러시아로 보고했다면 러시아도 태세를 올립니다.'],
      ['"모릅니다."', '대답이 그대로 올라갔습니다', '"\'모릅니다\'가 그대로 올라갔다. 대통령께서 다시 물으신다."'],
    ];
    const NONE = ['', '아무 대답도 하지 못했습니다', '"당직 응답 없음. \'확인 중\'으로 전달." 기록에는 무응답으로 남습니다.'];
    let timer = 0;
    const idle = () => { clearTimeout(timer); root.replaceChildren(); const b = el('button', 'big', '전화 받기'); b.onclick = ring; root.append(el('p', 'line', '직통 전화가 울립니다.'), b); b.style.marginTop = '16px'; };
    const end = ([said, t, d]) => {
      clearTimeout(timer);
      const o = out(), again = el('button', 'big', '다시 받기');
      o.innerHTML = `<b>${t}</b><p>${d}</p>`;
      again.onclick = ring; again.style.marginTop = '14px';
      root.replaceChildren(el('p', 'line', said || '시간이 끝났습니다.'), o, again);
      again.focus({ preventScroll: true });
    };
    const ring = () => {
      const bar = el('div', 'time', '<i></i>'), list = el('div', 'opts');
      for (const a of A) { const b = el('button', '', a[0]); b.onclick = () => end(a); list.append(b); }
      root.replaceChildren(bar, el('p', 'who', '군사보좌관 직통'), el('p', 'line', '대통령께서 물으십니다. "핵인가?"'), list);
      bar.firstChild.animate?.([{ transform: 'scaleX(1)' }, { transform: 'scaleX(0)' }], { duration: 15000, fill: 'forwards' });
      list.firstChild.focus({ preventScroll: true });
      clearTimeout(timer);
      timer = setTimeout(() => end(NONE), 15000);
    };
    idle();
    addEventListener('hashchange', () => { if (location.hash !== '#eighteen') idle(); });
  }

  // WorkNeverEnd: 회의록 정리 (게임 속 업무)
  {
    const root = stage('worknever');
    const L = [
      ['박지훈 팀장', '첫 주문 쿠폰은 5천 원으로 확정합시다.', 0, '"확정"이라는 말이 나오면 결정 사항입니다.'],
      ['정민호 선임', '쿠폰 중복 적용 막는 건 제가 목요일까지 개발할게요.', 1, '담당자와 기한이 있으면 할 일입니다.'],
      ['이서연 대리', '어제 점심 마라탕 진짜 맵더라고요.', 2, '업무와 상관없는 잡담은 회의록에 적지 않습니다.'],
      ['박지훈 팀장', '쿠폰 유효기간은 발급일로부터 7일로 갑니다.', 0, '정해진 내용은 결정 사항입니다.'],
      ['정민호 선임', '음... 그건 좀 생각해 봐야 할 것 같은데...', 2, '결론 없는 혼잣말은 기록하지 않습니다.'],
    ];
    const K = ['결정 사항', '할 일', '안 적기'];
    let i = 0, good = 0;
    const ask = focus => {
      const [who, text, ans, why] = L[i], list = el('div', 'opts three3'), rest = el('div');
      rest.setAttribute('aria-live', 'polite');
      const bs = K.map((k, j) => {
        const b = el('button', '', k);
        b.onclick = () => {
          if (j === ans) good++;
          bs.forEach((x, n) => { x.disabled = true; if (n === ans) x.dataset.r = 'yes'; else if (n === j) x.dataset.r = 'no'; });
          const o = el('div', 'out', `<b>${j === ans ? '맞습니다' : `${K[ans]} 쪽입니다`}</b><p>${why}</p>`), n = el('button', 'big', i < L.length - 1 ? '다음 발언' : '결재 올리기');
          n.style.marginTop = '14px';
          n.onclick = () => { i++; i < L.length ? ask(true) : done(); };
          rest.append(o, n);
          n.focus({ preventScroll: true });
        };
        list.append(b);
        return b;
      });
      root.replaceChildren(el('p', 'who', `쿠폰 기능 회의, ${L.length}개 중 ${i + 1}번째 발언. ${who}`), el('p', 'line', `"${text}"`), list, rest);
      if (focus) bs[0].focus({ preventScroll: true });
    };
    const done = () => {
      const o = el('div', 'out', `<b>${L.length}개 중 ${good}개를 맞혔습니다</b><p>${good === L.length ? '팀장님이 바로 승인했습니다. 그리고 새 업무가 세 건 들어왔습니다.' : '반려됐습니다. 고쳐서 다시 올려야 퇴근할 수 있습니다.'}</p>`), b = el('button', 'big', '다시 하기');
      b.style.marginTop = '14px';
      b.onclick = () => { i = good = 0; ask(true); };
      root.replaceChildren(o, b);
      b.focus({ preventScroll: true });
    };
    ask(false);
  }

  // SCP 인트라넷: 식별번호 앞 글자가 등급을 정한다
  {
    const root = stage('scp');
    const C = [['안전', 1], ['유클리드', 2], ['케테르', 3], ['아폴리온', 4]];
    const form = el('div', 'field', '<label for="sid">인원 식별번호</label><input id="sid" autocomplete="off" autocapitalize="characters" spellcheck="false" maxlength="16" placeholder="R-19-0412">');
    const input = form.querySelector('input'), ex = el('div', 'chips'), o = el('div'), say = out(), lv = el('div', 'lv');
    for (const v of ['R-19-0412', 'D-9341', 'DR-0049', 'O5-1']) { const b = el('button', '', v); b.onclick = () => { input.value = v; draw(); }; ex.append(b); }
    form.append(ex);
    const draw = () => {
      const v = (input.value.trim() || 'R-19-0412').toUpperCase();
      const n = /^O5/.test(v) ? 0 : /^D-/.test(v) ? 1 : /^(DR|MD|R4|L4)-/.test(v) ? 3 : 2;
      const T = { 0: ['접속 거부', 'O5 자격 증명은 이 단말에서 사용할 수 없습니다. 이 시도는 기록되었습니다.'], 1: ['보안 인가 1등급', 'D로 시작하면 실험에 동원되는 인원입니다.'], 2: ['보안 인가 2등급', '일반 연구원입니다.'], 3: ['보안 인가 3등급', 'DR이나 MD로 시작하면 위험한 문서까지 열립니다.'] }[n];
      say.innerHTML = `<b>${T[0]}</b><p>${T[1]}</p>`;
      lv.innerHTML = C.map(([c, k]) => `<div class="${k <= n ? 'ok' : ''}"><b>${c}</b>${k <= n ? '열람 가능' : '잠김'}</div>`).join('');
      for (const b of ex.children) b.setAttribute('aria-pressed', b.textContent === v);
    };
    input.oninput = draw;
    o.append(say, lv);
    root.append(form, o);
    draw();
  }

  // 선거 상황실: 과반선
  {
    const root = stage('election');
    const top = el('div', 'seat', '<div><span>민주</span><b id="sd"></b></div><div><span>공화</span><b id="sr"></b></div>'), bar = el('div', 'house', '<i></i><u></u>');
    const r = el('input'), o = out(), real = el('button', 'big', '실제 결과 보기');
    r.type = 'range'; r.min = 0; r.max = 435; r.value = 214;
    r.setAttribute('aria-label', '민주당 하원 의석');
    o.classList.add('won');
    const draw = () => {
      const d = +r.value, p = 435 - d;
      top.querySelector('#sd').textContent = d;
      top.querySelector('#sr').textContent = p;
      bar.firstChild.style.width = d / 4.35 + '%';
      const w = d > p;
      o.style.background = d >= 212 && d <= 217 ? '#fff' : w ? '#3f74ea' : '#e0453d';
      const close = d >= 212 && d <= 217;
      o.style.color = close ? '#14110f' : '#fff';
      o.innerHTML = close ? `<b>민주당 과반까지 ${218 - d}석</b><p>손잡이를 조금 더 오른쪽으로 밀어 보세요.</p>` : `<b>${w ? '민주당' : '공화당'} 하원 과반</b><p>${d === 260 ? '2026년 실제 결과입니다. 민주 260석, 공화 175석입니다.' : '상황실에서는 이 순간 화면 전체가 바뀝니다.'}</p>`;
    };
    r.oninput = draw;
    real.style.marginTop = '14px';
    real.onclick = () => { r.value = 260; draw(); };
    root.append(top, bar, r, o, real);
    draw();
  }

  // Watchfloor: 저장된 지진 기록으로 도는 지구본
  {
    const Q = [
      [6.9, '바누아투 포트올리 서북서쪽 197km', -14.06, 165.55, 10, '24일 오전 11:31'],
      [6.5, '일본 오가사와라 제도 부근', 27.8, 139.62, 492, '25일 오전 11:03'],
      [5.9, '중국 나취 동북동쪽 218km', 32.46, 94.05, 7, '25일 오후 8:25'],
      [5.4, '인도네시아 푼동 남쪽 128km', -9.12, 110.33, 10, '27일 오후 11:44'],
      [5.3, '일본 미야자키 동남동쪽 44km', 31.82, 131.87, 10, '25일 오전 8:59'],
      [5.3, '러시아 빌류친스크 남남동쪽 101km', 52.16, 159.2, 70, '25일 오전 5:35'],
    ];
    const NAME = ['바누아투', '오가사와라', '중국 나취', '인도네시아', '미야자키', '빌류친스크'];
    const root = stage('watchfloor'), art = document.getElementById('watchfloor');
    const cv = el('canvas', 'globe'), o = out(), row = el('div', 'chips'), rad = Math.PI / 180;
    cv.setAttribute('role', 'img');
    cv.setAttribute('aria-label', '지진 위치가 표시된 지구본');
    const calm = matchMedia('(prefers-reduced-motion: reduce)').matches;
    let lon = 120, lat = 12, to = null, on = -1, spin = !calm, raf = 0, last = 0, grab = null;
    const g = cv.getContext?.('2d');
    const draw = t => {
      if (!g) return;
      const w = Math.round((cv.clientWidth || 360) * Math.min(2, devicePixelRatio || 1));
      if (cv.width !== w) cv.width = cv.height = w;
      const c = w / 2, R = c * .94, l0 = lon * rad, p0 = lat * rad, S = Math.sin(p0), C = Math.cos(p0);
      const at = (a, b) => { const l = a * rad - l0, p = b * rad, cp = Math.cos(p); return [cp * Math.sin(l), C * Math.sin(p) - S * cp * Math.cos(l), S * Math.sin(p) + C * cp * Math.cos(l)]; };
      g.clearRect(0, 0, w, w);
      g.beginPath(); g.arc(c, c, R, 0, 7); g.fillStyle = '#0d2233'; g.fill();
      g.fillStyle = '#1f5366'; g.strokeStyle = '#4a8799'; g.lineWidth = w / 700;
      for (const r of WORLD) {
        const pts = []; let seen = false;
        for (let i = 0; i < r.length; i += 2) {
          let [x, y, z] = at(r[i], r[i + 1]);
          if (z > 0) seen = true; else { const n = Math.hypot(x, y) || 1; x /= n; y /= n; }
          pts.push(c + R * x, c - R * y);
        }
        if (!seen) continue;
        g.beginPath();
        for (let i = 0; i < pts.length; i += 2) g.lineTo(pts[i], pts[i + 1]);
        g.closePath(); g.fill(); g.stroke();
      }
      Q.forEach(([m, , b, a], i) => {
        const [x, y, z] = at(a, b);
        if (z < .05) return;
        const X = c + R * x, Y = c - R * y, k = w / 420, pulse = i === on && !calm ? (t / 1400) % 1 : .5;
        g.lineWidth = 2.5 * k; g.strokeStyle = i === on ? '#ff5347' : '#c96a5e';
        g.globalAlpha = i === on ? 1 - pulse * .8 : .8;
        g.beginPath(); g.arc(X, Y, (i === on ? 6 + pulse * 34 : m * 1.6) * k, 0, 7); g.stroke();
        g.globalAlpha = 1; g.fillStyle = i === on ? '#fff' : '#ffd9a0';
        g.beginPath(); g.arc(X, Y, 4.5 * k, 0, 7); g.fill();
      });
    };
    const loop = t => {
      raf = 0;
      if (!art.classList.contains('on')) return;
      const dt = Math.min(50, t - last); last = t;
      if (to) {
        const dl = ((to[0] - lon + 540) % 360) - 180, f = calm ? 1 : 1 - Math.exp(-dt / 260);
        lon += dl * f; lat += (to[1] - lat) * f;
        if (Math.abs(dl) < .05) to = null;
      } else if (spin && !grab) lon += dt * .006;
      draw(t);
      if (!calm || to) go();
    };
    const go = () => { if (!raf && g) raf = requestAnimationFrame(loop); };
    const bs = NAME.map((n, i) => {
      const b = el('button', '', n);
      b.onclick = () => {
        const [m, place, la, lo, deep, when] = Q[i];
        on = i; spin = false; to = [lo, la]; press(bs, b); go();
        o.innerHTML = `<b>규모 ${m}</b><p>${place}</p><small>2026년 10월 ${when}, 깊이 ${deep}km. 미국 지질조사국 기록입니다.</small>`;
      };
      b.setAttribute('aria-pressed', false);
      row.append(b);
      return b;
    });
    cv.onpointerdown = e => { grab = [e.clientX, e.clientY, lon, lat]; to = null; spin = false; cv.setPointerCapture?.(e.pointerId); go(); };
    cv.onpointermove = e => { if (!grab) return; const k = 110 / (cv.clientWidth || 360); lon = grab[2] - (e.clientX - grab[0]) * k; lat = Math.max(-70, Math.min(70, grab[3] + (e.clientY - grab[1]) * k)); if (calm) draw(0); };
    cv.onpointerup = cv.onpointercancel = () => { grab = null; };
    o.innerHTML = '<b>지역을 골라 보세요</b><p>지구본이 그곳으로 날아가 규모와 시각을 보여 줍니다.</p>';
    root.append(cv, row, o);
    new MutationObserver(() => { if (art.classList.contains('on')) go(); }).observe(art, { attributes: true, attributeFilter: ['class'] });
    if (art.classList.contains('on')) go();
  }

  // 한 걸음: 붙여 넣은 메모를 규칙으로 나누기 (앱과 같은 규칙)
  {
    const root = stage('hangeoreum');
    const A = /^(-|•|\[\s?\]|□|☐|ㅁ\s|todo[:\s])/i, B = /^(\*|>|💡|생각[:\s]|아이디어[:\s]|메모[:\s]|idea[:\s])/i;
    const C = /(하기|할 것|할것|해야 ?함|해야 ?돼|해야 ?됨|사기|보내기|내기|정하기|끝내기|까지)$/, D = /(\?|인 ?듯|같다|좋겠다|생각남|느낌)$/;
    const sort = l => A.test(l) ? ['할 일', l.replace(A, '').trim()] : B.test(l) ? ['생각', l.replace(B, '').trim()] : C.test(l) ? ['할 일', l] : D.test(l) ? ['생각', l] : ['애매함', l];
    const T = [['아이언', 0], ['브론즈', 100], ['실버', 250]];
    const label = el('label', 'who', '메모'), pad = el('textarea', 'pad'), rows = el('div', 'rows'), o = out();
    label.htmlFor = pad.id = 'memo'; pad.rows = 5; pad.spellcheck = false;
    pad.value = '- 발표 자료 초안\n빨래 하기\n생각: 아침에 걸으면 머리가 맑아진다\n독서 모임 이름은 뭐가 좋지?\n우유';
    let done = new Set();
    const score = () => {
      const s = 80 + done.size * 10, i = T.findLastIndex ? T.findLastIndex(t => s >= t[1]) : s >= 100 ? 1 : 0, next = T[i + 1];
      o.innerHTML = `<b>${T[i][0]} ${s}점</b><p>${next ? `${next[0]}까지 ${next[1] - s}점 남았습니다.` : ''} 크기를 정하지 않은 일은 하나에 10점입니다.</p>`;
    };
    const read = () => {
      done = new Set();
      rows.replaceChildren(...pad.value.split('\n').map(l => l.trim()).filter(Boolean).slice(0, 8).map((l, i) => {
        const [k, t] = sort(l), task = k === '할 일', r = el(task ? 'button' : 'div', k === '애매함' ? 'q' : ''), tag = el('i', '', k), s = el('span');
        s.textContent = t || l;
        if (k === '애매함') s.append(el('small', '', '이런 줄만 AI에 묻습니다'));
        if (task) { r.setAttribute('aria-pressed', false); r.onclick = () => { done.has(i) ? done.delete(i) : done.add(i); r.setAttribute('aria-pressed', done.has(i)); score(); }; }
        r.append(tag, s);
        return r;
      }));
      score();
    };
    pad.oninput = read;
    root.append(label, pad, rows, o);
    read();
  }

  // 클립 다운로더: 링크, 구간, 메모 읽기 (앱과 같은 규칙)
  {
    const root = stage('clip'), TS = '(?:\\d{1,2}:)?\\d{1,2}:\\d{2}(?:\\.\\d+)?', RANGE = new RegExp(`(${TS})\\s*[–—~\\-]+\\s*(${TS})`, 'g'), URL_ = /https?:\/\/[^\s,<>"']+/g;
    const sec = t => t.split(':').reduce((a, p) => a * 60 + +p, 0);
    const show = s => { s = Math.floor(s); const h = Math.floor(s / 3600), m = Math.floor(s % 3600 / 60), r = String(s % 60).padStart(2, '0'); return h ? `${h}:${String(m).padStart(2, '0')}:${r}` : `${m}:${r}`; };
    const cuts = t => [...t.matchAll(RANGE)].map(m => [sec(m[1]), sec(m[2])]).filter(r => r[1] > r[0]);
    const memo = t => t.replace(RANGE, '').replace(/\(\s*\)/g, '').replace(/^[\s|\-/,·:]+|[\s|\-/,·:]+$/g, '');
    const parse = text => {
      const list = []; let url = null, whole = -1;
      for (const line of text.split('\n')) {
        const ms = [...line.matchAll(URL_)];
        if (!ms.length) {
          const c = url ? cuts(line) : [];
          if (!c.length) continue;
          if (whole >= 0) { list.splice(whole, 1); whole = -1; }
          for (const r of c) list.push([url, r, memo(line)]);
          continue;
        }
        ms.forEach((m, i) => {
          url = m[0].replace(/[.)\]>。]+$/, '');
          const rest = line.slice(m.index + m[0].length, ms[i + 1] ? ms[i + 1].index : undefined), c = cuts(rest);
          if (c.length) { whole = -1; for (const r of c) list.push([url, r, memo(rest)]); } else { list.push([url, null, memo(rest)]); whole = list.length - 1; }
        });
      }
      return list;
    };
    const label = el('label', 'who', '링크와 구간'), pad = el('textarea', 'pad'), rows = el('div', 'rows');
    label.htmlFor = pad.id = 'links'; pad.rows = 5; pad.spellcheck = false;
    pad.value = 'https://youtu.be/example1 1:22-2:12 개막 장면\nhttps://youtu.be/example2\n0:37-1:08\n5:23-6:05 복선 컷\nhttps://youtu.be/example3';
    rows.setAttribute('aria-live', 'polite');
    const read = () => {
      const l = parse(pad.value).slice(0, 10);
      rows.replaceChildren(...(l.length ? l.map(([u, r, m], i) => {
        const d = el('div'), s = el('span');
        s.textContent = r ? `${show(r[0])}부터 ${show(r[1])}까지, ${r[1] - r[0]}초` : '영상 전체';
        const t = el('small'); t.textContent = (m ? m + ', ' : '') + u.replace(/^https?:\/\//, '');
        s.append(t); d.append(el('i', '', String(i + 1)), s);
        return d;
      }) : [el('div', 'q', '<span>링크를 넣으면 목록이 만들어집니다.</span>')]));
    };
    pad.oninput = read;
    root.append(label, pad, rows);
    read();
  }

  // 밥집 가이드: 꽃 세 송이 평가
  {
    const root = stage('bapjip');
    const G = ['', '근처라면 꼭 들를 곳', '일부러 들러도 아깝지 않은 곳', '이것 하나 보고 찾아갈 곳'], P = ['들를 만해요', '찾아갈 만해요', '이것 때문에 가요'];
    const rose = on => `<svg class="${on ? 'on' : ''}" viewBox="0 0 24 24" aria-hidden="true">${[0, 60, 120, 180, 240, 300].map(r => `<ellipse cx="12" cy="6.4" rx="3.3" ry="4.7" transform="rotate(${r} 12 12)"/>`).join('')}<circle cx="12" cy="12" r="4.2"/><circle cx="12" cy="12" r="1.9" fill="#fff"/></svg>`;
    const pals = [['친구 1', 2], ['친구 2', 3]], shop = el('div', 'shop'), row = el('div', 'chips');
    shop.setAttribute('aria-live', 'polite');
    let mine = 0;
    const draw = () => {
      const all = mine ? [...pals, ['나', mine]] : pals, v = all.reduce((s, p) => s + p[1], 0) / all.length, f = Math.max(1, Math.min(3, Math.round(v)));
      shop.innerHTML = `<b>예시 국밥집</b><div class="ro">${[1, 2, 3].map(n => rose(n <= f)).join('')}</div><p>${G[f]}</p><div class="pals">${all.map(([n, k]) => `<span>${n}: ${P[k - 1]}</span>`).join('')}</div>`;
    };
    const bs = P.map((t, i) => { const b = el('button', '', t); b.setAttribute('aria-pressed', false); b.onclick = () => { mine = mine === i + 1 ? 0 : i + 1; press(bs, mine ? b : null); draw(); }; row.append(b); return b; });
    row.style.marginTop = '12px';
    root.append(shop, row);
    draw();
  }

  const won = n => Math.round(n).toLocaleString('ko-KR') + '원';
  const chips = (root, names, pickIt, first = -1) => {
    const row = el('div', 'chips'), bs = names.map((n, i) => { const b = el('button', '', n); b.setAttribute('aria-pressed', i === first); b.onclick = () => { press(bs, b); pickIt(i); }; row.append(b); return b; });
    root.append(row); return bs;
  };

  // 학생회: 밀린 순서를 어떻게 할지
  {
    const root = stage('council'), plan = el('div', 'plan'), o = out(), got = [];
    const Q = [
      ['하던 게임', '줄여서 마무리', '끊지 않고 줄여서 마무리했습니다.'],
      ['학교 정보 퀴즈', '그대로 하기', '새터를 여는 이유와 가장 가까워서 남겼습니다.'],
      ['다음 게임 하나', '다른 방식으로', '저녁 자리에서 선배 도우미가 짧게 알려 주는 방식으로 바꿨습니다.'],
    ], A = ['그대로 하기', '줄여서 마무리', '다른 방식으로'];
    const show = () => {
      const n = got.filter(x => x !== undefined).length;
      if (n < 3) { o.innerHTML = `<b>세 가지를 모두 골라 주세요</b><p>${3 - n}개 남았습니다.</p>`; return; }
      const same = Q.filter((q, i) => A[got[i]] === q[1]).length;
      o.innerHTML = `<b>${same === 3 ? '그날의 결정과 모두 같습니다' : `그날의 결정과 ${same}개가 같습니다`}</b>` + Q.map(q => `<p>${q[0]}: ${q[2]}</p>`).join('');
    };
    Q.forEach((q, i) => { const d = el('div', '', `<b>${q[0]}</b>`); chips(d, A, k => { got[i] = k; show(); }); plan.append(d); });
    show(); root.append(plan, o);
  }

  // 주점: 우승 팀 투표
  {
    const root = stage('pub'), o = out();
    const T = ['KIA 타이거즈', '삼성 라이온즈', 'LG 트윈스', '두산 베어스', 'KT 위즈', 'SSG 랜더스', '롯데 자이언츠', '한화 이글스', 'NC 다이노스', '키움 히어로즈'];
    o.innerHTML = '<b>아직 던진 표가 없습니다</b><p>팀 이름을 누르면 표가 들어갑니다.</p>';
    chips(root, T, i => { o.innerHTML = `<b>${T[i]}에 한 표</b><p>고른 표는 저장하지 않습니다. 마음이 바뀌면 다른 팀을 누르세요.</p>`; });
    root.append(o);
  }

  // 과제: 금리가 달라질 때의 거래 건수. 계수는 발표 자료의 -241과 -610
  {
    const root = stage('study'), id = 'rate-v', lab = el('label', 'line'), inp = el('input'), two = el('div', 'two'), o = el('p', 'tip');
    lab.htmlFor = id; inp.type = 'range'; inp.id = id; inp.min = -1; inp.max = 1; inp.step = .25; inp.value = .25;
    o.style.color = 'inherit'; o.textContent = '두 계수는 2021년 5월부터 2025년 2월까지의 강남구와 송파구 자료에서 나왔습니다. 다른 지역이나 지금 시장의 예측이 아닙니다.';
    const show = () => {
      const v = +inp.value, f = k => v ? `${v > 0 ? '-' : '+'}${Math.trunc(Math.abs(k * v))}건` : '0건';
      lab.textContent = v ? `주택담보대출 금리가 ${Math.abs(v)}%p ${v > 0 ? '오르면' : '내리면'}` : '금리가 그대로라면';
      two.innerHTML = `<div><span>가격이 내리던 때</span><strong>${f(241)}</strong></div><div><span>가격이 오르던 때</span><strong>${f(610)}</strong></div>`;
    };
    two.setAttribute('aria-live', 'polite');
    inp.oninput = show; show(); root.append(lab, inp, two, o);
  }

  // 상하이: 낱개 판매가 있을 때와 없을 때
  {
    const root = stage('shanghai'), o = out(), S = 4 * 9900 + 4 * 15900, C = 111077, TOT = 166800;
    const show = i => {
      const r = i ? TOT : S, p = r - C;
      o.innerHTML = `<p>들어온 돈 ${won(r)}, 쓴 돈 ${won(C)}</p><div class="big2">${p < 0 ? '-' : '+'}${won(Math.abs(p))}</div><small>${i ? '현장에서 낱개 판매를 더한 실제 결과입니다. 보고서에는 끝자리를 맞춰 55,725원으로 적었습니다.' : '싱글 세트 4개와 커플 세트 4개만 팔았다고 보고 계산한 값입니다.'}</small>`;
    };
    chips(root, ['세트만', '낱개까지'], show, 0); show(0); root.append(o);
  }
}
