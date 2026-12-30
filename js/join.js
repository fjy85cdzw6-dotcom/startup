'use strict';
/* 면접 신청 페이지: 모집 안내와 질문(js/club.js), 적는 대로 채워지는 이름표, 면접 신청서 내기(js/cloud.js) */
{
  const { $, $$, run, when, copy } = window.SITE, club = window.CLUB || {};
  const el = (tag, set, ...kids) => { const n = Object.assign(document.createElement(tag), set); n.append(...kids); return n; };

  run('apply', () => {
    const rows = [['모집 기간', club.recruit], ['신청 방법', club.apply], ['활동 시간', club.meet], ['문의', club.contact]].filter(([, v]) => v);
    if (rows.length) $('#apply .wait').replaceWith(el('dl', { className: 'info-t' }, ...rows.map(([a, b]) => el('div', {}, el('dt', { textContent: a }), el('dd', { textContent: b })))));
  });

  run('draft', () => {
    const form = $('#draft'), { no, name } = form.elements, out = $('.done', form);

    /* 질문을 js/club.js에 적힌 차례대로 만든다 */
    const list = (club.questions || []).map((q) => (typeof q === 'string' ? { q, min: 1 } : { q: String(q['질문'] || ''), min: Number(q['몇자이상']) || 0 })).filter((x) => x.q.trim()).slice(0, 10);
    const asks = list.map((x) => x.q.trim());
    $('#d-asks').append(...list.map(({ min }, i) => {
      const star = el('i', { textContent: '*' }), box = el('textarea', { id: `q${i}`, rows: 3, maxLength: 1500, required: min > 0, placeholder: '내 답변' });
      star.setAttribute('aria-hidden', 'true');
      box.setAttribute('aria-describedby', `n${i}`);
      return el('div', { className: 'card' },
        el('label', { htmlFor: `q${i}`, textContent: `${asks[i]} ` }, ...(min > 0 ? [star] : []), el('small', { textContent: min > 1 ? `${min}자 이상` : min ? '' : '적지 않아도 됩니다' })),
        box, el('p', { className: 'len', id: `n${i}` }));
    }));
    const answers = $$('#d-asks textarea');
    const size = (x) => [...x.value.trim().replace(/\s+/g, ' ')].length; /* 띄어쓰기도 한 글자. 빈칸을 여러 번 눌러도 하나로 센다 */
    const full = (x, i) => size(x) >= Math.max(1, list[i].min);

    /* 적던 글은 이 탭에만 남긴다. 함께 쓰는 학교 컴퓨터에 이름과 학번이 남지 않게 한다 */
    const KEY = 'startup:draft';
    const memo = (v) => {
      try { if (v) sessionStorage.setItem(KEY, JSON.stringify(v)); else if (v === null) sessionStorage.removeItem(KEY); else return JSON.parse(sessionStorage.getItem(KEY)) || {}; } catch { /* 저장이 막힌 곳 */ }
      return {};
    };
    const old = memo();
    no.value = old.no || '';
    name.value = old.name || '';
    answers.forEach((x, i) => { x.value = (old.answers || {})[asks[i]] || ''; });

    const paint = () => {
      $('#b-name').textContent = name.value.trim() || '이름';
      $('#b-no').textContent = no.value || '적는 중';
      $('#b-done').textContent = `${answers.length}개 중 ${answers.filter(full).length}개`;
      name.setCustomValidity(name.value && !name.value.trim() ? '빈칸 말고 글자를 적어 주세요.' : '');
      answers.forEach((x, i) => {
        const n = size(x), { min } = list[i], less = n < min, note = $(`#n${i}`);
        x.setCustomValidity(x.value && less ? `${min}자 이상 적어 주세요. 지금 ${n}자입니다.` : '');
        note.textContent = n && less ? `지금 ${n}자, ${min - n}자 더 적어 주세요` : `지금 ${n}자`;
        note.classList.toggle('less', n > 0 && less);
      });
      no.setCustomValidity(!no.value || /^[1-3]\d{4}$/.test(no.value) ? '' : '학년, 반, 번호를 이어서 다섯 자리로 적어 주세요. 1학년 2반 3번이면 10203입니다.');
    };

    let state;
    const show = (s) => { state = s; when(s); form.noValidate = s !== 'open'; $('#tag').classList.toggle('sent', s === 'sent'); };
    const jump = () => $(state === 'sent' && matchMedia('(max-width: 860px)').matches ? '.badge' : '#write').scrollIntoView({ block: 'start' }); /* 휴대폰에서는 도장 찍힌 이름표부터 보인다 */

    form.addEventListener('input', () => {
      if (/\D/.test(no.value)) no.value = no.value.replace(/\D/g, '');
      out.textContent = '';
      paint();
      memo({ no: no.value, name: name.value, answers: Object.fromEntries(answers.map((x, i) => [asks[i], x.value])) });
    });

    form.addEventListener('submit', async (e) => {
      e.preventDefault();
      if (state !== 'open') {
        if (![no, name, ...answers].some((x) => x.value.trim())) { out.textContent = '한 칸이라도 적은 뒤에 눌러 주세요.'; no.focus(); return; }
        copy([`학번: ${no.value}`, `이름: ${name.value.trim()}`, ...answers.map((x, i) => `\n${i + 1}. ${asks[i]}\n${x.value.trim()}`)].join('\n'), out);
        return;
      }
      const btn = $('button:not([hidden])', form);
      if (btn.disabled) return;
      btn.disabled = true;
      out.textContent = '보내는 중입니다.';
      try {
        const at = await CLOUD.send({ no: no.value, name: name.value.trim(), asks, answers: answers.map((x) => x.value.trim()) });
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
    /* 질문을 읽지 못했으면(js/club.js 오타) 질문 없는 신청서를 받지 않는다 */
    if (!asks.length) show('unknown');
    else CLOUD.isOpen().then((yes) => show(yes ? 'open' : 'closed'), () => show('unknown'));
  });
}
