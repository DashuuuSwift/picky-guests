{
const $ = i => document.getElementById(i), K = '#1a1216', svg = $('game'), stage = $('stage');
const POS = { 3: [[450, 330], [748, 960], [152, 960]], 4: [[450, 330], [760, 714], [450, 1084], [140, 714]],
  5: [[275, 330], [625, 330], [760, 714], [450, 1084], [140, 714]], 6: [[275, 330], [625, 330], [760, 714], [625, 1084], [275, 1084], [140, 714]] };
const C = [450, 750], SLOT = [122, 312, 502], SY = 1448;
const N = LEVELS.length;
// части карты: по десять вечеров
const PARTS = [{ name: 'Знакомство', col: UI.C.green, base: '#f4f3d6', tint: '#8ec641', food: [['berry', 6, 5, 2, 704], ['pizza', 6, 4, 6, 190], ['sushi', 5, 3, 9, 690]] }, { name: 'Пересадка', col: UI.C.blue, base: '#e6f1fc', tint: '#68a4f4', food: [['pie', 6, 5, 2, 704], ['burger', 5, 3, 6, 190], ['melon', 5, 3, 9, 690]] }, { name: 'Полный стол', col: UI.C.red, base: '#fdeee2', tint: '#ef6a5a', food: [['cake', 6, 4, 2, 704], ['chicken', 4, 2, 6, 190], ['cheese', 5, 3, 9, 690]] }], PN = 10;
const FEM = { G: 1, S: 1, R: 1, D: 1 };
const HABIT = { P: 'Дедушка берёт только последний кусок: доведи блюдо до него.', D: 'Диетчица не берёт два круга подряд.', W: 'Сладкоежка ест только пирог, торты и арбуз.', S: 'Скромница не возьмёт последний кусок: оставь его другому.', N: 'Сноб берёт, только если до него никто не взял.', C: 'Подражателю нужно, чтобы взял сосед прямо перед ним.' };
const WHY = { last: 'Последний? Нет-нет', notfirst: 'Я не первый!', nobody: 'Сосед не взял', taken: 'Как сосед? Нет!', notsweet: 'Фу, несладкое!', rest: 'Этот пропущу!', notlast: 'Жду последний!' };
let st, li = 0, sel = -1, busy = false, run = 0, fast = false, variants = {}, food = {}, hint = '', save = { stars: Array(N).fill(0), met: {} }, prev = null, undone = false, hinted = false, tip = null, dead = false, fresh = new Set(), shut = 0, snd = I18N.cfg.sound, ac;
try { const a = JSON.parse(localStorage.getItem('pass-it-on-30')); if (a && a.stars) a.stars.every((x, i) => { if (i < N && x) save.stars[i] = x; return x; }); if (a && a.met) save.met = a.met; if (a) for (const k of ['used', 'until', 'len', 'plv', 'rn']) if (a[k] > 0) save[k] = a[k]; } catch (e) {} // каждый следующий вечер только после предыдущего: звёзды после первого пропуска не читаем
const keep = () => { try { localStorage.setItem('pass-it-on-30', JSON.stringify(save)); } catch (e) {} };
const nextLv = () => save.stars.findIndex(x => !x), passed = p => save.stars.slice(p * PN, p * PN + PN).every(Boolean);
// вечер открыт, если пройден предыдущий. В режиме теста (настройки) открыть можно любой, но прогресс пишется только по порядку
const inTurn = i => i === 0 || save.stars[i - 1] > 0, isOpen = i => I18N.cfg.test || inTurn(i);
const still = matchMedia('(prefers-reduced-motion:reduce)').matches;
const wait = ms => new Promise(r => setTimeout(r, fast ? ms * .3 : ms));

function tone(f, d = .12, type = 'triangle', v = .12, at = 0) {
  if (!snd) return; try { ac = ac || new AudioContext(); const o = ac.createOscillator(), g = ac.createGain(), t = ac.currentTime + at; o.type = type; o.frequency.value = f; g.gain.setValueAtTime(v, t); g.gain.exponentialRampToValueAtTime(.001, t + d); o.connect(g).connect(ac.destination); o.start(t); o.stop(t + d); } catch (e) {}
}
const T = (x, y, s, size, fill = '#fbf4e6', anchor = 'middle', w = 700, e = '') => `<text x="${x}" y="${y}" font-size="${size}" fill="${fill}" text-anchor="${anchor}" style="font-weight:${w}" ${e}>${s}</text>`;
const portions = n => count(n, ['порция', 'порции', 'порций'], ['piece', 'pieces']);
const nameAt = k => tr(Art.INFO[st.seats[k].t].name);
// На высоком экране шапка уходит к верхнему краю (TOP), верхний ряд гостей поднимается на UP, а стол вытягивается
let TOP = 0, UP = 0;
const pos = k => { const [x, y] = POS[st.seats.length][k]; return [x, y < 500 ? y - UP : y > 900 ? y : y - UP / 2]; };
const topRow = k => POS[st.seats.length][k][1] < 500;
function layout() {
  TOP = Math.max(0, Math.min(400, Math.round(stage.clientHeight / stage.clientWidth * 900 - 1600))); UP = Math.round(TOP * .6); C[1] = 750 - UP / 2;
  svg.setAttribute('viewBox', `0 ${-TOP} 900 ${1600 + TOP}`);
}
const spot = k => { const [x, y] = pos(k); return [C[0] + (x - C[0]) * (y < 500 ? .42 : .3), C[1] + (y - C[1]) * (y < 500 ? .28 + UP / 1700 : y > 1000 ? .36 : .3)]; };

// цифра на табличке: сколько кусков гость ещё хочет (как в самой первой версии). У сытого её нет
const wantB = (n, x, y, k = 1) => n > 0 ? Draw.G(x, y, Draw.E(0, 0, 27, 27, '#2f6fd0', 5) + Draw.T(0, 13, n, 36, '#fff', { sw: 0 }), k) : '';
const padOf = k => $('g' + k).querySelector('.pad') || $('p' + k).querySelector('.pad');
function cloud(g, k) {
  return wantB(g.h, 108, 84); // k — место: справа, а у двери и слева, облачко уходит на другую сторону от головы
  const [x, y] = pos(k), three = st.seats.length === 3 && x !== 450, s = three ? (x > 450 ? 1 : -1) : x > 700 || y < 500 && x > 200 && x < 440 ? -1 : 1; return Draw.G(s * (g.t === 'B' ? 108 : 98), -104, UI.want(Math.max(0, g.h), s));
}
// ритм морганий и взглядов у каждого свой; отсчёт от часов, чтобы перерисовка стола его не сбивала
const rhythm = id => { const t = performance.now() / 1000, b = 3.7 + (id * 1.37) % 2.9, l = 7.3 + (id * 2.41) % 5.3; return `--bt:${b}s;--bd:${-((t + id * 1.9) % b)}s;--lt:${l}s;--ld:${-((t + id * 3.3) % l)}s`; };
function guestIn(g, m) { return `<g class="bob" style="animation-delay:-${g.id * .7}s;${rhythm(g.id)}"><g class="act">${Art.guest(g.t, variants[g.id], m || (g.h <= 0 ? 'full' : 'idle'))}</g></g>`; }
function plaque(g) { const I = Art.INFO[g.t], done = g.h <= 0; return Draw.G(0, 100, (fresh.has(g.id) ? '<rect class="glow" x="-146" y="-13" width="292" height="117" rx="27" fill="#ffd257"/>' : '') + UI.plaque(tr(I.name), done ? tr(FEM[g.t] ? 'сыта' : 'сыт') : tr(g.r ? 'пропускает круг' : I.short), done, g.r)); }
function guestG(k) {
  const g = st.seats[k], [x, y] = pos(k), I = Art.INFO[g.t];
  return `<g class="guest" id="g${k}" data-k="${k}" transform="translate(${x} ${y})" role="button" tabindex="0" aria-label="${g.h > 0 ? tr('Начать с гостя {0}. {1}. Хочет: {2}', tr(I.name), tr(I.long), g.h) : tr('Начать с гостя {0}. {1}. Больше не хочет', tr(I.name), tr(I.long))}"><rect x="-135" y="-150" width="290" height="335" fill="transparent"/><g${(g.t === 'W' || g.t === 'D') && x < 200 ? ' transform="scale(-1 1)"' : ''}><g class="who${fresh.has(g.id) ? ' enter' : ''}">${guestIn(g)}</g></g><g class="pl">${plaque(g)}</g><g class="pad">${cloud(g, k)}</g></g>`;
}
const TR = () => 392; // радиус стола
function sceneG() { // стол из досок (scene.js), по краю бледные стрелки: куда едет блюдо
  const x = C[0], y = C[1] + 12, q = 326, at = d => [(x + q * Math.cos(d * Math.PI / 180)).toFixed(1), (y + q * Math.sin(d * Math.PI / 180)).toFixed(1)];
  const d = [-112, -68, -22, 22, 68, 112, 158, 202].map(a => { const [ex, ey] = at(a + 9), t = a + 9, h = (u, k) => { const [px, py] = at(t - 4.2); return `${(+px + k * Math.cos(t * Math.PI / 180)).toFixed(1)} ${(+py + k * Math.sin(t * Math.PI / 180)).toFixed(1)}`; }; return `M${at(a - 9).join(' ')}A${q} ${q} 0 0 1 ${ex} ${ey}M${h(0, -17)}L${ex} ${ey}L${h(0, 17)}`; }).join('');
  return Scene.table(x, y, TR()) + `<g pointer-events="none" fill="none" stroke-linecap="round" stroke-linejoin="round"><path d="${d}" stroke="#ffe3ae" stroke-width="8" opacity=".35" transform="translate(0 2.5)"/><path d="${d}" stroke="#7a4320" stroke-width="7" opacity=".42"/></g>`;
}
// фон с лучами лежит отдельно под рисунком (#sky): так его дёшево вращать. Центр лучей совпадает с центром стола
function sky() {
  const m = svg.getScreenCTM(), r = stage.getBoundingClientRect(); if (!m || !m.a) return;
  const x = C[0] * m.a + m.e - r.left, y = (C[1] + 12) * m.d + m.f - r.top, q = Math.ceil(Math.hypot(Math.max(x, r.width - x), Math.max(y, r.height - y))) + 2, s = $('sky').style;
  s.setProperty('--x', x + 'px'); s.setProperty('--y', y + 'px'); s.setProperty('--q', q + 'px'); s.setProperty('--r', 860 * m.a + 'px');
}
// перед вечером лучи немного проворачиваются
function turnRays() { const o = $('rays'); sky(); if (still) return; o.classList.remove('go'); void o.offsetWidth; o.classList.add('go'); }
$('rays').onanimationend = () => $('rays').classList.remove('go'); addEventListener('resize', () => requestAnimationFrame(sky));

const sweetLv = () => LEVELS[li].seats.concat(LEVELS[li].wait || []).some(x => x[0] === 'W'); // где есть Сладкоежка, в заказах кухни видно, какое блюдо несут
function dishG(d, x, y, on, cls = 'dish') {
  const f = food[d.id];
  return `<g class="${cls} btn" data-d="${d.id}" transform="translate(${x} ${y})" role="button" tabindex="0" aria-label="${tr(on ? ('Блюдо, {0}, выбрано') : ('Блюдо, {0}'), portions(d.n))}"><g class="food"><circle r="84" fill="transparent"/>${Art.dish(f.k, d.n, f.n)}</g>${Draw.G(60, 46, UI.badge('', '#2f6fd0', 26) + Draw.T(0, 12, d.n, 34, '#fff', { sw: 6 }).replace('<text', '<text class="cnt"'))}</g>`;
}
// Блюдо отмечают в нижней панели, потом нажимают на гостя, и блюдо летит к нему прямо снизу. Если блюдо одно, оно отмечено сразу
function tagG(d, x) { // «выбрать» у каждого блюда, «подаём» у отмеченного
  const on = d.id === sel, t = tip && tip[0] === d.id;
  return `<g class="tag" data-t="${d.id}" pointer-events="none">${Draw.G(x, 1548, UI.label(tr(on ? 'подаём' : 'выбрать'), t ? 'yellow' : on ? 'green' : 'blue'))}</g>`;
}
// dead — выиграть уже нельзя. Проверяется после каждого хода и пересадки; пока игра в тупике, prev хранит последнее положение, из которого ещё можно победить
let base = null; // положение до пересадки: пока первое блюдо не подано, её можно бесплатно вернуть
const seating = () => !!st.free && !st.moves && !st.over; // пересадка одна за вечер и только до первого блюда
const known = () => dead && st.moves > 0; // о неверной пересадке говорим только после первого блюда: иначе её можно подобрать без раздумий
const check = () => { dead = !st.over && Rules.lost(st); };
const snap = () => undone ? null : dead ? prev : { st: Rules.copy(st), sel };
const deadMsg = () => prev && !undone ? tr('Так всех уже не накормить. Верни ход кнопкой справа.') : tr('Так всех уже не накормить. Начни вечер заново.');
const autoSel = () => { sel = st.table.length === 1 && !st.over ? st.table[0].id : -1; };
const ask = () => sel < 0 ? tr('Выбери блюдо внизу.') : tr('С кого начнём?');
function place(id) { // отметить блюдо в нижней панели
  sel = id;
  tone(400, .07);
  hint = tip && tip[0] === id ? tr('Теперь начни с гостя в жёлтой рамке: {0}.', nameAt(tip[1])) : tr('Теперь нажми на гостя, с которого начать.');
  $('live').textContent = hint; render();
}
function wrap(s, n) { const o = ['']; s.split(' ').forEach(w => { const l = o[o.length - 1]; if ((l + ' ' + w).length > n) o.push(w); else o[o.length - 1] = l ? l + ' ' + w : w; }); return o; }
const swapLv = () => !!LEVELS[li].free;
const even = (s, n) => { const l = wrap(s, n).length; while (l > 1 && n > 10 && wrap(s, n - 1).length === l) n--; return wrap(s, n); }; // строки ровной длины, без одинокого слова в конце
function hintG() { if (tut) return ''; // подсказка в центре скатерти; если блюдо не выбрано, стрелка показывает вниз, на панель
  const l = even(hint.replace(/(^|\s)([а-яё]{1,2}) /gi, '$1$2\u00a0'), 21), z = l.length < 3 ? 38 : l.length < 5 ? 34 : 30, h = z * 1.12, down = sel < 0 && !st.over && st.table.length, ic = (l.length < 4 ? 1.3 : l.length < 5 ? 1.05 : .8) * (UP < 60 ? .8 : 1), dn = st.table.find(d => d.id === sel), ih = dn ? 104 * ic : 0, y0 = C[1] - (ih + l.length * h + (down ? 48 : 0)) / 2 + ih + z * .86; // над текстом блюдо, которое сейчас раздают; если ничего не выбрано, иконки нет
  return `<g id="empty">${dn ? Draw.G(C[0], y0 - z * .86 - ih * .52, Art.dish(food[dn.id].k, dn.n, food[dn.id].n), ic) : ''}${l.map((s, i) => T(C[0], y0 + i * h, s, z, K)).join('')}</g>` + (down ? `<path class="pulse" transform="translate(${C[0]} ${y0 + (l.length - 1) * h + 24})" d="M0 0V34M-15 20L0 35L15 20" fill="none" stroke="#c5482f" stroke-width="9" stroke-linecap="round" stroke-linejoin="round"/>` : '');
}
function toolG() { // справа вверху: вернуть ход и совет
  const b = (id, y, on, label, ic) => `<g class="btn" id="${id}" role="button" tabindex="0" aria-label="${label}" aria-disabled="${!on}" transform="translate(838 ${y})">${UI.tool(ic, !!on)}</g>`;
  return (known() && !st.over && prev && !undone ? `<rect class="pulse" pointer-events="none" x="784" y="162" width="108" height="112" rx="26" fill="none" stroke="#fff" stroke-width="9"/>` : '') + b('bundo', 214, prev && !undone || base && !st.moves, tr('Вернуть ход, один раз за вечер'), 'undo') + b('bhint', 318, true, tr('Подсказать ход'), 'hint') + (swapLv() ? b('bswap', 422, seating(), tr('Пересадка, один раз за вечер'), 'swap') + Draw.G(872, 456, UI.badge('', seating() ? '#2f6fd0' : '#98a5b4', 22) + Draw.T(0, 10, seating() ? 1 : 0, 28, '#fff', { sw: 5 })) : '');
}
const ib = (id, x, label, ic) => `<g class="btn" id="${id}" role="button" tabindex="0" aria-label="${label}" transform="translate(${x} 72)">${UI.btn(ic)}</g>`;
function hudG() { // «Ход 1 из 5»: за столько ходов дают три звезды; дальше плашка желтеет
  const p = LEVELS[li].par, ok = st.moves <= p, D = Draw;
  return UI.header() + D.R(122, 28, 564, 96, 26, '#4a7fb4', 0) + D.G(258, 76, UI.pill(236)) + D.G(532, 76, UI.pill(276, ok ? '#8ec641' : '#ffd257')) +
    `<g class="p1">${D.T(258, 91, tr('Вечер {0}', li + 1), 40, '#24405e')}</g><g class="p2">${D.T(ok ? 514 : 532, 90, ok ? tr('Ход {0} из {1}', st.moves, p) : tr('Ход {0}', st.moves), 33, '#fff', { sw: 7 })}</g>` + (ok ? D.G(642, 75, UI.star(true, .5)) : '') +
    ib('bhome', 66, tr('На карту'), 'home') + ib('bset', 744, tr('Настройки'), 'gear') + ib('bredo', 838, tr('Начать уровень заново'), 'redo') + (known() && !st.over && !(prev && !undone) ? '<rect class="pulse" pointer-events="none" x="786" y="20" width="104" height="110" rx="24" fill="none" stroke="#ffd257" stroke-width="8"/>' : '');
}
function trayG() {
  const full = st.table.length >= Rules.CAP && st.queue.length;
  return UI.tray() + SLOT.map((x, i) => {
    const d = st.table[i], on = d && d.id === sel, t = d && tip && tip[0] === d.id;
    return Draw.G(x, 1462, UI.slot(!d ? 'empty' : on || t ? 'sel' : 'ready') + (on ? `<g class="gone-in">${UI.slot('empty')}${T(0, 10, tr('на столе'), 29, '#fff')}</g>` : '') + (d && sel < 0 && !st.over ? `<rect class="pulse" x="-88" y="-80" width="176" height="164" rx="28" fill="none" stroke="${t ? '#ffd257' : '#fff'}" stroke-width="7"/>` : ''));
  }).join('') + `<g class="btn" id="kitchen" role="button" tabindex="0" aria-label="${tr('Кухня: ещё принесут {0}', st.queue.length)}" transform="translate(748 1462)">${UI.kitchen(st.queue, full, st.queue.map((n, j) => sweetLv() ? Art.dish(food[st.did + j].k, n, n) : ''))}</g>`;
}
function waitG() { // карточка в левом верхнем углу: кто ждёт, верхний сядет первым; нажатие рассказывает подробнее
  if (!st.wait.length) return '';
  const n = st.wait.length, h = n > 1 ? 272 : 192, D = Draw, F = { f: "'Fira Sans Condensed'", w: 700 }, names = st.wait.map(([t]) => tr(Art.INFO[t].name)), v = i => variants[st.nid + i], head = (i, y, k) => D.G(0, y, Art.guest(st.wait[i][0], v(i), 'idle'), k);
  return `<g class="btn" id="door" role="button" tabindex="0" aria-label="${tr('Ждёт')}: ${names.join(', ')}" transform="translate(96 ${176 - TOP})">` + D.R(-80, 5, 160, h + 2, 17, '#1d1418', 0, K, 'opacity=".16"') + D.R(-82, 0, 164, h, 17, '#d5e0ee', 0) + D.R(-82, 0, 164, h - 5, 17, '#fff', 0) + D.R(-82, 0, 164, h, 17, 'none', 3) + D.T(0, 29, tr(n > 1 ? 'Ждут' : 'Ждёт'), 26, '#5d7894', F) +
    (n > 1 ? st.wait.slice(0, 2).map((_, i) => head(i, 86 + i * 114, .3) + wantB(st.wait[i][1], 48, 78 + i * 114, .7) + D.T(0, 142 + i * 114, names[i], 25, K, F)).join('') : head(0, 102, .41) + wantB(st.wait[0][1], 56, 92, .8) + D.T(0, 168, names[0], 26, K, F)) + '</g>';
}
// блюдо отмечено, пора выбрать, с кого начать: на скатерти стрелки от центра к голодным гостям. Сытых пропускаем, с них начинать незачем
const aiming = () => !tut && sel >= 0 && !st.over && !tip;
function aimG() {
  if (!aiming()) return ''; const RX = 196, RY = 190 + UP / 12;
  return '<g id="aim" pointer-events="none">' + st.seats.map((g, k) => { if (g.h <= 0) return '';
    const [x, y] = pos(k), mid = Math.abs(x - 450) < 20, side = Math.abs(x - 450) > 250, dx = x - C[0], dy = (topRow(k) ? y + 170 : y > C[1] + 170 ? y - 110 : y + 15) - C[1];
    const f = (side ? st.seats.length === 3 ? 1.2 : 1.06 : y > C[1] + 170 ? mid ? .98 : 1.18 : mid ? 1.12 : 1.26) / Math.hypot(dx / RX, dy / RY), a = Math.atan2(dy, dx) * 180 / Math.PI;
    return `<g transform="translate(${C[0] + dx * f} ${C[1] + dy * f}) rotate(${a})"><g class="go">${Draw.P('M-54 -11H-27V-26L0 0L-27 26V11H-54Z', '#ffd257', 5.5)}</g></g>`; }).join('') + '</g>';
}
function render() {
  const o = st.seats.map((_, k) => k).sort((a, b) => pos(a)[1] - pos(b)[1]), up = o.filter(k => pos(k)[1] < 500), dn = o.filter(k => pos(k)[1] >= 500);
  svg.innerHTML = sceneG() + up.map(k => guestG(k).replace(/<g class="pl">.*$/s, '</g>')).join('') + waitG() + `<g id="hint" pointer-events="none">${hintG()}</g>` + aimG() + up.map(k => `<g class="guest top" data-k="${k}" id="p${k}" transform="translate(${pos(k)[0]} ${pos(k)[1]})">${plaque(st.seats[k])}<g class="pad">${cloud(st.seats[k], k)}</g></g>`).join('') + dn.map(guestG).join('') + trayG() + `<g id="tools" transform="translate(0 ${-TOP})">${toolG()}</g>` + st.table.map((d, i) => dishG(d, SLOT[i], SY, d.id === sel && !st.over) + tagG(d, SLOT[i])).join('') + tipG() + `<g transform="translate(0 ${-TOP})">${hudG()}</g>` + `<g id="tut" pointer-events="none">${tutG()}</g>` + '<g id="fx"></g>';
  fit(); sky();
}
function fit() { // подпись не шире своей таблички, даже если шрифт не загрузился
  svg.querySelectorAll('.guest text, #tut text, #door text, #hint text, #tools text, .tag text, #kitchen text, .p1 text, .p2 text').forEach(t => { const m = t.closest('#hint') ? 322 : t.closest('#tut') ? 306 : t.closest('#door') ? 146 : t.closest('.pad') ? 74 : t.closest('#tools') ? 100 : t.closest('.tag') ? 124 : t.closest('.p2') ? 192 : t.closest('.p1') ? 206 : 230; if (t.getComputedTextLength() > m) { t.setAttribute('textLength', m); t.setAttribute('lengthAdjust', 'spacingAndGlyphs'); } });
}
function tipG() { // жёлтая рамка вокруг гостя, с которого советуют начать
  if (!tip || tip[0] !== sel && tip[0] !== 'x') return '';
  const box = (k, e = '') => { const [x, y] = pos(k); return `<rect class="pulse" pointer-events="none" x="${x - 144}" y="${y - 140}" width="288" height="332" rx="22" fill="none" stroke="#ffc94d" stroke-width="12" ${e}/>`; };
  return tip[0] === 'x' ? box(tip[1]) + box(tip[2], 'stroke-dasharray="26 24"') + arrowG(tip[1], tip[2]) : box(tip[1]);
}
function arrowG(a, b) { // стрелка от гостя к новому месту, выгнута к центру стола
  const p = pos(a), t = pos(b), d = (u, v, k) => [u[0] + (v[0] - u[0]) * k, u[1] + (v[1] - u[1]) * k], mid = d(p, t, .5), vx = mid[0] - C[0], vy = mid[1] - C[1], len = Math.hypot(vx, vy), m = len > 215 ? mid : len > 40 ? [C[0] + vx / len * 235, C[1] + vy / len * 235] : [C[0] + 235, C[1]], s = d(p, m, .5), e = d(t, m, .5), r = Math.atan2(e[1] - m[1], e[0] - m[0]) * 57.3;
  const line = `M${s}Q${m} ${e}`, head = `<path d="M-30 -26L4 0L-30 26" transform="translate(${e}) rotate(${r})" `, o = 'fill="none" stroke-linecap="round" stroke-linejoin="round"';
  return `<g pointer-events="none">${[[K, 26], ['#ffc94d', 13]].map(([c, w]) => `<path d="${line}" ${o} stroke="${c}" stroke-width="${w}"/>${head}${o} stroke="${c}" stroke-width="${w}"/>`).join('')}</g>`;
}
function advise() {
  if (busy || st.over) return; const p = Rules.solve(st); tone(740, .1); goHelp('hint');
  if (p && p[0][0] === 'x') { tip = p[0].slice(); hinted = true; say(tr('Перетащи гостя в жёлтой рамке по стрелке.')); render(); }
  else if (p) {
    tip = p[0].slice(); // если первые гости всё равно откажутся, советуем сразу того, кто возьмёт
    const run1 = x => { const q = Rules.copy(st), i = q.table.findIndex(d => d.id === tip[0]), o = Rules.send(q, i, x); return [JSON.stringify([q.seats.map(g => g.t + g.h), q.table.map(d => d.n), q.over]), o.steps.find(e => e.take)]; };
    const [res, first] = run1(tip[1]); if (first && run1(first.seat)[0] === res) tip[1] = first.seat; hinted = true; say(tip[0] === sel ? tr('Начни с гостя в жёлтой рамке: {0}.', nameAt(tip[1])) : tr('Выбери внизу блюдо с жёлтым ярлыком.')); render(); }
  else say(p === null ? (prev && !undone ? tr('Отсюда уже не выиграть. Верни ход кнопкой справа.') : tr('Отсюда уже не выиграть. Начни вечер заново, кнопка вверху справа.')) : tr('Тут слишком много вариантов. Попробуй накормить Сноба первым.'));
}
function undo() {
  if (busy) return;
  if (base && !st.moves) { goHelp('undo'); st = base; base = prev = null; dead = false; tip = null; autoSel(); cur = st.seats.map(g => ({ ...g })); hint = tr('Все сидят как раньше. Можно пересадить другого гостя.'); $('live').textContent = hint; render(); return tone(300, .12); }
  if (!prev || undone) { say(undone ? tr('Ход назад даётся один раз за вечер.') : tr('Пока нечего возвращать.')); return; }
  goHelp('undo'); if (go) { go.paid = false; go.done = false; go.dead = null; } const far = st.moves - prev.st.moves > 1; st = prev.st; if (st.free) base = null; autoSel(); prev = null; undone = true; tip = null; check(); cur = st.seats.map(g => ({ ...g })); hint = tr(far ? 'Вернулись туда, где ещё можно победить. Больше отмен нет. {0}' : 'Ход вернули, больше отмен нет. {0}', ask()); show(null); render(); tone(300, .12);
}
// Пересадка: гостя зажимают и перетаскивают, остальные сразу сдвигаются
const layers = k => [...svg.querySelectorAll(`.guest[data-k="${k}"]`)];
const sameSeats = (a, b) => { const o = st.seats.slice(), n = o.slice(); Rules.shift(o.length, a, b).forEach(([x, y]) => { n[y] = o[x]; }); return n.every((g, i) => g.t === o[i].t && g.h === o[i].h && !g.r === !o[i].r); };
function moved(a, b) { // записать пересадку и перерисовать стол
  tip = null; goHelp('seat'); base = Rules.copy(st); const was = { st: Rules.copy(st), sel }; Rules.move(st, a, b); check(); if (dead && !undone) prev = was; cur = st.seats.map(g => ({ ...g })); tone(520, .12); tone(390, .14, 'triangle', .1, .1);
  hint = tr('Гости пересели. Подавай блюдо или верни их кнопкой справа.'); $('live').textContent = hint; render();
}
// перетаскивание: drag = { k место гостя, to новое место, x, y начало касания, on поднят ли гость }
let drag = null, dragged = false;
const toSvg = e => { const p = new DOMPoint(e.clientX, e.clientY).matrixTransform(svg.getScreenCTM().inverse()); return [p.x, p.y]; };
const noSwap = () => { say(tr(seating() ? 'Зажми гостя и перетащи на другое место.' : st.free ? 'Пересадить можно только до первого блюда.' : 'Пересадка сегодня уже была.')); };
function lift() {
  if (!drag || drag.on) return;
  if (!seating()) { drag = null; dragged = true; return noSwap(); }
  drag.on = dragged = true; const g = st.seats[drag.k];
  svg.querySelectorAll('.pulse').forEach(x => x.remove()); if (tut) $('tut').innerHTML = card(0, 'Пересаживай гостей, чтобы наелись все.', 'Перетащи гостя вниз', C[1] - 60); stage.classList.add('dragging'); layers(drag.k).forEach(x => x.classList.add('gone'));
  svg.querySelectorAll('.guest.top').forEach(x => x.before($('g' + x.dataset.k))); // верхний ряд выходит из-под стола: гость может съехать вбок
  $('fx').innerHTML = '<g id="spot"></g><g id="held"><g class="up">' + `<ellipse cy="182" rx="118" ry="17" fill="#0006"/>${Art.guest(g.t, variants[g.id], 'yes')}${plaque(g)}<g class="pad">${cloud(g, drag.k)}</g>` + '</g></g>';
  tone(560, .07); if (navigator.vibrate) navigator.vibrate(12); say(tr('Отпусти гостя на новом месте.')); dragTo(drag.p);
}
function dragTo(p) {
  const k = drag.k, at = [p[0] + drag.dx, p[1] + drag.dy]; $('held').setAttribute('transform', `translate(${at})`);
  let to = k, best = 1e9; st.seats.forEach((_, i) => { const s = pos(i), d = Math.hypot(s[0] - at[0], s[1] - at[1]); if (d < best) { best = d; to = i; } }); if (best > 190) to = k; // бросили мимо мест: гость вернётся к себе
  if (to !== k) drag.went = true; if (to === drag.to) return; drag.to = to; if (tut && to === TT) { $('tut').innerHTML = card(1, 'Остальные подвинутся сами.', 'Отпусти здесь', C[1] - 60); fit(); } tone(430 + to * 30, .05); const [x, y] = pos(to);
  $('spot').innerHTML = `<rect x="${x - 135}" y="${y - 118}" width="270" height="302" rx="22" fill="#ffc94d33" stroke="#ffc94d" stroke-width="8" stroke-dasharray="22 18"/>`;
  const map = new Map(Rules.shift(st.seats.length, k, to)); st.seats.forEach((_, i) => { if (i !== k) { const q = pos(to !== k && map.has(i) ? map.get(i) : i); layers(i).forEach(e => { e.style.transform = `translate(${q[0]}px,${q[1]}px)`; }); padOf(i).innerHTML = cloud(st.seats[i], to !== k && map.has(i) ? map.get(i) : i); } });
  $('held').querySelector('.pad').innerHTML = cloud(st.seats[k], to);
}
function drop(cancel) {
  if (!drag) return; const d = drag; clearTimeout(d.t); drag = null; if (!d.on) return;
  const to = cancel || tut && d.to !== TT ? d.k : d.to, same = to !== d.k && sameSeats(d.k, to), end = pos(same ? d.k : to), me = ++run; busy = true;
  glide($('held'), [d.p[0] + d.dx, d.p[1] + d.dy], end, 160).then(() => {
    if (me !== run) return; busy = false; stage.classList.remove('dragging');
    if (to === d.k || same) { hint = same ? tr('От этого ничего не изменится.') : Math.hypot(d.p[0] - d.p0[0], d.p[1] - d.p0[1]) > 60 ? tr('Гость вернулся на своё место.') : ask(); $('live').textContent = hint; return render(); }
    if (tut) { tut = 2; save.met.x = 1; keep(); $('live').textContent = tr('Получилось!') + ' ' + tr('Одна пересадка за вечер, до первого блюда.'); tone(784, .2, 'triangle', .12, .12); }
    moved(d.k, to);
  });
}
svg.addEventListener('pointerdown', e => {
  if ($('dtip') && !e.target.closest('#door')) closeTip();
  dragged = false; if (quiet()) return; if (drag) return drop(true); if (tut === 2 && !e.target.closest('#bhome,#bset,#bredo')) { dragged = true; return endTut(); } const x = e.target.closest && e.target.closest('.guest'); if (!x || busy || st.over || !swapLv() || e.button) return;
  if (tut && +x.dataset.k !== TF) return; const k = +x.dataset.k, p = toSvg(e), s = pos(k); drag = { k, to: -1, p, p0: p, dx: s[0] - p[0], dy: s[1] - p[1], id: e.pointerId, t: seating() ? setTimeout(lift, 260) : 0 };
});
addEventListener('pointermove', e => {
  if (!drag || e.pointerId !== drag.id) return; drag.p = toSvg(e);
  if (!drag.on && Math.hypot(drag.p[0] - drag.p0[0], drag.p[1] - drag.p0[1]) > 26) { clearTimeout(drag.t); lift(); }
  if (drag && drag.on) dragTo(drag.p);
});
addEventListener('pointerup', e => { // короткое касание гостя обрабатываем сами: после перетаскивания браузер не всегда присылает click
  if (!drag || e.pointerId !== drag.id) return; const tap = !drag.on, k = drag.k; drop(); if (tap) { dragged = true; tut ? nudge() : send(k); }
}); addEventListener('pointercancel', e => { if (drag && e.pointerId === drag.id) drop(true); });
svg.addEventListener('contextmenu', e => { if (swapLv()) e.preventDefault(); });
// Онбординг пересадки на первом вечере с пересадкой (10): окно «Новое умение», потом игрок сам пересаживает гостя справа вниз
// tut: 0 нет, 1 ждём перетаскивание, 2 получилось (закрывается любым касанием)
const SKILL = LEVELS.findIndex(l => l.free); // первый вечер с пересадкой
let tut = 0; const TF = 1, TT = 2, FCt = { f: "'Fira Sans Condensed'", w: 700 }; // откуда и куда
const handS = (x, y, k = 1, press = 1) => `<g transform="translate(${x} ${y})">${press ? `<g class="pulse">${Draw.E(0, -52, 46, 46, 'none', 7, 0, '#fff')}</g>` : ''}<g transform="rotate(-14) scale(${1.25 * k})"><path d="M-14 0V-52C-14 -72 14 -72 14 -52V-14C22 -24 38 -20 38 -6C48 -12 60 -4 58 10C68 8 74 16 72 30C70 66 54 88 18 88C-14 88 -28 70 -44 42L-58 18C-64 4 -48 -8 -36 4L-14 26Z" fill="#fff" stroke="${K}" stroke-width="5.5" stroke-linejoin="round"/><path d="M14 -14V18M38 -4V20M58 12V28" stroke="${K}" stroke-width="4" stroke-linecap="round"/></g></g>`;
function card(step, why, act, y, ok) { // карточка в центре стола: пояснение, жирное действие, точки шагов
  const W = even(tr(why), 22), A = even(tr(act), 13), w = 338, hw = W.length * 34, ha = A.length * 40, h = 46 + hw + ha + 48 + (ok ? 70 : 0), x = 450 - w / 2, Y = y - h / 2, q = Y + 46 + (ok ? 70 : 0), D = Draw;
  const big = z => A.map((s, i) => D.T(450, z + i * 40, s, 33, K)).join(''), sm = z => W.map((s, i) => D.T(450, z + i * 34, s, 29, '#24405e', FCt)).join('');
  return `<g class="in">` + D.R(x, Y + 9, w, h, 26, '#3a6cb0', 5) + D.R(x, Y, w, h, 26, '#fff', 5) + (ok ? D.E(450, Y + 52, 28, 28, '#8ec641', 4.5) + D.N(`M436 ${Y + 52}L446 ${Y + 63}L465 ${Y + 40}`, 8, '#fff') + big(q + 14) + sm(q + ha + 18) : sm(q) + big(q + hw + 12)) +
    [0, 1, 2].map(i => D.E(450 + (i - 1) * 28, Y + h - 24, i === step ? 8.5 : 6.5, i === step ? 8.5 : 6.5, i === step ? '#68a4f4' : '#d3dfee', i === step ? 3 : 0)).join('') + '</g>';
}
const seatBox = k => { const [x, y] = pos(k); return [x - 137, y - 168, 274, 364, 26]; };
const frameG = (k, e = '') => { const [x, y, w, h, r] = seatBox(k); return `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${r}" fill="none" stroke="#ffd257" stroke-width="9" ${e}/>`; };
function tutG() {
  if (!tut) return ''; if (tut === 2) return card(2, 'Одна пересадка за вечер, до первого блюда.', 'Получилось!', C[1] - 4, true);
  const a = pos(TF), b = pos(TT), s = [a[0] + 10, a[1] + 212], e = [b[0] + 172, b[1] - 12];
  const dim = `<path fill="#12303a" opacity=".62" fill-rule="evenodd" d="M-1200 -900H2100V2600H-1200Z${[TF, TT].map(k => { const [x, y, w, h, r] = seatBox(k); return `M${x + r} ${y}h${w - 2 * r}a${r} ${r} 0 0 1 ${r} ${r}v${h - 2 * r}a${r} ${r} 0 0 1 ${-r} ${r}h${-(w - 2 * r)}a${r} ${r} 0 0 1 ${-r} ${-r}v${-(h - 2 * r)}a${r} ${r} 0 0 1 ${r} ${-r}Z`; }).join('')}"/>`;
  return dim + frameG(TF) + frameG(TT, 'stroke-dasharray="26 22"') + [[K, 25], ['#ffd257', 13]].map(([c, w]) => `<path d="M${s}C${a[0] + 8} ${s[1] + 84} ${a[0] - 40} ${e[1] - 10} ${e}M${e[0] + 32} ${e[1] - 32}L${e[0] - 4} ${e[1]}L${e[0] + 36} ${e[1] + 28}" fill="none" stroke="${c}" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round"/>`).join('') +
    card(0, 'Пересаживай гостей, чтобы наелись все.', 'Перетащи гостя вниз', C[1] - 60) + handS(a[0] + 68, a[1] + 40, .7);
}
function nudge() { tone(170, .14, 'square', .05); const c = svg.querySelector('#tut .in'); if (c) { c.classList.remove('shk'); void c.getBoundingClientRect(); c.classList.add('shk'); } }
function endTut() { tut = 0; hint = ask(); render(); }
function introEnd(intro, t0) { Stats.ev('intro_close', { level: li + 1, intro, sec: Stats.sec(t0) }); if (go) go.t = go.last = Stats.now(); }
function skillCard() { // окно «Новое умение!»
  $('meet').classList.add('skill'); const me = ++meetRun, t0 = Stats.now(), D = Draw, X = [-214, -72, 70, 212], k = .74; show('meet');
  $('mrib').innerHTML = UI.ribbon(tr('Новое умение!')); $('mname').textContent = tr('Меняй гостей местами'); $('mnum').textContent = ''; $('mok').textContent = tr('Попробовать');
  const R3 = ['Зажми гостя и перетащи', 'Остальные подвинутся сами', 'Один раз, до первого блюда'];
  $('mrows').innerHTML = R3.map((s, i) => `<li class="ok${i ? '' : ' on'}"><svg viewBox="-22 -22 44 44" aria-hidden="true">${D.E(0, 0, 18, 18, '#8ec641', 3.5) + D.N('M-8 0L-2 7L9 -7', 5, '#fff')}</svg><span>${tr(s)}</span></li>`).join('');
  const hero = (x, y, z, t, m) => D.G(x, y, Art.guest(t, 0, m), z), ar = `M${X[1]} -100C${X[1] + 20} -176 ${X[3] - 70} -206 ${X[3] - 26} -146M${X[3] - 52} -160L${X[3] - 22} -140L${X[3] - 16} -174`;
  $('mscene').innerHTML = D.R(-340, -240, 680, 500, 0, '#8fdccd', 0) + `<g opacity=".5">${[0, 1, 2, 3, 4, 5, 6].map(i => { const a = Math.PI + i * Math.PI / 7 + .1, b = a + Math.PI / 14; return D.P(`M0 130L${900 * Math.cos(a)} ${130 + 900 * Math.sin(a)}L${900 * Math.cos(b)} ${130 + 900 * Math.sin(b)}Z`, '#b9efe3', 0); }).join('')}</g>` +
    hero(X[0], 18, k, 'S', 'no') + D.R(X[1] - 62, -80, 124, 172, 20, '#ffffff66', 5, '#fff', 'stroke-dasharray="15 12"') + hero(X[2], 18, k, 'G', 'yes') +
    `<path d="M-340 102H340V260H-340Z" fill="#f4c27e"/><path d="M-340 102H340" stroke="${K}" stroke-width="5"/><path d="M-340 113H340" stroke="#ffe0a8" stroke-width="7"/><path d="M-340 160H340M-300 186h90M120 188h120" stroke="#e0a25c" stroke-width="4" stroke-linecap="round"/>` + D.G(X[2], 156, Art.dish('cake', 4, 5), .74) +
    [[K, 20], ['#ffd257', 10]].map(([c, w]) => `<path d="${ar}" fill="none" stroke="${c}" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round"/>`).join('') + `<ellipse cx="${X[3]}" cy="128" rx="62" ry="9" fill="#7a4a1e" opacity=".35"/>` + hero(X[3], 2, k * 1.05, 'C', 'yes') + handS(X[3] + 34, 104, .6, 0);
  $('live').textContent = tr('Меняй гостей местами') + '. ' + R3.map(s => tr(s)).join('. ');
  Stats.ev('intro_show', { level: li + 1, intro: 'seats' });
  $('mok').onclick = () => { if (quiet() || me !== meetRun) return; introEnd('seats', t0); tone(660, .12); meetRun++; $('mscene').innerHTML = ''; show(null); };
  $('mok').focus({ preventScroll: true }); tone(523, .14); tone(784, .2, 'triangle', .12, .12);
}
function say(s) { hint = s; $('live').textContent = s; const h = $('hint'); if (h) { h.innerHTML = hintG(); fit(); } }

let begin = function (i, again) {
  base = null; li = i; run++; busy = false; fast = false; drag = null; stage.classList.remove('dragging'); st = Rules.start(LEVELS[i]); Rules.bring(st); autoSel(); prev = null; undone = hinted = dead = false; tip = null; fresh.clear();
  const seen = {}; variants = {}; LEVELS[i].seats.concat(LEVELS[i].wait || []).forEach(([t], n) => { variants[n] = seen[t] = (seen[t] ?? i - firstLv(t) - 1) + 1; }); // облики меняются от вечера к вечеру
  food = {}; LEVELS[i].dishes.forEach((n, k) => { food[k] = { k: LEVELS[i].foods ? LEVELS[i].foods[k] : Art.foods[(k + i) % Art.foods.length], n }; });
  tut = i === SKILL && (I18N.cfg.test && !again || !save.met.x) ? 1 : 0; hint = tr(LEVELS[i].hint); show(null); stage.classList.remove('busy'); render(); 
 
}
const quiet = () => performance.now() - shut < 380;
function show(id) { if (!id) { shut = performance.now(); turnRays(); } for (const k of ['home', 'win', 'lose', 'meet', 'rest']) $(k).classList.toggle('on', k === id); svg.toggleAttribute('inert', !!id); }
// Карта вечеров: дорожка сверху вниз, как в Дуолинго
const OFF = [0, -.72, -1, -.72, 0, .72, 1, .72, 0, -.72], STEP = 212; let spots = [];
function home(fresh, stay) {
  if (go) { if (!go.done && known()) spend(); goEnd('quit'); go = null; } if (outOf()) restStart();
  run++; busy = false; drag = null; stage.classList.remove('dragging'); const i = fresh === true ? li : -1; show('home'); drawMap(i); $('home').classList.toggle('fresh', i >= 0);
  const to = nextLv() < 0 ? (i < 0 ? 0 : i) : nextLv(); if (i >= 0) { scrollTo_(i, false); setTimeout(() => scrollTo_(to, !still), 450); } else scrollTo_(stay ? li : to, false);
}
const mapK = () => $('mapbox').clientWidth / 900;
function scrollTo_(i, smooth) { const b = $('mapbox'); b.scrollTo({ top: i ? spots[i][1] * mapK() - b.clientHeight * .5 : 0, behavior: smooth ? 'smooth' : 'instant' }); partBar(); }
function drawMap(fresh = -1) {
  const D = Draw, now = nextLv(); let y = 330, s = '', bg = '', line = ''; spots = []; const foods = [], ends = [];
  PARTS.forEach((p, k) => {
    const top = k ? y - 20 : -600;
    if (k) { y += 100; s += D.G(450, y, D.R(-250, -46, 500, 100, 28, p.col[1], 5) + D.R(-250, -54, 500, 100, 28, p.col[0], 5) + D.T(0, -10, tr('Часть {0}', k + 1), 34, '#fff', { sw: 7 }) + D.T(0, 28, tr(p.name), 32, '#fff', { f: "'Fira Sans Condensed'", w: 700, sw: 6 })); y += 236; }
    for (let j = 0; j < PN; j++) { const i = k * PN + j; if (i === now && j) y += 62; spots[i] = [450 + OFF[j] * 215, y]; y += STEP; }
    p.food.forEach(([f, all, left, j, x], n) => { const i = k * PN + j; foods.push([f, all, left, i, x, spots[i][1] + (n === 2 ? 30 : 0)]); });
    ends[k] = [450, y + 10]; y += 170; p.y = top; p.end = y - 20;
    bg += `<pattern id="pt${k}" width="96" height="96" patternUnits="userSpaceOnUse"><rect width="96" height="96" fill="${p.base}"/><path d="M0 24H96M24 0V96" stroke="${p.tint}" stroke-width="48" opacity=".13"/></pattern><rect x="0" y="${top}" width="900" height="${y - 20 - top}" fill="url(#pt${k})"/>`;
  });
  const H = y + 90; bg += `<rect x="0" y="${y - 20}" width="900" height="400" fill="url(#pt${PARTS.length - 1})"/>`;
  const seg = (a, b) => `M${a[0]} ${a[1]}C${a[0]} ${a[1] + (b[1] - a[1]) * .5} ${b[0]} ${b[1] - (b[1] - a[1]) * .5} ${b[0]} ${b[1]}`;
  spots.forEach((a, i) => { const last = i % PN === PN - 1, b = last ? ends[(i - PN + 1) / PN] : spots[i + 1], on = save.stars[i] > 0, c = PARTS[Math.floor(i / PN)].col[0], d = seg(a, b);
    line += on ? D.N(d, 26) + D.N(d, 16, c) : `<path d="${d}" fill="none" stroke="#b9a98a" stroke-width="13" stroke-linecap="round" stroke-dasharray="1 30"/>`; });
  // блюда по бокам: у пройденных вечеров не хватает кусков, у будущих блюдо целое и серое
  s += foods.map(([f, all, left, i, x, fy]) => `<g${save.stars[i] || i === now ? '' : ' class="far"'}>` + D.G(x, fy, '<ellipse cx="4" cy="34" rx="86" ry="24" fill="#24405e" opacity=".13"/>' + Art.dish(f, save.stars[i] ? left : all, all), 1.62) + '</g>').join('');
  s += ends.map((e, k) => D.G(e[0], e[1], UI.cup(passed(k)))).join('');
  s += spots.map(([x, sy], i) => {
    const n = save.stars[i], L = LEVELS[i], open = isOpen(i), st_ = n ? 'done' : i === now ? 'now' : open ? 'open' : 'lock', col = PARTS[Math.floor(i / PN)].col;
    const up = i === now ? `<g class="hop">${resting() ? D.G(0, -132, UI.clock(clockText())) : D.G(0, -132, UI.say(tr('Начать'), '#8ec641', '#fff'))}</g>` : '';
    return `<g class="btn nd" data-i="${i}" role="button" tabindex="0" aria-disabled="${!open}" transform="translate(${x} ${sy})" aria-label="${!open ? tr('Вечер {0}, закрыт', i + 1) : tr('Вечер {0}', i + 1) + (L.hard ? ', ' + tr('трудный') : '') + (n ? ', ' + tr('пройден') : '')}"><circle r="92" fill="transparent"/>${i === now ? '<circle class="pulse" cy="6" r="94" fill="none" stroke="#ffd257" stroke-width="11"/>' : ''}<g class="in${i === fresh ? ' pop' : ''}">${UI.node(st_, col, i + 1, n, L.hard)}</g>${L.hard && !n ? D.G(0, 98, UI.tag(tr('трудный'))) : ''}${up}</g>`;
  }).join('');
  const [w, ...b] = tr('Picky Guests').split(' '); // первое слово сверху, остальные под ним
  $('map').setAttribute('viewBox', `0 -330 900 ${H + 330}`); spots = spots.map(([x, sy]) => [x, sy + 330]); PARTS.forEach(p => { p.top = p.y + 330; });
  $('map').innerHTML = bg + D.G(450, -20, UI.logo(w, b.join(' ')), .92) + line + s + (now < 0 ? D.T(450, H - 60, tr('Все вечера пройдены!'), 46, '#24405e') : '') + '<g id="mfx" pointer-events="none"></g>';
  partBar();
}
function partBar() { // название части вверху
  $('tries').hidden = !save.used; $('tries').textContent = tr('Попыток: {0}', TRIES - (save.used || 0)); $('mfree').hidden = !resting();
  const b = $('mapbox'), k = mapK(), y = (b.scrollTop + b.clientHeight * .4) / k; let p = 0; PARTS.forEach((q, i) => { if (y > q.top) p = i; });
  $('pn').textContent = tr('Часть {0}', p + 1) + (I18N.cfg.test ? ' · ' + tr('тест') : ''); $('pt').textContent = tr(PARTS[p].name); $('part').style.setProperty('--c', PARTS[p].col[0]); $('part').style.setProperty('--s', PARTS[p].col[1]);
  const e = $('pt'); e.style.fontSize = ''; const w = e.scrollWidth, m = $('part').clientWidth - 28; if (w > m) e.style.fontSize = Math.floor(19 * m / w) + 'px'; // длинное название помещаем целиком
}
$('mapbox').addEventListener('scroll', partBar, { passive: true });
function openNode(e) {
  const x = e.target.closest('.nd'); if (!x) return; const i = +x.dataset.i; if (isOpen(i)) { if (!save.stars[i] && (resting() || outOf())) return restShow('map'); begin(i); goStart('map'); return meet(i); }
  tone(170, .14, 'square', .05); const n = x.querySelector('.in'); n.classList.remove('shk'); void n.getBoundingClientRect(); n.classList.add('shk');
  const t = tr('Сначала пройди вечер {0}', i), w = t.length * 19 + 60, cx = Math.max(w / 2 + 14, Math.min(886 - w / 2, spots[i][0]));
  $('mfx').innerHTML = Draw.G(cx, spots[i][1] - 330 - 120, `<g class="pop">${UI.say(t, '#fff', '#24405e', w)}</g>`); $('live').textContent = t; clearTimeout(openNode.t); openNode.t = setTimeout(() => { $('mfx').innerHTML = ''; }, 1700);
}
$('map').addEventListener('click', openNode); $('map').addEventListener('keydown', e => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); openNode(e); } });

const BIG = 1.5; // во сколько раз блюдо крупнее, пока едет между гостями
function glide(el, a, b, ms, sa = 1, sb = 1) {
  if (still) { el.setAttribute('transform', `translate(${b[0]} ${b[1]}) scale(${sb})`); return Promise.resolve(); }
  if (fast) ms *= .3;
  return new Promise(r => { const t0 = performance.now(); (function f(t) { const q = Math.min(1, Math.max(0, (t - t0) / ms)), e = q < .5 ? 2 * q * q : 1 - 2 * (1 - q) ** 2; el.setAttribute('transform', `translate(${a[0] + (b[0] - a[0]) * e} ${a[1] + (b[1] - a[1]) * e - Math.sin(q * Math.PI) * 16}) scale(${sa + (sb - sa) * e})`); q < 1 ? requestAnimationFrame(f) : r(); })(t0); });
}
function bubble(k, s, good) {
  const [x, y] = pos(k), w = good ? 100 : s.length * 15.5 + 52, bx = Math.max(w / 2 + 10, Math.min(890 - w / 2, x)), by = y - 142, dx = Math.max(46 - w / 2, Math.min(w / 2 - 46, x - bx));
  const g = document.createElementNS('http://www.w3.org/2000/svg', 'g'); g.setAttribute('pointer-events', 'none');
  g.innerHTML = Draw.G(bx, by, `<g class="pop">${UI.talk(s, w, good ? '#8ec641' : '#fff', dx)}</g>`);
  $('fx').append(g); setTimeout(() => g.remove(), fast ? 450 : 1050);
}
// Знакомство: перед первым вечером с новым гостем он сам показывает привычку. Сцены идут по кругу:
// f блюдо, n кусков всего, left осталось, take сколько возьмёт (0 — откажется), who что сделал сосед перед ним, row какую строку подсветить
const MEET = {
  G: { rows: [[1, 'Берёт всегда, по одному куску'], [1, 'Съест и последний']], sc: [{ f: 'pizza', n: 5, left: 5, take: 1, row: 0 }, { f: 'pie', n: 5, left: 1, take: 1, row: 1 }] },
  P: { rows: [[0, 'Пока кусков много, не берёт'], [1, 'Берёт последний кусок']], sc: [{ f: 'pizza', n: 5, left: 3, take: 0, why: 'notlast', row: 0 }, { f: 'pie', n: 5, left: 1, take: 1, row: 1 }] },
  S: { rows: [[1, 'Берёт один кусок'], [0, 'Последний не возьмёт']], sc: [{ f: 'cake', n: 5, left: 4, take: 1, row: 0 }, { f: 'cheese', n: 5, left: 1, take: 0, why: 'last', row: 1 }] },
  N: { rows: [[1, 'Берёт, если он первый'], [0, 'После других не берёт']], sc: [{ f: 'cheese', n: 4, left: 4, take: 1, row: 0 }, { f: 'pizza', n: 4, left: 4, who: 1, take: 0, why: 'notfirst', row: 1 }] },
  C: { rows: [[1, 'Сосед взял, и он возьмёт'], [0, 'Сосед не взял, и он не станет']], sc: [{ f: 'pie', n: 5, left: 5, who: 1, take: 1, row: 0 }, { f: 'melon', n: 5, left: 5, who: 0, take: 0, why: 'nobody', row: 1 }] },
  B: { rows: [[1, 'Берёт сразу два куска'], [1, 'Остался один? Возьмёт и его']], sc: [{ f: 'pizza', n: 5, left: 5, take: 2, row: 0 }, { f: 'cake', n: 5, left: 1, take: 1, row: 1 }] },
  D: { rows: [[1, 'Берёт один кусок'], [0, 'Следующий круг пропускает']], sc: [{ f: 'cheese', n: 5, left: 5, take: 1, row: 0 }, { f: 'cheese', n: 5, left: 4, take: 0, why: 'rest', row: 1 }, { f: 'cheese', n: 5, left: 4, take: 1, row: 0 }, { f: 'cheese', n: 5, left: 3, take: 0, why: 'rest', row: 1 }] },
  W: { rows: [[1, 'Берёт сладкое: пирог, торты, арбуз'], [0, 'Несладкое не берёт']], sc: [{ f: 'cake', n: 4, left: 4, take: 1, row: 0 }, { f: 'pizza', n: 4, left: 4, take: 0, why: 'notsweet', row: 1 }, { f: 'melon', n: 4, left: 4, take: 1, row: 0 }, { f: 'cheese', n: 4, left: 4, take: 0, why: 'notsweet', row: 1 }] }
};
const firstLv = t => LEVELS.findIndex(l => l.seats.concat(l.wait || []).some(x => x[0] === t));
let meetRun = 0;
function meet(i) { if (tut && i === SKILL) return skillCard(); // показать знакомство, если на этом вечере кто-то появляется впервые; в режиме теста показываем каждый раз
  const list = Object.keys(MEET).filter(t => firstLv(t) === i && (I18N.cfg.test || !save.met[t])); if (list.length) meetCard(list, 0);
}
function meetCard(list, k) { $('mok').textContent = tr('Понятно!'); $('meet').classList.remove('skill');
  const t = list[k], M = MEET[t], I = Art.INFO[t], me = ++meetRun, t0 = Stats.now(); show('meet'); Stats.ev('intro_show', { level: li + 1, intro: t });
  $('mrib').innerHTML = UI.ribbon(tr('Новый гость!'), 640, UI.C.green); $('mname').textContent = tr(I.name); $('mnum').textContent = list.length > 1 ? tr('{0} из {1}', k + 1, list.length) : '';
  $('mrows').innerHTML = M.rows.map(([ok, s], j) => `<li data-j="${j}" class="${ok ? 'ok' : 'no'}"><svg viewBox="-22 -22 44 44" aria-hidden="true">${ok ? Draw.E(0, 0, 18, 18, '#8ec641', 3.5) + Draw.N('M-8 0L-2 7L9 -7', 5, '#fff') : Draw.E(0, 0, 18, 18, '#ef6a5a', 3.5) + Draw.N('M-7 -7L7 7M7 -7L-7 7', 5, '#fff')}</svg><span>${tr(s)}</span></li>`).join('');
  $('live').textContent = tr(I.name) + '. ' + M.rows.map(r => tr(r[1])).join('. ');
  $('mok').onclick = () => { if (quiet()) return; introEnd(t, t0); save.met[t] = 1; keep(); tone(660, .12); if (k + 1 < list.length) { shut = performance.now(); return meetCard(list, k + 1); } meetRun++; $('mscene').innerHTML = ''; show(null); };
  $('mok').focus({ preventScroll: true }); tone(523, .14); tone(784, .2, 'triangle', .12, .12); fast = false; scene(t, M, me);
}
async function scene(t, M, me) {
  const pair = M.sc.some(s => s.who !== undefined), hx = pair ? 118 : 0, nx = -150, box = $('mscene'), live = () => me === meetRun, py = 150;
  const hero = (m, c = '') => `<g class="who"><g class="bob" style="--bt:3.1s;--bd:-1s;--lt:6.4s"><g class="act ${c}">${Art.guest(t, 0, m)}</g></g></g>`, nb = (m, c = '') => `<g class="who"><g class="bob" style="animation-delay:-1.2s;--bt:4.3s;--bd:-2s;--lt:8s;--ld:-3s"><g class="act ${c}">${Art.guest('G', 1, m)}</g></g></g>`;
  box.innerHTML = Draw.R(-340, 118, 680, 140, 0, '#e8604e', 0) + `<g transform="translate(${hx} 0)"><g id="mh" class="leap">${hero('idle')}</g></g>` + (pair ? `<g transform="translate(${nx} 26) scale(.82)"><g id="mn">${nb('idle')}</g></g>` : '') +
    `<path d="M-340 112H340V260H-340Z" fill="#fbeedd"/><path d="M-340 112H340" stroke="${K}" stroke-width="6"/><path d="M-340 138H340" stroke="#e8604e" stroke-width="13" opacity=".5"/><g id="mf"></g><g id="mb"></g>`;
  const say1 = (x, y, s, good) => { const w = good ? 100 : s.length * 15.5 + 52, bx = Math.max(-292 + w / 2, Math.min(292 - w / 2, x)); $('mb').innerHTML = Draw.G(bx, y, `<g class="pop">${UI.talk(s, w, good ? '#8ec641' : '#fff', Math.max(46 - w / 2, Math.min(w / 2 - 46, x - bx)))}</g>`); };
  const crumbs = x => { $('mb').insertAdjacentHTML('beforeend', [-34, -16, 6, 26, 40].map((d, i) => `<g transform="translate(${x + d} 66)"><circle class="crumb" style="animation-delay:${i * .04}s" r="${4 + i % 3}" fill="#d6924a" stroke="${K}" stroke-width="2.5"/></g>`).join('')); };
  const row = j => $('mrows').querySelectorAll('li').forEach((e, q) => e.classList.toggle('on', q === j));
  await wait(650); let first = true;
  while (live()) for (const s of M.sc) {
    let left = s.left; const f = $('mf'), plate = () => { f.innerHTML = `<g transform="scale(1.35)">${Art.dish(s.f, left, s.n)}</g>`; }; if (!live()) return; plate(); row(s.row);
    const react = async (id, x, y, draw, take, txt) => {
      $(id).innerHTML = draw(take ? 'yes' : 'no', take ? 'nod' : 'shk'); if (take) { left -= take; plate(); }
      say1(x, y, take ? '+' + take : txt, take > 0); if (take) crumbs(x); if (first) tone(take ? 560 : 170, .14, take ? 'triangle' : 'square', take ? .1 : .05);
      await wait(take ? 1250 : 1550); if (!live()) return; $('mb').innerHTML = ''; $(id).innerHTML = draw('idle');
    };
    if (s.who !== undefined) {
      if (!s.who) $('mn').innerHTML = nb('full');
      await glide(f, [nx, 330], [nx, py], 520); if (!live()) return; await wait(180); if (!live()) return;
      if (s.who) await react('mn', nx, -132, nb, 1); else { say1(nx, -132, tr('Я уже сыта'), false); await wait(1200); if (live()) $('mb').innerHTML = ''; }
      if (!live()) return; await glide(f, [nx, py], [hx, py], 480);
    } else await glide(f, [hx, 330], [hx, py], 520);
    if (!live()) return; await wait(220); if (!live()) return;
    await react('mh', hx, -166, hero, s.take, s.why && tr(WHY[s.why])); if (!live()) return;
    await glide(f, [hx, py], [430, py], 480); if (!live()) return; f.innerHTML = ''; if (s.who === 0) $('mn').innerHTML = nb('idle'); await wait(250); if (!live()) return;
    if (s === M.sc[M.sc.length - 1]) first = false;
  }
}
async function send(k) {
  if (busy) { fast = true; return; }
  if (st.over || !st.table.length) return;
  if (sel < 0) { // блюд внизу несколько, и ни одно не отмечено
    tone(170, .14, 'square', .05); const e = $('empty'); if (e) { e.classList.remove('shk'); void e.getBoundingClientRect(); e.classList.add('shk'); }
    return say(tr('Сначала выбери блюдо внизу, потом гостя.'));
  }
  busy = true; fast = false; const gt = st.seats[k].t; if (go && go.first === null) go.first = Stats.sec(go.t); const me = ++run, di = Math.max(0, st.table.findIndex(x => x.id === sel)), d = { ...st.table[di] }, n0 = d.n; stage.classList.add('busy');
  prev = snap(); tip = null;
  const src = svg.querySelector(`.dish[data-d="${d.id}"]`), from = [SLOT[di], SY]; src.remove(); svg.querySelector(`.tag[data-t="${d.id}"]`).remove(); svg.querySelectorAll('.pulse').forEach(x => x.remove()); $('fx').innerHTML = dishG(d, ...from, false, 'fly'); const fly = $('fx').firstChild;
  const res = Rules.send(st, di, k), F = food[d.id]; let at = from; const seatsBefore = {}; // анимация идёт по уже посчитанному ходу
  tone(330, .1);
  for (const s of res.steps) {
    const to = spot(s.seat); await glide(fly, at, to, at === from ? 380 : 230, at === from ? 1 : BIG, BIG); if (me !== run) return; at = to;
    const g = $('g' + s.seat), t = cur[s.seat], h = { ...t, h: s.h }; cur[s.seat] = h;
    g.querySelector('.who').innerHTML = guestIn(h, s.take ? 'yes' : h.h <= 0 ? 'full' : 'no');
    g.querySelector('.act').classList.add(s.take ? 'nod' : 'shk'); padOf(s.seat).innerHTML = cloud(h, s.seat);
    if (h.h <= 0) (g.querySelector('.pl') || $('p' + s.seat)).innerHTML = plaque(h);
    if (s.take) { fly.querySelector('.food').innerHTML = Art.dish(F.k, s.left, F.n); fly.querySelector('.cnt').textContent = s.left; bubble(s.seat, '+' + s.take, true); tone(480 + 70 * (n0 - s.left), .16); }
    else { bubble(s.seat, s.why === 'full' ? (FEM[t.t] ? tr('Я уже сыта') : tr('Я уже сыт')) : tr(WHY[s.why]), false); tone(170, .14, 'square', .05); }
    await wait(s.take ? 330 : 430); if (me !== run) return;
  }
  const left = res.steps.length ? res.steps[res.steps.length - 1].left : n0;
  if (left && !st.over) await glide(fly, at, [SLOT[st.table.findIndex(x => x.id === d.id)], SY], 380, BIG, 1); else await wait(250);
  await wait(st.over ? 550 : 150); if (me !== run) return;
  autoSel(); cur = st.seats.map(g => ({ ...g })); busy = false; stage.classList.remove('busy');
  if (st.over) goMove(gt, n0, res.taken);
  if (st.over === 'win') { render(); return won(); }
  if (st.over) { render(); goEnd('lose', { reason: st.over }); if (go) go.paid = spend(); return lost(st.over); }
  const full = st.table.length >= Rules.CAP && st.queue.length;
  check(); goMove(gt, n0, res.taken); res.swaps.forEach(q => fresh.add(st.seats[q].id)); const came = res.swaps.map(nameAt).join(', ');
  hint = dead ? deadMsg() : full ? tr('Внизу всё занято! Если за ход не доесть блюдо, новое некуда ставить.') : came ? tr('На место сытого садится {0}. {1}', came, ask()) : !res.taken ? (sel < 0 ? tr('Никто не взял. Выбери блюдо и начни с другого гостя.') : tr('Никто не взял. Начни с другого гостя.')) : left ? tr('Осталось: {0}. {1}', portions(left), ask()) : tr('Съели целиком! {0}', ask());
  $('live').textContent = hint; render(); fresh.clear(); if (dead) tone(196, .28, 'triangle', .1, .1); else if (res.taken && !left) { tone(660, .15); tone(880, .2, 'triangle', .12, .1); }
}
let cur = [];
const begin0 = begin; const start = (i, again) => { begin0(i, again); cur = st.seats.map(g => ({ ...g })); };
// Аналитика: go — текущая попытка на вечере, null, если вечер не идёт
let go = null;
function goStart(source) { go = { level: li + 1, attempt: Stats.next(li + 1), t: Stats.now(), last: Stats.now(), first: null, hints: 0, undos: 0, seats: 0, dead: null, done: false }; Stats.ev('level_start', { level: go.level, attempt: go.attempt, source, replay: save.stars[li] > 0, best_stars: save.stars[li] }); }
function goHelp(kind) { if (!go) return; go[kind + 's']++; Stats.ev('level_help', { level: go.level, attempt: go.attempt, move: st.moves + 1, kind }); }
function goEnd(result, more = {}) { if (!go || go.done) return; go.done = true; Stats.ev('level_end', { level: go.level, attempt: go.attempt, result, moves: st.moves, par: LEVELS[li].par, sec: Stats.sec(go.t), first_move_sec: go.first, hints: go.hints, undos: go.undos, seats: go.seats, dead_move: go.dead, hungry: st.seats.concat(st.wait.map(([t, h]) => ({ t, h }))).filter(g => g.h > 0).map(g => g.t), ...more }); }
function goMove(guest, portions, taken) { // после хода; начало первого хода считаем от закрытия знакомства
  if (!go) return; const ok = st.over ? st.over === 'win' : !dead; if (ok) go.dead = null; else if (go.dead === null) go.dead = st.moves;
  Stats.ev('level_move', { level: go.level, attempt: go.attempt, move: st.moves, guest, portions, taken, sec: Stats.sec(go.last), winnable: ok }); go.last = Stats.now();
}
const again = source => {
  const lost = go && !go.done && known() && spend(); goEnd('restart'); if (!save.stars[li] && (resting() || outOf())) return restShow('lose');
  begin(li, true); goStart(source); if (lost) { hint = triesLeft() + (save.used === TRIES - 1 ? '. ' + tr('Потом кухня отдохнёт') : '') + '.'; render(); }
};
// Попытки и пауза: два проигрыша на непройденном вечере, потом сразу таймер (решение автора). «Вернуть ход» попытку не возвращает. Победа и конец паузы возвращают обе. Длина паузы растёт: 2, 4, 6, потом всегда 8 минут
const TRIES = 2; let restT = 0, restAt = 0;
const outOf = () => Settings.pause && (save.used || 0) >= TRIES && !save.until, resting = () => save.until > 0;
function spend() { if (save.stars[li] || !Settings.pause || resting()) return false; save.used = Math.min(TRIES, (save.used || 0) + 1); save.plv = li; keep(); Settings.load(); return true; }
const triesLeft = () => { const n = TRIES - (save.used || 0); return tr(n === 1 ? 'Осталась {0}' : 'Осталось {0}', count(n, ['попытка', 'попытки', 'попыток'], ['try', 'tries'])); };
const restMs = () => { const m = save.until - Date.now(); if (m > save.len) { save.until = Date.now() + save.len; keep(); return save.len; } return Math.max(0, m); }; // часы на телефоне перевели назад: ждать дольше паузы не придётся
function clockParts() { const t = Math.ceil(restMs() / 1000), h = Math.floor(t / 3600), m = Math.floor(t / 60) % 60, s = String(t % 60).padStart(2, '0'); return save.len >= 36e5 ? [[String(h), 'ч'], [String(m).padStart(2, '0'), 'мин'], [s, 'сек']] : [[String(m), 'мин'], [s, 'сек']]; }
const clockText = () => clockParts().map(x => x[0]).join(':');
function restStart() { const n = save.rn || 0, m = Settings.minutes(n); save.rn = n + 1; save.len = m * 6e4; save.until = Date.now() + save.len; keep(); Stats.ev('pause_start', { level: (save.plv || 0) + 1, minutes: m, n: n + 1 }); restRun(); } // rn: сколько пауз уже было; каждая следующая длиннее, см. Settings
function restRun() { clearInterval(restT); restT = setInterval(restTick, 250); }
function restTick() {
  if (!resting()) return clearInterval(restT); if (document.hidden) return; if (!restMs()) return restEnd();
  const p = clockParts(); $('rtime').querySelectorAll('b').forEach((b, i) => { const c = p.map(x => x[0]).join('')[i]; if (b.textContent !== c) b.textContent = c; });
  const m = $('mclock'); if (m && m.textContent !== clockText()) m.textContent = clockText();
}
function restEnd() {
  const late = Math.max(0, Math.round((Date.now() - save.until) / 1000)); clearInterval(restT); Stats.ev('pause_end', { level: (save.plv || 0) + 1, how: 'timer', minutes: save.len / 6e4, late_sec: late, ...(({ screen }) => ({ screen }))(Stats.where()) });
  save.used = save.until = 0; keep(); const at = Stats.where().screen; if (at === 'home') { const y = $('mapbox').scrollTop; drawMap(); $('mapbox').scrollTop = y; }
  if ((at === 'home' || at === 'rest') && $('tour').hidden && $('ask').hidden && $('set').hidden) { restShow(at === 'home' ? 'map' : 'lose', true); tone(523, .15, 'triangle'); tone(784, .3, 'triangle', .12, .12); }
}
function restShow(source, open) { // open: пауза кончилась, можно за стол
  if (go) { goEnd('quit'); go = null; } if (!open && !resting()) restStart(); const D = Draw, lv = save.plv || 0;
  if (!open) Stats.ev('pause_show', { level: lv + 1, source, sec_left: Math.ceil(restMs() / 1000) }); restAt = Stats.now();
  $('rrib').innerHTML = UI.ribbon(tr(open ? 'Кухня снова открыта' : 'Кухня отдыхает'), 640, open ? UI.C.green : UI.C.red); $('rh').textContent = tr(open ? 'Кухня снова открыта' : 'Кухня отдыхает');
  $('rpic').innerHTML = `<svg class="crowd" viewBox="-330 -150 660 250" preserveAspectRatio="xMidYMax meet" aria-hidden="true">` + (open ? D.G(-218, 52, Art.dish('pizza', 6, 6), .92) + D.G(218, 48, Art.dish('berry', 6, 6), .92) + D.G(0, 0, Art.guest('G', 0, 'yes'))
    : `<g class="doze">${D.G(0, 0, Art.guest('G', 0, 'full'), 1, 4)}</g>` + D.G(-168, 58, UI.tea()) + [[88, -72, 34], [118, -100, 46], [162, -132, 62]].map(([x, y, z], i) => `<g class="zz" style="animation-delay:${i * .35}s">${D.T(x, y + 8, 'z', z, '#68a4f4', { sw: 7 })}</g>`).join('')) + '</svg>';
  $('rt').textContent = open ? count(TRIES, ['попытка', 'попытки', 'попыток'], ['try', 'tries']) : ''; $('rt').hidden = !open; $('rw').hidden = $('rtime').hidden = $('rwait').hidden = !!open; $('rgo').hidden = !open;
  if (!open) $('rtime').innerHTML = clockParts().map(([d, n]) => `<span><i>${[...d].map(c => `<b>${c}</b>`).join('')}</i><small>${tr(n)}</small></span>`).join('<em>:</em>');
  show('rest'); (open ? $('rgo') : $('rwait')).focus({ preventScroll: true }); if (!open) restRun(); $('live').textContent = open ? $('rh').textContent : tr('Попытки закончились. Новые будут через') + ' ' + clockText();
}
Stats.where = () => { const on = ['home', 'win', 'lose', 'meet', 'rest'].find(k => $(k).classList.contains('on')) || 'game'; return on === 'home' ? { screen: on } : { screen: on, level: li + 1 }; };
// гости в окне победы и поражения: не больше трёх разных
function crowd(list, mood) {
  const a = []; list.forEach(x => { if (a.length < 3 && !a.some(b => b.t === x.t)) a.push(x); });
  return `<svg class="crowd" viewBox="${-a.length * 130 - 30} -166 ${a.length * 260 + 60} 266" preserveAspectRatio="xMidYMax meet" aria-hidden="true">${a.map((x, i) => Draw.G((i - (a.length - 1) / 2) * 260, 0, Art.guest(x.t, x.v, mood))).join('')}</svg>`;
}
function won() {
  const m = st.moves, p = LEVELS[li].par, n0 = m <= p ? 3 : m <= p + 1 ? 2 : 1, capd = hinted && n0 === 3, n = capd ? 2 : n0, had = save.stars[li], real = inTurn(li); if (real) { save.stars[li] = Math.max(had, n); if (!had) save.used = 0; keep(); }
  const k = Math.floor(li / PN), end = real && !had && passed(k); $('wrib').innerHTML = UI.ribbon(tr('Все сыты!'), 640, UI.C.green);
  $('wcrowd').innerHTML = crowd(LEVELS[li].seats.map(([t], n) => ({ t, v: variants[n] })), 'yes');
  $('stars').innerHTML = `<svg viewBox="-200 -78 400 140" data-n="${n}" aria-hidden="true">${[0, 2, 1].map(i => Draw.G((i - 1) * 124, i === 1 ? -10 : 8, `<g class="pop" style="animation-delay:${i * .2 + .2}s">${UI.star(i < n, i === 1 ? 1.5 : 1.2)}</g>`)).join('')}</svg>`; goEnd('win', { stars: n }); $('stars').setAttribute('aria-label', tr('Звёзд: {0} из 3', n));
  const w = x => count(x, ['ход', 'хода', 'ходов'], ['move', 'moves']);
  $('fix').hidden = !end; $('fix').textContent = end ? tr('Часть {0} пройдена!', k + 1) : '';
  $('wtxt').textContent = capd ? tr('С советом дают не больше двух звёзд.') : n === 3 ? tr('{0}, быстрее нельзя!', w(m)) : tr('У тебя {0}. Три звезды дают за {1}.', w(m), p);
  if (!real) { $('fix').hidden = false; $('fix').textContent = tr('Тест: вечер не засчитан'); } $('win').dataset.fresh = had || !real ? '' : '1'; show('win'); $('next').focus({ preventScroll: true }); [523, 659, 784, 1047].forEach((f, i) => tone(f, .3, 'triangle', .12, i * .12));
}
function lost(w) {
  const h = st.seats.filter(g => g.h > 0).map(g => ({ t: g.t, v: variants[g.id] })), types = [...new Set(h.map(x => x.t))], nm = types.map(t => tr(Art.INFO[t].name)), list = nm.length > 1 ? nm.slice(0, -1).join(', ') + tr(' и ') + nm[nm.length - 1] : nm[0];
  $('lrib').innerHTML = UI.ribbon(w === 'space' ? tr('Некуда ставить!') : tr('Еда осталась')); $('lh').textContent = w === 'space' ? tr('Некуда ставить блюдо') : tr('Больше никто не берёт'); $('lcrowd').innerHTML = crowd(h, 'no');
  $('lt').textContent = w === 'space' ? tr('Внизу три недоеденных блюда, а с кухни уже несут следующее.') : (nm.length > 1 ? tr('{0} ушли голодными.', list) : h.length > 1 ? tr('Ушли голодными: {0}.', list + ' ×' + h.length) : tr(FEM[types[0]] ? '{0} ушла голодной.' : '{0} ушёл голодным.', list)) + ' ' + tr(HABIT[types.find(t => HABIT[t])] || 'Привычка не дала взять кусок.');
  if (swapLv()) $('lt').textContent += ' ' + tr('Подумай, кого пересадить до первого блюда.');
  $('back').hidden = !(prev && !undone); if (go && go.paid && outOf()) return restShow('lose'); // попыток нет: сразу таймер, без выбора
  $('ltry').hidden = !(go && go.paid); $('ltry').innerHTML = `<b>${triesLeft()}</b>${save.used === TRIES - 1 ? `<span>${tr('Потом кухня отдохнёт')}</span>` : ''}`; show('lose'); ($('back').hidden ? $('retry') : $('back')).focus({ preventScroll: true }); tone(220, .3); tone(165, .5, 'triangle', .12, .2);
}
// нажатие на карточку «Ждёт»: рядом с ней облачко, почему гость ещё не за столом; закрывается само или любым касанием
let tipT = 0;
function closeTip() { clearTimeout(tipT); const t = $('dtip'); if (t) t.remove(); }
function doorTip() {
  if (busy || !st.wait.length) return; const had = $('dtip'); closeTip(); if (had) return;
  const nm = st.wait.map(([t]) => tr(Art.INFO[t].name)), many = nm.length > 1, D = Draw, w = 424, x = 200, y = 190 - TOP;
  const a = many ? tr('{0} и {1} присоединятся, когда за столом кто-то наестся.', nm[0], nm[1]) : tr('{0} присоединится, когда кто-то за столом наестся.', nm[0]), b = many ? tr('Первым сядет {0}.', nm[0]) : tr('Правило: {0}.', tr(Art.INFO[st.wait[0][0]].short));
  const A = even(a, 27), B = even(b, 32), h = 34 + A.length * 35 + B.length * 31, F = { a: 'start', f: "'Fira Sans Condensed'", w: 700 };
  $('fx').insertAdjacentHTML('beforeend', `<g id="dtip"><g class="tipin" style="transform-origin:${x}px ${y + 44}px">` + D.R(x, y + 8, w, h, 24, '#3a6cb0', 5) + D.P(`M${x + 6} ${y + 28}L${x - 22} ${y + 46}L${x + 6} ${y + 64}Z`, '#fff', 5) + D.R(x, y, w, h, 24, '#fff', 5) + D.P(`M${x + 7} ${y + 31}L${x - 15} ${y + 46}L${x + 7} ${y + 61}Z`, '#fff', 0) +
    A.map((s, i) => D.T(x + 26, y + 44 + i * 35, s, 31, K, F)).join('') + B.map((s, i) => D.T(x + 26, y + 46 + A.length * 35 + i * 31, s, 27, '#4a6480', { ...F, w: 500 })).join('') + '</g></g>');
  $('dtip').querySelectorAll('text').forEach(t => { if (t.getComputedTextLength() > w - 48) { t.setAttribute('textLength', w - 48); t.setAttribute('lengthAdjust', 'spacingAndGlyphs'); } });
  $('live').textContent = a + ' ' + b; tone(560, .08); tipT = setTimeout(closeTip, 5000);
}
function act(e) {
  const x = e.target.closest && e.target.closest('.guest,.btn'); if (!x) { if (busy) fast = true; return; } if (tut && !/^b(home|set|redo)$/.test(x.id)) return tut === 2 ? endTut() : nudge();
  if (x.id === 'bhome') return home(false, true); if (x.id === 'bredo') return again('restart'); if (x.id === 'bundo') return undo(); if (x.id === 'bhint') return advise(); if (x.id === 'bswap') return busy ? 0 : noSwap(); if (x.id === 'kitchen') { if (!busy) say(st.queue.length ? tr('Эти блюда ещё готовятся. После каждого хода приносят одно.') : tr('Больше блюд не будет. Доедаем то, что осталось внизу.')); return; } if (x.id === 'door') return doorTip(); if (x.id === 'bset') return busy ? void (fast = true) : settings(true);
  if (x.classList.contains('guest')) return send(+x.dataset.k);
  if (x.classList.contains('dish') && !busy && !st.over) place(+x.dataset.d);
}
begin = start;
svg.addEventListener('click', e => { if (quiet()) return; if (dragged) dragged = false; else act(e); }); // dragged: касание уже обработано в pointerup
svg.addEventListener('keydown', e => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); act(e); } });
$('next').onclick = () => home($('win').dataset.fresh === '1', true); $('again').onclick = $('retry').onclick = () => again('retry'); $('tohome').onclick = () => home(false, true); $('back').onclick = undo;
$('rwait').onclick = () => { Stats.ev('pause_choice', { level: (save.plv || 0) + 1, choice: 'wait', sec: Stats.sec(restAt), sec_left: resting() ? Math.ceil(restMs() / 1000) : 0 }); home(false, true); };
$('rgo').onclick = () => { const i = save.stars[save.plv || 0] ? Math.max(0, nextLv()) : save.plv || 0; Stats.ev('pause_choice', { level: i + 1, choice: 'play', sec: Stats.sec(restAt) }); begin(i); goStart('pause'); meet(i); };
// Настройки: язык и звук. Открываются с дома и из вечера, выбор запоминается
let setFrom = null;
function settings(on) {
  if (on) setFrom = document.activeElement;
  $('set').hidden = !on; for (const e of stage.children) if (e.id !== 'set') e.toggleAttribute('inert', on || e === svg && $('home').classList.contains('on'));
  if (on) { marks(); $('setok').focus({ preventScroll: true }); } else { const b = $('home').classList.contains('on') ? $('hset') : $('bset'); if (b) b.focus({ preventScroll: true }); }
}
function pidText() { const b = $('pid'); b.hidden = !Stats.id; b.textContent = Stats.id ? tr('Номер игрока: {0}', Stats.id) : ''; } // по этому номеру игрок может попросить удалить свои записи
$('pid').onclick = async () => {
  const id = Stats.id; let ok = false; try { await navigator.clipboard.writeText(id); ok = true; } catch (e) { const t = document.createElement('textarea'); t.value = id; t.style.cssText = 'position:fixed;opacity:0'; $('set').append(t); t.select(); try { ok = document.execCommand('copy'); } catch (e) {} t.remove(); }
  if (ok) { $('pid').textContent = $('live').textContent = tr('Номер скопирован'); setTimeout(pidText, 1600); }
};
function marks() { pidText(); delete $('reset').dataset.sure; $('reset').textContent = tr('Начать всё сначала'); $('set').querySelectorAll('[data-lang]').forEach(b => b.setAttribute('aria-pressed', b.dataset.lang === I18N.cfg.lang)); $('set').querySelectorAll('[data-snd]').forEach(b => b.setAttribute('aria-pressed', (b.dataset.snd === '1') === snd)); $('set').querySelectorAll('[data-stat]').forEach(b => b.setAttribute('aria-pressed', (b.dataset.stat === '1') === (Stats.ok === true))); $('set').querySelectorAll('[data-test]').forEach(b => b.setAttribute('aria-pressed', (b.dataset.test === '1') === I18N.cfg.test)); }
$('set').onclick = e => {
  const b = e.target.closest('button'); if (e.target === $('set') || b && b.id === 'setok') return settings(false); if (!b) return;
  if (b.id === 'reset') { // первое нажатие спрашивает, второе стирает
    if (!b.dataset.sure) { b.dataset.sure = '1'; b.textContent = tr('Точно? Нажми ещё раз'); return; }
    Stats.ev('progress_reset', { levels_done: save.stars.filter(Boolean).length }); Stats.clear(); go = null;
    save = { stars: Array(N).fill(0), met: {} }; keep(); I18N.cfg.test = false; I18N.keep(); settings(false); start(0); home(); tone(300, .25, 'triangle'); tour(); return;
  }
  if (b.dataset.snd) { snd = I18N.cfg.sound = b.dataset.snd === '1'; tone(520, .12); }
  if (b.dataset.stat) Stats.set(b.dataset.stat === '1');
  if (b.dataset.test) { I18N.cfg.test = b.dataset.test === '1'; const y = $('mapbox').scrollTop; drawMap(); $('mapbox').scrollTop = y; partBar(); }
  if (b.dataset.lang && b.dataset.lang !== I18N.cfg.lang) {
    I18N.cfg.lang = b.dataset.lang; I18N.page();
    hint = st.moves ? ask() : tr(LEVELS[li].hint); render(); drawMap(); ribbons();
  }
  I18N.keep(); marks();
};
addEventListener('keydown', e => { if (e.key === 'Escape' && !$('set').hidden) settings(false); });
$('hset').onclick = () => settings(true);
function ribbons() { $('srib').innerHTML = UI.ribbon(tr('Настройки'), 640, UI.C.blue); $('arib').innerHTML = UI.ribbon(tr('По рукам?'), 640, UI.C.green); }
// При первом запуске спрашиваем, можно ли собирать статистику. Пока игрок не ответил, ничего не записываем
function tour() { // три слайда один раз, потом вопрос про статистику, если на него ещё не ответили
  const t0 = Stats.now(); for (const e of stage.children) if (e.id !== 'tour' && e.id !== 'live') e.toggleAttribute('inert', true); Stats.ev('intro_show', { intro: 'tour' });
  Tour.open((skip, slide) => { save.met.tour = 1; keep(); Stats.ev('intro_close', { intro: 'tour', sec: Stats.sec(t0), skip, slide }); for (const e of stage.children) e.toggleAttribute('inert', e === svg); tone(660, .12); if (Stats.ok === null) askStats(); else $('hset').focus({ preventScroll: true }); });
}
$('tnext').onclick = () => { tone(520, .1); Tour.next(); }; $('tskip').onclick = () => Tour.skip();
function askStats() {
  $('ascene').innerHTML = Shake(); $('ask').hidden = false; for (const e of stage.children) if (e.id !== 'ask') e.toggleAttribute('inert', true); $('askp').focus({ preventScroll: true });
  const done = on => { Stats.set(on); tone(on ? 660 : 420, .12); if (on) tone(880, .2, 'triangle', .12, .1); $('ask').hidden = true; $('ascene').innerHTML = ''; for (const e of stage.children) e.toggleAttribute('inert', e === svg); $('hset').focus({ preventScroll: true }); };
  $('ayes').onclick = () => done(true); $('ano').onclick = () => done(false);
}
$('gear').innerHTML = UI.gear(); $('conf').innerHTML = UI.confetti(); ribbons(); addEventListener('resize', () => { if ($('home').classList.contains('on')) partBar(); });
layout(); addEventListener('resize', () => { const t = TOP; layout(); if (t !== TOP && !busy && !drag) render(); });
I18N.page(); start(0); home(); Stats.begin(); if (!save.met.tour && !save.stars.some(Boolean)) tour(); else if (Stats.ok === null) askStats(); Settings.load(); if (resting()) { restRun(); restTick(); } if (document.fonts) document.fonts.ready.then(() => { if (!busy) render(); });
}
