'use strict';
/* 활동 페이지에서 직접 해 보는 네 가지 */
{
  const { $, $$, run, calm, keep, copy } = window.SITE;
  const el = (tag, cls, txt) => { const n = document.createElement(tag); if (cls) n.className = cls; if (txt !== undefined) n.textContent = txt; return n; };
  const button = (txt, cls, fn) => { const b = el('button', cls, txt); b.type = 'button'; b.addEventListener('click', fn); return b; };

  /* ── 기업 분석: 예시와 빈 양식 ── */
  run('analysis', () => {
    const sheet = $('#sheet'), name = $('#sheet-name');
    $$('[data-sheet]').forEach((b) => b.addEventListener('click', () => {
      const blank = b.dataset.sheet === 'blank';
      $$('[data-sheet]').forEach((o) => o.setAttribute('aria-pressed', String(o === b)));
      sheet.classList.toggle('blank', blank);
      name.textContent = blank ? '회사 이름' : '달팽이배달';
      $$('.a', sheet).forEach((a) => a.setAttribute('aria-hidden', String(blank)));
    }));
    $('#sheet-copy').addEventListener('click', (e) => {
      const text = `기업 분석\n회사 이름: \n\n${$$('.q', sheet).map((q, i) => `${i + 1}. ${q.textContent}\n- `).join('\n\n')}\n`;
      copy(text, e.target.nextElementSibling);
    });
  });

  /* ── 모의투자: 다섯 주 ── */
  run('invest', () => {
    const WEEKS = [
      { label: '첫째 주', short: '도착 시각 기술 개선', news: '도착 시각 맞히는 기술 고쳤더니 주문 취소 30% 줄어', sub: '조리 시간 계산을 손본 뒤로, 늦게 도착해 취소되는 주문이 줄었다고 합니다.',
        days: [10150, 10470, 10390, 10690, 10900], why: '취소가 줄면 버리는 음식값과 환불도 줄어듭니다. 2층에서 본 기술이 3층의 비용을 낮춘 경우입니다.' },
      { label: '둘째 주', short: '무료 배달 시작', news: '모든 주문 무료 배달 시작, 첫날 주문 두 배', sub: '손님이 내던 배달비를 당분간 회사가 대신 냅니다.',
        days: [11450, 11670, 10910, 10130, 9590], why: '주문은 늘었지만 배달료를 회사가 떠안았습니다. 처음에는 반가워했다가, 비용을 계산해 본 사람들이 팔기 시작했습니다.' },
      { label: '셋째 주', short: '분기 매출 사상 최대', news: '3분기 매출 사상 최대', sub: '할인 쿠폰에 쓴 돈도 지난 분기의 두 배로 늘었습니다.',
        days: [9420, 9130, 9240, 9000, 8820], why: '매출은 들어온 돈이고, 이익은 쓰고 남은 돈입니다. 쿠폰값이 더 빨리 늘어 남은 돈은 오히려 줄었습니다.' },
      { label: '넷째 주', short: '구독 회원 100만 명', news: '월 구독 회원 100만 명 넘어', sub: '다달이 구독료를 내면 배달비를 깎아 주는 상품입니다.',
        days: [8920, 9240, 9630, 9540, 10060], why: '구독료는 주문이 적은 달에도 들어옵니다. 벌이가 고르면 앞날을 계산하기 쉬워, 값을 더 쳐 주는 사람이 늘어납니다.' },
      { label: '다섯째 주', short: '배달 로봇 공개', news: '소문 무성하던 배달 로봇, 오늘 공개', sub: '몇 달 전부터 기사가 나온 제품입니다.',
        days: [10220, 9870, 9750, 9820, 9560], why: '좋은 소식인데도 내려갔습니다. 기대하던 사람들이 이미 사 두어서, 정작 소식이 나온 날에는 새로 살 사람이 많지 않았습니다.' },
    ];
    const FIRST = 9780, PAST = [9860, 9740, 9890, 9950, 10000], SEED = 1000000, WICK = [.006, .011, .004, .008, .013, .005, .009];
    const left = $('#g-left'), chart = $('#g-chart'), live = $('#g-live');
    const won = (n) => `${Math.round(n).toLocaleString('ko-KR')}원`;
    const pct = (n) => `${n > 0 ? '+' : n < 0 ? '−' : ''}${Math.abs(n * 100).toFixed(1)}%`;
    const tone = (n) => (n > 0 ? 'up-c' : n < 0 ? 'dn-c' : '');
    let week, cash, shares, seen, marks, log, timer;

    const price = () => seen[seen.length - 1];
    const mine = () => cash + shares * price();

    const draw = (fresh = false) => {
      const W = chart.clientWidth, H = chart.clientHeight, padR = 46, padB = 24, lo = 7900, hi = 12300;
      if (!W || !H) return;
      const slot = (W - padR) / 30, y = (v) => +((hi - v) / (hi - lo) * (H - padB)).toFixed(1), bw = Math.max(3, slot * .62);
      let s = '';
      for (const v of [8000, 9000, 10000, 11000, 12000]) s += `<path class="gl" d="M0 ${y(v)}H${W - padR + 4}"/><text x="${W - padR + 9}" y="${y(v) + 4}">${v.toLocaleString('ko-KR')}</text>`;
      ['지난주', '1주', '2주', '3주', '4주', '5주'].forEach((t, i) => { s += `<text x="${((i * 5 + 2.5) * slot).toFixed(1)}" y="${H - 3}" text-anchor="middle">${t}</text>`; });
      seen.forEach((close, i) => {
        const open = i ? seen[i - 1] : FIRST, up = close >= open, x = (i + .5) * slot;
        const top = Math.max(open, close), bot = Math.min(open, close);
        s += `<g class="${up ? 'u' : 'n'}${i < 5 ? ' past' : ''}${fresh && i === seen.length - 1 ? ' new' : ''}"><path d="M${x.toFixed(1)} ${y(top * (1 + WICK[i % 7]))}V${y(bot * (1 - WICK[(i + 3) % 7]))}" stroke-width="1.5"/><rect x="${(x - bw / 2).toFixed(1)}" y="${y(top)}" width="${bw.toFixed(1)}" height="${Math.max(1.5, y(bot) - y(top)).toFixed(1)}" stroke="none"/></g>`;
      });
      for (const m of marks) {
        const x = +((m.at + .5) * slot).toFixed(1), near = seen.slice(m.at - 1, m.at + 2);
        const Y = m.buy ? y(Math.min(...near) * .985) + 8 : y(Math.max(...near) * 1.015) - 8;
        s += `<g class="mk"><path d="${m.buy ? `M${x} ${Y}l5 8h-10z` : `M${x} ${Y}l5-8h-10z`}"/><text x="${Math.max(16, x)}" y="${m.buy ? Y + 21 : Y - 13}">${m.buy ? '샀다' : '팔았다'}</text></g>`;
      }
      chart.innerHTML = `<svg viewBox="0 0 ${W} ${H}" aria-hidden="true">${s}</svg>`;
      $('#g-price').textContent = won(price());
      $('#g-mine').textContent = won(mine());
      $('#g-hold').textContent = won(100 * price());
    };

    const act = (...nodes) => { const box = el('div', 'g-act'), row = el('div', 'btns'); row.append(...nodes); box.append(row); return box; };
    const focusLost = () => !document.activeElement || document.activeElement === document.body;

    const ask = (move) => {
      const w = WEEKS[week], hold = shares > 0;
      left.replaceChildren(
        el('p', 'g-week', `${w.label} 소식`), el('h3', 'g-news', w.news), el('p', 'g-sub', w.sub),
        act(button(hold ? '계속 갖고 있는다' : '산다', 'btn line', () => decide(true)), button(hold ? '판다' : '지켜본다', 'btn line', () => decide(false))));
      if (move) $('button', left).focus({ preventScroll: true });
    };

    const decide = (own) => {
      const w = WEEKS[week], before = price(), had = shares > 0;
      let did;
      if (own && !had) { shares = Math.floor(cash / before); cash -= shares * before; marks.push({ at: seen.length, buy: true, price: before }); did = '샀다'; }
      else if (own) did = '갖고 있었다';
      else if (had) { cash += shares * before; shares = 0; marks.push({ at: seen.length, buy: false, price: before }); did = '팔았다'; }
      else did = '지켜봤다';
      const change = w.days[4] / before - 1;
      log.push([w.short, did, change]);
      left.lastChild.remove();
      left.append(el('p', 'g-wait', `${did === '샀다' ? '샀습니다' : did === '팔았다' ? '팔았습니다' : did === '갖고 있었다' ? '그대로 갖고 있습니다' : '지켜봅니다'}. 한 주가 지나갑니다.`));
      const show = () => {
        left.lastChild.remove();
        const box = el('div', 'g-why'), b = el('b', '', '한 주 동안 ');
        b.append(el('span', tone(change), pct(change)));
        box.append(b, el('p', '', w.why));
        const last = week === WEEKS.length - 1;
        const next = button(last ? '결과 보기' : '다음 소식', 'btn', () => { week += 1; if (last) result(); else ask(true); });
        left.append(box, act(next));
        live.textContent = `한 주 동안 ${pct(change)}. 내 돈은 ${won(mine())}입니다.`;
        if (focusLost()) next.focus({ preventScroll: true });
      };
      if (calm.matches) { seen.push(...w.days); draw(); show(); return; }
      let i = 0;
      const tick = () => {
        seen.push(w.days[i]); draw(true); i += 1;
        timer = setTimeout(i < 5 ? tick : show, i < 5 ? 340 : 420);
      };
      timer = setTimeout(tick, 200);
    };

    const result = () => {
      const m = mine(), h = 100 * price(), head = el('h3', 'g-news', `내 돈 ${won(m)} `);
      head.append(el('span', tone(m - SEED), pct(m / SEED - 1)));
      const list = el('ol', 'log');
      log.forEach(([a, b, d]) => { const li = el('li'); li.append(el('span', '', a), el('span', '', b), el('span', tone(d), pct(d))); list.append(li); });
      left.replaceChildren(
        el('p', 'g-week', '다섯 주가 지났습니다'), head,
        el('p', 'g-sub', `첫째 주에 사서 그대로 두었다면 ${won(h)}입니다.`), list,
        el('p', '', '동아리에서는 여기에 이유를 한 줄씩 붙입니다. 같은 소식을 서로 어떻게 다르게 읽었는지 견주어 보면, 다음 분석에서 무엇을 더 봐야 할지 보입니다.'),
        act(button('처음부터 다시', 'btn', () => start(true))));
      live.textContent = `다섯 주가 지났습니다. 내 돈은 ${won(m)}입니다.`;
      $('button', left).focus({ preventScroll: true });
    };

    const start = (move) => {
      clearTimeout(timer);
      week = 0; cash = SEED; shares = 0; seen = [...PAST]; marks = []; log = [];
      ask(move); draw();
    };
    start(false);
    if ('ResizeObserver' in window) new ResizeObserver(() => draw()).observe(chart);
  });

  /* ── 창업 아이디어: 불편 × 방법 ── */
  run('idea', () => {
    const LIST = {
      pain: ['급식 줄이 언제 짧아질지 모른다', '1인분은 배달이 안 된다', '잃어버린 물건이 어디 있는지 모른다', '동아리 공지가 단톡방에 묻힌다', '필기를 놓치면 다시 구하기 어렵다', '버스를 눈앞에서 놓친다', '교복이 작아졌는데 새로 사기 아깝다', '체육관을 언제 쓸 수 있는지 모른다', '남은 급식이 그대로 버려진다', '할머니가 키오스크 앞에서 망설인다'],
      way: ['미리 계산해 알려 주기', '가까운 것끼리 묶기', '다달이 조금씩 받기', '살 사람과 팔 사람 이어 주기', '사지 않고 빌려 쓰기', '취향에 맞춰 골라 주기', '여럿이 모여 싸게 사기', '화면을 목소리로 바꾸기'],
    };
    const now = { pain: 0, way: 0 }, live = $('#mix-live');
    const item = (t) => el('li', '', t);
    const roll = (key) => {
      const list = LIST[key], ul = $(`#reel-${key} ul`);
      let next;
      do next = Math.floor(Math.random() * list.length); while (next === now[key]);
      const from = now[key];
      now[key] = next;
      ul.getAnimations().forEach((a) => a.cancel());
      if (calm.matches || !ul.animate) { ul.replaceChildren(item(list[next])); return; }
      const steps = key === 'way' ? 7 : 5;
      const pass = Array.from({ length: steps - 1 }, (_, i) => list[(from + i + 1) % list.length]);
      ul.replaceChildren(...[list[from], ...pass, list[next]].map(item));
      const a = ul.animate([{ transform: 'none' }, { transform: `translateY(${-steps * 100}%)` }], { duration: 420 + steps * 95, easing: 'cubic-bezier(.3, .1, .15, 1)' });
      a.onfinish = () => ul.replaceChildren(item(list[next]));
    };
    const say = () => { live.textContent = `${LIST.pain[now.pain]}, ${LIST.way[now.way]}`; };
    $$('[data-roll]').forEach((b) => b.addEventListener('click', () => { b.dataset.roll.split(' ').forEach(roll); say(); }));

    const input = $('#idea-text');
    input.value = keep('idea');
    input.addEventListener('input', () => keep('idea', input.value));
    $('#idea-copy').addEventListener('click', (e) => {
      const out = e.target.nextElementSibling;
      if (!input.value.trim()) { out.textContent = '먼저 한 문장을 적어 주세요.'; input.focus(); return; }
      copy(input.value.trim(), out);
    });
  });

  /* ── 진로 심화 탐구: 층을 고르고 직무를 고르면 계단이 놓인다 ── */
  run('career', () => {
    const FLOORS = [
      ['2층 기술', [
        ['배차 알고리즘 개발자', '어느 라이더가 어떤 주문을 어떤 순서로 배달할지 정하는 계산을 만듭니다', '컴퓨터공학, 산업공학, 수학', '정보, 확률과 통계, 인공지능 수학', '주문 세 건을 한 번에 배달하는 가장 짧은 길 찾기'],
        ['데이터 분석가', '주문 기록에서 규칙을 찾아 다음에 할 일을 제안합니다', '통계학, 데이터사이언스, 경영정보학', '확률과 통계, 데이터 과학, 사회와 문화', '비 오는 날 배달 주문은 정말 늘어날까'],
        ['배달 로봇 엔지니어', '골목을 다니는 배달 로봇의 바퀴와 센서, 제어를 설계합니다', '기계공학, 전기전자공학, 로봇공학', '물리학, 역학과 에너지, 로봇과 공학세계', '로봇이 턱을 넘으려면 바퀴가 얼마나 커야 할까'],
      ]],
      ['3층 사업', [
        ['재무 담당자', '들어온 돈과 나간 돈을 맞추고, 다음 분기에 얼마를 쓸지 정합니다', '경영학, 회계학, 경제학', '경제, 경제 수학, 금융과 경제생활', '무료 배달은 주문이 몇 건 늘어야 손해가 아닐까'],
        ['마케터', '누구에게 어떤 말을 건넬지 정하고, 광고비가 값을 했는지 확인합니다', '광고홍보학, 심리학, 경영학', '매체 의사소통, 사회와 문화, 확률과 통계', '‘3천 원 할인’과 ‘배달비 무료’ 가운데 어느 쪽을 더 고를까'],
        ['정책·법무 담당자', '수수료와 라이더 계약이 법에 맞는지 살피고, 바뀌는 제도를 준비합니다', '법학, 행정학, 사회학', '법과 사회, 정치, 사회문제 탐구', '라이더는 직원일까, 사장님일까'],
      ]],
      ['4층 사람', [
        ['서비스 기획자', '불편을 찾아 어떤 기능을 먼저 만들지 정하고, 개발자와 디자이너를 잇습니다', '경영학, 산업공학, 심리학', '화법과 언어, 정보, 사회문제 탐구', '우리 반이 배달 앱에서 가장 오래 망설이는 화면 찾기'],
        ['UX 디자이너', '글자 크기와 단추 자리까지, 처음 쓰는 사람도 헤매지 않게 화면을 그립니다', '시각디자인, 산업디자인, 심리학', '미술, 정보, 사회와 문화', '할머니가 혼자 주문을 끝내려면 무엇을 바꿔야 할까'],
        ['영업 담당자', '음식점 사장님을 만나 입점을 돕고, 가게가 겪는 문제를 회사에 전합니다', '경영학, 국제통상학, 미디어커뮤니케이션학', '화법과 언어, 경제, 직무 의사소통', '학교 앞 분식집 사장님은 배달 앱을 왜 쓸까, 왜 안 쓸까'],
      ]],
    ];
    const seg = $('#pick-floor'), jobs = $('#pick-job'), path = $('#path');
    const press = (box, i) => $$('button', box).forEach((b, k) => b.setAttribute('aria-pressed', String(k === i)));
    const steps = (f, j) => {
      const [name, does, major, subject, topic] = FLOORS[f][1][j];
      press(jobs, j);
      path.replaceChildren(...[['지금 해 볼 탐구', topic], ['고등학교 과목', subject], ['대학 학과', major], [name, does]].map(([a, b], i) => {
        const li = el('li');
        li.style.setProperty('--s', i);
        li.append(el('small', '', a), el('b', '', b));
        return li;
      }));
      path.classList.remove('go'); void path.offsetWidth; path.classList.add('go');
    };
    const floor = (f) => {
      press(seg, f);
      jobs.replaceChildren(...FLOORS[f][1].map(([name], j) => button(name, '', () => steps(f, j))));
      steps(f, 0);
    };
    seg.replaceChildren(...FLOORS.map(([t], f) => button(t, '', () => floor(f))));
    floor(0);
  });
}
