'use strict';
/* 면접 신청 페이지: 모집 안내와 질문(관리자 페이지에서 고친 것, 없으면 js/club.js), 적는 대로 채워지는 이름표, 면접 신청서 내기(js/cloud.js) */
{
  const { $, run, when, copy } = window.SITE, club = window.CLUB;
  const el = (tag, set, ...kids) => { const n = Object.assign(document.createElement(tag), set); n.append(...kids); return n; };

  const box = $('#apply'), wait = $('.wait', box);
  const info = () => {
    const rows = [['모집 기간', club.recruit], ['신청 방법', club.apply], ['활동 시간', club.meet], ['문의', club.contact]].filter(([, v]) => v);
    const now = rows.length ? el('dl', { className: 'info-t' }, ...rows.map(([a, b]) => el('div', {}, el('dt', { textContent: a }), el('dd', { textContent: b })))) : wait;
    ($('.info-t', box) || wait).replaceWith(now);
    box.classList.remove('hold');
  };
  /* 고친 안내가 도착할 때까지 잠깐 비워 두었다가 한 번에 보인다. 늦으면 처음 값부터 보인다 */
  box.classList.add('hold');
  setTimeout(() => { if (box.classList.contains('hold')) run('apply', info); }, 1500);

  window.SITE.club.then((sure) => { run('apply', info); run('draft', () => draft(sure)); });

  const draft = (sure) => {
    const form = $('#draft'), { no, name } = form.elements, out = $('.done', form);

    /* 질문을 적힌 차례대로 만든다: 고르기, 한 줄, 긴 글 */
    const list = (club.questions || []).map((q) => {
      const o = typeof q === 'string' ? { 질문: q } : q;
      const max = Number(o['몇자이하']) || 500, min = o['몇자이상'] === undefined ? 1 : Math.min(Number(o['몇자이상']) || 0, max);
      return { ask: String(o['질문'] || '').trim(), pick: Array.isArray(o['고르기']) ? o['고르기'] : null, line: '한줄' in o ? String(o['한줄'] || '내 답변') : null, min, max };
    }).filter((q) => q.ask).slice(0, 10);
    const asks = list.map((q) => q.ask);
    const size = (v) => [...v.trim().replace(/\s+/g, ' ')].length; /* 띄어쓰기도 한 글자. 빈칸을 여러 번 눌러도 하나로 센다 */

    $('#d-asks').append(...list.map((q, i) => {
      const id = `q${i}`, must = Boolean(q.pick || q.line || q.min > 0), star = el('i', { textContent: '*' });
      star.setAttribute('aria-hidden', 'true');
      const title = [`${q.ask} `, ...(must ? [star] : [])];
      if (q.pick) {
        const dots = q.pick.map((t) => el('input', { type: 'radio', name: id, value: t, required: true }));
        const box = el('div', { className: 'card' }, el('p', { className: 'q-t', id: `${id}t` }, ...title), el('div', { className: 'dots' }, ...dots.map((x) => el('label', {}, x, el('span', { textContent: x.value })))));
        box.setAttribute('role', 'radiogroup');
        box.setAttribute('aria-labelledby', `${id}t`);
        q.get = () => (dots.find((x) => x.checked) || {}).value || '';
        q.set = (v) => dots.forEach((x) => { x.checked = x.value === v; });
        q.check = () => {};
        q.full = () => Boolean(q.get());
        return box;
      }
      const box = q.line ? el('input', { id, maxLength: 60, required: true, placeholder: q.line }) : el('textarea', { id, rows: 5, maxLength: 2000, required: must, placeholder: '내 답변' });
      q.get = () => box.value;
      q.set = (v) => { box.value = v; };
      if (q.line) {
        q.check = () => box.setCustomValidity(box.value && !box.value.trim() ? '빈칸 말고 글자를 적어 주세요.' : '');
        q.full = () => size(box.value) > 0;
        return el('div', { className: 'card' }, el('label', { htmlFor: id }, ...title), box);
      }
      const len = el('p', { className: 'len', id: `${id}n` });
      box.setAttribute('aria-describedby', len.id);
      q.full = () => { const n = size(box.value); return n > 0 && n >= q.min && n <= q.max; };
      q.check = () => {
        const n = size(box.value), more = n < q.min, less = n > q.max;
        box.setCustomValidity(!box.value ? '' : more ? `${q.min}자 이상 적어 주세요. 지금 ${n}자입니다.` : less ? `${q.max}자 이하로 줄여 주세요. 지금 ${n}자입니다.` : '');
        len.textContent = `지금 ${n}자${n && more ? `, ${q.min - n}자 더 적어 주세요` : less ? `, ${n - q.max}자 줄여 주세요` : ''}`;
        len.classList.toggle('less', (n > 0 && more) || less);
      };
      return el('div', { className: 'card' }, el('label', { htmlFor: id }, ...title, el('small', { textContent: q.min > 1 ? `${q.min}자 이상 ${q.max}자 이하` : q.min ? `${q.max}자 이하` : `적지 않아도 됩니다. ${q.max}자 이하` })), box, len);
    }));

    /* 적던 글은 이 탭에만 남긴다. 함께 쓰는 학교 컴퓨터에 이름과 학번이 남지 않게 한다 */
    const KEY = 'startup:draft';
    const memo = (v) => {
      try { if (v) sessionStorage.setItem(KEY, JSON.stringify(v)); else if (v === null) sessionStorage.removeItem(KEY); else return JSON.parse(sessionStorage.getItem(KEY)) || {}; } catch { /* 저장이 막힌 곳 */ }
      return {};
    };
    const old = memo();
    no.value = old.no || '';
    name.value = old.name || '';
    list.forEach((q) => q.set((old.answers || {})[q.ask] || ''));

    const paint = () => {
      $('#b-name').textContent = name.value.trim() || '이름';
      $('#b-no').textContent = no.value || '적는 중';
      $('#b-done').textContent = `${list.length}개 중 ${list.filter((q) => q.full()).length}개`;
      name.setCustomValidity(name.value && !name.value.trim() ? '빈칸 말고 글자를 적어 주세요.' : '');
      list.forEach((q) => q.check());
      no.setCustomValidity(!no.value || /^[1-3]\d{4}$/.test(no.value) ? '' : '학년, 반, 번호를 이어서 다섯 자리로 적어 주세요. 1학년 2반 3번이면 10203입니다.');
    };

    let state;
    const show = (s) => { state = s; when(s); form.noValidate = s !== 'open'; $('#tag').classList.toggle('sent', s === 'sent'); };
    const jump = () => $(state === 'sent' && matchMedia('(max-width: 860px)').matches ? '.badge' : '#write').scrollIntoView({ block: 'start' }); /* 휴대폰에서는 도장 찍힌 이름표부터 보인다 */

    form.addEventListener('input', () => {
      if (/\D/.test(no.value)) no.value = no.value.replace(/\D/g, '');
      out.textContent = '';
      paint();
      memo({ no: no.value, name: name.value, answers: Object.fromEntries(list.map((q) => [q.ask, q.get()])) });
    });

    form.addEventListener('submit', async (e) => {
      e.preventDefault();
      if (state !== 'open') {
        if (![no.value, name.value, ...list.map((q) => q.get())].some((v) => v.trim())) { out.textContent = '한 칸이라도 적은 뒤에 눌러 주세요.'; no.focus(); return; }
        copy([`학번: ${no.value}`, `이름: ${name.value.trim()}`, ...list.map((q, i) => `\n${i + 1}. ${q.ask}\n${q.get().trim()}`)].join('\n'), out);
        return;
      }
      const btn = $('button:not([hidden])', form);
      if (btn.disabled) return;
      btn.disabled = true;
      out.textContent = '보내는 중입니다.';
      try {
        const at = await CLOUD.send({ no: no.value, name: name.value.trim(), asks, answers: list.map((q) => q.get().trim()) });
        const time = new Intl.DateTimeFormat('ko-KR', { month: 'long', day: 'numeric', hour: 'numeric', minute: '2-digit' }).format(at);
        $('#sent-p').textContent = `${name.value.trim()} 님의 신청서가 ${time}에 들어왔습니다. 면접 시간은 따로 알려 드립니다. 고칠 것이 있으면 다시 제출하세요. 마지막에 낸 신청서를 봅니다.`;
        out.textContent = '';
        memo(null);
        show('sent');
        jump();
        $('#sent').focus({ preventScroll: true });
      } catch (err) {
        const shut = err.status === 403 && !(await CLOUD.isOpen().catch(() => true));
        if (shut) show('closed');
        out.textContent = shut ? '방금 모집이 끝나서 보내지 못했습니다.' : '보내지 못했습니다. 적은 내용은 그대로 있으니 잠시 뒤에 다시 눌러 주세요.';
      } finally { btn.disabled = false; }
    });

    $('#again').addEventListener('click', () => { show('open'); jump(); no.focus({ preventScroll: true }); });

    $('#b-face').innerHTML = ART.mascot();
    paint();
    show('closed');
    /* 질문이 없거나, 고친 질문이 있는지 확인하지 못했으면 신청서를 받지 않는다 */
    if (!asks.length || !sure) show('unknown');
    else CLOUD.isOpen().then((yes) => show(yes ? 'open' : 'closed'), () => show('unknown'));
  };
}
