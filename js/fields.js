'use strict';
/* 열두 분야의 내용. 글을 고치거나 회사를 바꾸려면 이 목록만 고치면 됩니다.
   id는 주소(fields.html#bio), art는 건물 그림 이름입니다. */
window.FIELDS = [
  { id: 'retail', art: 'shop', h: 250, name: '유통·커머스', en: 'Retail & Commerce', line: '물건을 모아 두었다가 필요한 사람에게 보내는 일입니다.',
    tech: [['수요 예측', '무엇이 얼마나 팔릴지 미리 계산해 재고를 정합니다.'], ['물류 자동화', '로봇과 컨베이어가 상품을 찾고 나눕니다.'], ['추천', '산 것과 본 것을 바탕으로 살 만한 것을 보여 줍니다.']],
    money: '직접 사서 되파는 차익, 판매자에게 받는 수수료, 월 회원비, 광고비로 법니다. 창고와 배송, 재고를 떠안는 데 돈이 듭니다.',
    jobs: ['상품기획자(MD)', '물류·공급망 관리자', '데이터 분석가', '마케터'], majors: ['경영학', '산업공학', '물류학', '통계학'],
    firms: ['쿠팡', '이마트', 'CJ올리브영', '무신사'], ask: ['새벽배송은 어떻게 밤사이에 도착할까', '편의점은 왜 1+1 행사를 할까'] },

  { id: 'semiconductor', art: 'chip', h: 300, name: '반도체', en: 'Semiconductors', line: '모래에서 뽑은 실리콘 위에 회로를 새기는 일입니다.',
    tech: [['노광', '빛으로 회로 무늬를 새깁니다.'], ['적층', '메모리를 위로 쌓아 용량과 속도를 높입니다.'], ['패키징', '여러 칩을 한 덩어리로 묶어 연결합니다.']],
    money: '설계만 하는 회사, 맡아서 만들어 주는 회사, 둘 다 하는 회사로 나뉩니다. 공장과 장비에 큰돈이 먼저 들어가고, 칩값이 오르내리면 이익도 크게 흔들립니다.',
    jobs: ['회로설계 엔지니어', '공정 엔지니어', '장비 엔지니어', '품질 관리자'], majors: ['전자공학', '반도체공학', '신소재공학', '화학공학'],
    firms: ['삼성전자', 'SK하이닉스', '한미반도체', 'DB하이텍'], ask: ['메모리 반도체 값은 왜 오르내릴까', '칩을 위로 쌓으면 왜 뜨거워질까'] },

  { id: 'content', art: 'stage', h: 270, name: '콘텐츠·엔터', en: 'Content & Entertainment', line: '노래와 영상, 이야기를 만들고 팬과 이어 주는 일입니다.',
    tech: [['버추얼 프로덕션', '대형 LED 화면 앞에서 배경까지 함께 찍습니다.'], ['팬 플랫폼', '공연과 상품, 소식을 한 앱에 모읍니다.'], ['추천 알고리즘', '다음에 볼 것과 들을 것을 고릅니다.']],
    money: '음반과 음원, 공연, 상품, 광고, 방영권에서 법니다. 잘된 작품 하나가 여러 곳에서 돈을 벌지만, 제작비는 먼저 나갑니다.',
    jobs: ['콘텐츠 기획자·PD', '음반 기획자(A&R)', '공연·상품 기획자', '마케터'], majors: ['미디어커뮤니케이션학', '문화콘텐츠학', '영상학', '경영학'],
    firms: ['하이브', 'JYP엔터테인먼트', 'CJ ENM', '스튜디오드래곤'], ask: ['앨범은 왜 여러 버전으로 나올까', '드라마 한 편의 제작비는 어디서 돌아올까'] },

  { id: 'mobility', art: 'cars', h: 340, name: '모빌리티', en: 'Mobility', line: '사람과 물건을 옮기는 탈것과 그 부품을 만드는 일입니다.',
    tech: [['구동모터', '전기를 바퀴 돌리는 힘으로 바꿉니다.'], ['자율주행 센서', '카메라와 레이더로 주변을 읽습니다.'], ['열관리', '배터리와 모터가 알맞은 온도를 지키게 합니다.']],
    money: '차를 팔아 벌고, 부품과 정비, 할부 금융에서도 법니다. 부품 회사는 완성차 회사와 몇 년짜리 계약을 맺습니다.',
    jobs: ['차량 설계 엔지니어', '모터·제어 엔지니어', '생산기술 엔지니어', '상품기획자'], majors: ['기계공학', '자동차공학', '전기공학', '산업디자인'],
    firms: ['현대자동차', '기아', '현대모비스', 'HL만도'], ask: ['전기차는 왜 겨울에 덜 갈까', '회생제동으로 되찾는 에너지는 얼마나 될까'] },

  { id: 'battery', art: 'cell', h: 290, name: '배터리·에너지', en: 'Batteries & Energy', line: '전기를 만들고 담아 두었다가 필요할 때 쓰게 하는 일입니다.',
    tech: [['양극재', '배터리에 담기는 에너지의 양을 좌우하는 재료입니다.'], ['전고체 배터리', '불이 붙기 쉬운 액체 전해질 대신 고체를 씁니다.'], ['배터리 관리', '칸마다 전압과 온도를 살펴 고르게 씁니다.']],
    money: '소재, 셀, 팩을 만드는 회사가 줄지어 이어집니다. 완성차 회사와 장기 공급 계약을 맺고, 리튬과 니켈 값에 따라 이익이 달라집니다.',
    jobs: ['소재 연구원', '셀 개발 엔지니어', '공정 엔지니어', '원자재 구매 담당자'], majors: ['신소재공학', '화학공학', '전기공학', '에너지공학'],
    firms: ['LG에너지솔루션', '삼성SDI', '에코프로비엠', '포스코퓨처엠'], ask: ['다 쓴 전기차 배터리는 어디로 갈까', '급속 충전은 왜 80%부터 느려질까'] },

  { id: 'bio', art: 'helix', h: 330, name: '바이오·제약', en: 'Biotech & Pharma', line: '세포와 분자를 다뤄 병을 고치는 약을 만드는 일입니다.',
    tech: [['세포 배양', '살아 있는 세포를 키워 약 성분을 얻습니다.'], ['항체 의약품', '특정 표적에만 달라붙는 단백질을 씁니다.'], ['임상시험', '사람에게 안전하고 효과가 있는지 단계별로 확인합니다.']],
    money: '약을 직접 팔거나, 남의 약을 대신 만들어 주거나, 개발 중인 기술을 넘기고 계약금을 받습니다. 약 하나가 나오기까지 흔히 십 년 넘게 걸립니다.',
    jobs: ['신약 연구원', '임상시험 관리자(CRA)', '품질 관리자(QC)', '인허가 담당자(RA)'], majors: ['생명과학', '약학', '화학', '생명공학'],
    firms: ['삼성바이오로직스', '셀트리온', '유한양행', 'SK바이오팜'], ask: ['복제약은 왜 더 쌀까', '임상시험은 왜 여러 단계로 나뉠까'] },

  { id: 'ai', art: 'rack', h: 380, name: 'AI·플랫폼', en: 'AI & Platforms', line: '정보와 사람을 이어 주는 소프트웨어를 만드는 일입니다.',
    tech: [['검색·추천', '수많은 것 가운데 먼저 보여 줄 것을 정합니다.'], ['언어 모델', '글을 이해하고 이어 쓰는 인공지능입니다.'], ['클라우드', '서버를 빌려 쓰고 쓴 만큼 냅니다.']],
    money: '쓰는 사람에게는 무료로 열어 두고 광고비와 중개 수수료로 버는 곳이 많습니다. 회사에는 클라우드와 프로그램을 빌려주고 이용료를 받습니다.',
    jobs: ['서버 개발자', '인공지능 연구원', '서비스 기획자', 'UX 디자이너'], majors: ['컴퓨터공학', '인공지능학', '통계학', '시각디자인'],
    firms: ['네이버', '카카오', '삼성SDS', '업스테이지'], ask: ['무료 앱은 어떻게 돈을 벌까', '추천 영상은 왜 비슷한 것만 보여 줄까'] },

  { id: 'game', art: 'pixel', h: 260, name: '게임', en: 'Gaming', line: '규칙과 세계를 만들어 함께 놀게 하는 일입니다.',
    tech: [['게임 엔진', '물리와 빛을 계산해 화면을 그립니다.'], ['서버 동기화', '멀리 떨어진 사람들이 같은 순간을 보게 합니다.'], ['밸런스 설계', '숫자를 조절해 재미와 공정함을 맞춥니다.']],
    money: '한 번 사는 게임, 무료로 열고 아이템을 파는 게임, 다른 나라 회사에 맡기고 로열티를 받는 게임이 있습니다. 출시 뒤에도 서버와 새 내용에 계속 돈이 듭니다.',
    jobs: ['게임 기획자', '클라이언트·서버 개발자', '아트 디자이너', '사업 담당자'], majors: ['컴퓨터공학', '게임학', '애니메이션학', '수학'],
    firms: ['넥슨', '크래프톤', '넷마블', '엔씨(NC)'], ask: ['확률형 아이템은 왜 확률을 공개할까', '서버가 느리면 왜 캐릭터가 순간 이동할까'] },

  { id: 'finance', art: 'candles', h: 400, name: '금융·핀테크', en: 'Finance & Fintech', line: '돈이 남는 곳과 필요한 곳을 이어 주는 일입니다.',
    tech: [['신용평가', '빌려준 돈이 돌아올 가능성을 계산합니다.'], ['이상 거래 탐지', '평소와 다른 결제를 찾아 멈춥니다.'], ['본인 인증', '얼굴, 지문, 암호로 진짜 본인인지 확인합니다.']],
    money: '은행은 빌려줄 때와 맡을 때의 이자 차이로, 증권사와 카드사는 수수료로, 보험사는 받은 보험료를 굴려 법니다. 떼이는 돈과 사고를 막는 데 힘을 씁니다.',
    jobs: ['애널리스트', '리스크 관리자', '보험계리사', '핀테크 개발자'], majors: ['경제학', '경영학', '수학', '컴퓨터공학'],
    firms: ['KB금융', '신한금융', '카카오뱅크', '토스(비바리퍼블리카)'], ask: ['금리가 오르면 은행은 무조건 좋을까', '간편결제는 누구에게 수수료를 받을까'] },

  { id: 'robot', art: 'arm', h: 310, name: '로봇·자동화', en: 'Robotics & Automation', line: '사람이 하기 힘들거나 위험한 일을 기계에 맡기는 일입니다.',
    tech: [['감속기', '모터의 빠른 회전을 느리고 센 힘으로 바꿉니다.'], ['비전', '카메라로 물건의 위치와 모양을 알아봅니다.'], ['제어', '떨림 없이 정확한 자리에 멈추게 합니다.']],
    money: '로봇을 팔고, 공장에 맞게 설치해 주고, 고치고 관리하며 법니다. 핵심 부품을 사 오는 값이 이익을 좌우합니다.',
    jobs: ['기구설계 엔지니어', '제어 소프트웨어 개발자', '시스템 통합 엔지니어', '현장 기술 지원'], majors: ['기계공학', '로봇공학', '전자공학', '컴퓨터공학'],
    firms: ['두산로보틱스', '레인보우로보틱스', 'HD현대로보틱스', '로보티즈'], ask: ['식당 서빙 로봇은 길을 어떻게 찾을까', '로봇 팔은 왜 관절이 여섯 개일까'] },

  { id: 'space', art: 'launch', h: 420, name: '우주항공·방산', en: 'Aerospace & Defense', line: '하늘과 우주로 올라가고, 나라를 지키는 장비를 만드는 일입니다.',
    tech: [['추진 기관', '연료를 태워 밀어 올리는 힘을 만듭니다.'], ['위성 탑재체', '우주에서 땅을 찍고 신호를 주고받습니다.'], ['복합 재료', '가볍고 단단하게 몸체를 만듭니다.']],
    money: '나라가 주문하는 일이 많고, 여러 해에 걸쳐 나눠 받습니다. 수출과 위성 영상 판매로도 법니다.',
    jobs: ['추진 설계 엔지니어', '구조 해석 엔지니어', '위성 운용 담당자', '시험 평가 담당자'], majors: ['항공우주공학', '기계공학', '전자공학', '신소재공학'],
    firms: ['한화에어로스페이스', '한국항공우주산업(KAI)', '쎄트렉아이', '이노스페이스'], ask: ['로켓은 왜 단을 나눠 버릴까', '위성 사진은 누가 사서 어디에 쓸까'] },

  { id: 'food', art: 'bottles', h: 280, name: '식품·뷰티', en: 'Food & Beauty', line: '날마다 먹고 바르는 것을 새로 만들고 알리는 일입니다.',
    tech: [['발효', '미생물로 맛과 성분을 바꿉니다.'], ['제형', '섞이지 않는 재료를 고르게 섞어 바르기 좋게 만듭니다.'], ['포장', '오래 두어도 상하지 않게 막습니다.']],
    money: '상표를 가진 회사와 대신 만들어 주는 회사로 나뉩니다. 재료값과 광고비가 크고, 해외에서 인기를 얻으면 매출이 크게 뜁니다.',
    jobs: ['식품·화장품 연구원', '브랜드 마케터', '품질 관리자', '해외영업 담당자'], majors: ['식품공학', '화학', '화장품학', '경영학'],
    firms: ['CJ제일제당', '삼양식품', '아모레퍼시픽', '코스맥스'], ask: ['라면은 왜 튀겨서 말릴까', '화장품 브랜드는 왜 공장이 없어도 될까'] },
];

/* ── 분야 페이지의 동작 ── */
window.SITE.run('fields', () => {
  const { $, $$, calm } = window.SITE, F = window.FIELDS;
  const row = $('#block'), look = $('#look');
  if (!row || !look) return;
  const el = (tag, cls, txt) => { const n = document.createElement(tag); if (cls) n.className = cls; if (txt !== undefined) n.textContent = txt; return n; };
  const words = (list) => { const ul = el('ul', 'words'); ul.append(...list.map((t) => el('li', '', t))); return ul; };
  let now = -1;

  const tabs = F.map((f, i) => {
    const b = el('button', 'plot');
    b.type = 'button'; b.id = `tab-${f.id}`;
    b.setAttribute('role', 'tab'); b.setAttribute('aria-controls', 'look');
    const hs = el('span', 'hs'); hs.innerHTML = ART.house(f.art, f.h);
    b.append(hs, el('span', 'nm', f.name));
    b.addEventListener('click', () => pick(i, true));
    return b;
  });
  row.append(...tabs);

  const pick = (i, save) => {
    if (i === now) return;
    now = i;
    const f = F[i];
    tabs.forEach((t, k) => { t.setAttribute('aria-selected', String(k === i)); t.tabIndex = k === i ? 0 : -1; });
    const t = tabs[i];
    row.scrollTo({ left: t.offsetLeft - (row.clientWidth - t.offsetWidth) / 2, behavior: save && !calm.matches ? 'smooth' : 'auto' });
    look.setAttribute('aria-labelledby', t.id);

    const big = el('div', 'big'); big.innerHTML = ART.house(f.art, 420);
    const txt = el('div', 'txt'), list = el('ul', 'lv3');
    const add = (name, node) => { const li = el('li'); li.append(el('h3', '', name), node); list.append(li); };
    const tech = el('dl');
    f.tech.forEach(([a, b]) => { const d = el('div'); d.append(el('dt', '', a), el('dd', '', b)); tech.append(d); });
    const qq = el('ul', 'qq'); qq.append(...f.ask.map((q) => el('li', '', q)));
    add('핵심 기술', tech); add('돈 버는 방법', el('p', '', f.money)); add('직무', words(f.jobs)); add('관련 학과', words(f.majors)); add('찾아볼 회사', words(f.firms)); add('파고들 질문', qq);

    const turn = el('div', 'turn');
    [[(i + F.length - 1) % F.length, '이전'], [(i + 1) % F.length, '다음']].forEach(([k, label]) => {
      const b = el('button', 'btn line sm', `${label} ${F[k].name}`);
      b.type = 'button';
      b.addEventListener('click', () => { pick(k, true); tabs[k].focus({ preventScroll: true }); row.scrollIntoView({ block: 'start', behavior: calm.matches ? 'auto' : 'smooth' }); });
      turn.append(b);
    });
    const h2 = el('h2', '', f.name), en = el('span', 'en', f.en);
    en.lang = 'en';
    h2.append(' ', en);
    txt.append(h2, el('p', 'lead', f.line), list, turn);
    look.replaceChildren(big, txt);
    look.classList.remove('go'); void look.offsetWidth; if (save) look.classList.add('go');
    if (save) try { history.replaceState(null, '', `#${f.id}`); } catch { /* 주소를 바꿀 수 없는 곳 */ }
  };

  row.addEventListener('keydown', (e) => {
    const step = { ArrowRight: 1, ArrowLeft: -1 }[e.key];
    const to = step ? (now + step + F.length) % F.length : e.key === 'Home' ? 0 : e.key === 'End' ? F.length - 1 : -1;
    if (to < 0) return;
    e.preventDefault();
    pick(to, true); tabs[to].focus({ preventScroll: true });
  });

  const fromHash = () => F.findIndex((f) => f.id === decodeURIComponent(location.hash.slice(1)));
  const first = fromHash();
  pick(Math.max(0, first), false);
  if (first >= 0) row.scrollIntoView({ block: 'start', behavior: 'auto' });
  addEventListener('hashchange', () => { const i = fromHash(); if (i >= 0) pick(i, true); });
});
