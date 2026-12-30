'use strict';
/* 관리자 페이지: 회장 계정으로 로그인해 면접 신청을 열고 닫고, 들어온 신청서를 본다.
   누가 볼 수 있는지는 이 파일이 아니라 Firestore 규칙이 정한다 (회장 = Study K 관리자) */
{
  const { $, run, when, keep, copy } = window.SITE;

  run('admin', () => {
    const note = $('#note'), sw = $('#sw'), box = $('#apps'), out = $('#out');
    const fb = window.firebase, conf = window.STUDYK_FIREBASE;
    if (!fb || !fb.auth || !conf) {
      $('#login').disabled = true;
      note.textContent = '로그인 도구를 불러오지 못했습니다. 인터넷 연결을 확인하고 페이지를 새로 고쳐 주세요.';
      return;
    }
    const auth = fb.initializeApp(conf, 'startup').auth(); /* 이름을 따로 주어 Study K의 로그인과 섞이지 않게 한다 */
    auth.languageCode = 'ko';
    const token = () => auth.currentUser.getIdToken();
    const clock = new Intl.DateTimeFormat('ko-KR', { month: 'long', day: 'numeric', hour: 'numeric', minute: '2-digit' });
    let rows = [];

    /* 남이 적은 글이므로 언제나 글자로만 넣는다 */
    const el = (tag, txt, ...kids) => { const n = document.createElement(tag); if (txt) n.textContent = txt; n.append(...kids); return n; };

    const paintSwitch = (open) => {
      sw.setAttribute('aria-checked', open);
      $('#sw-t').textContent = open ? '면접 신청을 받고 있습니다' : '면접 신청을 받지 않습니다';
      $('#sw-p').textContent = open ? '면접 신청 페이지에서 누구나 신청서를 낼 수 있습니다. 모집이 끝나면 꺼 주세요.' : '켜면 면접 신청 페이지에서 바로 신청할 수 있습니다. 지금은 질문을 미리 보기만 됩니다.';
    };

    const paint = () => {
      const seen = new Set();
      box.replaceChildren(...rows.map((r) => {
        const again = seen.has(r.no), one = el('details'), del = el('button', '이 신청서 지우기');
        seen.add(r.no);
        one.className = again ? 'qa old' : 'qa';
        del.type = 'button';
        del.className = 'btn line sm';
        del.addEventListener('click', () => wipe([r], `${r.name} 님의 면접 신청서를 지울까요? 되돌릴 수 없습니다.`));
        const facts = [['연락처', r.tel], ['면접 가능한 시간', r.time], ['관심 분야', r.field]].map(([a, b]) => el('div', '', el('dt', a), el('dd', b)));
        const talk = (r.asks || []).map((q, i) => el('li', '', el('h4', q), el('p', (r.answers || [])[i] || '적지 않음')));
        one.append(
          el('summary', '', el('span', '', el('b', r.name), ` ${r.no}`, el('small', `${r.field}, ${clock.format(r.at)}${again ? ', 나중에 다시 냈습니다' : ''}`))),
          el('div', '', el('dl', '', ...facts), el('ol', '', ...talk), del),
        );
        return one;
      }));
      $('#count').textContent = rows.length ? `${seen.size}명이 면접을 신청했습니다.` : '아직 들어온 면접 신청서가 없습니다.';
      $('#tools').hidden = !rows.length;
    };

    const load = async () => {
      when('busy');
      note.textContent = '';
      try {
        const [all, open] = await Promise.all([CLOUD.list(await token()), CLOUD.isOpen()]);
        rows = all;
        paintSwitch(open);
        paint();
        keep('boss', '1');
        when('in');
      } catch (e) { when(e.status === 403 ? 'denied' : 'fail'); }
    };

    const wipe = async (some, ask) => {
      if (!confirm(ask)) return;
      out.textContent = '지우는 중입니다.';
      const t = await token().catch(() => ''), gone = new Set();
      await Promise.all(some.map((r) => CLOUD.remove(t, r.id).then(() => gone.add(r.id), () => {})));
      rows = rows.filter((r) => !gone.has(r.id));
      paint();
      out.textContent = gone.size === some.length ? '' : `${some.length - gone.size}개를 지우지 못했습니다. 다시 눌러 주세요.`;
    };

    sw.addEventListener('click', async () => {
      const open = sw.getAttribute('aria-checked') !== 'true';
      sw.disabled = true;
      try { await CLOUD.setOpen(await token(), open); paintSwitch(open); } catch { $('#sw-p').textContent = '바꾸지 못했습니다. 인터넷 연결을 확인하고 다시 눌러 주세요.'; }
      sw.disabled = false;
    });

    $('#wipe').addEventListener('click', () => wipe(rows, `면접 신청서 ${rows.length}개를 모두 지울까요? 되돌릴 수 없습니다.`));

    $('#table').addEventListener('click', () => {
      /* 칸을 나누는 글자는 빈칸으로, 수식으로 읽힐 글자로 시작하면 앞에 따옴표를 붙인다 */
      const cell = (v) => { const s = String(v || '').replace(/\s+/g, ' '); return /^[=+\-@]/.test(s) ? `'${s}` : s; };
      const asks = [...new Set(rows.flatMap((r) => r.asks || []))]; /* 질문을 중간에 바꿨어도 같은 질문끼리 모인다 */
      const line = (r) => [clock.format(r.at), r.no, r.name, r.tel, r.time, r.field, ...asks.map((q) => (r.answers || [])[(r.asks || []).indexOf(q)])];
      copy([['신청 시각', '학번', '이름', '연락처', '면접 가능한 시간', '관심 분야', ...asks], ...rows.map(line)].map((x) => x.map(cell).join('\t')).join('\n'), out);
    });

    $('#login').addEventListener('click', async () => {
      const google = new fb.auth.GoogleAuthProvider();
      google.setCustomParameters({ prompt: 'select_account' });
      note.textContent = '';
      try { await auth.signInWithPopup(google); } catch (e) {
        if (/popup-closed|cancelled-popup/.test(e.code)) return;
        note.textContent = e.code === 'auth/popup-blocked' ? '로그인 창이 막혔습니다. 브라우저에서 팝업을 허용한 뒤 다시 눌러 주세요.' : '로그인하지 못했습니다. 잠시 뒤에 다시 눌러 주세요.';
      }
    });
    $('#logout').addEventListener('click', () => { keep('boss', ''); auth.signOut(); });

    auth.onAuthStateChanged((user) => { if (user) load(); else { rows = []; box.replaceChildren(); when('out'); } });
  });
}
