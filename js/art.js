'use strict';
/* 사이트에 쓰는 그림을 모두 여기서 그린다.
   벽면(walls)은 폭 200을 기준으로 필요한 높이만큼 그리고, 색은 css/style.css의 --a- 값을 따른다. */
window.ART = (() => {
  const R = (n, f) => Array.from({ length: Math.max(0, Math.ceil(n)) }, (_, i) => f(i)).join('');
  const r = (x, y, w, h, f, rx = 0, more = '') => `<rect x="${x}" y="${y}" width="${w}" height="${h}" fill="var(--a-${f})"${rx ? ` rx="${rx}"` : ''} ${more}/>`;
  const c = (x, y, q, f, more = '') => `<circle cx="${x}" cy="${y}" r="${q}" fill="var(--a-${f})" ${more}/>`;
  const p = (d, f, more = '') => `<path d="${d}" fill="var(--a-${f})" ${more}/>`;
  const l = (d, s, w = 2, more = '') => `<path d="${d}" fill="none" stroke="var(--a-${s})" stroke-width="${w}" ${more}/>`;
  const g = (t, body, more = '') => `<g${t ? ` transform="${t}"` : ''} ${more}>${body}</g>`;
  const ROUND = 'stroke-linecap="round" stroke-linejoin="round"';
  const n1 = (v) => Math.round(v * 10) / 10;

  /* ── 작은 부품 ── */
  const car = (x, y, col) => g(`translate(${x} ${y})`, g('',
    p('M19 22 26 7Q28 3 32 3H56Q60 3 62 7L69 22z', col) + p('M26 21 31 9H57L62 21z', 'glass')
    + r(7, 18, 74, 21, col, 7) + r(13, 24, 13, 7, 'lit', 3.5) + r(62, 24, 13, 7, 'lit', 3.5) + r(32, 26, 24, 5, 'tire', 2.5)
    + r(12, 38, 13, 8, 'tire', 3) + r(63, 38, 13, 8, 'tire', 3), 'class="car"'));

  const heart = (x, y, s, f) => ['.##.##.', '#######', '#######', '.#####.', '..###..', '...#...']
    .map((row, j) => [...row].map((ch, i) => (ch === '#' ? r(n1(x + i * s), n1(y + j * s), s + .3, s + .3, f) : '')).join('')).join('');

  const snail = (x, y, s = 1, box = false) => g(`translate(${x} ${y}) scale(${s})`,
    l('M-32-5H16q15 0 15-16v-6', 'skin', 10, ROUND) + l('M28-30 23-44M34-30 40-43', 'skin', 3.5, ROUND) + c(23, -45, 3.4, 'ink') + c(40.5, -44, 3.4, 'ink')
    + c(-5, -26, 20, 'red') + l('M-5-26a3 3 0 0 1 6 0a6 6 0 0 1-12 0a9 9 0 0 1 18 0a12 12 0 0 1-24 0', 'hi', 3.2, ROUND)
    + (box ? r(-23, -72, 36, 27, 'ink', 3) + r(-23, -63, 36, 5, 'red') : ''));

  const plant = (x, y, s = 1) => g(`translate(${x} ${y}) scale(${s})`,
    l('M0-22V-52', 'leaf', 4) + p('M0-46q-22-2-22-24 22 2 22 24zM0-40q22-4 22-26-22 4-22 26zM0-54q-12-14 0-30 12 16 0 30z', 'leaf') + p('M-15-26h30l-4 26h-22z', 'red'));

  const HAIR = [
    'M-12-91a12 12 0 0 1 24 0q-5-6-12-6t-12 6z',
    'M-14-79v-13a14 14 0 0 1 28 0v13h-6v-12q-8-5-16 0v12z',
    'M-12-91a12 12 0 0 1 24 0q-6-6-14-4-6 1-10 4zM-7-106a7 7 0 1 1 14 0 7 7 0 0 1-14 0z',
  ];
  /* 발끝이 (x, y)에 오는 사람 */
  const person = (x, y, { top = 'red', leg = 'ink', hair = 0, flip = 1, arm = '', hand = null, s = 1, back = '' } = {}) => g(`translate(${x} ${y}) scale(${s * flip} ${s})`,
    back + r(-11, -36, 9, 36, leg, 3) + r(2, -36, 9, 36, leg, 3) + r(-15, -76, 30, 46, top, 11) + r(-4, -84, 8, 12, 'skin') + c(0, -92, 11, 'skin') + p(HAIR[hair], 'hair')
    + (arm ? l(arm, top, 9, ROUND) : '') + (hand ? c(hand[0], hand[1], 5, 'skin') : ''));

  /* ── 분야별 벽면 ── */
  const walls = {
    /* 유통·커머스: 줄무늬 차양과 상자가 놓인 진열창 */
    shop: (h) => r(0, 0, 200, h, 'white') + r(0, 10, 200, 52, 'soft')
      + g('', R(8, (i) => p(`M${i * 25} 8h25v32a12.5 12.5 0 0 1-25 0z`, i % 2 ? 'hi' : 'red')), 'class="awn"') + r(0, 0, 200, 10, 'ink')
      + r(12, 72, 120, h, 'glass')
      + R((h - 72) / 48, (j) => {
        const y = 118 + j * 48;
        const b = [[[18, 30, 26], [52, 24, 34], [80, 44, 22]], [[18, 40, 22], [62, 26, 30], [92, 32, 36]], [[20, 24, 34], [48, 34, 24], [86, 38, 28]]][j % 3];
        return b.map(([x, w, t], i) => r(x, y - t, w, t, ['red', 'tire', 'deep'][(i + j) % 3], 1.5) + r(x + w / 2 - 2, y - t, 4, n1(t * .45), 'hi')).join('') + r(12, y, 120, 4, 'ink');
      })
      + r(144, 72, 44, h, 'ink', 2) + r(150, 78, 32, h, 'glass', 1) + r(152, 120, 4, 26, 'ink', 2),

    /* 반도체: 벽 한가운데 칩 */
    chip: (h) => r(0, 0, 200, h, 'pink')
      + R(5, (i) => l(`M0 ${57 + i * 18}H46M154 ${57 + i * 18}H200M${64 + i * 18} 10V40M${64 + i * 18} 146V${166 + (i % 2) * 14}`, 'mid', 3))
      + R(5, (i) => r(40, 53 + i * 18, 12, 8, 'tire', 2) + r(148, 53 + i * 18, 12, 8, 'tire', 2) + r(60 + i * 18, 33, 8, 12, 'tire', 2) + r(60 + i * 18, 141, 8, 12, 'tire', 2))
      + r(50, 43, 100, 100, 'tire', 8) + r(76, 69, 48, 48, 'red', 4, 'class="core"') + c(62, 55, 4, 'mid')
      + R((h - 190) / 18, (j) => r(16, 192 + j * 18, 168, 9, 'mid', 2)) + r(0, 0, 200, 10, 'ink'),

    /* 콘텐츠: 필름처럼 이어진 화면 */
    stage: (h) => r(0, 0, 200, h, 'dark')
      + R(h / 22, (i) => r(9, 16 + i * 22, 13, 12, 'film', 3) + r(178, 16 + i * 22, 13, 12, 'film', 3))
      + R(h / 98, (j) => {
        const y = 14 + j * 98, k = j % 4, e = [26, 44, 34, 56, 40, 52, 30, 42];
        if (k === 0) return r(34, y, 132, 88, 'red', 5) + p(`M86 ${y + 24}v40l34-20z`, 'hi', `stroke="var(--a-hi)" stroke-width="5" stroke-linejoin="round" class="play"`);
        if (k === 1) return r(34, y, 132, 88, 'pink', 5) + R(8, (i) => r(46 + i * 14, y + 74 - e[i], 8, e[i], 'line', 2, `class="eq" style="--d:${i}"`));
        if (k === 2) return r(34, y, 132, 88, 'white', 5) + p(`M60 ${y}h30l26 88H74z`, 'pink') + p(`M140 ${y}h-30l-26 88h42z`, 'soft') + c(100, y + 40, 9, 'skin') + p(`M91 ${y + 38}a9 9 0 0 1 18 0q-9-5-18 0z`, 'hair') + p(`M82 ${y + 88}v-20q0-16 18-16t18 16v20z`, 'red');
        return r(34, y, 132, 88, 'deep', 5) + l(`M44 ${y + 44}q9-34 18 0t18 0 18 0 18 0 18 0 18 0`, 'hi', 5, ROUND);
      }),

    /* 모빌리티: 층마다 차를 세워 둔 건물 */
    cars: (h) => r(0, 0, 200, h, 'white')
      + R(h / 62, (j) => r(8, 14 + j * 62, 88, 48, 'soft') + r(104, 14 + j * 62, 88, 48, 'soft')
        + car(8, 16 + j * 62, ['red', 'line', 'deep', 'red', 'line'][j % 5]) + (j % 3 === 1 ? '' : car(104, 16 + j * 62, ['line', 'red', 'red', 'deep', 'line'][j % 5]))
        + r(0, 62 + j * 62, 200, 10, 'ink')) + r(0, 0, 200, 10, 'ink'),

    /* 바이오: 이중나선 */
    helix: (h) => r(0, 0, 200, h, 'deep') + R(h / 17, (i) => {
      const t = i * .43 + .5, x = n1(100 + 58 * Math.sin(t)), y = 30 + i * 17, front = Math.cos(t) > 0;
      const a = c(x, y, front ? 9 : 6, front ? 'hi' : 'mid'), b = c(n1(200 - x), y, front ? 6 : 9, front ? 'mid' : 'pale');
      return g('', l(`M${x} ${y}H${n1(200 - x)}`, 'mid', 3) + (front ? b + a : a + b), `class="rung" style="--d:${i % 12}"`);
    }) + r(0, 0, 200, 10, 'ink'),

    /* AI·플랫폼: 서버 */
    rack: (h) => r(0, 0, 200, h, 'white') + R(h / 36, (j) => {
      const y = 22 + j * 36, hot = j % 5 === 2;
      return r(14, y, 172, 28, hot ? 'red' : 'tire', 5) + R(j % 3 === 1 ? 5 : 9, (i) => r(25 + i * 9, y + 8, 4, 12, hot ? 'pale' : 'mid', 1))
        + R(3, (i) => c(146 + i * 13, y + 14, 4, i === j % 3 && !hot ? 'red' : 'lit', `class="led" style="--d:${(j * 3 + i * 5) % 11}"`));
    }) + r(0, 0, 200, 10, 'ink'),

    /* 금융: 봉 차트 모양의 창 */
    candles: (h) => r(0, 0, 200, h, 'pink') + R(9, (i) => r(19 + i * 20, 10, 2, h, 'soft')) + R(h / 150, (j) =>
      [[96, 32, 1], [74, 34, 1], [80, 24, 0], [48, 38, 1], [22, 40, 1]].map(([y, t, up], i) => {
        const x = 13 + i * 38, y0 = y + 6 + j * 150;
        return g('', l(`M${x + 11} ${y0 - 11}v${t + 22}`, up ? 'red' : 'blue', 3) + r(x, y0, 22, t, up ? 'red' : 'blue', 2), `class="cdl" style="--d:${i}"`);
      }).join('')) + r(0, 0, 200, 10, 'ink'),

    /* 배터리·에너지: 칸이 차오르는 전지 */
    cell: (h) => r(0, 0, 200, h, 'ink') + r(12, 12, 176, h, 'white', 8)
      + R(h / 46, (j) => r(24, 24 + j * 46, 152, 36, j < 2 ? 'soft' : 'red', 5, `class="lv" style="--d:${j}"`)) + p('M110 96 76 150h23l-9 44 38-60h-24l10-38z', 'line'),

    /* 게임: 목숨 세 칸과 조작판 */
    pixel: (h) => r(0, 0, 200, h, 'dark') + g('', heart(18, 26, 7, 'red') + heart(76, 26, 7, 'red'), 'class="core"') + heart(134, 26, 7, 'mid')
      + p('M46 92h24v22h22v24H70v22H46v-22H24v-24h22z', 'hi') + c(134, 142, 15, 'red') + c(164, 110, 15, 'pale')
      + R((h - 184) / 40, (j) => R(6, (i) => ((i * 5 + j * 3) % 4 ? r(18 + i * 28, 186 + j * 40, 22, 26, (i + j) % 3 ? 'mid' : 'lit', 2) : ''))),

    /* 우주항공·방산: 발사대에 선 로켓 */
    launch: (h) => r(0, 0, 200, h, 'dark') + [[24, 30], [48, 74], [18, 118], [40, 160], [62, 22], [22, 206], [134, 26], [52, 250]].map(([x, y], i) => c(x, y, i % 3 ? 2 : 3.2, 'lit')).join('')
      + l(`M156 24V${h}M182 24V${h}`, 'mid', 4) + R(h / 32, (j) => l(`M156 ${24 + j * 32}h26l-26 32`, 'mid', 3)) + r(126, 118, 32, 6, 'mid') + r(126, 182, 32, 6, 'mid')
      + g('', p('M84 236q16 60 32 0z', 'lit', 'class="flame"') + p('M66 176 40 220v24l28-12zM134 176l26 44v24l-28-12z', 'red') + p('M100 24c24 24 34 56 34 92v112H66V116c0-36 10-68 34-92z', 'hi') + p('M100 24c24 24 34 56 34 92v112h-16V116c0-36-4-68-18-92z', 'pale')
        + c(98, 104, 16, 'tire') + c(98, 104, 10, 'glass') + r(66, 158, 68, 10, 'red') + r(80, 228, 40, 12, 'mid', 2), 'class="rocket"'),

    /* 식품·뷰티: 병과 단지가 놓인 선반 */
    bottles: (h) => r(0, 0, 200, h, 'pink') + R((h - 10) / 88, (j) => {
      const y = 94 + j * 88;
      const bottle = (x, f) => r(x + 9, y - 70, 14, 10, 'line', 2) + p(`M${x + 10} ${y - 60}h12v10q10 5 10 18v32H${x}v-32q0-13 10-18z`, f) + r(x + 6, y - 28, 20, 14, 'pale', 2);
      const jar = (x, f) => r(x, y - 38, 42, 10, 'line', 3) + r(x + 2, y - 28, 38, 28, f, 5);
      const can = (x, f) => r(x, y - 50, 32, 50, f, 5) + r(x, y - 38, 32, 18, 'hi') + c(x + 16, y - 29, 5, 'red');
      return (j % 2 ? jar(14, 'hi') + bottle(66, 'deep') + can(110, 'line') + bottle(154, 'red') : bottle(14, 'red') + can(56, 'deep') + bottle(98, 'hi') + jar(142, 'red')) + r(0, y, 200, 6, 'ink');
    }) + r(0, 0, 200, 10, 'ink'),

    /* 로봇: 상자를 옮기는 팔 */
    arm: (h) => r(0, 0, 200, h, 'white') + R(4, (i) => r(14 + i * 45, 20, 37, 26, 'glass', 2))
      + r(0, 206, 200, 10, 'ink') + R(6, (i) => c(18 + i * 33, 224, 8, 'mid')) + r(0, 238, 200, h, 'soft') + r(22, 160, 56, 46, 'line', 6)
      + g('', l('M50 158 82 92', 'line', 20, ROUND) + l('M82 92 146 106', 'line', 15, ROUND) + c(50, 158, 15, 'red') + c(82, 92, 13, 'red')
        + l('M146 106v22M130 134v22M162 134v22M130 132h32', 'line', 6, ROUND) + c(146, 106, 10, 'red') + r(132, 146, 28, 28, 'red', 2) + r(143, 146, 6, 11, 'hi'), 'class="swing"') + r(0, 0, 200, 10, 'ink'),
  };

  /* 거리에 세울 때 지붕에 얹는 것 */
  const roofs = {
    shop: r(56, -50, 60, 50, 'deep', 2) + r(82, -50, 8, 22, 'pale') + r(120, -30, 34, 30, 'line', 2) + r(134, -30, 6, 13, 'pale'),
    chip: r(40, -36, 20, 36, 'line', 2) + r(70, -58, 20, 58, 'mid', 2) + r(66, -62, 28, 8, 'line', 2) + r(112, -24, 52, 24, 'line', 2),
    stage: l('M100 0V-66M72 0 100-44 128 0', 'line', 5, ROUND) + c(100, -70, 8, 'red'),
    cars: car(56, -46, 'red'),
    cell: r(66, -24, 68, 26, 'ink', 6),
    helix: p('M88-74h24v24l32 42q4 8-5 8H61q-9 0-5-8l32-42z', 'pale') + p('M73-29h54l17 21q4 8-5 8H61q-9 0-5-8z', 'red') + r(83, -80, 34, 8, 'line', 3),
    rack: l('M100 0V-52', 'line', 6, ROUND) + c(100, -54, 8, 'red') + l('M82-40a22 22 0 0 1 0-28M118-40a22 22 0 0 0 0-28M70-30a38 38 0 0 1 0-48M130-30a38 38 0 0 0 0-48', 'line', 5, ROUND),
    pixel: l('M100-8V-42', 'line', 11, ROUND) + c(100, -52, 19, 'red') + c(93, -59, 5, 'pale') + r(62, -14, 76, 14, 'mid', 5),
    candles: p('M24 0 100-56 176 0z', 'ink') + c(100, -20, 11, 'red'),
    arm: r(66, -56, 68, 48, 'line', 13) + c(86, -33, 7, 'lit') + c(114, -33, 7, 'lit') + r(84, -10, 32, 10, 'mid') + l('M100-56V-68', 'line', 4) + c(100, -71, 6, 'red'),
    launch: l('M100-30V0M80 0 100-26 120 0', 'line', 6, ROUND) + p('M62-66a44 44 0 0 0 70 50z', 'mid') + l('M97-41 122-68', 'red', 5, ROUND) + c(124, -70, 6, 'red'),
    bottles: r(68, -46, 64, 46, 'red', 9) + r(78, -32, 44, 18, 'pale', 3) + r(88, -58, 24, 13, 'line', 3) + l('M100-58V-72H124', 'line', 7, ROUND),
  };

  const wall = (kind, h = 1400) => `<svg class="wall" viewBox="0 0 200 ${h}" aria-hidden="true" focusable="false">${walls[kind](h)}</svg>`;
  const house = (kind, h = 300) => `<svg class="house" viewBox="0 -84 200 ${h + 84}" aria-hidden="true" focusable="false">${roofs[kind]}<svg x="0" y="0" width="200" height="${h}">${walls[kind](h)}</svg></svg>`;
  const mascot = () => `<svg class="snl" viewBox="-40 -76 88 78" aria-hidden="true" focusable="false">${snail(0, 0, 1, true)}</svg>`;

  /* ── 달팽이배달 본사 단면도 ── */
  const ROOM = [774, 596, 418, 240];
  const lobby = r(0, 0, 404, 168, 'pink') + r(0, 156, 404, 12, 'mid')
    + r(20, 28, 60, 88, 'line', 4) + R(4, (i) => r(29, 38 + i * 19, 11, 11, i === 3 ? 'red' : 'lit', 2) + r(47, 41 + i * 19, 24, 5, 'mid', 2.5))
    + [132, 196].map((x) => l(`M${x} 0V24`, 'line', 3) + p(`M${x - 17} 40q0-17 17-17t17 17z`, 'red') + p(`M${x - 13} 40h26l10 28h-46z`, 'lit', 'opacity=".45"')).join('')
    + person(164, 168, { top: 'deep', hair: 1 }) + r(102, 108, 124, 60, 'hi', 7) + r(98, 104, 132, 10, 'line', 5) + snail(164, 160, .82)
    + plant(258, 160, 1.05)
    + r(292, 24, 100, 144, 'line', 4) + r(299, 32, 40, 136, 'glass') + r(345, 32, 40, 136, 'glass') + r(330, 92, 4, 26, 'line', 2) + r(350, 92, 4, 26, 'line', 2);

  const lab = r(0, 0, 404, 168, 'dark') + r(0, 156, 404, 12, 'mid')
    + r(18, 16, 222, 112, 'deep', 6) + l('M18 52H240M18 92H240M70 16V128M128 16V128M188 16V128', 'mid', 3, 'opacity=".55"')
    + l('M42 110H70V52H128V92H188V36H222', 'hi', 5, `${ROUND} class="route"`) + c(42, 110, 8, 'lit') + c(128, 92, 8, 'lit') + p('M222 40c-9-10-13-15-13-22a13 13 0 0 1 26 0c0 7-4 12-13 22z', 'red', 'stroke="var(--a-hi)" stroke-width="3"')
    + person(270, 160, { top: 'hi', leg: 'pale', hair: 0, flip: -1, arm: 'M9-68 32-84', hand: [35, -86] })
    + r(300, 112, 50, 7, 'pale', 3) + r(306, 119, 5, 40, 'pale') + r(339, 119, 5, 40, 'pale') + r(306, 82, 38, 26, 'mid', 3) + r(311, 87, 28, 16, 'lit', 1) + r(322, 108, 6, 5, 'mid')
    + r(358, 26, 36, 132, 'tire', 4) + R(6, (i) => r(363, 33 + i * 20, 26, 13, i === 2 ? 'red' : 'mid', 2) + c(369, 39.5 + i * 20, 2.4, 'lit', `class="led" style="--d:${i * 3}"`) + c(377, 39.5 + i * 20, 2.4, 'lit', `class="led" style="--d:${i * 5 % 7}"`));

  const board = r(0, 0, 404, 168, 'white') + r(0, 156, 404, 12, 'mid')
    + r(22, 12, 236, 96, 'line', 6) + r(28, 18, 224, 84, 'soft', 2)
    + r(50, 26, 38, 32, 'red', 2) + r(50, 60, 38, 20, 'mid', 2) + r(50, 82, 38, 14, 'pale', 2)
    + r(116, 44, 38, 26, 'line', 2) + r(116, 72, 38, 24, 'deep', 2) + r(116, 27, 38, 15, 'soft', 2, 'stroke="var(--a-red)" stroke-width="3" stroke-dasharray="5 4"')
    + l('M94 60h14M103 55l6 5-6 5', 'line', 3, ROUND) + l('M160 35h18M173 30l6 5-6 5', 'red', 3, ROUND)
    + g('', c(212, 60, 26, 'red') + l('M200 51l6 19 6-15 6 15 6-19M198 60h28', 'hi', 3.4, ROUND), 'class="coin"')
    + person(98, 186, { top: 'red', hair: 2 }) + person(170, 186, { top: 'line', hair: 0 }) + person(242, 186, { top: 'pale', hair: 1 })
    + r(56, 132, 228, 9, 'line', 4) + r(74, 141, 8, 27, 'line') + r(258, 141, 8, 27, 'line') + r(120, 122, 26, 10, 'hi', 1, 'stroke="var(--a-line)" stroke-width="2"') + r(196, 124, 14, 8, 'red', 2)
    + person(328, 160, { top: 'deep', hair: 0, flip: -1, arm: 'M9-68 34-78', hand: [37, -79] })
    + plant(376, 160, .95);

  const office = r(0, 0, 404, 168, 'soft') + r(0, 156, 404, 12, 'mid')
    + R(6, (i) => r(20 + (i % 3) * 24, 14 + (i > 2 ? 24 : 0), 19, 19, ['red', 'hi', 'mid', 'pale', 'deep', 'red'][i], 1))
    + r(118, 12, 70, 48, 'line', 4) + [[126, 22, 26], [134, 31, 38], [134, 40, 20], [126, 49, 32]].map(([x, y, w], i) => r(x, y, w, 4, ['red', 'lit', 'mid', 'red'][i], 2)).join('')
    + r(218, 12, 70, 48, 'line', 4) + R(5, (i) => r(228 + i * 11, 52 - [12, 20, 16, 27, 33][i], 7, [12, 20, 16, 27, 33][i], i === 4 ? 'red' : 'lit', 1))
    + r(318, 12, 70, 48, 'hi', 4) + R(5, (i) => p(`M${325 + i * 11.2} 20h11.2v9a5.6 5.6 0 0 1-11.2 0z`, i % 2 ? 'pale' : 'red')) + r(332, 38, 18, 14, 'glass') + r(358, 36, 14, 24, 'line')
    + person(54, 180, { top: 'red', hair: 1, arm: 'M9-68 24-92', hand: [25, -96] }) + person(153, 180, { top: 'line', hair: 0 }) + person(253, 180, { top: 'deep', hair: 2 }) + person(353, 180, { top: 'pale', hair: 0, arm: 'M11-66 20-82 13-92', hand: [13, -92] }) + r(364, 80, 6, 14, 'line', 2)
    + r(10, 130, 384, 8, 'line', 4) + r(24, 138, 7, 20, 'line') + r(373, 138, 7, 20, 'line') + r(198, 138, 7, 20, 'line')
    + [137, 237].map((x) => r(x, 110, 32, 20, 'mid', 3)).join('') + r(76, 122, 22, 8, 'hi', 1) + r(318, 120, 16, 10, 'red', 2);

  const hq = () => {
    const floor = (n, body) => `<g class="floor" data-f="${n}">${body}</g>`;
    const room = (i, body) => floor(i, g(`translate(206 ${ROOM[i]})`, body) + r(206, ROOM[i], 404, 168, 'off', 0, 'class="off"'));
    const btn = (i, y, t, name) => `<a class="fl" href="#f${i + 1}" data-f="${i}" aria-label="${name}"><path d="M0 ${y - 56}h86v112H0z" fill="none" pointer-events="all"/><circle cx="44" cy="${y}" r="23"/><text x="44" y="${y + 8}" text-anchor="middle">${t}</text></a>`;
    return `<svg class="hq" viewBox="0 0 680 1000" role="group" aria-label="달팽이배달 본사 단면도"><defs><clipPath id="shaft"><path d="M100 96h96v846h-96z"/></clipPath></defs>`
      + p('M634 956V900', 'line', 'stroke="var(--a-line)" stroke-width="7"') + c(642, 876, 32, 'leaf') + c(660, 894, 22, 'leaf')
      + r(88, 232, 534, 724, 'ink') + r(88, 84, 120, 156, 'ink') + r(100, 96, 96, 846, 'shaft')
      + room(0, lobby) + room(1, lab) + room(2, board) + room(3, office)
      + floor(4, l('M208 206H622M240 206v26M322 206v26M404 206v26M486 206v26M568 206v26', 'line', 5) + plant(238, 232, 1.15) + plant(594, 232, .95)
        + l('M300 232V176M552 232V176', 'line', 7) + r(268, 66, 316, 116, 'line', 14) + r(276, 74, 300, 100, 'red', 9, 'class="sign"') + g('translate(330 156)', `${l('M-32-5H16q15 0 15-16v-6', 'hi', 10, ROUND)}${l('M28-30 23-44M34-30 40-43', 'hi', 3.5, ROUND)}${c(-5, -26, 20, 'line')}${l('M-5-26a3 3 0 0 1 6 0a6 6 0 0 1-12 0a9 9 0 0 1 18 0a12 12 0 0 1-24 0', 'hi', 3.2, ROUND)}`)
        + `<text class="name" x="386" y="138">달팽이배달</text>`)
      + `<g clip-path="url(#shaft)"><g class="lift">${l('M148-900V800', 'mid', 3)}${r(106, 794, 84, 148, 'line', 6)}${r(113, 801, 70, 134, 'lit', 3)}${r(136, 801, 24, 5, 'red', 2)}${person(148, 935, { top: 'red', hair: 0, back: r(-22, -72, 14, 34, 'line', 6) })}</g></g>`
      + r(0, 956, 680, 6, 'ink')
      + btn(0, 866, '1', '1층 로비') + btn(1, 688, '2', '2층 핵심 기술') + btn(2, 510, '3', '3층 사업 구조') + btn(3, 332, '4', '4층 직무') + btn(4, 168, '옥상', '옥상 진로') + '</svg>';
  };

  /* 홈의 모의투자 칸에 쓰는 작은 봉 차트 */
  const mini = () => {
    const d = [[96, 26, 1], [84, 30, 1], [90, 20, 0], [70, 30, 1], [74, 22, 0], [84, 18, 0], [62, 34, 1], [46, 32, 1], [54, 20, 0], [34, 34, 1], [14, 36, 1]];
    return `<svg class="mini-c" viewBox="0 0 330 140" preserveAspectRatio="none" aria-hidden="true">${d.map(([y, t, up], i) => `<g style="--d:${i}">${r(12.5 + i * 30, y - 9, 3, t + 18, up ? 'hi' : 'tire')}${r(4 + i * 30, y, 20, t, up ? 'hi' : 'tire', 1.5)}</g>`).join('')}</svg>`;
  };

  return { wall, house, hq, mascot, mini };
})();
