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
    const form = $('#draft'), { name, no, tel, field, ok } = form.elements, out = $('.done', form);

    /* 고르는 칸과 질문을 js/club.js에 적힌 대로 만든다 */
    [...window.FIELDS.map((f) => [f.id, f.name]), ['other', '목록에 없는 분야'], ['none', '아직 고르지 못함']].forEach(([v, t]) => field.add(new Option(t, v)));
    const asks = (club.questions || []).map((q) => String(q).trim()).filter(Boolean).slice(0, 10);
    $('#d-times').append(...(club.times || []).map((t) => el('label', { className: 'pick' }, el('input', { type: 'checkbox', name: 'time', value: t }), el('span', { textContent: t }))));
    $('#d-asks').append(...asks.map((q, i) => el('div', { className: 'field' },
      el('label', { htmlFor: `q${i}` }, el('i', { textContent: i + 1 }), el('span', { textContent: q })),
      el('textarea', { id: `q${i}`, rows: 4, maxLength: 700, required: !q.startsWith('(선택)'), placeholder: '두세 문장이면 충분합니다' }))));
    const texts = [name, no, tel, field], picks = $$('#d-times input'), answers = $$('#d-asks textarea');
    form.querySelector('fieldset').hidden = !picks.length;

    /* 적던 글은 이 탭에만 남긴다. 함께 쓰는 학교 컴퓨터에 이름과 연락처가 남지 않게 한다 */
    const KEY = 'startup:draft';
    const memo = (v) => {
      try { if (v) sessionStorage.setItem(KEY, JSON.stringify(v)); else if (v === null) sessionStorage.removeItem(KEY); else return JSON.parse(sessionStorage.getItem(KEY)) || {}; } catch { /* 저장이 막힌 곳 */ }
      return {};
    };
    const old = memo();
    texts.forEach((x) => { if (old[x.name]) x.value = old[x.name]; });
    picks.forEach((x) => { x.checked = (old.times || []).includes(x.value); });
    answers.forEach((x, i) => { x.value = (old.answers || {})[asks[i]] || ''; });

    let face;
    const chosen = () => picks.filter((x) => x.checked).map((x) => x.value);
    const picked = () => (field.value ? field.selectedOptions[0].textContent : '');
    const paint = () => {
      const f = window.FIELDS.find((x) => x.id === field.value), kind = f ? f.art : '';
      $('#b-name').textContent = name.value.trim() || '이름';
      $('#b-field').textContent = picked() || '고르는 중';
      $('#b-time').textContent = chosen().join(', ') || '고르는 중';
      if (face !== kind) { face = kind; $('#b-face').innerHTML = kind ? ART.wall(kind, 260) : ART.mascot(); }
      [name, tel, ...answers].forEach((x) => x.setCustomValidity(x.value && !x.value.trim() ? '빈칸 말고 글자를 적어 주세요.' : ''));
      no.setCustomValidity(!no.value || /^[1-3]\d{4}$/.test(no.value) ? '' : '학년, 반, 번호를 이어서 다섯 자리로 적어 주세요. 1학년 2반 3번이면 10203입니다.');
      if (picks[0]) picks[0].setCustomValidity(chosen().length ? '' : '면접을 볼 수 있는 시간을 하나라도 골라 주세요.');
    };

    let state;
    const show = (s) => {
      state = s;
      when(s);
      ok.disabled = s !== 'open';
      form.noValidate = s !== 'open';
    };
    const jump = () => $(matchMedia('(max-width: 860px)').matches ? '.badge' : '#write').scrollIntoView({ block: 'start' }); /* 휴대폰에서는 도장 찍힌 이름표부터 보인다 */

    form.addEventListener('input', () => {
      if (/\D/.test(no.value)) no.value = no.value.replace(/\D/g, '');
      out.textContent = '';
      paint();
      memo({ ...Object.fromEntries(texts.map((x) => [x.name, x.value])), times: chosen(), answers: Object.fromEntries(answers.map((x, i) => [asks[i], x.value])) });
    });

    form.addEventListener('submit', async (e) => {
      e.preventDefault();
      if (state !== 'open') {
        if (![...texts, ...answers].some((x) => x.value.trim())) { out.textContent = '한 칸이라도 적은 뒤에 눌러 주세요.'; name.focus(); return; }
        copy([`이름: ${name.value.trim()}`, `학번: ${no.value}`, `연락처: ${tel.value.trim()}`, `관심 분야: ${picked()}`, `면접을 볼 수 있는 시간: ${chosen().join(', ')}`, ...answers.map((x, i) => `\n${i + 1}. ${asks[i]}\n${x.value.trim()}`)].join('\n'), out);
        return;
      }
      const btn = $('button:not([hidden])', form);
      if (btn.disabled) return;
      btn.disabled = true;
      out.textContent = '보내는 중입니다.';
      try {
        const at = await CLOUD.send({ name: name.value.trim(), no: no.value, tel: tel.value.trim(), time: chosen().join(', ') || '정하지 않음', field: picked(), asks, answers: answers.map((x) => x.value.trim()) });
        const time = new Intl.DateTimeFormat('ko-KR', { month: 'long', day: 'numeric', hour: 'numeric', minute: '2-digit' }).format(at);
        $('#sent-p').textContent = `${name.value.trim()} 님의 면접 신청서가 ${time}에 들어왔습니다. 면접 시간은 적어 주신 연락처로 알려 드립니다. 고칠 것이 있으면 다시 내세요. 마지막에 낸 신청서를 봅니다.`;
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

    $('#again').addEventListener('click', () => { show('open'); jump(); name.focus({ preventScroll: true }); });

    paint();
    show('closed');
    /* 질문을 읽지 못했으면(js/club.js 오타) 질문 없는 신청서를 받지 않는다 */
    if (!asks.length) show('unknown');
    else CLOUD.isOpen().then((yes) => show(yes ? 'open' : 'closed'), () => show('unknown'));
  });
}
