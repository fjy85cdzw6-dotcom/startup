'use strict';
/* 함께하기 페이지: 모집 안내(js/club.js), 적는 대로 채워지는 출입증, 신청서 내기(js/cloud.js) */
{
  const { $, run, when, copy } = window.SITE;

  run('apply', () => {
    const club = window.CLUB || {};
    const rows = [['모집 기간', club.recruit], ['신청 방법', club.apply], ['활동 시간', club.meet], ['문의', club.contact]].filter(([, v]) => v);
    if (!rows.length) return;
    const dl = document.createElement('dl');
    dl.className = 'info-t';
    rows.forEach(([a, b]) => {
      const d = document.createElement('div'), dt = document.createElement('dt'), dd = document.createElement('dd');
      dt.textContent = a; dd.textContent = b; d.append(dt, dd); dl.append(d);
    });
    $('#apply .wait').replaceWith(dl);
  });

  run('draft', () => {
    const form = $('#draft'), { name, no, field, firm, why, ok } = form.elements, all = [name, no, field, firm, why], out = $('.done', form);
    [...window.FIELDS.map((f) => [f.id, f.name]), ['other', '목록에 없는 분야'], ['none', '아직 고르지 못함']].forEach(([v, t]) => field.add(new Option(t, v)));

    /* 적던 글은 이 탭에만 남긴다. 함께 쓰는 학교 컴퓨터에 이름과 학번이 남지 않게 한다 */
    const KEY = 'startup:draft';
    const memo = (v) => {
      try { if (v) sessionStorage.setItem(KEY, JSON.stringify(v)); else if (v === null) sessionStorage.removeItem(KEY); else return JSON.parse(sessionStorage.getItem(KEY)) || {}; } catch { /* 저장이 막힌 곳 */ }
      return {};
    };
    try { localStorage.removeItem(KEY); } catch { /* 전에 남기던 자리 */ }
    const old = memo();
    all.forEach((x) => { if (old[x.name]) x.value = old[x.name]; });

    let face;
    const picked = () => (field.value ? field.selectedOptions[0].textContent : '');
    const paint = () => {
      const f = window.FIELDS.find((x) => x.id === field.value), kind = f ? f.art : '';
      $('#b-name').textContent = name.value.trim() || '이름';
      $('#b-field').textContent = picked() || '고르는 중';
      $('#b-firm').textContent = firm.value.trim() || '찾는 중';
      if (face !== kind) { face = kind; $('#b-face').innerHTML = kind ? ART.wall(kind, 260) : ART.mascot(); }
      [name, firm, why].forEach((x) => x.setCustomValidity(x.value && !x.value.trim() ? '빈칸 말고 글자를 적어 주세요.' : ''));
      no.setCustomValidity(!no.value || /^[1-3]\d{4}$/.test(no.value) ? '' : '학년, 반, 번호를 이어서 다섯 자리로 적어 주세요. 1학년 2반 3번이면 10203입니다.');
    };

    let state;
    const show = (s) => {
      state = s;
      when(s);
      [no, ok].forEach((x) => { x.disabled = s !== 'open'; });
      form.noValidate = s !== 'open';
      form.classList.toggle('open', s === 'open');
    };
    const jump = () => $(matchMedia('(max-width: 860px)').matches ? '.badge' : '#write').scrollIntoView({ block: 'start' }); /* 휴대폰에서는 도장 찍힌 출입증부터 보인다 */

    form.addEventListener('input', () => {
      if (/\D/.test(no.value)) no.value = no.value.replace(/\D/g, '');
      out.textContent = '';
      paint();
      memo(Object.fromEntries(all.map((x) => [x.name, x.value])));
    });

    form.addEventListener('submit', async (e) => {
      e.preventDefault();
      if (state !== 'open') {
        if (![name, field, firm, why].some((x) => x.value.trim())) { out.textContent = '한 칸이라도 적은 뒤에 눌러 주세요.'; name.focus(); return; }
        copy(`이름: ${name.value.trim()}\n관심 분야: ${picked()}\n들어가 보고 싶은 회사: ${firm.value.trim()}\n이유: ${why.value.trim()}`, out);
        return;
      }
      const btn = $('button:not([hidden])', form);
      if (btn.disabled) return;
      btn.disabled = true;
      out.textContent = '보내는 중입니다.';
      try {
        const at = await CLOUD.send({ name: name.value.trim(), no: no.value, field: picked(), firm: firm.value.trim(), why: why.value.trim() });
        const time = new Intl.DateTimeFormat('ko-KR', { month: 'long', day: 'numeric', hour: 'numeric', minute: '2-digit' }).format(at);
        $('#sent-p').textContent = `${name.value.trim()} 님의 신청서가 ${time}에 들어왔습니다. 고칠 것이 있으면 다시 내세요. 마지막에 낸 신청서를 봅니다.`;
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
    CLOUD.isOpen().then((yes) => show(yes ? 'open' : 'closed'), () => show('unknown'));
  });
}
