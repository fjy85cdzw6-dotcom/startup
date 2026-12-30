'use strict';
/* 관리자 페이지의 '모집 안내와 질문 고치기'.
   저장하면 Firestore의 startup/content에 들어가고, 모든 페이지가 js/club.js보다 그것을 먼저 쓴다 */
window.EDITOR = (save) => {
  const { $ } = window.SITE, MOST = 10, LONGEST = 1500, NAMES = ['recruit', 'apply', 'meet', 'contact'];
  const form = $('#edit'), ol = $('#e-list'), msg = $('#e-msg'), add = $('#e-add'), done = $('#e-save'), undo = $('#e-undo');
  const el = (tag, set, ...kids) => { const n = Object.assign(document.createElement(tag), set); n.append(...kids); return n; };
  let saved = '', id = 0;

  const field = (label, box) => { box.id = `e${id += 1}`; return el('div', { className: 'field' }, el('label', { htmlFor: box.id, textContent: label }), box); };
  const lines = (v) => v.split('\n').map((x) => x.trim()).filter(Boolean);

  /* 질문 하나를 고치는 칸 */
  const card = (q) => {
    const kind = el('select', {}, new Option('길게 적기', 'long'), new Option('한 줄로 적기', 'line'), new Option('하나 고르기', 'pick'));
    kind.value = Array.isArray(q['고르기']) ? 'pick' : '한줄' in q ? 'line' : 'long';
    const ask = el('textarea', { rows: 2, maxLength: 200, value: q['질문'] || '' });
    const hint = el('input', { maxLength: 60, value: q['한줄'] || '' });
    const picks = el('textarea', { rows: 6, maxLength: 1200, value: (q['고르기'] || []).join('\n') });
    const num = (v) => el('input', { type: 'number', min: 0, max: LONGEST, step: 1, inputMode: 'numeric', value: v });
    const min = num(q['몇자이상'] === undefined ? 200 : q['몇자이상']), max = num(q['몇자이하'] || 500);
    const parts = {
      long: el('div', { className: 'pair' }, field('몇 자 이상 (0이면 안 적어도 됩니다)', min), field('몇 자 이하', max)),
      line: field('칸 안에 흐리게 보일 안내 (비워 두어도 됩니다)', hint),
      pick: field('고를 것 (한 줄에 하나씩 적어 주세요)', picks),
    };
    const btn = (text, fn) => el('button', { type: 'button', className: 'btn line sm', textContent: text, onclick: fn });
    const up = btn('위로', () => { if (li.previousElementSibling) li.previousElementSibling.before(li); mark(); (up.disabled ? down : up).focus(); });
    const down = btn('아래로', () => { if (li.nextElementSibling) li.nextElementSibling.after(li); mark(); (down.disabled ? up : down).focus(); });
    const del = btn('지우기', () => { const next = li.nextElementSibling || li.previousElementSibling; li.remove(); mark(); (next ? next.querySelector('textarea') : add).focus(); });
    const li = el('li', { className: 'qe' },
      el('div', { className: 'qe-top' }, el('b', {}), el('div', { className: 'btns' }, up, down, del)),
      field('질문', ask), field('답하는 방법', kind), parts.long, parts.line, parts.pick);
    const swap = () => Object.entries(parts).forEach(([k, n]) => { n.hidden = k !== kind.value; });
    kind.addEventListener('change', swap);
    swap();

    li.ends = (first, last) => { up.disabled = first; down.disabled = last; };
    li.read = () => {
      const a = { 질문: ask.value.trim() };
      if (kind.value === 'pick') a['고르기'] = lines(picks.value);
      else if (kind.value === 'line') a['한줄'] = hint.value.trim();
      else { a['몇자이상'] = Number(min.value); a['몇자이하'] = Number(max.value); }
      return a;
    };
    /* 잘못 적은 곳이 있으면 [알릴 말, 그 칸] */
    li.wrong = () => {
      const a = li.read();
      if (!a['질문']) return ['질문을 적어 주세요.', ask];
      if (a['고르기'] && a['고르기'].length < 2) return ['고를 것을 두 개 이상 적어 주세요. 한 줄에 하나씩 적습니다.', picks];
      if (a['고르기'] && new Set(a['고르기']).size < a['고르기'].length) return ['고를 것에 같은 말이 두 번 있습니다.', picks];
      if (kind.value !== 'long') return null;
      const [x, y] = [a['몇자이상'], a['몇자이하']], whole = (box, n, from) => box.value !== '' && Number.isInteger(n) && n >= from && n <= LONGEST;
      if (!whole(min, x, 0)) return [`몇 자 이상은 0부터 ${LONGEST}까지의 숫자로 적어 주세요.`, min];
      if (!whole(max, y, 1)) return [`몇 자 이하는 1부터 ${LONGEST}까지의 숫자로 적어 주세요.`, max];
      return x > y ? ['‘몇 자 이상’이 ‘몇 자 이하’보다 큽니다.', min] : null;
    };
    li.first = ask;
    return li;
  };

  const cards = () => [...ol.children];
  const read = () => ({ ...Object.fromEntries(NAMES.map((k) => [k, form.elements[k].value.trim()])), questions: cards().map((c) => c.read()) });
  const dirty = () => JSON.stringify(read()) !== saved;
  const mark = () => {
    const all = cards();
    all.forEach((c, i) => { c.querySelector('b').textContent = `질문 ${i + 1}`; c.ends(i === 0, i === all.length - 1); });
    add.disabled = all.length >= MOST;
    done.disabled = undo.disabled = !dirty();
    msg.textContent = dirty() ? '아직 저장하지 않았습니다.' : '';
  };
  const load = (data) => {
    NAMES.forEach((k) => { form.elements[k].value = data[k] || ''; });
    ol.replaceChildren(...(data.questions || []).map((q) => card(typeof q === 'string' ? { 질문: q, 몇자이상: 1 } : q)));
    saved = JSON.stringify(read());
    mark();
  };
  const wrong = () => {
    const all = cards();
    if (!all.length) return ['질문을 하나는 남겨 주세요.', add];
    for (const c of all) { const w = c.wrong(); if (w) return w; }
    const twin = all.find((c, i) => all.findIndex((d) => d.read()['질문'] === c.read()['질문']) < i);
    return twin ? ['같은 질문이 두 번 있습니다.', twin.first] : null;
  };

  form.addEventListener('input', mark);
  form.addEventListener('change', mark);
  add.addEventListener('click', () => { const c = card({ 몇자이상: 200, 몇자이하: 500 }); ol.append(c); mark(); c.first.focus(); });
  undo.addEventListener('click', () => { load(JSON.parse(saved)); msg.textContent = '마지막으로 저장한 내용으로 되돌렸습니다.'; });
  form.addEventListener('submit', async (e) => {
    e.preventDefault();
    const w = wrong();
    if (w) { msg.textContent = w[0]; w[1].focus(); return; }
    const data = read();
    done.disabled = true;
    msg.textContent = '저장하는 중입니다.';
    try { await save(data); saved = JSON.stringify(data); mark(); msg.textContent = '저장했습니다. 사이트에 바로 보입니다.'; } catch {
      mark();
      msg.textContent = '저장하지 못했습니다. 고친 내용은 그대로 있으니 잠시 뒤에 다시 눌러 주세요.';
    }
  });
  addEventListener('beforeunload', (e) => { if (!$('#edit').closest('[hidden]') && dirty()) e.preventDefault(); });

  return { load, dirty };
};
