// Онбординг первого запуска: три слайда из чата «Дизайн». Картинка собирается один раз, дальше двигаются только отдельные части
(function (root) {
  const { K, W, P, E, N, G, R, T } = Draw, $ = i => document.getElementById(i);
  const cl = x => Math.max(0, Math.min(1, x)), ease = x => { x = cl(x); return x * x * (3 - 2 * x); }, seg = (t, a, b) => cl((t - a) / (b - a)), bump = x => Math.sin(Math.PI * cl(x)), back = x => { x = cl(x); return 1 + 2.7 * (x - 1) ** 3 + 1.7 * (x - 1) ** 2; };
  const PAL = [['#4fc0b4', '#7fd8c9'], ['#68a4f4', '#8bbcfa'], ['#ffc94d', '#ffdc82']], SEC = [5.5, 6.5, 6.5], STILL = [.82, .47, .38];
  const TX = [['Накорми гостей!', 'Все пришли голодные.', 'Сделай так, чтобы наелся каждый.'], ['Передай дальше!', 'Выбери, кто возьмёт первым,', 'и блюдо пойдёт по кругу.'], ['Учти привычки!', 'Каждый гость ест по-своему.', 'Привычка написана на табличке.']];
  const still = matchMedia('(prefers-reduced-motion:reduce)').matches, table = (x, y, r) => G(x, y, Scene.table(0, 0, 400), r / 400), STAR = c => P('M0 -26Q4 -4 26 0Q4 4 0 26Q-4 4 -26 0Q-4 -4 0 -26Z', c, 4), GOLD = '#ffd257';
  let n = 0, raf = 0, t0 = 0, H = 0, cy = 0, seen = {}, done = null;
  // части: mv двигает, put перерисовывает содержимое, только если оно изменилось
  const mv = (id, x, y, k = 1, r = 0) => { const s = k < .02 ? 'none' : `translate(${x.toFixed(1)} ${y.toFixed(1)}) rotate(${r}) scale(${k.toFixed(3)})`; if (seen[id] === s) return; seen[id] = s; const e = $('t-' + id); if (s === 'none') e.style.display = 'none'; else { e.style.display = ''; e.setAttribute('transform', s); } };
  const put = (id, key, f) => { const q = id + '#'; if (seen[q] === key) return; seen[q] = key; $('t-' + id).innerHTML = f(); };
  const part = (id, s = '') => `<g id="t-${id}">${s}</g>`, face = (id, t, v, m) => put(id, m, () => People.guest(t, v, m));
  const joy = (t, m) => t > .97 ? 'idle' : t > .74 && t < .95 ? 'yes' : m, eat = (t, a) => t < a ? 'idle' : t < a + .085 ? 'yes' : 'full', hop = (t, a) => 26 * bump(seg(t, a, a + .07));
  const CR = [[-60, -60], [0, -88], [62, -54], [-92, -10], [90, -8]], crumbs = () => CR.map((_, i) => part('c' + i, STAR(i % 2 ? GOLD : W))).join('');
  function fly(t, list) { const h = list.find(([a]) => t > a && t < a + .1); CR.forEach(([dx, dy], i) => { if (!h) return mv('c' + i, 0, 0, 0); const q = seg(t, h[0], h[0] + .1); mv('c' + i, h[1] + dx * (.4 + q), h[2] + dy * (.4 + q), (1 - q) * .75); }); }
  const party = k => Array.from({ length: k }, (_, i) => part('s' + i, STAR(i % 2 ? W : GOLD))).join('');

  const E1 = [['N', 0, 268, -215, 1.4, .1], ['P', 0, 640, -215, 1.4, .6], ['B', 0, 158, 30, 1.6, .2], ['W', 0, 722, 30, 1.5, .48], ['G', 0, 450, -45, 1.72, .35]];
  const E2 = [['G', 1, 450, -470], ['W', 1, 762, 10], ['S', 0, 450, 470], ['C', 0, 118, 10]], ST = [.24, .4, .56, .72];
  const at = a => { const c = Math.cos(a), s = Math.sin(a); return [450 + (c > 0 ? 86 : 98) * c * (s > 0 ? Math.abs(c) ** 1.7 : 1), cy + 15 + s * (s > 0 ? 212 : 240)]; }, near = i => at((-90 + i * 90) * Math.PI / 180);
  const name = t => { const s = tr(Art.INFO[t].name), w = s.length * 17 + 50; return R(-w / 2 + 2, -20, w - 4, 50, 16, K, 0, K, 'opacity=".16"') + R(-w / 2, -24, w, 48, 16, W, 4) + T(0, 9, s, 26, K); };
  const tag = t => UI.plaque(tr(Art.INFO[t].name), tr(Art.INFO[t].short));
  const HAND = P('M-14 88C-40 62 -58 48 -48 34C-40 24 -26 32 -14 42V-26C-14 -46 16 -46 16 -26V18C18 6 42 6 42 22C46 12 66 14 66 30C70 24 86 28 86 42V74C86 112 66 134 34 134C10 134 0 110 -14 88Z', W, 6) + N('M16 18V46M42 24V48M66 32V50', 5);
  const S = [
    { off: 90, need: 1244, // пять голодных гостей делят один торт
      build: () => E1.map((g, i) => part('g' + i)).join('') + table(450, cy + 790, 660) + part('d') + crumbs() + party(5),
      frame(t) {
        const eats = [.1, .2, .26, .35, .48, .6], left = 6 - eats.filter(a => t > a).length;
        E1.forEach(([g, v, x, y, k, a], i) => { face('g' + i, g, v, joy(t, eat(t, a))); mv('g' + i, x, cy + y - hop(t, a) - (g === 'B' ? 26 * bump(seg(t, .26, .33)) : 0) - (t > .72 && t < .95 ? 20 * bump(((t - .72) * 8 + x / 300) % 1) : 0), k); });
        put('d', left, () => Art.dish('berry', left, 6)); mv('d', 450, cy + 262 - (1 - back(seg(t, 0, .06))) * 50, 2.15);
        fly(t, eats.map((a, i) => [a, 450 + [-60, -90, 0, 60, 90, -60][i], cy + 215]));
        [[90, -250], [455, -345], [820, -235], [150, -400], [780, -400]].forEach(([x, y], i) => mv('s' + i, x, cy + y, 1.2 * back(seg(t, .7 + i * .02, .77 + i * .02)) * (1 - seg(t, .93, .98))));
      } },
    { off: 10, need: 1345, // палец выбирает Бабушку, пирог едет по часовой стрелке
      build: () => part('g0') + table(450, cy + 15, 372) + [45, 135, 225, 315].map(d => { const a = (d - 90) * Math.PI / 180; return G(450 + 292 * Math.cos(a), cy + 15 + 292 * Math.sin(a), N('M-14 -16L6 0L-14 16', 9, '#fff3d2', .85), 1, d); }).join('') + G(450, cy - 352, name('G')) + part('g1') + part('g3') + G(766, cy + 140, name('W')) + G(128, cy + 140, name('C')) + part('d') + part('g2') + G(450, cy + 600, name('S')) + crumbs() + part('h', HAND),
      frame(t) {
        let p = [450, cy + 15]; if (t > .17) { const e = ease(seg(t, .17, .23)), q = near(0); p = [450 + (q[0] - 450) * e, cy + 15 + (q[1] - cy - 15) * e]; }
        for (let i = 0; i < 3; i++) if (t > ST[i] + .07) p = at((-90 + (i + ease(seg(t, ST[i] + .07, ST[i + 1] - .01))) * 90) * Math.PI / 180);
        const left = 4 - ST.filter(a => t >= a).length; put('d', left, () => Art.dish('pie', left, 4)); mv('d', p[0], p[1], 1.68);
        E2.forEach(([g, v, x, y], i) => { face('g' + i, g, v, joy(t, eat(t, ST[i]))); mv('g' + i, x, cy + y - hop(t, ST[i]), 1.1); }); fly(t, ST.map((a, i) => [a, ...near(i)]));
        const h = ease(seg(t, .02, .1)), o = t < .02 ? 0 : t > .17 ? 1 - seg(t, .17, .21) : seg(t, .02, .05); mv('h', 590 - 60 * h, cy - 210 - 150 * h, o * 1.12 * (1 - .12 * bump(seg(t, .09, .14))), -14);
      } },
    { off: 60, need: 1244, // Бабушка берёт сразу, Дедушка ждёт последний кусок
      build: () => part('g0') + part('g1') + table(450, cy + 830, 660) + G(235, cy + 140, tag('G'), 1.42) + G(665, cy + 140, tag('P'), 1.42) + part('d') + crumbs() + (s => part('b', G(0, -50, UI.talk(s, s.length * 17 + 44, W, 0))))(tr('Жду последний!')) + party(3),
      frame(t) {
        const a1 = .13, no = .32, a2 = .55, a3 = .75, dx = q => 255 + 390 * q, left = 3 - (t > a1) - (t > a2) - (t > a3);
        face('g0', 'G', 0, t < a1 ? 'idle' : t < a1 + .09 ? 'yes' : t < a2 - .05 ? 'idle' : t < a2 + .09 ? 'yes' : 'full'); mv('g0', 235, cy - 40 - hop(t, a1) - hop(t, a2), 1.95);
        face('g1', 'P', 0, t < no - .02 ? 'idle' : t < no + .13 ? 'no' : t < a3 - .03 ? 'idle' : t < a3 + .14 ? 'yes' : 'full'); mv('g1', 665 + (t > no && t < no + .08 ? 12 * Math.sin(seg(t, no, no + .08) * Math.PI * 4) : 0), cy - 40 - hop(t, a3), 1.95);
        put('d', left, () => Art.dish('pizza', left, 3)); mv('d', dx(ease(seg(t, .2, .29)) - ease(seg(t, .43, .52)) + ease(seg(t, .62, .71))), cy + 400, 1.6);
        fly(t, [[a1, dx(0), cy + 345], [a2, dx(0), cy + 345], [a3, dx(1), cy + 345]]); mv('b', 600, cy - 268, 1.45 * back(seg(t, no, no + .05)) * (1 - seg(t, no + .13, no + .16)));
        [[560, -270], [800, -250], [690, -310]].forEach(([x, y], i) => mv('s' + i, x, cy + y, 1.15 * back(seg(t, a3 + .03 + i * .02, a3 + .09 + i * .02)) * (1 - seg(t, .94, .98))));
      } }];

  function draw(keepTime) { // собрать слайд под размер экрана
    const box = $('tour'), w = box.clientWidth, s = S[n]; H = box.clientHeight / w * 900; const free = H - $('tcard').offsetHeight / w * 900 - 34, z = Math.min(1, free / (s.need + 34)); cy = free / 2 + s.off - (z < 1 ? 10 : 0); seen = {};
    const [bg, rc] = PAL[n], rays = Array.from({ length: 16 }, (_, i) => { const a = i * Math.PI / 8 + .1, b = a + Math.PI / 16; return `<path d="M450 ${cy}L${450 + 2200 * Math.cos(a)} ${cy + 2200 * Math.sin(a)}L${450 + 2200 * Math.cos(b)} ${cy + 2200 * Math.sin(b)}Z" fill="${rc}"/>`; }).join('');
    box.style.background = bg; $('tpic').setAttribute('viewBox', `0 0 900 ${H}`); $('tpic').innerHTML = rays + `<g transform="translate(450 ${cy}) scale(${z}) translate(-450 ${-cy})">${s.build()}</g>`;
    if (!keepTime) t0 = performance.now(); s.frame(still ? STILL[n] : 0);
  }
  function loop(now) { raf = requestAnimationFrame(loop); if (!document.hidden) S[n].frame(((now - t0) / 1000 / SEC[n] % 1 + 1) % 1); }
  function text() {
    const u = $('tour').clientWidth / 900; $('tour').style.setProperty('--u', u + 'px'); $('th').textContent = tr(TX[n][0]); $('tp').innerHTML = tr(TX[n][1]) + '<br>' + tr(TX[n][2]);
    $('tdots').innerHTML = [0, 1, 2].map(i => `<i${i === n ? ' class="on"' : ''}></i>`).join(''); $('tnext').textContent = tr(n === 2 ? 'Играть!' : 'Дальше'); $('tskip').textContent = tr('Пропустить'); $('tskip').style.visibility = n === 2 ? 'hidden' : '';
  }
  function go(i) { n = i; text(); draw(); $('live').textContent = TX[n].map(s => tr(s)).join(' '); }
  function end(skip) { cancelAnimationFrame(raf); raf = 0; removeEventListener('resize', size); $('tour').hidden = true; $('tpic').innerHTML = ''; const f = done; done = null; if (f) f(skip, n + 1); }
  const size = () => { text(); draw(true); };
  root.Tour = {
    open(f) { done = f; $('tour').hidden = false; go(0); if (!still) { cancelAnimationFrame(raf); raf = requestAnimationFrame(loop); } addEventListener('resize', size); $('tcard').focus({ preventScroll: true }); if (document.fonts) document.fonts.ready.then(() => { if (done) size(); }); },
    next(on) { n < 2 ? go(n + 1) : end(false); }, skip: () => end(true), back() { if (!n) return false; go(n - 1); return true; }
  };
})(window);
