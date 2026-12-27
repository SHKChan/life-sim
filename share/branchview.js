/* 岔路的画面：左栏“另一个你”、墓志页的两种人生对照、人生树、回到岔口的列表。
 * 规则在 share/branch.js。用词全部由游戏给：JY.GAME.branch.words（见各游戏 data/fork.js），近况怎么写成一行：JY.GAME.branch.line(state)。 */
(function () {
  'use strict';
  const JY = window.JY, E = JY.engine, B = JY.branch;
  const conf = () => JY.GAME.branch, word = () => conf().words;
  const put = (s, v) => String(s).replace(/\{(\w+)\}/g, (m, k) => (v[k] == null ? m : v[k]));
  // 选项文字当引文用：去掉括号里的价钱和说明
  const bare = (s) => String(s || '').replace(/（[^）]*）|\([^)]*\)/g, '').replace(/“/g, '‘').replace(/”/g, '’').replace(/[。.]$/, '').trim();

  const mirrorCard = (c, u) => {
    const L = E.get().L, m = L && B.mirror();
    if (!m) return '';
    const w = word(), { esc, card } = u, age = L.year - c.born, now = B.mirrorAt(m, age);
    if (!now.state) return '';
    return card(w.other, put(w.age, { n: now.dead ? m.to : age }),
      '<div class="mirror' + (now.dead ? ' gone' : '') + '"><canvas class="px" data-portrait="' + esc(c.id) + '" data-age="' + Math.min(age, m.to) + '"></canvas><div>'
      + '<p class="mirror-w">' + esc(put(w.chose, { a: m.age, c: bare(m.c), o: bare(m.o) })) + '</p>'
      + '<p class="mirror-s">' + esc(now.dead ? put(w.gone, { n: m.to }) : conf().line(now.state)) + '</p></div></div>', 'mirror-card');
  };

  // 手机上场景图下面的一条细栏：一行看到另一个你此刻在哪儿，点开看是从哪天分开的
  const mirrorBar = (c, u, open) => {
    const L = E.get().L, m = L && B.mirror();
    if (!m) return '';
    const w = word(), { esc } = u, age = L.year - c.born, now = B.mirrorAt(m, age);
    if (!now.state) return '';
    const st = now.dead ? put(w.gone, { n: m.to }) : conf().line(now.state);
    return '<button type="button" class="card mirror-bar' + (now.dead ? ' gone' : '') + (open ? ' open' : '') + '" id="mirror-bar" data-act="mirror-open" aria-expanded="' + !!open + '"><canvas class="px" data-portrait="' + esc(c.id) + '" data-age="' + Math.min(age, m.to) + '"></canvas>'
      + '<span class="mb-t"><b>' + esc(w.other) + '</b><span>' + esc(st) + '</span>' + (open ? '<small>' + esc(put(w.chose, { a: m.age, c: bare(m.c), o: bare(m.o) })) + '</small>' : '') + '</span><i aria-hidden="true">' + (open ? '▴' : '▾') + '</i></button>';
  };

  // 分岔画面：权重 3、或者没走的那条路从这里开始的一定放；权重 2 的隔八年以上才放，免得放多了没感觉
  const worth = (f, lastAge) => !!f && !!f.o && (f.starts || f.w >= 3 || (f.w >= 2 && (lastAge == null || f.age - lastAge >= 8)));
  const split = (f, cid, esc) => {
    const w = word(), one = (cls, t) => '<div class="sp-side ' + cls + '"><canvas class="px" data-portrait="' + esc(cid) + '" data-age="' + f.age + '"></canvas><p>' + esc(bare(t)) + '</p></div>';
    return '<div class="sp-in"><p class="sp-age">' + esc(put(w.age, { n: f.age })) + ' · ' + esc(f.t) + '</p><div class="sp-sides">' + one('sp-me', f.c) + one('sp-other', f.o) + '</div>'
      + '<svg viewBox="0 0 320 120" aria-hidden="true"><path class="sp-p me" pathLength="1" d="M160 118 L160 84 C160 44 80 52 80 4"/><path class="sp-p other" pathLength="1" d="M160 84 C160 44 240 52 240 4"/><circle cx="160" cy="84" r="5"/></svg>'
      + '<p class="sp-line">' + esc(f.starts ? w.split : w.splitMore) + '</p></div>';
  };

  // 人生树：横轴是年纪。每走完一支画一条，没走的那条路画虚线
  const treeSvg = (l, runs, esc) => {
    const W = 640, top = 34, gap = 46, x = (a) => 24 + (W - 48) * Math.min(a, 110) / 110;
    const rows = runs.map((r, i) => Object.assign({ y: top + i * gap, me: i === runs.length - 1 }, r));
    const H = top + (runs.length + (l.mirror ? 1 : 0)) * gap;
    let h = '<svg class="life-tree" viewBox="0 0 ' + W + ' ' + H + '" role="img" aria-label="' + esc(word().tree) + '">';
    [0, 20, 40, 60, 80, 100].forEach((a) => { h += '<line class="ax" x1="' + x(a) + '" x2="' + x(a) + '" y1="14" y2="' + (H - 8) + '"/><text class="ax-t" x="' + x(a) + '" y="10" text-anchor="middle">' + a + '</text>'; });
    const curve = (a, y0, y1, to) => { const x0 = x(a), k = Math.min(26, Math.max(6, x(to) - x0)); return 'M' + x0 + ' ' + y0 + ' C' + (x0 + k * 0.6) + ' ' + y0 + ' ' + (x0 + k * 0.4) + ' ' + y1 + ' ' + (x0 + k) + ' ' + y1 + ' L' + Math.max(x(to), x0 + k) + ' ' + y1; };
    const cut = (t) => { const n = /[\u4e00-\u9fff]/.test(t) ? 22 : 46; return t.length > n ? t.slice(0, n - 1).trim() + '…' : t; }; // 标题太长时，树上只写前半句
    const label = (to, y, t, cls) => { const mid = x(to) > W * 0.55; return '<text class="' + cls + '" x="' + (mid ? x(to) : x(to) + 8) + '" y="' + (y - 9) + '" text-anchor="' + (mid ? 'end' : 'start') + '">' + esc(t) + '</text>'; };
    rows.forEach((r) => {
      const from = r.on >= 0 && rows[r.on];
      h += '<path class="run' + (r.me ? ' me' : '') + '" d="' + (from ? curve(r.from, from.y, r.y, r.to) : 'M' + x(0) + ' ' + r.y + ' L' + x(r.to) + ' ' + r.y) + '"/>';
      (r.marks || []).filter((a) => a >= r.from).forEach((a) => { h += '<circle class="knot' + (r.me ? ' me' : '') + '" cx="' + x(a) + '" cy="' + r.y + '" r="2.6"/>'; });
      h += '<circle class="tip' + (r.me ? ' me' : '') + '" cx="' + x(r.to) + '" cy="' + r.y + '" r="5"/>' + label(r.to, r.y, cut(r.end) + ' · ' + r.to, 'tip-t' + (r.me ? ' me' : ''));
    });
    if (l.mirror) {
      const b = rows[rows.length - 1], y = top + runs.length * gap;
      h += '<path class="ghost" d="' + curve(l.mirror.age, b.y, y, l.mirror.to) + '"/><circle class="ghost-tip" cx="' + x(l.mirror.to) + '" cy="' + y + '" r="5"/>' + label(l.mirror.to, y, cut(l.mirror.end) + ' · ' + l.mirror.to, 'ghost-t');
    }
    return h + '</svg>';
  };

  // title：这一支的结局；extra：游戏自己加在对照下面的一段 HTML
  const forkCard = (l, u, title, extra) => {
    const w = word(), { esc, card } = u, list = B.forks(l).slice().sort((a, b) => a.age - b.age), runs = B.runs(l);
    let h = '';
    if (l.mirror) {
      const a = l.to - l.born, d = a - l.mirror.to;
      const side = (cls, age, t, c) => '<div class="' + cls + '"><canvas class="px" data-portrait="' + esc(l.id) + '" data-age="' + age + '"></canvas><b>' + esc(t) + '</b><span>' + esc(put(w.lived, { a: l.mirror.age, c: bare(c), n: age })) + '</span></div>';
      h += '<div class="two-lives">' + side('me-side', a, title || '', l.mirror.c) + side('ghost-side', l.mirror.to, l.mirror.end, l.mirror.o) + '</div>'
        + '<p class="note">' + esc(d > 2 ? put(w.more, { n: d }) : d < -2 ? put(w.less, { n: -d }) : w.same) + '</p>' + (extra || '');
    }
    if (runs.length) h += '<div class="tree-wrap">' + treeSvg(l, runs, esc) + '</div>';
    if (list.length) {
      const row = (f) => '<button type="button" class="fork" id="fk-' + esc(f.id) + '" data-act="fork-back" data-id="' + esc(f.id) + '"><span class="fork-a">' + esc(put(w.age, { n: f.age })) + '</span><span class="fork-b"><b>' + esc(f.t) + '</b><small>' + esc(put(w.picked, { c: bare(f.c), o: f.alts.map(bare).join(/^zh/.test(JY.LANG || 'zh') ? '”“' : '”, “') })) + '</small></span><span class="fork-go">' + esc(w.back) + ' ›</span></button>';
      // 先摆最要紧的六个，其余收起来
      const main = list.slice().sort((a, b) => b.w - a.w || a.age - b.age).slice(0, 6), rest = list.filter((f) => !main.includes(f));
      h += '<p class="fork-lead">' + esc(w.lead) + '</p><div class="fork-list">' + list.filter((f) => main.includes(f)).map(row).join('') + '</div>'
        + (rest.length ? '<details class="fork-more"><summary>' + esc(put(w.rest, { n: rest.length })) + '</summary>' + rest.map(row).join('') + '</details>' : '');
    }
    return h ? card(l.mirror ? w.title : w.titleBack, runs.length > 1 ? put(w.runs, { n: runs.length }) : '', h, 'fork-card') : '';
  };
  JY.branchView = { mirrorBar, worth, split, mirrorCard, forkCard, bare, put };
})();
