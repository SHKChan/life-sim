/* 江湖一梦 · 岔路：另一个江湖、回到那一天、江湖名号、来送你的人
 * 规则在 share/branch.js（把另一个选项真的推演到命终），画面在 share/branchview.js，这里管哪些抉择算岔口、怎么写成话。
 *   1. 另一个你：左栏一张卡，和你同岁；隔几年会梦见那边的一件事（日志 kind: mirror，内容取自真实推演）
 *   2. 两个江湖（life.apart）：命终时对比两边谁活着、谁死了、哪件事只在那一边发生
 *   3. 江湖名号（life.tale）：由这一世最出格的一次选择拼成；原来每人 4–8 个结局仍照旧收进图鉴
 *   4. 来送你的人（life.bye）：按这一世的亲人、师徒、对头，以及留下的传人、遗愿写
 *   5. 回到那一天：只能回到刚走完的这一世；重活的那一支会改写江湖，下一世接着新的江湖往后走
 * 最后载入：要包住前面所有文件的钩子。
 */
(function () {
  'use strict';
  const JY = window.JY, GAME = JY.GAME, E = JY.engine, B = JY.branch, V = JY.branchView, put = V.put, bare = V.bare;

  /* ---------- 岔口：会改变江湖的抉择 ---------- */
  const cache = {};
  const weight = (n) => {
    if (cache[n.id] != null) return cache[n.id];
    if (JY.ENCOUNTERS.includes(n)) return (cache[n.id] = 0);
    const sets = (n.choices || []).filter((c) => /\.(set|kill)\(/.test(String(c.fx || ''))).length;
    const dev = Math.max(0, ...(n.choices || []).map((c) => c.dev || 0));
    return (cache[n.id] = sets && dev >= 30 ? 3 : sets ? 2 : dev >= 25 ? 1 : 0);
  };

  /* ---------- 江湖名号 ----------
   * 选项写的就是动作（“夜闯临安皇宫”），挑没有代词、长短合适、最出格的一个接在名字前面。 */
  const fit = (s) => /^[^，。：；！？、“”‘’（）…\s]{4,13}$/.test(s) && !/[你我他她它们]|^(还是|不理|不去|先|再|就|都|也|留在身边|答应|没有|什么)|(吧|了算|一个)$/.test(s);
  const deeds = (L) => (L.picks || []).filter((p) => !p.auto && p.ok && !p.canon && p.dev > 0 && fit(bare(p.c)))
    .sort((a, b) => (b.dev - (b.enc ? 25 : 0)) - (a.dev - (a.enc ? 25 : 0)) || a.age - b.age).map((p) => bare(p.c));
  const titleOf = (g, L) => {
    const name = JY.byId[L.cid].name, used = B.ends(), list = deeds(L), top = list.slice(0, 5);
    // 最出格的几件里，按这一世做过的全部选择挑一件：选得不一样，名号就不一样，同一世反复算结果不变
    const k = top.length ? [...(L.picks || []).map((p) => p.c).join('')].reduce((h, c) => (h * 31 + c.charCodeAt(0)) >>> 0, 7) % top.length : 0;
    const all = top.slice(k).concat(top.slice(0, k), list.slice(5)).map((d) => put('{d}的{n}', { d, n: name }));
    if (L.info['身份']) all.push(put('{d}，{n}', { d: L.info['身份'], n: name }));
    all.push(put('{n}，享年 {a}', { n: name, a: L.year - JY.byId[L.cid].born }));
    return all.find((t) => !used.includes(t)) || all[0];
  };
  const taleOf = (L) => {
    const own = (L.picks || []).filter((p) => !p.auto && !p.canon && p.ok && p.dev > 0 && !p.enc && bare(p.c).length > 3).sort((a, b) => b.dev - a.dev).slice(0, 2).sort((a, b) => a.age - b.age);
    return own.length ? own.map((p, i) => put(i ? '{a} 岁，又一次把书翻乱了：“{c}”。' : '{a} 岁那年，你没有照书里走，选了“{c}”。', { a: p.age, c: bare(p.c) })).join('') : '书里怎么写，你就怎么走完了。说书人翻到这一页，一个字也不用改。';
  };

  // 死因写明和你一同走的人（“与郭靖一同殉城”“与父母一同殉城”）：不会来送你，也不能算还活着
  const together = (g, id) => {
    const why = String((E.get().L || {}).death || '');
    if (!/一同/.test(why)) return false;
    const c = JY.byId[g.me], kin = ((c && c.family) || []).find((f) => f.id === id);
    return why.includes(g.name(id)) || (/父母/.test(why) && !!kin && /父|母/.test(kin.rel));
  };

  /* ---------- 来送你的人 ---------- */
  const KIN = [
    [/妻|丈夫|夫君|娘子|爱侣|道侣/, 10, '{n}把你的兵器擦了一遍，挂回原处，柄朝着门，像你一会儿就要出去。'],
    [/^(父|母)|爹|娘亲/, 10, '{n}把你小时候穿过的一双鞋放在坟前，鞋底朝着回家的方向。'],
    [/儿子|女儿|义子|养女|养子|义女/, 9, '{n}在坟前走了一套你教的功夫，收势时错了半步，没有重来。'],
    [/^师父|师父$|师尊|太师父/, 9, '{n}上山走得很慢，在坟前坐了半日，说，这一趟，本该是你来送我。'],
    [/对头|冤家|仇/, 8, '{n}隔着一条河站了很久，朝这边抱了抱拳，转身走了。'],
    [/弟子|徒/, 7, '{n}把你说过的话抄成一册，最后一页空着，说是师父还没讲完。'],
    [/师兄|师弟|师姐|师妹|师叔|师伯/, 6, '{n}带来一把练功用的木剑，剑身上有你小时候刻的歪字。'],
    [/安答|兄弟|哥哥|姐姐|弟弟|妹妹|玩伴/, 6, '{n}在坟前摆了两副碗筷，一个人吃完了两个人的饭。'],
    [/意中人|爱慕/, 7, '{n}没有上山，托人带来一方旧帕子，说你认得。'],
    [/故|旧|忘年|朋友|相识|干亲/, 4, '{n}带来一坛酒，半坛倒在地上，半坛自己喝了，醉在坟边睡了一夜。'],
  ];
  const WILL = {
    '回到少年时': '有人照你的话，把坟头朝着你长大的地方。风从那边来的时候，草都往家的方向倒。',
    '再见那个人一面': '头七那天夜里，有人在坟前放下一盏灯，天亮前又提走了。没有人看清是谁。',
    '回到那个晚上': '守坟的人说，每到那个晚上，山上总像有人在说话，走近了又没有。',
  };
  const byeOf = (g, L) => {
    const out = [], seen = {}, c = JY.byId[L.cid];
    (L.rels || []).concat((c.family || []).filter((f) => !(L.rels || []).some((r) => r.rel === f.rel)), g.panelRels()).forEach((r) => {
      if (!r.id || seen[r.id] || !B.outlives(r.id) || together(g, r.id)) return;
      seen[r.id] = 1;
      // 关系网里“太师父”一类也可能是对方叫你的：比你小的“师父”，其实是晚辈
      const junior = /师父|师尊/.test(r.rel) && JY.byId[r.id].born > c.born;
      const k = junior ? KIN.find((x) => x[0].test('弟子')) : KIN.find((x) => x[0].test(r.rel));
      if (k && !out.some((x) => x.k === k)) out.push({ k, w: k[1], id: r.id, t: put(k[2], { n: (junior ? '' : r.rel) + g.name(r.id) }) });
    });
    const f = L.info;
    if (f['传人']) out.push({ w: 6, id: '', t: put('你收的传人，那个{x}，在坟边搭了间草棚，一守就是三年。', { x: f['传人'] }) });
    if (WILL[f['遗愿']]) out.push({ w: 5, id: '', t: WILL[f['遗愿']] });
    if (f['悬赏']) out.push({ w: 5, id: '', t: '悬赏你的榜文还贴在城门上。夜里有人把它揭了，折好，压在坟前的石头底下。' });
    if (f['著述']) out.push({ w: 3, id: '', t: put('你写的那{x}被人抄了又抄，抄错的地方，后来自成了一派。', { x: f['著述'] }) });
    if (!out.length) out.push({ w: 1, id: '', t: '那天没有人来。下了一场雪，把上山的路盖得干干净净。' });
    return out.sort((a, b) => b.w - a.w).slice(0, 5).map((x) => ({ id: x.id, t: x.t }));
  };

  /* ---------- 两个江湖 ---------- */
  const world = (g, W) => ({ y: W.year,
    dead: JY.CHARS.reduce((o, c) => {
      if (c.minor === true || c.id === g.me) return o;
      const d = W.dead[c.id] || (g.alive(c.id) && !B.outlives(c.id) ? JY.val(c.death) : null);
      if (d) o[c.id] = [d.y, d.cause];
      else if (g.alive(c.id) && together(g, c.id)) o[c.id] = [W.year, '和你一同离世'];
      return o;
    }, {}), flags: Object.keys(W.flags).filter((k) => W.flags[k] && JY.FLAGS[k]) });
  const apartOf = (g, L, there) => {
    const here = world(g, E.get().W), Y = Math.min(here.y, there.y), out = [];
    const gone = (x, id) => x.dead[id] && x.dead[id][0] <= Y ? x.dead[id] : null;
    JY.CHARS.forEach((c) => {
      if (c.id === L.cid || c.minor === true || c.born > Y) return;
      const a = gone(here, c.id), b = gone(there, c.id);
      if (!a === !b && (!a || a[1] === b[1])) return;
      const say = (x) => (x ? put('纪年 {y}，{c}', { y: x[0], c: x[1] }) : '还活着');
      out.push({ n: c.name, id: c.id, here: say(a), there: say(b), w: (!a !== !b ? 10 : 0) + (c.arc ? 5 : 0) + (g.knows(c.id) ? 6 : 0) });
    });
    const only = there.flags.filter((k) => !here.flags.includes(k)).slice(0, 2).map((k) => JY.FLAGS[k]);
    const mine = here.flags.filter((k) => !there.flags.includes(k) && L.changes.includes(k)).slice(0, 2).map((k) => JY.FLAGS[k]);
    return { people: out.sort((a, b) => b.w - a.w).slice(0, 5).map((x) => ({ n: x.n, here: x.here, there: x.there })), only, mine };
  };

  GAME.branch = {
    weight, world, max: 12,
    mark: (p) => !p.enc && !p.canon,
    state: (g, L) => ({ at: L.locCap || '', who: L.info['身份'] || '', wu: E.tier(L.st['武学']) }),
    line: (s) => [s.at ? '身在' + s.at : '', s.who, '武学' + s.wu].filter(Boolean).join(' · '),
    ending: (g, L) => titleOf(g, L),
    words: {
      other: '另一个你', age: '{n} 岁', chose: '{a} 岁那年，你选了“{c}”。这一位选了“{o}”。', gone: '在那个江湖里，走到 {n} 岁为止。',
      tree: '人生树', lived: '{a} 岁选了“{c}”，活到 {n} 岁', more: '你比另一个你，多闯了 {n} 年江湖。', less: '另一个你，替你多看了 {n} 年江湖。', same: '两个江湖，几乎同时送走了你。',
      picked: '选了“{c}”，没选“{o}”', back: '回到这天', lead: '想回到哪一天？从那天起重新选，江湖会跟着改写，下一世接着新的江湖往后走。', rest: '还有 {n} 个岔口',
      split: '从这一天起，江湖有了两个。', splitMore: '另一条路，在身后慢慢变窄。',
      title: '另一个江湖', titleBack: '回到那一天', runs: '同一个人，已经活过 {n} 种',
    },
  };

  /* ---------- 梦见那一边 ---------- */
  const yearEnd = GAME.engine.yearEnd;
  GAME.engine.yearEnd = (g, age) => {
    if (yearEnd) yearEnd(g, age);
    const L = E.get().L;
    if (!L || L.death || B.simming()) return;
    const m = B.mirror();
    if (!m || age <= m.age) return;
    if (age === m.to) { g.log(put('你半夜惊醒，胸口空了一块。{a} 岁那年要是选了“{o}”，那个你，今夜刚刚咽气。', { a: m.age, o: bare(m.o) }), 'mirror'); return; }
    if (age > m.to || age - (g.recall('dream') || 0) < 11) return;
    const e = m.ev.filter((x) => x[0] === age).pop();
    if (!e) return;
    g.remember('dream', age);
    g.log(put('你做了一个梦。梦里 {a} 岁那年，你选的是“{o}”，如今正过着这一天：', { a: m.age, o: bare(m.o) }) + e[1], 'mirror');
  };

  /* ---------- 命终 ---------- */
  const onFinish = GAME.engine.onFinish;
  GAME.engine.onFinish = (g, life) => {
    if (onFinish) onFinish(g, life);
    const L = E.get().L, m = B.mirror();
    life.tale = { t: titleOf(g, L), d: taleOf(L) };
    life.bye = byeOf(g, L);
    if (m && m.world) life.apart = apartOf(g, L, m.world);
  };
  const badges = GAME.share.badges;
  GAME.share.badges = (l) => {
    const out = badges ? badges(l) : [];
    if (l.tale) out.unshift('江湖上叫你：' + l.tale.t);
    return out;
  };

  /* ---------- 画面 ---------- */
  const sideCards = GAME.sideCards;
  GAME.sideCards = (c, u) => V.mirrorCard(c, u) + (sideCards ? sideCards(c, u) : '');
  const apartHtml = (l, u) => {
    const a = l.apart, { esc } = u;
    if (!a || !(a.people.length || a.only.length || a.mine.length)) return '';
    return (a.people.length ? '<table class="apart"><thead><tr><th></th><th>你的江湖</th><th>另一个江湖</th></tr></thead><tbody>' + a.people.map((p) => '<tr><th scope="row">' + esc(p.n) + '</th><td>' + esc(p.here) + '</td><td>' + esc(p.there) + '</td></tr>').join('') + '</tbody></table>' : '')
      + (a.mine.length ? '<p class="apart-only">只有这边发生过：' + esc(a.mine.join('；')) + '。</p>' : '') + (a.only.length ? '<p class="apart-only there">只有那边发生过：' + esc(a.only.join('；')) + '。</p>' : '');
  };
  // 名号摆在最前面，数字放后面
  GAME.endFirst = (l, u) => (l.tale ? '<div class="card tale-card"><p class="tale-k">江湖上后来这么叫你</p><h2>' + u.esc(l.tale.t) + '</h2><p>' + u.esc(l.tale.d) + '</p></div>' : '');
  const endCards = GAME.endCards;
  GAME.endCards = (l, u) => {
    const { esc, card } = u;
    if (!l.tale) return endCards ? endCards(l, u) : '';
    return (l.bye && l.bye.length ? card('来送你的人', '', '<ul class="bye">' + l.bye.map((b) => '<li>' + (b.id && JY.byId[b.id] ? '<canvas class="px" data-portrait="' + esc(b.id) + '" data-age="' + Math.max(6, l.to - JY.byId[b.id].born) + '"></canvas>' : '<i class="bye-dot"></i>') + '<p>' + esc(b.t) + '</p></li>').join('') + '</ul>', 'bye-card') : '')
      + V.forkCard(l, u, l.tale.t, apartHtml(l, u)) + (endCards ? endCards(l, u) : '');
  };
  const onAction = GAME.onAction;
  GAME.onAction = (a, d, api) => {
    if (a === 'fork-back') { if (B.rewind(d.id)) api.resume(); return; }
    if (onAction) onAction(a, d, api);
  };
  GAME.howto.splice(3, 0, ['另一个江湖', '你改命的那一刻，没改的那个江湖也会接着往下走。左边的卡片里能看到另一个你，命终时两个江湖摆在一起看。走完以后还能回到岔口，重选一次。']);
})();
