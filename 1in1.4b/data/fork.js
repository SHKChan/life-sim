/* 十四亿分之一 · 岔路：没走的那条路、回到那一天、独有的结局、来送你的人
 * 规则在 share/branch.js（把另一个选项真的推演到命终），画面在 share/branchview.js，这里只管哪些抉择算岔口、怎么写成话。
 *   1. 另一个你：左栏一张卡，和你同岁，一年一年往前活；他结婚、换城市、离世时，你的生平里会有一行“恍惚”（日志 kind: mirror）
 *   2. 独有的结局（life.tale）：标题由这一生最特别的选择、职业、地方拼成；原来 33 种结局仍作为图鉴的类别保留
 *   3. 来送你的人（life.bye）：谁来、带着什么来，取决于你当年对他们做过什么
 *   4. 人生树：墓志页上从任一岔口重活，走完以后树上多一枝
 * 最后载入：要包住前面所有文件的钩子。
 */
(function () {
  'use strict';
  const JY = window.JY, CN = JY.CN, GAME = JY.GAME, E = JY.engine, B = JY.branch;
  const tr = (s, v) => (JY.t ? JY.t(s, v) : s);
  const pol = (s) => (JY.polish ? JY.polish(s) : s);
  const put = (s, v) => String(s).replace(/\{(\w+)\}/g, (m, k) => (v[k] == null ? m : v[k]));
  const bare = JY.branchView.bare;

  // 换语言会把数据文件整套重载一遍，而 GAME 上的钩子还在：先取回最里面那层，免得包两层
  const raw = (f) => (f && f._own !== undefined ? f._own : f);
  const wrap = (box, k, make) => { const own = raw(box[k]); box[k] = make(own); box[k]._own = own || null; };

  /* ---------- 哪些抉择是岔口 ---------- */
  const DEEP = ['c_first_job', 'c_zhongkao', 'y_zhiyuan', 'y_zhuanke', 'y_luobang', 'y_voc18', 'y_work18', 'y_b_sib', 'y_offer', 'y_worker22', 'y_college_out', 'y_b_love',
    'y_marry', 'y_marry27', 'y_marry29', 'y_marry32', 'y_back27', 'y_b_school', 'y_startup', 'y_biz32', 'y_kid', 'y_kid31', 'y_last34', 'y_crisis31', 'y_b_debt',
    'm_35_office', 'm_35_stable', 'm_35_labor', 'm_35_own', 'm_35_none', 'm_b_child', 'm_38_marriage', 'm_42_office', 'm_42_stable', 'm_42_labor', 'm_42_own', 'm_42_none', 'm_b_sib', 'm_b_pal', 'm_60_plan'];
  const ALSO = ['c_voc_major', 'y_b_pal', 'y_love25', 'y_house', 'y_house29', 'y_kid2', 'm_37_kid2', 'm_40_nokid', 'm_47_ai', 'm_51_parents', 'm_b_love', 'm_b_debt', 'm_b_school', 'm_b_child2', 'm_55_ill', 'o_where'];
  // 一选就换了城市、家人或行当的，优先当“没走的那条路”
  const TURN = ['y_b_sib', 'y_b_love', 'y_b_school', 'y_back27', 'm_b_child'];
  const weight = (n) => (TURN.includes(n.id) ? 3 : DEEP.includes(n.id) || /^t_rewrite_\w+$/.test(n.id) ? 2 : ALSO.includes(n.id) ? 1 : 0);

  /* ---------- 近况 ---------- */
  // 只留城市名：去掉“下面的一个县城”一类的说明
  const placeOf = (g) => String(g.recall('workCity') || g.recall('city') || '').replace(/(市)?(下面|郊区)的.*$|\s*\([^)]*\)/, '');
  const state = (g, L) => ({
    job: L.info['职业'] || '', k: g.recall('job') || 'none', city: placeOf(g),
    love: g.recall('love') || 'single', kids: Number(g.recall('kids')) || 0, wed: !!g.recall('loveWed'),
    net: g.recall('money0') ? Math.round(CN.net(g) / 1e4 / 20) * 20 : null, own: ['own', 'mortgage'].includes(g.recall('house')),
  });
  const LOVE_T = { single: '单身', dating: '在恋爱', married: '成了家', divorced: '离了婚', widowed: '老伴先走了' };
  const stateLine = (s) => [s.city ? '在' + s.city : '', s.job && s.job !== '无' ? s.job : '', LOVE_T[s.love] || '', s.kids ? put('{n} 个孩子', { n: s.kids }) : '', !s.net ? '' : put('家底约 {x}', { x: CN.fmt(s.net * 1e4) })].filter(Boolean).join(' · ');

  /* ---------- 独有的结局 ----------
   * 标题 = 这一生最特别的一件事 + 身份。先看人情线，再看改命和少有人走的抉择，最后看处境。 */
  const NOUN = {
    restaurant: '饭馆老板', beauty: '理发师', grocery: '小店老板', mechanic: '修理师傅', electrician: '电工', welder: '焊工', cnc: '数控技工', renovation: '装修师傅', parcel: '快递站站长',
    maternity: '育儿嫂', eldercare: '护理员', housekeeping: '家政员', cooperative: '合作社社长', livestock: '养殖户', grower: '种粮人', construction: '建筑工', farmer: '庄稼人', worker: '工人', rider: '骑手',
    driver: '司机', shop: '店主', office: '上班族', tech: '技术员', civil: '公务员', teacher: '老师', doctor: '医生', nurse: '护士', sales: '推销员', boss: '老板', creator: '博主', soldier: '老兵', freelance: '手艺人', none: '普通人',
  };
  // 做过的选择 → 接在身份前面的半句话。同一个节点按选项下标写；没列出的不当标题
  const DEED = {
    y_b_sib: {}, y_zhuanke: { 1: '多读过一年高三' }, y_luobang: { 0: '不服气又考了一年', 2: '穿过军装' }, y_voc18: { 1: '穿过军装' },
    y_marry: { 0: '办过一场大酒席', 2: '领了证就去上班', 3: '在婚礼前转过身' }, y_back27: { 0: '在大城市没有退路', 1: '二十七岁就回了家' },
    y_startup: { 0: '押上一切创过业' }, y_kid: { 2: '为孩子放下工作', 4: '决定不要孩子' }, y_crisis31: { 1: '把话咽了一辈子', 2: '三十一岁重新开始' },
    y_last34: { 0: '赶在三十五岁前上了岸', 2: '三十四岁跳下悬崖' }, m_35_labor: { 0: '拿身体换过钱', 3: '三十五岁支起了摊子' }, m_35_own: { 1: '借钱赌过一次大的', 2: '主动把生意做小' },
    m_38_marriage: { 0: '守着一间安静的屋子', 1: '把冷掉的家捂热', 2: '三十八岁一个人搬走' }, m_42_labor: { 1: '四十二岁自己当了老板', 2: '一年回一次家' }, m_42_office: { 1: '四十二岁转了行', 2: '主动把工资减半' },
    m_55_ill: { 0: '从病床上走下来', 1: '把药费省给家里', 2: '瞒着孩子生过一场大病' }, m_60_plan: { 1: '回老家修房子', 4: '像候鸟一样过冬' },
  };
  const pickOf = (L, id) => (L.picks || []).find((p) => p.id === id && !p.auto);
  const deeds = (g, L) => {
    const out = JY.BONDS ? JY.BONDS.of(g).filter((b) => b.deed).map((b) => ({ d: b.deed, w: /wed|gave|told|took|went|confess|sorry|partner|study|walk/.test(b.state) ? 9 : 6, age: b.age || 40 })) : [];
    const rw = g.recall('rewrite');
    if (rw) out.push({ d: rw.ok ? put('{a} 岁改过一次命', { a: rw.age }) : put('{a} 岁改命没成', { a: rw.age }), w: 7, age: rw.age });
    Object.keys(DEED).forEach((id) => {
      const by = (L.pickBy || {})[id], p = pickOf(L, id), n = E.node(id);
      if (!by || by.auto || !p || !n || (p.check && !p.ok)) return;
      const i = L.forkPick && L.forkPick[id];
      const t = DEED[id][i];
      if (t) out.push({ d: t, w: p.canon ? 3 : 5, age: p.age });
    });
    const age = L.year - JY.byId[L.cid].born, kids = Number(g.recall('kids')) || 0, love = g.recall('love') || 'single', net = CN.net(g);
    if (age >= 100) out.push({ d: '看过一个世纪', w: 8, age });
    if (age < 45) out.push({ d: '没来得及变老', w: 8, age });
    if (net < 0) out.push({ d: '账还没还清', w: 4, age });
    if (g.recall('leftBehind') && g.recall('edu') === 'phd') out.push({ d: '从留守读到博士', w: 8, age: 30 });
    if (kids >= 3) out.push({ d: put('养大了 {n} 个孩子', { n: kids }), w: 5, age: 40 });
    if (love === 'single' && !kids && age >= 50) out.push({ d: '一个人过完一辈子', w: 4, age });
    if (g.recall('remarried')) out.push({ d: '晚年又遇见一个人', w: 5, age: 70 });
    if (g.recall('hukou') === 'rural' && (g.recall('tier') || 5) === 1) out.push({ d: put('从村里走到{c}', { c: placeOf(g) }), w: 4, age: 25 });
    if ((g.recall('workCity') || g.recall('city')) === g.recall('city')) out.push({ d: put('没离开过{c}', { c: placeOf(g) }), w: 3, age });
    out.push({ d: put('在{c}过日子', { c: placeOf(g) }), w: 1, age });
    return out.sort((a, b) => b.w - a.w || a.age - b.age);
  };
  const nounOf = (g) => {
    const j = g.recall('preJob') && g.recall('preJob') !== 'retired' ? g.recall('preJob') : g.recall('job');
    if (g.recall('skill') === 'elec' && j === 'freelance') return NOUN.electrician;
    return NOUN[j] || NOUN.none;
  };
  const titleOf = (g, L) => {
    const c = placeOf(g), used = B.ends(), noun = nounOf(g);
    const all = deeds(g, L).map((x) => put(!c || x.d.includes(c) ? '{deed}的{noun}' : '{deed}的{city}{noun}', { deed: x.d, noun, city: c }));
    return all.find((t) => !used.includes(t)) || all[0]; // 同一个人的几支人生不重名
  };
  // 三句话的小传：起点、最要紧的一两次岔口（照实引用当年的选择）、终点
  const taleOf = (g, L) => {
    const c = JY.byId[L.cid], age = L.year - c.born;
    const key = (L.picks || []).filter((p) => !p.auto && p.major && weight(p)).sort((a, b) => (weight(b) + (b.canon ? 0 : 1.5) + (/_b_/.test(b.id) ? 2 : 0)) - (weight(a) + (a.canon ? 0 : 1.5) + (/_b_/.test(a.id) ? 2 : 0))).slice(0, 2).sort((a, b) => a.age - b.age);
    const s = state(g, L);
    const both = ['{a} 岁离开时，有人记得你爱吃什么。', '{a} 岁离开时，家里给你留了一盏灯。', '{a} 岁离开时，饭桌上还是多摆了一副碗筷。', '{a} 岁离开时，他们正为一件小事争着说你会怎么选。'];
    const tail = s.kids && s.love !== 'single' ? both[(age + key.length + (key[0] ? key[0].age : 0)) % both.length] : s.kids ? '{a} 岁离开时，孩子记得你走路的声音。' : age < 50 ? '{a} 岁离开时，桌上还有一杯没喝完的水。' : '{a} 岁离开时，屋里的灯是你自己关的。';
    return [put('生在{p}。', { p: String(c.birthplace).replace(/([\u4e00-\u9fff]) (?=[\u4e00-\u9fff])/g, '$1') })].concat(key.map((p) => put(p.check && !p.ok ? '{a} 岁那年，想“{c}”，没有成。' : '{a} 岁那年，选了“{c}”。', { a: p.age, c: bare(p.c) })))
      .concat(put(tail, { a: age })).join('').trim();
  };

  /* ---------- 来送你的人 ---------- */
  const byeOf = (g, L) => {
    const r = (k) => g.recall(k), out = [], has = (id) => !!JY.byId[id] && !!g.knows(id) && B.outlives(id);
    const add = (w, id, s) => { if (s) out.push({ w, id: id || '', t: JY.BONDS && id ? JY.BONDS.fill(g, id, s) : s }); };
    (JY.BONDS ? JY.BONDS.of(g) : []).forEach((b) => { if (b.bye) out.push({ w: 10, id: b.face ? b.id : '', t: b.bye }); });
    if (has('sp') && r('love') === 'married' && !r('loveWed')) add(9, 'sp', ({ mended: '{n}把你的手机充满了电，放在你手边，说，有话记得打给我。', cold: '{n}摆了两副碗筷，坐了一会儿，又收走了一副。', split: '' })[r('marriage')] || (r('fight') === 'cold' ? '{n}说，那句话，等了你一辈子也没等到。说完替你理了理领子。' : '{n}往你口袋里塞了一把钥匙，怕你回来进不了门。'));
    if (has('sp') && r('love') === 'divorced') add(7, 'sp', '{n}也来了，坐在最后一排，走的时候把花摆正了。');
    if (has('sp2')) add(8, 'sp2', '{n}带来你们搭伴那年买的杯子，两只，磕破的那只是你的。');
    ['k1', 'k2', 'k3'].forEach((id, i) => {
      if (!has(id)) return;
      if (g.ageOf(id) < 14) { add(9, id, '{n}还小，问你什么时候睡醒。'); return; }
      if (i === 0) add(9, id, ({ close: '{n}把你们聊到半夜的那个夜宵摊的位置，标在了地图上。', strict: '{n}说，小时候最怕你推门进来，现在总觉得门会响。', loose: '{n}说，你从来不问，但你都知道。' })[r('kidBond')] || '{n}翻出你手机里几百条没发出去的语音，一条一条听完了。');
      else add(5, id, '{n}和你吵过最多的架，这天一句话也说不出来。');
    });
    ['fa', 'mo'].forEach((id) => { if (has(id)) add(10, id, '{n}坐在第一排，把你小时候的一件毛衣叠了又叠。'); });
    ['sib0', 'sib1'].forEach((id) => { if (has(id) && !r('b1_sib')) add(5, id, ({ share: '{n}说，爸妈的事我们一人一半，你的事，我来办。' })[r('familySibling')] || '{n}带来一张小时候的合影，两个人都缺着门牙。'); });
    if (B.outlives('gk1')) add(6, 'gk1', '{n}把你教的那首儿歌唱了一遍，唱到一半忘了词。');
    if (r('oldFriend') === 'went') add(4, '', '有个多年没见的朋友坐了一夜的车赶来，说，我结婚那年，你也是这么来的。');
    if (r('preJob') === 'teacher' || r('job') === 'teacher') add(6, '', '来了一屋子学生，有的头发也白了，站得还是按当年的高矮。');
    if (['doctor', 'nurse'].includes(r('preJob') || r('job'))) add(5, '', '有位陌生人在门口鞠了一躬，说你值夜班时给过一杯热水。');
    if (['shop', 'grocery', 'restaurant', 'beauty', 'parcel'].includes(r('preJob') || r('job'))) add(5, '', '店门口多了几束花，是老顾客放的，有人把欠的 ¥12 压在了花底下。');
    if (['soldier'].includes(r('job')) || r('army')) add(4, '', '几位老战友站成一排，喊了一声你的名字，又替你答了到。');
    if (r('petNow')) { const p = CN.pet(g); if (p) add(5, '', put('{p}趴在你的拖鞋上，谁叫也不走。', { p: p.name })); }
    if (g.s('人缘') < 30 && out.length < 3) add(3, '', '椅子摆了十把，坐了三把。');
    if (!out.length) add(1, '', '来的人不多。风把门推开了一下，又轻轻带上。');
    return out.sort((a, b) => b.w - a.w).slice(0, 5).map((x) => ({ id: x.id, t: pol(x.t) }));
  };

  /* ---------- 接到共享的岔路规则上 ---------- */
  GAME.branch = {
    weight, state, max: 14,
    ending: (g, L) => titleOf(g, L),
    onRewind: (g, L) => {
      // 重活的这一支不再占用今日同命、朋友挑战的成绩
      ['daily', 'friend'].forEach((k) => { if (L.mem[k]) delete L.mem[k]; });
    },
  };
  // 记下每个岔口选了第几项（标题要按选项写）
  wrap(E, 'choose', (own) => (i, auto) => { const L = E.get().L, id = L.queue[0]; const r = own(i, auto); if (!auto) (L.forkPick = L.forkPick || {})[id] = i; return r; });

  /* ---------- 恍惚：另一个你的日子，偶尔从生平里透出来 ---------- */
  const glimpse = (m, now, age) => {
    const s = now.state, p = now.prev;
    if (age === m.to) return put('你忽然心口一紧，说不上为什么。{a} 岁那年要是选了“{o}”，另一个你，就是在今年走的。', { a: m.age, o: bare(m.o) });
    if (!s || !p || now.since !== age) return '';
    const v = { a: m.age, o: bare(m.o), city: s.city, job: s.job, n: s.kids };
    if (s.love !== p.love && s.love === 'married') return put('路过一家办喜事的酒楼，你多看了两眼。{a} 岁那年要是选了“{o}”，今年在{city}结婚的，会是你。', v);
    if (s.love !== p.love && s.love === 'divorced') return put('夜里醒来，你觉得屋里少了个人，又想不起是谁。那个选了“{o}”的你，今年离了婚。', v);
    if (s.kids > p.kids) return put('你梦见自己抱着一个孩子，很沉，醒来手臂还是酸的。那个选了“{o}”的你，今年有了第 {n} 个孩子。', v);
    if (s.city !== p.city && s.city) return put('车站的大屏滚过“{city}”两个字，你站住看了一会儿。那个选了“{o}”的你，今年搬去了那里。', v);
    if (s.k !== p.k && s.job && s.k !== 'retired' && s.k !== 'none') return put('你在街上看见一个背影，像极了自己。那个选了“{o}”的你，如今的身份是：{job}。', v);
    return '';
  };
  const yearEnd = JY.ECON.yearEnd;
  JY.ECON.yearEnd = (g, age) => {
    yearEnd(g, age);
    const L = E.get().L;
    if (!L || L.death || B.simming() || age < 18) return;
    const m = B.mirror();
    if (!m) return;
    const last = g.recall('glimpse') || 0;
    if (age > m.to || (age !== m.to && age - last < 8) || age <= m.age) return;
    const t = glimpse(m, B.mirrorAt(m, age), age);
    if (t) { g.remember('glimpse', age); g.log(t, 'mirror'); }
  };

  /* ---------- 命终 ---------- */
  const onFinish = GAME.engine.onFinish;
  GAME.engine.onFinish = (g, life) => {
    onFinish(g, life);
    const L = E.get().L;
    life.tale = { t: titleOf(g, L), d: taleOf(g, L) };
    life.bye = byeOf(g, L);
  };
  wrap(GAME.share, 'story', (story) => (l) => { const s = story(l); if (l.tale) s.end = { t: l.tale.t, d: l.tale.d }; return s; });
  wrap(GAME.share, 'summary', (summary) => (l) => {
    const out = summary(l);
    if (l.bye && l.bye[0]) out.splice(-1, 0, tr('来送我的人里，') + l.bye[0].t);
    if (l.mirror) out.splice(-1, 0, put('没走的那条路上，另一个我活到了 {n} 岁，成了“{t}”。', { n: l.mirror.to, t: l.mirror.end }));
    return out;
  });

  /* ---------- 画面 ---------- */
  const V = JY.branchView;
  GAME.branch.words = {
    other: '另一个你', age: '{n} 岁', chose: '{a} 岁那年，你选了“{c}”。这一位选了“{o}”。', gone: '走到 {n} 岁为止。',
    tree: '人生树', lived: '{a} 岁选了“{c}”，活到 {n} 岁', more: '你比另一个你多看了 {n} 年的日出。', less: '另一个你，还替你多活了 {n} 年。', same: '你们几乎同时合上了眼。',
    picked: '选了“{c}”，没选“{o}”', back: '回到这天', lead: '想回到哪一天？之前的日子原样保留，从那一天起重新选。', rest: '还有 {n} 个岔口',
    split: '从这一天起，有两个你。', splitMore: '另一条路，在身后慢慢变窄。',
    title: '没走的那条路', titleBack: '回到那一天', runs: '同一个人，已经活过 {n} 种',
  };
  GAME.branch.line = stateLine;
  wrap(GAME, 'sideCards', (own) => (c, u) => (own ? own(c, u) : '') + V.mirrorCard(c, u));
  const byeCard = (l, u) => (l.bye && l.bye.length ? u.card('来送你的人', '', '<ul class="bye">' + l.bye.map((b) => '<li>' + (b.id ? '<canvas class="px" data-portrait="' + u.esc(b.id) + '" data-age="' + Math.max(6, l.to - ((JY.byId[b.id] || {}).born || l.born)) + '"></canvas>' : '<i class="bye-dot"></i>') + '<p>' + u.esc(b.t) + '</p></li>').join('') + '</ul>', 'bye-card') : '');

  wrap(GAME, 'endLayout', (endLayout) => (l, u) => {
    if (!l.tale) return endLayout(l, u);
    // 主标题换成独有的一句，原来的结局名放到下面当类别
    const kind = l.end, shown = Object.assign({}, l, { end: { t: l.tale.t, d: l.tale.d } });
    const tag = kind ? '<p class="end-kind">' + u.esc(put('收入图鉴：{t}', { t: kind.t })) + (l.newEnd ? '<em>' + u.esc('新') + '</em>' : '') + '</p>' : '';
    return endLayout(shown, u).replace('</section>', tag + '</section>' + byeCard(l, u) + V.forkCard(l, u, l.tale.t));
  });
  wrap(GAME, 'onAction', (onAction) => (a, d, api) => {
    if (a === 'fork-back') { if (B.rewind(d.id)) api.resume(); return; }
    if (onAction) onAction(a, d, api);
  });
  const TIP = ['没走的那条路', '你做重大决定时，没选的那条路也会真的往下活。另一个你和你同岁，在左边的卡片里。离世以后，还能回到任何一个岔口，换一种活法。'];
  if (!GAME.howto.includes(GAME._forkTip)) { GAME._forkTip = TIP; GAME.howto.splice(4, 0, TIP); } else GAME.howto[GAME.howto.indexOf(GAME._forkTip)] = GAME._forkTip = TIP;
})();
