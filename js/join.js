'use strict';
/* 함께하기 페이지: 신청 안내(js/club.js)와 적는 대로 채워지는 출입증 */
{
  const { $, $$, run, keep, copy } = window.SITE;

  run('apply', () => {
    const club = window.CLUB || {}, box = $('#apply');
    const rows = [['모집 기간', club.recruit], ['신청 방법', club.apply], ['활동 시간', club.meet], ['문의', club.contact]].filter(([, v]) => v);
    if (!rows.length && !club.form) return;
    const dl = document.createElement('dl');
    dl.className = 'info-t';
    rows.forEach(([a, b]) => {
      const d = document.createElement('div'), dt = document.createElement('dt'), dd = document.createElement('dd');
      dt.textContent = a; dd.textContent = b; d.append(dt, dd); dl.append(d);
    });
    box.replaceChildren(...(rows.length ? [dl] : []));
    if (club.form) {
      const p = document.createElement('div'), a = document.createElement('a');
      p.className = 'btns'; a.className = 'btn'; a.href = club.form; a.target = '_blank'; a.rel = 'noopener'; a.textContent = '신청서 쓰기';
      p.append(a); box.append(p);
    }
  });

  run('draft', () => {
    const form = $('#draft'), { name, field, firm, why } = form.elements;
    [...window.FIELDS.map((f) => [f.id, f.name]), ['other', '목록에 없는 분야'], ['none', '아직 고르지 못함']].forEach(([v, t]) => field.add(new Option(t, v)));
    try { const old = JSON.parse(keep('draft') || '{}'); [name, field, firm, why].forEach((x) => { if (old[x.name]) x.value = old[x.name]; }); } catch { /* 처음 온 사람 */ }
    let face;
    const paint = () => {
      const f = window.FIELDS.find((x) => x.id === field.value), kind = f ? f.art : '';
      $('#b-name').textContent = name.value.trim() || '이름';
      $('#b-field').textContent = field.value ? field.selectedOptions[0].textContent : '고르는 중';
      $('#b-firm').textContent = firm.value.trim() || '찾는 중';
      if (face !== kind) { face = kind; $('#b-face').innerHTML = kind ? ART.wall(kind, 260) : ART.mascot(); }
    };
    form.addEventListener('input', () => { paint(); keep('draft', JSON.stringify(Object.fromEntries([name, field, firm, why].map((x) => [x.name, x.value])))); });
    form.addEventListener('submit', (e) => {
      e.preventDefault();
      const out = $('.done', form);
      if (![name, field, firm, why].some((x) => x.value.trim())) { out.textContent = '한 칸이라도 적은 뒤에 눌러 주세요.'; name.focus(); return; }
      copy(`이름: ${name.value.trim()}\n관심 분야: ${field.value ? field.selectedOptions[0].textContent : ''}\n들어가 보고 싶은 회사: ${firm.value.trim()}\n이유: ${why.value.trim()}`, out);
    });
    paint();
  });
}
