'use strict';
/* 모든 페이지가 함께 쓰는 동작. 조각마다 따로 돌아서 하나가 멈춰도 나머지는 움직인다. */
window.SITE = {
  $: (s, r = document) => r.querySelector(s),
  $$: (s, r = document) => [...r.querySelectorAll(s)],
  run: (name, fn) => { try { fn(); } catch (e) { console.error(`[${name}]`, e); } },
  calm: matchMedia('(prefers-reduced-motion: reduce)'),
  /* <p data-when="open sent">: 페이지가 그 상태일 때만 보이는 조각 */
  when: (state) => document.querySelectorAll('[data-when]').forEach((el) => { el.hidden = !el.dataset.when.split(' ').includes(state); }),
  /* 적던 글을 이 기기에만 남긴다 */
  keep: (key, value) => {
    try { if (value === undefined) return localStorage.getItem(`startup:${key}`) || ''; localStorage.setItem(`startup:${key}`, value); } catch { /* 저장이 막힌 곳 */ }
    return '';
  },
  copy: async (text, out) => {
    let ok = false;
    try { await navigator.clipboard.writeText(text); ok = true; } catch {
      const t = document.createElement('textarea');
      t.value = text; t.style.cssText = 'position:fixed;top:0;left:-999px'; document.body.append(t); t.select();
      try { ok = document.execCommand('copy'); } catch { /* 복사가 막힌 곳 */ }
      t.remove();
    }
    out.textContent = ok ? '복사했습니다.' : '복사가 막혀 있습니다. 글을 직접 선택해 주세요.';
    clearTimeout(out.timer);
    out.timer = setTimeout(() => { out.textContent = ''; }, 4000);
  },
};
{
  const { $, $$, run, when, keep } = window.SITE;
  document.documentElement.classList.add('js');

  /* 그림 채우기: <span data-art="house chip 300"> */
  run('art', () => $$('[data-art]').forEach((el) => {
    const [name, kind, h] = el.dataset.art.split(' ');
    el.innerHTML = ART[name](kind, Number(h) || undefined);
  }));

  /* 머리글: 첫 화면을 지나면 바탕이 생긴다 */
  run('head', () => {
    const hd = $('.hd'), sky = $('.sky');
    if (!hd || !sky || !('IntersectionObserver' in window)) return;
    new IntersectionObserver(([e]) => hd.classList.toggle('solid', !e.isIntersecting), { rootMargin: '-64px 0px 0px 0px' }).observe(sky);
  });

  /* 휴대폰: 메뉴 단추로 여닫는다 */
  run('menu', () => {
    const hd = $('.hd'), b = $('.burger');
    if (!b) return;
    const set = (open) => { hd.classList.toggle('open', open); b.setAttribute('aria-expanded', open); b.setAttribute('aria-label', open ? '메뉴 닫기' : '메뉴 열기'); };
    b.addEventListener('click', () => set(!hd.classList.contains('open')));
    $$('nav a', hd).forEach((a) => a.addEventListener('click', () => set(false)));
    document.addEventListener('click', (e) => { if (!hd.contains(e.target)) set(false); });
    document.addEventListener('keydown', (e) => { if (e.key === 'Escape' && hd.classList.contains('open')) { set(false); b.focus(); } });
  });

  /* 회장이 적은 내용: 처음 값은 js/club.js에 있고, 관리자 페이지에서 고친 것이 있으면 그것을 얹는다.
     SITE.club은 고친 내용까지 확인했으면 true, 6초 안에 확인하지 못했으면 false가 된다 */
  window.CLUB = window.CLUB || {};
  const fill = () => $$('[data-club]').forEach((el) => {
    if (el.dataset.base === undefined) el.dataset.base = el.textContent;
    el.textContent = window.CLUB[el.dataset.club] || el.dataset.base;
  });
  window.SITE.club = Promise.race([
    window.CLOUD.content().then((saved) => { Object.assign(window.CLUB, saved); run('fill', fill); return true; }),
    new Promise((done) => { setTimeout(() => done(false), 6000); }),
  ]).catch(() => false);

  run('club', () => {
    const club = window.CLUB;
    fill();
    const list = (club.records || []).filter((x) => x && x.title);
    if (!list.length) return;
    $$('[data-rec]').forEach((el) => { el.hidden = false; });
    const ul = $('#rec-list');
    if (!ul) return;
    const cell = (tag, cls, txt) => { const n = document.createElement(tag); if (cls) n.className = cls; n.textContent = txt || ''; return n; };
    list.forEach((x, i) => {
      const li = document.createElement('li'), row = document.createElement(x.link ? 'a' : 'div');
      if (x.link) { row.href = x.link; if (/^https?:/.test(x.link)) { row.target = '_blank'; row.rel = 'noopener'; } }
      const tt = cell('span', 'tt', x.title);
      if (x.text) tt.append(cell('small', '', x.text));
      const time = cell('time', '', String(x.date || '').replaceAll('-', '. '));
      row.append(time, cell('span', 'kd', x.kind), tt, cell('span', 'by', x.by));
      li.append(row);
      li.hidden = i >= 6;
      ul.append(li);
    });
    const more = $('#rec-more');
    if (more && list.length > 6) {
      more.hidden = false;
      more.addEventListener('click', () => { $$('li', ul).forEach((li) => { li.hidden = false; }); more.hidden = true; });
    }
  });

  /* 홈: 신청을 받는 동안에는 모집 중이라고 알린다 */
  run('live', () => { if ($('[data-live]')) CLOUD.isOpen().then((yes) => when(yes ? 'open' : 'closed'), () => { /* 확인하지 못하면 안내만 둔다 */ }); });

  /* 관리자 페이지에 로그인해 본 브라우저에서만 맨 아래 메뉴에 관리자 페이지가 보인다 */
  run('boss', () => { if (keep('boss')) $$('[data-boss]').forEach((el) => { el.hidden = false; }); });

  /* 엘리베이터: 글을 내려 읽는 만큼 한 층씩 올라간다 */
  run('ride', () => {
    const hq = $('.hq'), stops = $$('.stop'), shot = $('.shot');
    if (!hq || !stops.length) return;
    const floors = $$('.floor', hq), btns = $$('.fl', hq), narrow = matchMedia('(max-width: 860px)');
    let tick = 0;
    const update = () => {
      tick = 0;
      const small = narrow.matches;
      const mid = small ? innerHeight * .74 : innerHeight * .52;
      const half = Math.min(...stops.slice(0, -1).map((s) => s.offsetHeight)) / 2; /* 글이 긴 층도 같은 자리에서 불이 켜지게 */
      const at = stops.map((s) => s.getBoundingClientRect().top + half);
      let pos = 0;
      if (mid >= at[at.length - 1]) pos = at.length - 1;
      else for (let i = 0; i < at.length - 1; i++) if (mid > at[i] && mid <= at[i + 1]) pos = i + (mid - at[i]) / (at[i + 1] - at[i]);
      const base = Math.floor(pos), t = Math.min(1, Math.max(0, (pos - base - .28) / .44));
      const car = base + t * t * (3 - 2 * t);
      hq.style.setProperty('--p', car.toFixed(3));
      floors.forEach((f, i) => f.classList.toggle('on', car > i - .35));
      btns.forEach((b, i) => b.classList.toggle('on', Math.round(car) === i));
      stops.forEach((s, i) => s.classList.toggle('on', Math.round(car) === i));
      if (small) {
        const k = hq.clientWidth / 680, H = shot.clientHeight;
        hq.style.setProperty('--cam', `${Math.min(0, Math.max(H - 1000 * k, H * .56 - k * (869 - 177.5 * car))).toFixed(1)}px`);
      }
    };
    const ask = () => { if (!tick) tick = requestAnimationFrame(update); };
    addEventListener('scroll', ask, { passive: true });
    addEventListener('resize', ask);
    update();
  });

  /* 회사 거리: 화살표로 옆으로 걷기 */
  run('street', () => {
    const st = $('.street');
    if (!st) return;
    $$('[data-walk]').forEach((b) => b.addEventListener('click', () => st.scrollBy({ left: Number(b.dataset.walk) * st.clientWidth * .7, behavior: 'smooth' })));
  });
}
