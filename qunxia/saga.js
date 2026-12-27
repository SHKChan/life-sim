/* 群侠 · 主线规则：故人、回目、名单、眼下
 * 一局从开篇那一夜开始（QX.newGame({ prologue: true })），到除夕夜回破庙结束。这里只管规则，文字全在 data/guren.js 和 data/huimu.js。
 *
 * 故人（S.gu）：破庙里的另一个孩子，走了你没走的那条路。他是地图上真实的人（QX.PEOPLE.guren），会成长、会拿信物、会来找你。
 *   { name, nick, sex, path 走的路, bag 单子归谁 me|gu|burn, hide 那一夜谁藏起来 me|gu|both, offers 天亮时来的两拨人,
 *     de 他自己的品德, left 离开了那条路, dark 走歪了, dead, gone 再没来过, jailed, rival, relics: [他手里的信物], acts: { 第几回见面: 选了第几个 } }
 * 回目（S.deeds）：关键的抉择各有一句七字回目（QX.addHui），结局时两句一回，拼成这一局自己的章回目录。
 * 名单（S.list）：王府单子上，你看得见下落的那几件信物。旧存档没有这一项，当作全看得见。
 * 旧存档没有 S.gu：以上全部不出现，照原来的方式了结。 */
(function () {
  'use strict';
  const QX = window.QX, I = QX._internal;
  const SG = (QX.saga = {});
  const S = () => QX.state();
  const G = () => QX.G();
  const val = (x, g) => (typeof x === 'function' ? x(g) : x);

  /* ---------- 数据注册 ---------- */
  SG.PATHS = {}; SG.HUI = {}; SG.EPI = []; SG.HINTS = {}; SG.TX = {}; SG.AFTER = {};
  QX.addPaths = (o) => Object.assign(SG.PATHS, o);
  QX.addHui = (o) => Object.keys(o).forEach((k) => { if (SG.HUI[k]) QX.DUP.push('addHui:' + k); SG.HUI[k] = o[k]; });
  QX.addEpithets = (arr) => arr.forEach((x) => SG.EPI.push(x));
  QX.addRelicHints = (o) => Object.assign(SG.HINTS, o);
  QX.addAfter = (o) => Object.assign(SG.AFTER, o); // 改命标记 → “后来”的一句
  QX.addSagaText = (o) => Object.assign(SG.TX, o);

  /* ---------- 填字：{n} 小名 {name} 全名 {ta} 他/她 {me} 你的名字 {L} 此地 {R} 他手里的信物 {who} 当年带走他的人 ---------- */
  SG.fill = (s) => {
    const st = S(), u = (st && st.gu) || {}, P = SG.PATHS[u.path] || {};
    const m = { n: u.nick || '', name: u.name || '', ta: u.sex === '女' ? '她' : '他', me: st ? st.name : '', L: st && QX.LOCS[st.loc] ? QX.LOCS[st.loc].short : '', R: u.relics && u.relics.length ? QX.ITEMS[u.relics[0]].name : '', who: P.who || '', y: st ? QX.date(st.day).y : '', yrs: st ? cn(QX.date(st.day).y - 130) : '' };
    return String(s == null ? '' : s).replace(/\{(\w+)\}/g, (a, k) => (k in m ? m[k] : a));
  };
  // 数据里的文字都用 W 包一层：W('……{n}……') 或 W((g, u) => '……')
  SG.W = (x) => (g) => SG.fill(typeof x === 'function' ? x(g, S().gu || {}) : x);

  /* ---------- 故人 ---------- */
  SG.gu = () => (S() && S().gu) || null;
  const gone = (u) => !u || u.dead || u.gone || u.jailed;
  // 他此刻跟你是什么光景：dead 死了 gone 不来了 foe 对头 close 过命 friend 旧识
  SG.bond = () => {
    const u = SG.gu(); if (!u) return '';
    if (u.dead) return 'dead';
    if (u.gone) return 'gone';
    if (u.jailed || u.dark || QX.affTier('guren') === '敌') return 'foe';
    return QX.affTier('guren') === '信' ? 'close' : 'friend';
  };
  // 名字、样子、本事随这一局变：换了存档、过了日子都同步到人物表和对手表
  function sync() {
    const st = S(), P = QX.PEOPLE.guren, F = QX.ENEMIES.guren;
    if (!P || !F) return;
    const u = st && st.gu;
    P.name = u ? u.nick : '故人'; P.sex = u ? u.sex : '男'; P.side = u && !u.left ? u.path : '';
    const W = SG.PATHS[u ? u.path : ''] || {};
    P.look = { hair: u && u.sex === '女' ? 'ponytail' : 'topknot', robe: u && u.left ? '#7a705c' : W.robe || '#6a6f7a', accent: '#c9a45c' };
    const d = st ? st.day : 0, k = u && (u.dark || u.rival) ? 1.15 : 1;
    F.name = P.name; F.hp = Math.round((90 + d * 0.16) * k); F.atk = Math.round((14 + d * 0.015) * k); F.def = Math.round(5 + d * 0.007); F.agi = Math.round(12 + d * 0.008);
    F.moves = P.comp.st.moves = W.moves || [['太祖长拳', 1.1], ['扫堂腿', 1]];
    F.style = W.style || '拳掌';
  }
  SG.sync = sync;
  QX.on('state', sync);

  /* ---------- 开篇 ---------- */
  QX.on('begin', (o) => {
    const st = S(), T = SG.TX;
    if (!QX.PEOPLE.guren || !QX.EVENTS.pro_1) return false;
    const rnd = QX.rnd, take = (a) => a[Math.floor(rnd() * a.length)];
    const sex = rnd() < 0.5 ? '男' : '女', nm = take(T.names[sex].filter((x) => x[0] !== st.name && x[1] !== st.name));
    const ids = Object.keys(SG.PATHS), a = take(ids), b = take(ids.filter((x) => x !== a));
    st.gu = { name: nm[0], nick: nm[1], sex, path: '', bag: '', hide: '', offers: [a, b], de: 50, relics: [], acts: {} };
    st.deeds = []; st.list = []; st.pro = 1;
    st.loc = 'pomiao'; st.queue = ['pro_1'];
    sync();
    return true;
  });
  /* 天亮上路：me 是你跟谁走（空 = 一个人），他走另一条 */
  SG.part = (g, me) => {
    const st = S(), u = st.gu, P = SG.PATHS;
    u.path = me ? u.offers.find((x) => x !== me) : u.offers[0];
    st.way = me || '';
    st.list = SG.pickList(u.bag);
    sync();
  };
  SG.pickList = (bag) => {
    const all = QX.relicIds();
    if (bag === 'me') return all.slice();
    const pool = all.filter((r) => !['wumu', 'jiuyin'].includes(r)), out = [];
    while (out.length < (bag === 'burn' ? 5 : 3) && pool.length) out.push(pool.splice(Math.floor(QX.rnd() * pool.length), 1)[0]);
    return out;
  };
  // 离开破庙，落到第一处地方
  SG.depart = (g) => {
    const st = S(), me = st.way, P = SG.PATHS[me], org = QX.ORIGINS.find((x) => x.id === st.origin);
    delete st.pro;
    if (me && QX.SECTS[me]) {
      I.setSect(me); (QX.SECTS[me].arts || []).forEach((a) => I.learn(a, 1));
      st.loc = QX.SECTS[me].home;
    } else if (me) { st.loc = P.home; I.learn('taizu', 1); g.add('银两', 30); g.like('zhaomin', 10); } else { st.loc = org.loc; I.learn('tuna', 1); I.learn('taizu', 1); g.add('资质', 2); }
    I.log(val(org.intro, g), 'intro');
    st.hp = QX.maxHp(); st.mp = QX.maxMp();
    g.days(14);
    I.arrive(st.loc);
  };

  /* ---------- 他这些年 ---------- */
  const D = (y, m, d) => QX.dv(y, m, d);
  // 他会去拿的信物：只拿还在原主（或王府）手里、你也没拿到的
  const WANT = { quanzhen: ['xiantian', 'yijing', 'yiyang'], gaibang: ['yijing', 'yiyang', 'xiantian'], emei: ['yiyang', 'yijing', 'xiantian'], mingjiao: ['yijing', 'yiyang', 'xiantian'], wangfu: ['xiantian', 'yiyang', 'yijing'] };
  function canTake(r) {
    const st = S(), h = st.holder[r] !== undefined ? st.holder[r] : QX.ITEMS[r].holder0 || '';
    if (st.relics.includes(r) || h === 'me' || h === 'guren') return false;
    if (r === 'yijing') return !st.flags.dugGrave && (!h || h === 'jinhua');
    if (r === 'xiantian') return h === 'quanzhen' || h === 'wangfu';
    if (r === 'yiyang') return h === 'tianlong' || h === 'wangfu';
    if (r === 'jiuyang') return st.day >= D(134, 9) && !st.flags.jiuyangLeft;
    return false;
  }
  function grab(pool) {
    const u = SG.gu(), r = pool.find(canTake);
    if (!r) return false;
    u.relics.push(r); S().holder[r] = 'guren';
    const t = SG.fill(SG.TX.grab[r]);
    I.news(t, { loc: QX.where('guren') || '', cred: '听说' }); I.log(t, 'news');
    return true;
  }
  SG.giveRelic = (g, r) => { const u = SG.gu(); u.relics = u.relics.filter((x) => x !== r); g.give(r); };
  // 他拿走的信物，原来的地方就没有了
  const BLOCK = { hd_hut: 'yijing', gm_valley: 'jiuyang', gm_wuji: 'jiuyang' };
  QX.on('block', (E) => { const r = BLOCK[E.id]; return r && S().gu && S().gu.relics.includes(r) ? true : undefined; });

  const ACTS = [
    { id: 'gu_a1', at: [131, 9], end: [132, 9] },
    { id: 'gu_a2', at: [132, 5], end: [133, 8] },
    { id: 'gu_a3', at: [133, 7], end: [134, 8] },
    { id: 'gu_a4', at: [134, 9], end: [136, 4] },
    { id: 'gu_a5', at: [136, 6, 10], end: [138, 10] },
  ];
  QX.on('day', () => {
    const st = S(), u = st.gu;
    if (!u || !u.path || st.finale) return;
    sync();
    if (gone(u)) return;
    // 拿信物：单子在他手里就早一年，也多拿一件
    const first = u.bag === 'gu' ? D(132, 3) : D(133, 2);
    if (!u.g1 && st.day >= first) { u.g1 = 1; grab(WANT[u.path]); }
    const second = u.bag === 'gu' || u.rival || u.eager ? D(135, 1) : D(136, 1);
    if (!u.g2 && st.day >= second && !u.left) { u.g2 = 1; grab(['jiuyang'].concat(WANT[u.path])); }
    // 见面：到了日子，等你在陆上落脚的时候
    const L = QX.LOCS[st.loc];
    if (L.sea || L.hidden || st.fight) return;
    for (const A of ACTS) {
      if (u.acts[A.id] != null) continue;
      if (st.day < D(...A.at)) break;
      if (st.day > D(...A.end) || (QX.inParty('guren') && /a[12]$/.test(A.id))) { u.acts[A.id] = -1; continue; }
      if (st.actDay && st.day - st.actDay < 60) break;
      if (st.queue.some((q) => /^gu_a/.test(q))) break;
      st.actDay = st.day; u.acts[A.id] = 9;
      st.queue.push(A.id);
      break;
    }
  });

  /* ---------- 最后一夜 ---------- */
  QX.on('finish', (why) => {
    const st = S(), u = st.gu;
    if (!u || !u.path) return undefined;
    // 自己说要了结：日子走到这一年的除夕，人已经在回破庙的路上
    if (why !== 'deadline') { const y = QX.date(st.day).y, n = D(y, 12, 30) - st.day; st.loc = 'pomiao'; if (n > 0) I.passDays(n); if (st.finale || st.over) return true; }
    st.day = Math.min(st.day, D(138, 12, 30)); // 赶路、练功会一下跨过除夕
    st.finale = why; st.loc = 'pomiao'; st.queue = ['fin_1']; if (st.ev && !st.ev.id) st.ev = null;
    st.party = st.party.filter((p) => p === 'guren' && !gone(u));
    st.hp = QX.maxHp(); st.mp = QX.maxMp(); st.inj = Math.min(st.inj, 1);
    return true;
  });
  const canRetire0 = QX.canRetire;
  QX.canRetire = () => canRetire0() && (!S().gu || S().relics.length >= 14 || S().gu.acts.gu_a5 != null || S().day >= D(137, 1));

  /* 了结：key 是那些东西最后去了哪里，tie 是你和他怎么分的手 */
  SG.end = (g, key, tie) => {
    const st = S(), n = st.relics.length, T = SG.TX.fin[key];
    const kind = st.st.品德 >= 50 ? 'xia' : 'mo', b = tie || SG.bond();
    const title = T.t + ' · ' + SG.TX.ties[b];
    st.over = { kind, id: 'f_' + key, why: key, tie: b, title, text: SG.fill(val(T.d, g)), day: st.day, relics: n };
    st.ev = null; st.queue = [];
    I.codexNote('f_' + key);
  };

  /* ---------- 回目 ---------- */
  SG.deed = (t, w) => {
    const st = S(); if (!st || !st.deeds || !t) return;
    if (st.deeds.some((x) => x.t === t)) return;
    st.deeds.push({ d: st.day, t, w: w || 2 });
    if (st.ev) st.ev.hui = t;
  };
  QX.on('chose', (id, i, how) => {
    const st = S(); if (!st || !st.deeds) return;
    let h = SG.HUI[id + ':' + i]; if (!h) return;
    if (!Array.isArray(h)) h = [h];
    const t = how === 'n' ? h[1] : h[0];
    if (t) SG.deed(SG.fill(val(t, G())), h[2]);
  });
  const CN = ['零', '一', '二', '三', '四', '五', '六', '七', '八', '九', '十'];
  const cn = (n) => (n <= 10 ? CN[n] : n < 20 ? '十' + CN[n - 10] : CN[Math.floor(n / 10)] + '十' + (n % 10 ? CN[n % 10] : ''));
  SG.cn = cn;
  // 两句一回，最多 12 回：先保分量重的，再照先后排
  SG.chapters = (st) => {
    st = st || S();
    let L = (st.deeds || []).map((x, i) => Object.assign({ i }, x));
    const max = 24 - (st.over && st.lastHui ? st.lastHui.length : 0);
    if (L.length > max) L = L.slice().sort((a, b) => b.w - a.w || a.i - b.i).slice(0, max).sort((a, b) => a.i - b.i);
    let lines = L.map((x) => x.t).concat((st.over && st.lastHui) || []);
    if (lines.length % 2) lines = lines.length > 1 && st.over ? lines.slice(0, -1).concat(SG.fill(SG.TX.pad), lines.slice(-1)) : lines.concat('');
    const out = [];
    for (let i = 0; i < lines.length; i += 2) out.push({ n: '第' + cn(i / 2 + 1) + '回', a: lines[i], b: lines[i + 1] });
    return out;
  };
  /* 名号 = 这一局最少见的那件事 + 你算个什么人 */
  SG.epithet = (g) => {
    const st = S();
    const hit = SG.EPI.filter((e) => { try { return e.if(g, st.gu || {}, st); } catch (x) { return false; } }).sort((a, b) => b.w - a.w);
    return SG.fill((hit.length ? hit[0].t : SG.TX.plain) + val(SG.TX.core, g));
  };
  SG.fate = (g) => { // 他后来怎样
    const st = S(), u = st.gu; if (!u) return '';
    return SG.fill(val(SG.TX.fate, g));
  };
  QX.on('over', (o) => {
    const st = S(); if (!st.deeds) return;
    const g = G(), u = st.gu || {}, dead = o.kind === 'dead';
    st.lastHui = (dead ? SG.TX.deadHui : SG.TX.finHui[o.why] || SG.TX.finHui.kong).map((x) => SG.fill(val(x, g)));
    const ch = SG.chapters(st);
    const after = Object.keys(SG.AFTER).filter((f) => st.flags[f]).map((f) => SG.fill(val(SG.AFTER[f], g))).slice(-5);
    o.book = { t: '《' + st.name + '传》', epi: SG.epithet(g), ch, title: dead ? SG.TX.deadTitle : o.title, text: o.text, fate: SG.fate(g), after,
      bag: u.bag, hide: u.hide, way: st.way || '', path: u.path, nick: u.nick };
    o.book.tail = SG.fill(val(SG.TX.tail, g)).replace('{c}', cn(ch.length)).replace('{line}', (ch[Math.min(1, ch.length - 1)] || { a: '' }).a);
    shelve(o);
  });

  /* ---------- 书架：每走完一局留一本 ---------- */
  const SHELF = 'qunxia.shelf.v1';
  SG.shelf = () => { try { const a = JSON.parse(localStorage.getItem(SHELF)); return Array.isArray(a) ? a : []; } catch (e) { return []; } };
  function shelve(o) {
    if (QX.noSave) return;
    try {
      const st = S(), a = SG.shelf();
      a.unshift({ at: Date.now(), t: o.book.t, epi: o.book.epi, title: o.book.title, n: st.relics.length, d: st.day, ch: o.book.ch, text: o.book.text, fate: o.book.fate, kind: o.kind });
      localStorage.setItem(SHELF, JSON.stringify(a.slice(0, 30)));
    } catch (e) { /* 存储不可用 */ }
  }

  /* ---------- 名单与眼下 ---------- */
  SG.listed = (r) => { const st = S(); return !st.list || st.list.includes(r); };
  SG.reveal = (n) => { // 名单上多认出 n 件（不写就全认出）
    const st = S(); if (!st.list) return 0;
    const left = QX.relicIds().filter((r) => !st.list.includes(r));
    let k = 0;
    while (left.length && (n == null || k < n)) { st.list.push(left.splice(Math.floor(QX.rnd() * left.length), 1)[0]); k++; }
    return k;
  };
  // 一件信物此刻的下落：{ t 文字, loc, now 眼下就能去 }
  SG.hint = (r) => {
    const st = S(); if (st.relics.includes(r)) return null;
    if (st.gu && st.gu.relics.includes(r)) return { t: SG.fill(SG.TX.withHim), loc: QX.where('guren') === 'party' ? st.loc : QX.where('guren') || '', now: !gone(st.gu), him: 1 };
    return val(SG.HINTS[r], G());
  };
  /* 眼下：最多三条，告诉玩家现在去哪儿有事。先是有期限的，再是人，再是信物 */
  SG.leads = () => {
    const st = S(), out = [], used = {};
    const add = (k, t, loc, more) => { if (out.length < 3 && (used[k] || 0) < (k === '信物' ? 3 : 1) && (!loc || !used['@' + loc]) && (!loc || QX.locKnown(loc))) { used[k] = (used[k] || 0) + 1; if (loc) used['@' + loc] = 1; out.push(Object.assign({ k, t, loc }, more)); } };
    for (const n of st.news.slice().reverse()) if (n.id && n.loc && n.to != null && st.day <= n.to && !st.tl[n.id]) { const w = n.from - st.day; add('大事', w > 0 ? SG.TX.lead.soon(QX.LOCS[n.loc].short, w) : SG.TX.lead.open(QX.LOCS[n.loc].short, n.to - st.day), n.loc, { wait: w }); }
    if (QX.canRetire()) add('除夕', st.gu ? SG.fill(SG.TX.lead.home) : SG.TX.lead.end, '');
    if (st.gu && !gone(st.gu) && st.day > 60) {
      const w = QX.where('guren'), last = (st.chat && st.chat.guren) || 0;
      if (w && w !== 'party' && st.day - Math.max(last, st.lastGu || 0) > 150) add('故人', SG.fill(SG.TX.lead.him), w);
    }
    const hs = QX.relicIds().filter((r) => !st.relics.includes(r) && SG.listed(r)).map((r) => [r, SG.hint(r)]).filter((x) => x[1] && x[1].now && x[1].loc)
      .map((x) => { const rt = x[1].loc === st.loc ? { days: 0 } : QX.route(x[1].loc); return [x[0], x[1], (rt ? rt.days : 99) + (x[1].hard || 0)]; }).sort((a, b) => a[2] - b[2]);
    for (const [r, h] of hs) add('信物', '【' + QX.ITEMS[r].name + '】' + h.t, h.loc);
    if (!Object.keys(st.arts).some((a) => QX.ARTS[a].pow)) add('学武', SG.TX.lead.learn, '');
    return out;
  };
})();
