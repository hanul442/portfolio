// 예시 데이터. 가게도 친구도 지어낸 것이고, 새로 적은 것은 창을 닫으면 사라진다
(() => {
  const H = 36e5, now = Date.now(), docs = [];
  const names = { me: '나', f1: '민트', f2: '감자', f3: '솔방울' };
  const add = (col, id, data) => docs.push({ col, id, data });
  let n = 0;
  const shop = (id, name, category, area, lat, lng, by, ago, phone, menus, rates, eats, talk) => {
    add('places', id, { name, category, area, mapUrl: '', provider: '', lat, lng, createdBy: by, createdAt: now - ago * H, updatedAt: now - ago * H,
      info: { source: '', placeId: '', address: area, category, phone, area, url: '', menus: menus.map(([name, price]) => ({ name, price })) } });
    Object.entries(rates).forEach(([u, r], i) => add('placeRatings', id + '_' + u, { placeId: id, rating: r, createdBy: u, updatedAt: now - (ago - i - 1) * H }));
    eats.forEach(([u, menu, price, verdict, text, say], i) => {
      const r = 'r' + ++n;
      add('reviews', r, { placeId: id, menu, price, verdict, text, createdBy: u, createdAt: now - (ago - i * 2 - 1) * H });
      if (say) add('comments', 'c' + n, { reviewId: r, placeId: id, text: say[1], createdBy: say[0], createdAt: now - (ago - i * 2 - 2) * H });
    });
    (talk || []).forEach(([u, text], i) => add('placeComments', 'pc' + ++n, { placeId: id, text, createdBy: u, createdAt: now - (ago - i - 3) * H }));
  };
  shop('p1', '예시 국밥집', '한식', '서울 중구', 37.5660, 126.9920, 'f1', 30, '', [['국밥', 9000], ['수육', 24000]], { f1: 2, f2: 3 },
    [['f1', '국밥', 9000, 'best', '국물이 맑은데 진해요. 깍두기까지 비웠습니다.', ['f2', '다음엔 나도 같이 가']], ['f2', '수육', 24000, 'best', '둘이서 하나 시키면 딱 맞아요.']], [['f3', '주말에는 조금 기다려야 해요']]);
  shop('p2', '예시 라멘집', '일식', '서울 마포구', 37.5560, 126.9230, 'f2', 54, '', [['소금 라멘', 11000], ['간장 라멘', 11000]], { f2: 2, f3: 2 },
    [['f2', '소금 라멘', 11000, 'best', '면이 얇고 국물이 깔끔해요.'], ['f3', '간장 라멘', 11000, 'good', '조금 짰지만 차슈가 부드러웠어요.']]);
  shop('p3', '예시 파스타', '양식', '서울 성동구', 37.5445, 127.0560, 'f3', 80, '', [['토마토 파스타', 16000], ['감자 뇨키', 19000]], { f3: 1, f1: 1, me: 1 },
    [['f3', '감자 뇨키', 19000, 'good', '양은 적지만 소스가 맛있어요.', ['f1', '빵 추가가 필수']]]);
  shop('p4', '예시 떡볶이', '분식', '서울 동작구', 37.4960, 126.9540, 'f1', 120, '', [['떡볶이', 4500], ['튀김', 5000]], { f1: 3, f2: 2, f3: 3 },
    [['f1', '떡볶이', 4500, 'best', '시험 끝나면 여기부터 갑니다.'], ['f3', '튀김', 5000, 'best', '국물에 찍어 먹어야 완성이에요.']]);
  shop('p5', '예시 커피', '카페', '서울 용산구', 37.5340, 126.9940, 'f2', 170, '', [['필터 커피', 6000], ['치즈 케이크', 7500]], { f2: 1 },
    [['f2', '필터 커피', 6000, 'good', '조용해서 오래 앉아 있기 좋아요.']]);
  shop('p6', '예시 딤섬', '중식', '서울 강남구', 37.5010, 127.0370, 'f3', 220, '', [['새우 딤섬', 8000]], { f3: 2 },
    [['f3', '새우 딤섬', 8000, 'best', '나오자마자 먹어야 해요. 뜨거우니 조심.']]);
  const ok = data => Promise.resolve({ data, error: null });
  const find = (c, id) => docs.find(d => d.col === c && d.id === id);
  window.supabase = { createClient: () => ({
    from: t => ({ select: () => t === 'docs'
      ? { range: (a, b) => ok(docs.slice(a, b + 1).map(d => ({ ...d, data: { ...d.data } }))) }
      : { in: (_, ids) => ok(ids.filter(i => names[i]).map(id => ({ id, name: names[id] }))) } }),
    rpc: (fn, p) => {
      const d = find(p.p_col, p.p_id);
      if (fn === 'doc_set') { const data = { ...p.p_data, createdBy: 'me' }; d ? d.data = data : docs.push({ col: p.p_col, id: p.p_id, data }); }
      if (fn === 'doc_patch' && d) Object.assign(d.data, p.p_patch);
      return ok(null);
    },
    channel: () => { const c = { on: () => c, subscribe: () => c }; return c; }
  }) };
})();
