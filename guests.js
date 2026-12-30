// Рисунки гостей и блюд (SVG). Начало координат гостя: центр головы.
(function (root) {
  let uid = 0; const K = '#1a1216';
  const INFO = {
    G: { name: 'Бабушка', short: 'берёт всегда', long: 'Всегда берёт одну порцию' },
    S: { name: 'Скромница', short: 'не берёт последний', long: 'Берёт, но никогда не возьмёт последний кусок' },
    N: { name: 'Сноб', short: 'берёт только первым', long: 'Берёт, только если до него никто не взял' },
    C: { name: 'Подражатель', short: 'если взял сосед', long: 'Берёт, только если взял сосед прямо перед ним' },
    B: { name: 'Обжора', short: 'берёт до двух', long: 'Берёт две порции, а если осталась одна, то одну' },
    W: { name: 'Сладкоежка', short: 'только сладкое', long: 'Берёт только сладкое: пирог, торты и арбуз' },
    D: { name: 'Диетчица', short: 'берёт через круг', long: 'Берёт один кусок, а следующий круг пропускает' },
    P: { name: 'Дедушка', short: 'берёт последний', long: 'Берёт только последний кусок' },
    R: { name: 'Бунтарка', short: 'если сосед не взял', long: 'Берёт, только если сосед прямо перед ней НЕ взял' }
  };
  const LOOK = {
    G: [{ skin: '#f0c2a0', sh: '#d79a7c', hair: '#c9c6c4', hs: '#9d999b', top: '#7a3f78', ts: '#572a58', x: '#2f9c93' }, { skin: '#e2ad88', sh: '#c0855f', hair: '#efe6da', hs: '#c4b6a6', top: '#c98a2b', ts: '#98621a', x: '#b23a48' }, { skin: '#f4cdb0', sh: '#dba687', hair: '#b7a6c9', hs: '#8b7a9f', top: '#2c6a8a', ts: '#1c4a63', x: '#d9793a' }],
    S: [{ skin: '#f7cdb2', sh: '#e2a48a', hair: '#7a3b22', hs: '#522412', top: '#c4512f', ts: '#8f341c' }, { skin: '#d9a07a', sh: '#b87a56', hair: '#2b2430', hs: '#17121c', top: '#2f8f88', ts: '#1f6560' }, { skin: '#f9d6bd', sh: '#e6ae92', hair: '#d9a441', hs: '#a87620', top: '#6a4a96', ts: '#48306b' }],
    N: [{ skin: '#ecc5a8', sh: '#cc9a80', hair: '#25212b', hs: '#4a4552', top: '#7b1f35', ts: '#531222', x: '#e8c05a' }, { skin: '#f2cdb0', sh: '#d6a284', hair: '#b98a3e', hs: '#8a6225', top: '#2b3f73', ts: '#1c2a50', x: '#d8dde5' }],
    C: [{ skin: '#f5c6a4', sh: '#dc9c7c', hair: '#e0682a', hs: '#ae4517', top: '#e8b62f', ts: '#b98713', x: '#30343c' }, { skin: '#c98d66', sh: '#a56c49', hair: '#3b2519', hs: '#22140d', top: '#4a7fc0', ts: '#2f5a90', x: '#c9402f' }],
    B: [{ skin: '#f0b797', sh: '#d38d6c', hair: '#5b331d', hs: '#3d2010', top: '#49703a', ts: '#314e27' }, { skin: '#e6ab86', sh: '#c48262', hair: '#8f8a88', hs: '#676260', top: '#a5432f', ts: '#742b1d' }],
    R: [{ skin: '#f3c6ac', sh: '#d99a80', hair: '#d6327e', hs: '#94205a', top: '#33363f', ts: '#1e2027', x: '#6b4a52' }, { skin: '#b87b56', sh: '#935c3c', hair: '#35b8a4', hs: '#1f8274', top: '#5a2f63', ts: '#3c1d44', x: '#3a2620' }]
  };
  const p = (d, f, w = 6, e = '') => `<path d="${d}" fill="${f}" stroke="${K}" stroke-width="${w}" stroke-linejoin="round" stroke-linecap="round" ${e}/>`;
  const ln = (d, w = 5, c = K, e = '') => `<path d="${d}" fill="none" stroke="${c}" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round" ${e}/>`;
  const ci = (x, y, r, f, w = 0, e = '') => `<circle cx="${x}" cy="${y}" r="${r}" fill="${f}" ${w ? `stroke="${K}" stroke-width="${w}"` : ''} ${e}/>`;
  function eye(x, y, m, skin, dx, brow) {
    if (m === 'full') return ln(`M${x - 16} ${y + 2}Q${x} ${y - 13} ${x + 16} ${y + 2}`, 6);
    const lid = m === 'no' ? 1 : m === 'yes' ? -9 : -3;
    const id = 'e' + (++uid);
    return `<clipPath id="${id}"><ellipse cx="${x}" cy="${y}" rx="18" ry="14"/></clipPath><ellipse cx="${x}" cy="${y}" rx="18" ry="14" fill="#fffaf0"/>
<g clip-path="url(#${id})">${ci(x + dx, y + 3, m === 'yes' ? 8 : 7, '#1c1420')}${ci(x + dx + 2.5, y, 2.4, '#fff')}<rect class="lid" x="${x - 22}" y="${y - 34}" width="44" height="${34 + lid}" fill="${skin}"/></g>
<ellipse cx="${x}" cy="${y}" rx="18" ry="14" fill="none" stroke="${K}" stroke-width="4"/>${ln(`M${x - 19} ${y + lid}L${x + 19} ${y + lid}`, 5)}${ln(`M${x - 12} ${y + 20}Q${x} ${y + 26} ${x + 13} ${y + 19}`, 3, K, 'opacity=".55"')}`;
  }
  function mouth(m, y, w = 1) {
    if (m === 'yes') return p(`M${-24 * w} ${y - 4}Q0 ${y + 4} ${24 * w} ${y - 4}Q${20 * w} ${y + 28} 0 ${y + 28}Q${-20 * w} ${y + 28} ${-24 * w} ${y - 4}Z`, '#6d1722', 5) + `<path d="M${-17 * w} ${y + 1}Q0 ${y + 7} ${17 * w} ${y + 1}L${14 * w} ${y + 8}Q0 ${y + 12} ${-14 * w} ${y + 8}Z" fill="#fff"/><ellipse cx="0" cy="${y + 22}" rx="${11 * w}" ry="5" fill="#e0646b"/>`;
    if (m === 'no') return ln(`M${-19 * w} ${y + 10}Q0 ${y - 7} ${20 * w} ${y + 9}`, 6);
    if (m === 'full') return ln(`M${-25 * w} ${y - 2}Q0 ${y + 20} ${25 * w} ${y - 2}`, 6);
    return ln(`M${-15 * w} ${y + 3}Q${2 * w} ${y + 9} ${18 * w} ${y}`, 6);
  }
  const brow = (x, y, s, m, c, w = 11) => { const a = m === 'no' ? 9 : m === 'yes' ? -9 : 2, up = m === 'yes' ? -8 : 0; return ln(`M${x - s * 19} ${y + up + a}Q${x} ${y + up - 9} ${x + s * 20} ${y + up - a * .4}`, w + 6) + ln(`M${x - s * 19} ${y + up + a}Q${x} ${y + up - 9} ${x + s * 20} ${y + up - a * .4}`, w - 2, c); };
  const HEAD = 'M-68 -34C-72 -96 72 -96 68 -34C73 2 64 38 45 62C25 86 -25 86 -45 62C-64 38 -73 2 -68 -34Z';
  function head(L, shape = HEAD, ex = 0) {
    const id = 'h' + (++uid);
    return [-1, 1].map(s => p(`M${s * (64 + ex)} -20Q${s * (98 + ex)} -34 ${s * (91 + ex)} 2Q${s * (85 + ex)} 26 ${s * (63 + ex)} 18Z`, s > 0 ? L.sh : L.skin) + ln(`M${s * (71 + ex)} -8Q${s * (86 + ex)} -12 ${s * (80 + ex)} 6`, 3)).join('') +
      `<clipPath id="${id}"><path d="${shape}"/></clipPath><path d="${shape}" fill="${L.skin}"/><g clip-path="url(#${id})"><path d="M34 -110Q62 -30 40 30Q26 70 -8 92L120 110L120 -110Z" fill="${L.sh}"/></g><path d="${shape}" fill="none" stroke="${K}" stroke-width="7"/>`;
  }
  const nose = (w = 1, c) => `<path d="M-6 4C-10 18 -22 22 -17 33Q-8 42 0 38Q10 42 18 33C22 22 9 18 6 4Z" fill="${c}"/>` + ln(`M${-7 * w} 2Q${-8 * w} 16 ${-16 * w} 23Q${-20 * w} 34 ${-7 * w} 37M${16 * w} 24Q${21 * w} 34 ${8 * w} 37`, 4.5);
  const body = (L, w = 92) => { const id = 'b' + (++uid), d = `M${-w} 176C${-w - 4} 108 ${-w + 26} 86 -30 74L30 74C${w - 26} 86 ${w + 4} 108 ${w} 176Z`; return `<clipPath id="${id}"><path d="${d}"/></clipPath><path d="${d}" fill="${L.top}"/><g clip-path="url(#${id})"><path d="M34 60Q58 120 46 180L140 180L140 60Z" fill="${L.ts}"/></g><path d="${d}" fill="none" stroke="${K}" stroke-width="7"/>`; };
  const D = {
    G(L, m) {
      return p('M-26 -98C-46 -146 46 -146 26 -98Z', L.hair, 7) + ln('M-14 -118Q0 -130 16 -116', 4, L.hs) + p('M-74 0C-96 -70 -56 -112 0 -110C56 -112 96 -70 74 0Z', L.hs, 7) + body(L) +
        p('M-66 98Q0 150 66 98L82 176L-82 176Z', L.x, 6) + [-40, -14, 14, 40].map((x, i) => ci(x, 146 + (i % 2) * 14, 6, '#ffe7b0')).join('') + head(L) +
        p('M-70 -20C-82 -88 -30 -98 0 -78C-22 -70 -48 -56 -70 -20Z', L.hair) + p('M70 -20C82 -88 30 -98 0 -78C22 -70 48 -56 70 -20Z', L.hair) + ln('M-52 -58Q-36 -74 -14 -77M52 -58Q36 -74 14 -77', 3.5, L.hs) +
        eye(-30, -6, m, L.skin, 0) + eye(30, -6, m, L.sh, 0) + brow(-30, -36, 1, m, L.hs, 7) + brow(30, -36, -1, m, L.hs, 7) +
        ci(-31, -5, 27, 'rgba(255,255,255,.16)', 0) + ci(31, -5, 27, 'rgba(255,255,255,.16)', 0) + [-31, 31].map(x => ci(x, -5, 27, 'none', 0, `stroke="${K}" stroke-width="10"`) + ci(x, -5, 27, 'none', 0, `stroke="${L.x}" stroke-width="5"`)).join('') + ln('M-5 -8Q0 -13 5 -8', 6) +
        nose(1, L.sh) + `<ellipse cx="-46" cy="30" rx="13" ry="9" fill="#e8776c" opacity=".5"/><ellipse cx="46" cy="30" rx="13" ry="9" fill="#d95f58" opacity=".5"/>` + ln('M-34 38Q-40 48 -34 58M34 38Q40 48 34 58', 3) + mouth(m, 53, .9) + ci(-78, 28, 8, '#fff3d6', 4) + ci(78, 28, 8, '#fff3d6', 4);
    },
    S(L, m) {
      return p('M-84 74C-112 -30 -92 -118 0 -116C92 -118 112 -30 84 74C70 92 48 88 44 70L-44 70C-48 88 -70 92 -84 74Z', L.hs, 7) + body(L, 82) + head(L) +
        `<ellipse cx="-42" cy="26" rx="19" ry="12" fill="#ee6f62" opacity=".55"/><ellipse cx="42" cy="26" rx="19" ry="12" fill="#e05a50" opacity=".55"/>` + [[-50, 18], [-38, 22], [-46, 30], [38, 20], [50, 24], [43, 31]].map(([x, y]) => ci(x, y, 2.4, '#a4472d')).join('') +
        eye(-28, -2, m, L.skin, -4) + eye(28, -2, m, L.sh, -4) + nose(.7, L.sh) + mouth(m, 46, .62) +
        p('M-44 58Q0 84 44 58L54 104Q0 126 -54 104Z', L.top, 7) + ln('M-30 76L-34 104M-10 82L-11 110M12 82L13 110M32 75L36 103', 3.5, L.ts) +
        p('M-80 30C-96 -50 -78 -104 0 -106C78 -104 96 -50 80 30C68 14 66 -14 58 -34C40 -20 22 -24 16 -42C4 -22 -22 -20 -34 -38C-46 -20 -56 -22 -60 -34C-66 -12 -68 14 -80 30Z', L.hair, 7) + ln('M-52 -84Q-70 -62 -72 -30M16 -94Q18 -70 16 -46M50 -82Q66 -62 70 -34M-24 -92Q-36 -70 -35 -46', 4, L.hs);
    },
    N(L, m) {
      const H = 'M-60 -40C-64 -100 64 -100 60 -40C63 0 56 48 36 78C20 96 -20 96 -36 78C-56 48 -63 0 -60 -40Z';
      return body(L, 90) + p('M-34 80L0 132L34 80L22 176L-22 176Z', '#fbf4e6', 5) + p('M-34 80L-62 104L-24 176L-60 176L-82 120Z', L.ts, 5) + p('M34 80L62 104L24 176L60 176L82 120Z', L.ts, 5) + head(L, H, -7) +
        p('M0 108L-34 90L-34 130Z', L.x, 5) + p('M0 108L34 90L34 130Z', L.x, 5) + ci(0, 109, 9, L.x, 5) +
        p('M-64 -14C-84 -96 -40 -124 12 -118C74 -116 80 -70 64 -14C60 -40 50 -58 36 -66C6 -74 -28 -72 -42 -62C-54 -52 -60 -38 -64 -14Z', L.hair, 7) + ln('M-46 -78Q-10 -106 44 -96M-30 -78Q4 -92 52 -78', 5, L.hs) +
        eye(-27, -8, m, L.skin, 3) + eye(27, -8, m, L.sh, 3) + ln('M-46 -36Q-28 -48 -8 -38', 11) + ln(`M8 ${m === 'yes' ? -46 : -34}Q28 ${m === 'no' ? -54 : -62} 48 -42`, 11) +
        ci(28, -7, 25, 'rgba(255,255,255,.2)', 0, `stroke="${K}" stroke-width="10"`) + ci(28, -7, 25, 'none', 0, `stroke="${L.x}" stroke-width="5"`) + ln('M52 0Q66 50 50 104', 4, L.x) +
        nose(1, L.sh) + mouth(m, 64, .7) + p('M0 42C-14 38 -28 50 -46 46C-58 42 -60 30 -52 26C-52 62 -14 62 0 52C14 62 52 62 52 26C60 30 58 42 46 46C28 50 14 38 0 42Z', L.hair, 4) + ln('M-44 14Q-52 26 -46 36M44 14Q52 26 46 36', 3);
    },
    C(L, m) {
      return body(L, 88) + p('M-46 78Q0 122 46 78L58 98Q0 150 -58 98Z', L.top, 6) + ln('M-16 118L-18 156M16 118L18 156', 6, '#fff3d6') + ln('M-78 -14C-92 -128 92 -128 78 -14', 20) + ln('M-78 -14C-92 -128 92 -128 78 -14', 9, L.x) + head(L) +
        p('M-70 -24C-84 -66 -66 -84 -58 -88C-64 -104 -52 -112 -40 -106C-38 -126 -18 -130 -8 -116C2 -136 26 -132 28 -114C44 -124 60 -110 54 -98C74 -92 80 -56 70 -24C62 -38 58 -46 50 -54C38 -44 28 -46 20 -58C8 -44 -8 -46 -16 -58C-28 -44 -42 -44 -48 -54C-60 -48 -66 -36 -70 -24Z', L.hair, 7) + ln('M-40 -100Q-34 -86 -38 -70M-6 -112Q0 -92 -6 -72M30 -108Q26 -90 34 -70', 4, L.hs) +
        eye(-29, -4, m, L.skin, m === 'yes' ? 0 : 9) + eye(29, -4, m, L.sh, m === 'yes' ? 0 : 9) + brow(-29, -34, 1, m, L.hs, 9) + brow(29, -34, -1, m, L.hs, 9) + nose(.85, L.sh) + mouth(m, 50, .95) +
        [-1, 1].map(s => p(`M${s * 66} -26Q${s * 98} -34 ${s * 98} 4Q${s * 96} 34 ${s * 66} 28Z`, L.x, 7) + ln(`M${s * 84} -10L${s * 84} 12`, 5, '#fff6')).join('');
    },
    B(L, m) {
      const H = 'M-76 -30C-78 -100 78 -100 76 -30C90 4 88 52 58 74C28 92 -28 92 -58 74C-88 52 -90 4 -76 -30Z';
      return body(L, 108) + head(L, H, 11) +
        p('M-86 0C-104 60 -72 124 0 128C72 124 104 60 86 0C74 26 54 34 34 30C16 24 -16 24 -34 30C-54 34 -74 26 -86 0Z', L.hair, 7) + ln('M-66 46Q-62 82 -38 102M66 46Q62 82 38 102M-26 88Q-20 106 -6 114M26 88Q20 106 8 114', 4.5, L.hs) +
        `<ellipse cx="-54" cy="16" rx="19" ry="14" fill="#e9705f" opacity=".6"/><ellipse cx="54" cy="16" rx="19" ry="14" fill="#d65a4c" opacity=".6"/>` +
        eye(-29, -14, m, L.skin, 0) + eye(29, -14, m, L.sh, 0) + brow(-30, -46, 1, m, L.hair, 16) + brow(30, -46, -1, m, L.hair, 16) + `<g transform="translate(0 -9) scale(1.35 1.05)">${nose(1, '#e5806a')}</g>` + mouth(m, 54, 1.15) + p('M0 34C-18 28 -36 40 -50 36C-40 58 -14 54 0 46C14 54 40 58 50 36C36 40 18 28 0 34Z', L.hair, 5) +
        ln('M-24 -86Q-34 -112 -14 -116M-4 -90Q-6 -118 16 -116M18 -86Q26 -108 40 -104', 5, L.hair) + p('M-50 112Q0 136 50 112L66 180L-66 180Z', '#fbf4e6', 6) + ln('M-24 126L-28 178M0 130L0 178M24 126L28 178M-58 150L58 150', 4, '#d64b3c', 'opacity=".75"');
    }
  };
  D.R = (L, m) => body(L, 88) + p('M-40 80L-66 100L-40 150L-8 122Z', L.ts, 5) + p('M40 80L66 100L40 150L8 122Z', L.ts, 5) + p('M-30 84L0 124L30 84Z', '#f4efe6', 5) + [-54, 54].map(x => ci(x, 134, 5, '#d8dde5', 3)).join('') + ln('M-34 82Q0 104 34 82', 15) + ln('M-34 82Q0 104 34 82', 6, L.hair) + head(L) +
    p('M69 -20C76 -84 40 -92 14 -84L30 -40Z', L.x, 5) + ln('M44 -74L40 -50M56 -66L52 -38', 3, L.sh) +
    p('M-70 -8C-104 -60 -82 -132 -10 -132C48 -138 70 -104 50 -72C38 -92 16 -84 4 -66C-14 -36 -40 -34 -52 -14C-56 -6 -54 20 -66 34C-84 26 -84 6 -70 -8Z', L.hair, 7) + ln('M-64 -30Q-70 -84 -14 -112M-48 -38Q-44 -80 14 -104M-22 -52Q-6 -88 36 -100', 4.5, L.hs) +
    eye(-24, -2, m, L.skin, -5) + eye(30, -4, m, L.sh, -5) + (m === 'full' ? '' : ln('M46 -10L56 -18M-40 -8L-49 -15', 5)) + brow(31, -36, -1, m, L.hs, 8) + nose(.75, L.sh) + `<path d="M8 36A6 6 0 1 1 18 34" fill="none" stroke="#e8c05a" stroke-width="4"/>` + mouth(m, 51, .8) + ci(72, 20, 5, '#e8c05a', 3) + ci(76, 6, 4, '#e8c05a', 3);
  const guest = (t, v, m) => D[t](LOOK[t][v % LOOK[t].length], m);
  // Блюда: круг, разрезанный на N порций; съеденные пропадают
  // Гости рисуются в новом стиле (people.js, взяты из версии 2). Старый рисунок остался только для Бунтарки: в уровнях её пока нет
  const people = (t, v, m) => root.People && People.types.includes(t) ? People.guest(t, v, m) : guest(t, v, m);
  root.Art = { INFO, guest: people, dish: Dishes.dish, foods: Dishes.foods };
})(window);
