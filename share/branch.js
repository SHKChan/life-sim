/* 岔路：重大抉择时存下整份状态，供两件事使用
 *   1. 没走的那条路（JY.branch.mirror）：把另一个选项静默推演到命终，得到真实的一生，不是编出来的几句话
 *   2. 回到那一天（JY.branch.rewind）：命终后从某个岔口重活，同一个人长出一棵人生树（JY.branch.tree）
 * 游戏在 JY.GAME.branch 里配置才生效，没配置的游戏行为不变：
 *   weight(node, g)      这个抉择算不算岔口：0 不记；1 记进树；2 以上还可以当“没走的那条路”的起点，数大的替换数小的
 *   state(g, L)          推演时每年取一次的近况（只含数据的小对象），变了才记
 *   ending(g, L)         命终时的一句话结局（字符串）
 *   world(g, W)          可选：命终那一刻世界的样子（只含数据），在 mirror().world，给游戏对比两个世界
 *   onRewind(g, L, fork) 可选：回到岔口、恢复状态之后调用
 *   mark(pick)           可选：人生树上哪些抉择点一个结，默认 major 的
 *   words、line          画面用词，见 share/branchview.js
 *   max                  可选：一世最多留几个岔口，默认 12
 * 这里只有规则，不写任何游戏的文案。存在 localStorage 的 <游戏id>.forks.v1，丢了也不影响主存档。
 */
(function () {
  'use strict';
  const JY = window.JY, E = JY.engine, G = JY.G;
  const conf = () => (JY.GAME && JY.GAME.branch) || null;
  const KEY = () => JY.GAME.id + '.forks.v1';
  const clone = (x) => JSON.parse(JSON.stringify(x));
  const omit = (o, ks) => { const r = {}; Object.keys(o).forEach((k) => { if (!ks.includes(k)) r[k] = o[k]; }); return r; };
  let D = null, loaded = '', simming = false, last = null;

  const fresh = () => ({ v: 1, life: '', forks: [], runs: [], base: null, mirror: null, from: null });
  const load = () => {
    if (loaded === KEY() && D) return D;
    loaded = KEY();
    try { D = JSON.parse(localStorage.getItem(KEY()) || 'null'); } catch (e) { D = null; }
    if (!D || D.v !== 1) D = fresh();
    return D;
  };
  const store = () => {
    // 存储快满时，先丢最早的岔口快照；还不行就只留在内存里
    for (let i = 0; i < 4; i++) {
      try { localStorage.setItem(KEY(), JSON.stringify(D)); return true; } catch (e) { const f = D.forks.find((x) => x.s); if (!f) return false; delete f.s; }
    }
    return false;
  };
  const lifeKey = (L) => L.cid + ':' + L.start;
  const text = (x) => String(JY.val(x) || '');

  /* ---------- 存取状态 ----------
   * 生平、抉择、大事记、生成的人都是只增不改的列表：快照只记长度，用的时候从最后一份里截。 */
  const snapshot = () => {
    const { W, L } = E.get();
    return { W: clone(omit(W, ['lives', 'chron', 'gen'])), L: clone(omit(L, ['log', 'picks'])), n: [L.log.length, L.picks.length, W.chron.length, (W.gen || []).length] };
  };
  const compose = (s, base, lives) => {
    const W = clone(s.W), L = clone(s.L);
    L.log = clone(base.log.slice(0, s.n[0]));
    L.picks = clone(base.picks.slice(0, s.n[1]));
    W.chron = clone(base.chron.slice(0, s.n[2]));
    if (base.gen) W.gen = clone(base.gen.slice(0, s.n[3]));
    W.lives = lives;
    return { W, L };
  };
  const baseNow = () => { const { W, L } = E.get(); return { log: L.log, picks: L.picks, chron: W.chron, gen: W.gen }; };
  // 静默跑一段：结束后存档、人物表、当前这一世全部还原
  const sandbox = (fn) => {
    const { W, L } = E.get(), chars = JY.CHARS.slice(), byId = Object.assign({}, JY.byId);
    simming = true;
    try { return E.silent(fn); } finally {
      simming = false;
      E.swap(W, L);
      JY.CHARS.length = 0;
      JY.CHARS.push(...chars);
      Object.keys(JY.byId).forEach((k) => { delete JY.byId[k]; });
      Object.assign(JY.byId, byId);
    }
  };
  const regen = (W) => (W.gen || []).forEach((d) => E.register(d));

  /* ---------- 推演另一个选项，一直到命终 ---------- */
  const simulate = (fork, i, base) => sandbox(() => {
    const st = compose(fork.s, base, []);
    E.swap(st.W, st.L);
    regen(st.W);
    const c = conf(), years = [], ev = [];
    let last = '', seen = st.L.log.length, r, guard = 0;
    const look = () => {
      const { L } = E.get(), a = L.year - JY.byId[L.cid].born;
      for (; seen < L.log.length; seen++) { const e = L.log[seen]; if (/^(pick|mod|fail)$/.test(e.k)) ev.push([e.a, e.t]); }
      const s = c.state(G, L), k = JSON.stringify(s);
      if (k !== last) { last = k; years.push([a, s]); }
    };
    E.choose(i);
    r = E.flush();
    while (r.type !== 'death' && guard++ < 600) {
      if (r.type === 'node') { E.choose(E.autoIndex(r.node)); r = E.flush(); } else { look(); r = E.nextYear(); }
    }
    look();
    const { W, L } = E.get(), out = { years, ev, to: L.year - JY.byId[L.cid].born, cause: L.death || '', end: c.ending(G, L) };
    if (c.world) out.world = c.world(G, W);
    return out;
  });

  /* ---------- 记岔口 ---------- */
  const choose = E.choose;
  E.choose = (i, auto) => {
    const c = conf(), { L } = E.get();
    const n = !simming && !auto && c && L ? E.node(L.queue[0]) : null;
    let f = null;
    if (n && n.choices && !JY.PAUSES.includes(n)) {
      const w = c.weight(n, G), open = E.choices(n);
      const alts = w ? open.filter((o) => o.i !== i && !o.ch.fatal) : [];
      if (alts.length) {
        const me = n.choices[i];
        // 没走的那条：自己随大流，就看少有人走的；自己走了偏路，就看多数人走的
        const other = me.canon ? alts.slice().sort((a, b) => (b.ch.dev || 0) - (a.ch.dev || 0))[0] : alts.find((o) => o.ch.canon) || alts[0];
        f = { id: n.id, w, age: G.age, t: text(n.t), c: { i, t: text(n.choices[i].t) }, alts: alts.map((o) => ({ i: o.i, t: text(o.ch.t) })), o: other.i, s: snapshot() };
      }
    }
    const r = choose(i, auto);
    if (f) {
      load();
      if (D.life !== lifeKey(L)) D = Object.assign(fresh(), { life: lifeKey(L) });
      D.forks = D.forks.filter((x) => x.id !== f.id);
      D.forks.push(f);
      const max = c.max || 12;
      while (D.forks.length > max) {
        const low = Math.min(...D.forks.map((x) => x.w));
        D.forks.splice(D.forks.findIndex((x) => x.w === low), 1);
      }
      const m = D.mirror;
      // 认定一条就跟到底：只有更要紧的岔口，或者那一位已经离世，才换
      if (f.w >= 2 && (!m || f.w > m.w || m.to < f.age)) {
        D.mirror = { id: f.id, w: f.w, age: f.age, c: f.c.t, o: (f.alts.find((x) => x.i === f.o) || {}).t, i: f.o, to: 999 };
      }
      store();
      last = { age: f.age, t: f.t, w: f.w, c: f.c.t, o: (f.alts.find((x) => x.i === f.o) || {}).t, starts: !!D.mirror && D.mirror.id === f.id };
    }
    return r;
  };
  // 取走刚刚过的岔口（取一次就清掉），给界面放分岔画面用；starts：没走的那条路就从这里开始
  const took = () => { const x = last; last = null; return x; };

  /* ---------- 没走的那条路 ---------- */
  // 第一次用到时才推演（几十毫秒），结果存下来，刷新页面不会变
  const mirror = () => {
    const c = conf(), { L } = E.get();
    load();
    if (!c || !L || simming || D.life !== lifeKey(L) || !D.mirror) return null;
    const m = D.mirror;
    if (!m.years) {
      const f = D.forks.find((x) => x.id === m.id);
      if (!f || !f.s) { D.mirror = null; return null; }
      try { Object.assign(m, simulate(f, m.i, baseNow())); } catch (e) { console.warn(e); D.mirror = null; return null; }
      store();
    }
    return m;
  };
  // 某个年纪时另一个你的近况：{ state, prev, dead, line }
  const mirrorAt = (m, age) => {
    let i = -1;
    m.years.forEach((y, k) => { if (y[0] <= age) i = k; });
    const e = m.ev.filter((x) => x[0] <= age).pop();
    return { state: i < 0 ? null : m.years[i][1], since: i < 0 ? 0 : m.years[i][0], prev: i > 0 ? m.years[i - 1][1] : null, dead: age >= m.to, line: e ? { age: e[0], t: e[1] } : null };
  };

  /* ---------- 命终：记下这一支 ---------- */
  const finish = E.finish;
  E.finish = (words) => {
    const c = conf(), { L } = E.get();
    if (!c || !L) return finish(words);
    const m = mirror(), key = lifeKey(L), base = clone(baseNow());
    let end = '';
    try { end = c.ending(G, L); } catch (e) { console.warn(e); }
    const life = finish(words);
    load();
    if (D.life !== key) D = Object.assign(fresh(), { life: key });
    D.base = base;
    if (m) life.mirror = { age: m.age, c: m.c, o: m.o, to: m.to, cause: m.cause, end: m.end, state: m.years.length ? m.years[m.years.length - 1][1] : null };
    D.runs.push({ from: D.from ? D.from.age : 0, on: D.from ? D.from.run : -1, pick: D.from ? D.from.t : '', to: life.to - life.born, end,
      marks: life.picks.filter((p) => !p.auto && (c.mark ? c.mark(p) : p.major)).map((p) => p.age) });
    life.run = { n: D.runs.length, key };
    store();
    E.save();
    return life;
  };

  /* ---------- 回到那一天 ---------- */
  const latest = (life) => { load(); return !!(life && life.run && D.base && D.life === life.run.key && life.run.n === D.runs.length && !E.get().L); };
  const forks = (life) => (latest(life) ? D.forks.filter((f) => f.s).map((f) => ({ id: f.id, age: f.age, t: f.t, c: f.c.t, alts: f.alts.map((a) => a.t), w: f.w })) : []);
  const rewind = (id) => {
    load();
    const c = conf(), k = D.forks.findIndex((f) => f.id === id), f = D.forks[k], cur = E.get().W;
    if (!c || !f || !f.s || !D.base || E.get().L) return false;
    const n0 = cur.lives.length;
    (cur.gen || []).forEach((d) => { const x = JY.byId[d.id]; if (x) { JY.CHARS.splice(JY.CHARS.indexOf(x), 1); delete JY.byId[d.id]; } });
    const st = compose(f.s, D.base, cur.lives);
    // 这一世早先改过的事仍算这一世的，不能变成“前世所改”
    const mine = f.s.L.changes || [];
    Object.keys(st.W.flagBy || {}).forEach((x) => { const b = st.W.flagBy[x]; if (b && (mine.includes(x) || b.n >= n0 - D.runs.length)) b.n = n0; });
    E.swap(st.W, st.L);
    regen(st.W);
    D.from = { age: f.age, run: D.runs.length - 1, t: '', id: f.id, was: f.c.i };
    D.forks = D.forks.slice(0, k);
    D.mirror = null;
    if (c.onRewind) c.onRewind(G, st.L, f);
    store();
    E.save();
    return true;
  };
  // 重活时，上一次在这个岔口选的是哪一项
  const before = (n) => { load(); const { L } = E.get(); return D.from && L && D.life === lifeKey(L) && n && D.from.id === n.id && !L.done[n.id] ? D.from.was : -1; };
  const runs = (life) => { load(); return life && life.run && D.life === life.run.key ? D.runs.slice(0, life.run.n) : []; };

  // 新的一世从空白开始（重活不经过 startLife，树会接着长）
  const startLife = E.startLife;
  E.startLife = (id, opts) => {
    const r = startLife(id, opts);
    if (conf() && !simming) { load(); D = Object.assign(fresh(), { life: lifeKey(E.get().L) }); store(); }
    return r;
  };
  const reset = E.reset;
  E.reset = () => { reset(); if (JY.GAME && conf()) { load(); D = fresh(); store(); } };

  // 这个人前几支的结局，给游戏避免重名用
  const ends = () => { load(); const { L } = E.get(); return L && D.life === lifeKey(L) ? D.runs.map((r) => r.end) : []; };

  // 你走的那一年，有的人也在这一年走，只是还没结算到：送别和对比两个世界时都不能当他还在
  const outlives = (id) => { const c = JY.byId[id], d = c && JY.val(c.death); return !!c && G.alive(id) && !(d && d.y <= E.get().W.year); };

  JY.branch = { took, outlives, ends, mirror, mirrorAt, forks, rewind, before, runs, latest, simming: () => simming };
})();
