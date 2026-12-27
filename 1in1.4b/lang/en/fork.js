/* 由 share/tools/tr.js 从 data/fork.js 和 lang/en/tr/fork.json 生成，不要手改。 */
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
  const LOVE_T = { single: 'single', dating: 'seeing someone', married: 'married', divorced: 'divorced', widowed: 'widowed' };
  const stateLine = (s) => [s.city ? 'in ' + s.city : '', s.job && s.job !== '无' ? s.job : '', LOVE_T[s.love] || '', s.kids ? put('{n} kid(s)', { n: s.kids }) : '', !s.net ? '' : put('worth about {x}', { x: CN.fmt(s.net * 1e4) })].filter(Boolean).join(' · ');

  /* ---------- 独有的结局 ----------
   * 标题 = 这一生最特别的一件事 + 身份。先看人情线，再看改命和少有人走的抉择，最后看处境。 */
  const NOUN = {
    restaurant: 'restaurant owner', beauty: 'hairdresser', grocery: 'corner-shop owner', mechanic: 'repairman', electrician: 'electrician', welder: 'welder', cnc: 'machinist', renovation: 'renovator', parcel: 'parcel depot manager',
    maternity: 'nanny', eldercare: 'carer', housekeeping: 'housekeeper', cooperative: 'co-op head', livestock: 'livestock farmer', grower: 'grain grower', construction: 'builder', farmer: 'farmer', worker: 'worker', rider: 'delivery rider',
    driver: 'driver', shop: 'shopkeeper', office: 'office worker', tech: 'technician', civil: 'civil servant', teacher: 'teacher', doctor: 'doctor', nurse: 'nurse', sales: 'salesperson', boss: 'business owner', creator: 'vlogger', soldier: 'veteran', freelance: 'freelancer', none: 'ordinary soul',
  };
  // 做过的选择 → 接在身份前面的半句话。同一个节点按选项下标写；没列出的不当标题
  const DEED = {
    y_b_sib: {}, y_zhuanke: { 1: 'did senior year twice' }, y_luobang: { 0: 'refused to lose and sat the exam again', 2: 'once wore a uniform' }, y_voc18: { 1: 'once wore a uniform' },
    y_marry: { 0: 'threw a big wedding', 2: 'signed the papers and went back to work', 3: 'turned around before the wedding' }, y_back27: { 0: 'left no way back from the big city', 1: 'went home at twenty-seven' },
    y_startup: { 0: 'bet everything on a startup' }, y_kid: { 2: 'gave up work for a child', 4: 'decided against children' }, y_crisis31: { 1: 'swallowed the words for a lifetime', 2: 'started over at thirty-one' },
    y_last34: { 0: 'got a safe job just before thirty-five', 2: 'jumped off the cliff at thirty-four' }, m_35_labor: { 0: 'traded health for money', 3: 'set up a stall at thirty-five' }, m_35_own: { 1: 'borrowed for one big gamble', 2: 'chose to keep the business small' },
    m_38_marriage: { 0: 'kept a quiet house', 1: 'warmed up a cold marriage', 2: 'moved out alone at thirty-eight' }, m_42_labor: { 1: 'became the boss at forty-two', 2: 'went home once a year' }, m_42_office: { 1: 'changed trades at forty-two', 2: 'chose half the pay' },
    m_55_ill: { 0: 'walked away from a sickbed', 1: 'saved the medicine money for the family', 2: 'hid a serious illness from the kids' }, m_60_plan: { 1: 'went home to fix up the house', 4: 'wintered in the south like a bird' },
  };
  const pickOf = (L, id) => (L.picks || []).find((p) => p.id === id && !p.auto);
  const deeds = (g, L) => {
    const out = JY.BONDS ? JY.BONDS.of(g).filter((b) => b.deed).map((b) => ({ d: b.deed, w: /wed|gave|told|took|went|confess|sorry|partner|study|walk/.test(b.state) ? 9 : 6, age: b.age || 40 })) : [];
    const rw = g.recall('rewrite');
    if (rw) out.push({ d: rw.ok ? put('changed fate at {a}', { a: rw.age }) : put('tried to change fate at {a}', { a: rw.age }), w: 7, age: rw.age });
    Object.keys(DEED).forEach((id) => {
      const by = (L.pickBy || {})[id], p = pickOf(L, id), n = E.node(id);
      if (!by || by.auto || !p || !n || (p.check && !p.ok)) return;
      const i = L.forkPick && L.forkPick[id];
      const t = DEED[id][i];
      if (t) out.push({ d: t, w: p.canon ? 3 : 5, age: p.age });
    });
    const age = L.year - JY.byId[L.cid].born, kids = Number(g.recall('kids')) || 0, love = g.recall('love') || 'single', net = CN.net(g);
    if (age >= 100) out.push({ d: 'saw a whole century', w: 8, age });
    if (age < 45) out.push({ d: 'never got to grow old', w: 8, age });
    if (net < 0) out.push({ d: 'died still in debt', w: 4, age });
    if (g.recall('leftBehind') && g.recall('edu') === 'phd') out.push({ d: 'went from left-behind child to PhD', w: 8, age: 30 });
    if (kids >= 3) out.push({ d: put('raised {n} children', { n: kids }), w: 5, age: 40 });
    if (love === 'single' && !kids && age >= 50) out.push({ d: 'lived a whole life alone', w: 4, age });
    if (g.recall('remarried')) out.push({ d: 'met someone new late in life', w: 5, age: 70 });
    if (g.recall('hukou') === 'rural' && (g.recall('tier') || 5) === 1) out.push({ d: put('walked from a village to {c}', { c: placeOf(g) }), w: 4, age: 25 });
    if ((g.recall('workCity') || g.recall('city')) === g.recall('city')) out.push({ d: put('never left {c}', { c: placeOf(g) }), w: 3, age });
    out.push({ d: put('lived out life in {c}', { c: placeOf(g) }), w: 1, age });
    return out.sort((a, b) => b.w - a.w || a.age - b.age);
  };
  const nounOf = (g) => {
    const j = g.recall('preJob') && g.recall('preJob') !== 'retired' ? g.recall('preJob') : g.recall('job');
    if (g.recall('skill') === 'elec' && j === 'freelance') return NOUN.electrician;
    return NOUN[j] || NOUN.none;
  };
  const titleOf = (g, L) => {
    const c = placeOf(g), used = B.ends(), noun = nounOf(g);
    const all = deeds(g, L).map((x) => put(!c || x.d.includes(c) ? 'The {noun} who {deed}' : 'The {city} {noun} who {deed}', { deed: x.d, noun, city: c }));
    return all.find((t) => !used.includes(t)) || all[0]; // 同一个人的几支人生不重名
  };
  // 三句话的小传：起点、最要紧的一两次岔口（照实引用当年的选择）、终点
  const taleOf = (g, L) => {
    const c = JY.byId[L.cid], age = L.year - c.born;
    const key = (L.picks || []).filter((p) => !p.auto && p.major && weight(p)).sort((a, b) => (weight(b) + (b.canon ? 0 : 1.5) + (/_b_/.test(b.id) ? 2 : 0)) - (weight(a) + (a.canon ? 0 : 1.5) + (/_b_/.test(a.id) ? 2 : 0))).slice(0, 2).sort((a, b) => a.age - b.age);
    const s = state(g, L);
    const both = ['Left at {a}, and someone still remembers your favorite dish.', 'Left at {a}, and a light was kept on at home.', 'Left at {a}, and one more bowl was still set at the table.', 'Left at {a}, while they argued over some small thing and what you would have chosen.'];
    const tail = s.kids && s.love !== 'single' ? both[(age + key.length + (key[0] ? key[0].age : 0)) % both.length] : s.kids ? 'Left at {a}, and a child still remembers the sound of your steps.' : age < 50 ? 'Left at {a}, with a glass of water still half full on the table.' : 'Left at {a}, and turned out the light with your own hand.';
    return [put('Born in {p}. ', { p: String(c.birthplace).replace(/([\u4e00-\u9fff]) (?=[\u4e00-\u9fff])/g, '$1') })].concat(key.map((p) => put(p.check && !p.ok ? 'At {a}, tried for “{c}”, and it didn\'t work out. ' : 'At {a}, chose “{c}”. ', { a: p.age, c: bare(p.c) })))
      .concat(put(tail, { a: age })).join('').trim();
  };

  /* ---------- 来送你的人 ---------- */
  const byeOf = (g, L) => {
    const r = (k) => g.recall(k), out = [], has = (id) => !!JY.byId[id] && !!g.knows(id) && B.outlives(id);
    const add = (w, id, s) => { if (s) out.push({ w, id: id || '', t: JY.BONDS && id ? JY.BONDS.fill(g, id, s) : s }); };
    (JY.BONDS ? JY.BONDS.of(g) : []).forEach((b) => { if (b.bye) out.push({ w: 10, id: b.face ? b.id : '', t: b.bye }); });
    if (has('sp') && r('love') === 'married' && !r('loveWed')) add(9, 'sp', ({ mended: '{n} charged your phone all the way and left it by your hand, saying, call me if there\'s anything.', cold: '{n} set out two bowls, sat for a while, then took one away.', split: '' })[r('marriage')] || (r('fight') === 'cold' ? '{n} said, I waited all my life for you to say it. Then straightened your collar.' : '{n} slipped a key into your pocket, in case you come back and can\'t get in.'));
    if (has('sp') && r('love') === 'divorced') add(7, 'sp', '{n} came too, sat in the last row and straightened the flowers on the way out.');
    if (has('sp2')) add(8, 'sp2', '{n} brought the two cups you bought the year you moved in together. The chipped one is yours.');
    ['k1', 'k2', 'k3'].forEach((id, i) => {
      if (!has(id)) return;
      if (g.ageOf(id) < 14) { add(9, id, '{n} is still little, and asks when you\'ll wake up.'); return; }
      if (i === 0) add(9, id, ({ close: '{n} marked a place on the map: the night stall where you two talked until midnight.', strict: '{n} said, as a kid I dreaded you coming through that door. Now I keep thinking I hear it.', loose: '{n} said, you never asked, but you always knew.' })[r('kidBond')] || '{n} found hundreds of unsent voice messages in your phone and listened to every one.');
      else add(5, id, '{n}, who argued with you the most, couldn\'t say a word that day.');
    });
    ['fa', 'mo'].forEach((id) => { if (has(id)) add(10, id, '{n} sat in the front row, folding a sweater from your childhood over and over.'); });
    ['sib0', 'sib1'].forEach((id) => { if (has(id) && !r('b1_sib')) add(5, id, ({ share: '{n} said, we split everything for Mom and Dad. This one I\'ll take care of.' })[r('familySibling')] || '{n} brought a photo of the two of you as kids, both missing front teeth.'); });
    if (B.outlives('gk1')) add(6, 'gk1', '{n} sang the nursery song you taught, and forgot the words halfway.');
    if (r('oldFriend') === 'went') add(4, '', 'A friend you hadn\'t seen in years rode all night to get here, and said, that\'s how you came to my wedding.');
    if (r('preJob') === 'teacher' || r('job') === 'teacher') add(6, '', 'A roomful of students came. Some have white hair now, and still lined up by the heights they used to be.');
    if (['doctor', 'nurse'].includes(r('preJob') || r('job'))) add(5, '', 'A stranger bowed at the door and said you once gave them a cup of hot water on a night shift.');
    if (['shop', 'grocery', 'restaurant', 'beauty', 'parcel'].includes(r('preJob') || r('job'))) add(5, '', 'Bouquets appeared at the shop door, left by regulars. Someone had tucked the $2 they owed under the flowers.');
    if (['soldier'].includes(r('job')) || r('army')) add(4, '', 'A few old comrades stood in line, called out your name, and answered “present” for you.');
    if (r('petNow')) { const p = CN.pet(g); if (p) add(5, '', put('{p} is lying on your slippers and won\'t budge for anyone.', { p: p.name })); }
    if (g.s('人缘') < 30 && out.length < 3) add(3, '', 'Ten chairs were set out. Three were used.');
    if (!out.length) add(1, '', 'Not many came. The wind pushed the door open a little, then gently closed it.');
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
    if (age === m.to) return put('Your chest tightens all of a sudden and you can\'t say why. If you had chosen “{o}” at {a}, this is the year the other you died.', { a: m.age, o: bare(m.o) });
    if (!s || !p || now.since !== age) return '';
    const v = { a: m.age, o: bare(m.o), city: s.city, job: s.job, n: s.kids };
    if (s.love !== p.love && s.love === 'married') return put('You pass a restaurant with a wedding inside and look twice. If you had chosen “{o}” at {a}, you\'d be the one getting married this year, in {city}.', v);
    if (s.love !== p.love && s.love === 'divorced') return put('You wake at night feeling someone is missing from the room, and can\'t think who. The you who chose “{o}” got divorced this year.', v);
    if (s.kids > p.kids) return put('You dream of holding a child, a heavy one, and wake with sore arms. The you who chose “{o}” had child number {n} this year.', v);
    if (s.city !== p.city && s.city) return put('The word “{city}” scrolls across the station screen and you stop to look. The you who chose “{o}” moved there this year.', v);
    if (s.k !== p.k && s.job && s.k !== 'retired' && s.k !== 'none') return put('You see someone\'s back in the street that looks just like yours. The you who chose “{o}” has a new line on the card: {job}.', v);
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
    if (l.bye && l.bye[0]) out.splice(-1, 0, tr('Among those who came to see me off: ') + l.bye[0].t);
    if (l.mirror) out.splice(-1, 0, put('On the road not taken, another me lived to {n}. “{t}”.', { n: l.mirror.to, t: l.mirror.end }));
    return out;
  });

  /* ---------- 画面 ---------- */
  const V = JY.branchView;
  GAME.branch.words = {
    other: 'The other you', age: 'Age {n}', chose: 'At {a}, you chose “{c}”. This one chose “{o}”.', gone: 'Made it to {n}.',
    tree: 'Tree of lives', lived: 'Chose “{c}” at {a}, lived to {n}', more: 'You saw {n} more years of sunrises than the other you.', less: 'The other you lived {n} years longer, on your behalf.', same: 'You both closed your eyes at almost the same time.',
    picked: 'Chose “{c}”, not “{o}”', back: 'Back to this day', lead: 'Which day would you go back to? Everything before it stays as it was. From that day on, you choose again.', rest: '{n} more turning points',
    split: 'From this day on, there are two of you.', splitMore: 'Behind you, the other road slowly narrows.',
    title: 'The road not taken', titleBack: 'Back to that day', runs: 'One person, {n} lives lived so far',
  };
  GAME.branch.line = stateLine;
  wrap(GAME, 'sideCards', (own) => (c, u) => (own ? own(c, u) : '') + V.mirrorCard(c, u));
  const byeCard = (l, u) => (l.bye && l.bye.length ? u.card('Those who came to see you off', '', '<ul class="bye">' + l.bye.map((b) => '<li>' + (b.id ? '<canvas class="px" data-portrait="' + u.esc(b.id) + '" data-age="' + Math.max(6, l.to - ((JY.byId[b.id] || {}).born || l.born)) + '"></canvas>' : '<i class="bye-dot"></i>') + '<p>' + u.esc(b.t) + '</p></li>').join('') + '</ul>', 'bye-card') : '');

  wrap(GAME, 'endLayout', (endLayout) => (l, u) => {
    if (!l.tale) return endLayout(l, u);
    // 主标题换成独有的一句，原来的结局名放到下面当类别
    const kind = l.end, shown = Object.assign({}, l, { end: { t: l.tale.t, d: l.tale.d } });
    const tag = kind ? '<p class="end-kind">' + u.esc(put('Added to your album: {t}', { t: kind.t })) + (l.newEnd ? '<em>' + u.esc('New') + '</em>' : '') + '</p>' : '';
    return endLayout(shown, u).replace('</section>', tag + '</section>' + byeCard(l, u) + V.forkCard(l, u, l.tale.t));
  });
  wrap(GAME, 'onAction', (onAction) => (a, d, api) => {
    if (a === 'fork-back') { if (B.rewind(d.id)) api.resume(); return; }
    if (onAction) onAction(a, d, api);
  });
  const TIP = ['The road not taken', 'When you make a big decision, the option you didn\'t pick keeps living too. The other you is the same age as you, in the card on the left. After you die, you can go back to any turning point and live it another way.'];
  if (!GAME.howto.includes(GAME._forkTip)) { GAME._forkTip = TIP; GAME.howto.splice(4, 0, TIP); } else GAME.howto[GAME.howto.indexOf(GAME._forkTip)] = GAME._forkTip = TIP;
})();
