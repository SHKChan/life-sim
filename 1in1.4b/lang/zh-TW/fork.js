/* 由 share/tools/tw.py 从简体版生成（OpenCC s2twp），不要手改。 */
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
  const LOVE_T = { single: '單身', dating: '在戀愛', married: '成了家', divorced: '離了婚', widowed: '老伴先走了' };
  const stateLine = (s) => [s.city ? '在' + s.city : '', s.job && s.job !== '無' ? s.job : '', LOVE_T[s.love] || '', s.kids ? put('{n} 個孩子', { n: s.kids }) : '', !s.net ? '' : put('家底約 {x}', { x: CN.fmt(s.net * 1e4) })].filter(Boolean).join(' · ');

  /* ---------- 独有的结局 ----------
   * 标题 = 这一生最特别的一件事 + 身份。先看人情线，再看改命和少有人走的抉择，最后看处境。 */
  const NOUN = {
    restaurant: '飯館老闆', beauty: '理髮師', grocery: '小店老闆', mechanic: '修理師傅', electrician: '電工', welder: '焊工', cnc: '數控技工', renovation: '裝修師傅', parcel: '快遞站站長',
    maternity: '育兒嫂', eldercare: '護理員', housekeeping: '家政員', cooperative: '合作社社長', livestock: '養殖戶', grower: '種糧人', construction: '建築工', farmer: '莊稼人', worker: '工人', rider: '騎手',
    driver: '司機', shop: '店主', office: '上班族', tech: '技術員', civil: '公務員', teacher: '老師', doctor: '醫生', nurse: '護士', sales: '推銷員', boss: '老闆', creator: '博主', soldier: '老兵', freelance: '手藝人', none: '普通人',
  };
  // 做过的选择 → 接在身份前面的半句话。同一个节点按选项下标写；没列出的不当标题
  const DEED = {
    y_b_sib: {}, y_zhuanke: { 1: '多讀過一年高三' }, y_luobang: { 0: '不服氣又考了一年', 2: '穿過軍裝' }, y_voc18: { 1: '穿過軍裝' },
    y_marry: { 0: '辦過一場大酒席', 2: '領了證就去上班', 3: '在婚禮前轉過身' }, y_back27: { 0: '在大城市沒有退路', 1: '二十七歲就回了家' },
    y_startup: { 0: '押上一切創過業' }, y_kid: { 2: '為孩子放下工作', 4: '決定不要孩子' }, y_crisis31: { 1: '把話嚥了一輩子', 2: '三十一歲重新開始' },
    y_last34: { 0: '趕在三十五歲前上了岸', 2: '三十四歲跳下懸崖' }, m_35_labor: { 0: '拿身體換過錢', 3: '三十五歲支起了攤子' }, m_35_own: { 1: '借錢賭過一次大的', 2: '主動把生意做小' },
    m_38_marriage: { 0: '守著一間安靜的屋子', 1: '把冷掉的家捂熱', 2: '三十八歲一個人搬走' }, m_42_labor: { 1: '四十二歲自己當了老闆', 2: '一年回一次家' }, m_42_office: { 1: '四十二歲轉了行', 2: '主動把工資減半' },
    m_55_ill: { 0: '從病床上走下來', 1: '把藥費省給家裡', 2: '瞞著孩子生過一場大病' }, m_60_plan: { 1: '回老家修房子', 4: '像候鳥一樣過冬' },
  };
  const pickOf = (L, id) => (L.picks || []).find((p) => p.id === id && !p.auto);
  const deeds = (g, L) => {
    const out = JY.BONDS ? JY.BONDS.of(g).filter((b) => b.deed).map((b) => ({ d: b.deed, w: /wed|gave|told|took|went|confess|sorry|partner|study|walk/.test(b.state) ? 9 : 6, age: b.age || 40 })) : [];
    const rw = g.recall('rewrite');
    if (rw) out.push({ d: rw.ok ? put('{a} 歲改過一次命', { a: rw.age }) : put('{a} 歲改命沒成', { a: rw.age }), w: 7, age: rw.age });
    Object.keys(DEED).forEach((id) => {
      const by = (L.pickBy || {})[id], p = pickOf(L, id), n = E.node(id);
      if (!by || by.auto || !p || !n || (p.check && !p.ok)) return;
      const i = L.forkPick && L.forkPick[id];
      const t = DEED[id][i];
      if (t) out.push({ d: t, w: p.canon ? 3 : 5, age: p.age });
    });
    const age = L.year - JY.byId[L.cid].born, kids = Number(g.recall('kids')) || 0, love = g.recall('love') || 'single', net = CN.net(g);
    if (age >= 100) out.push({ d: '看過一個世紀', w: 8, age });
    if (age < 45) out.push({ d: '沒來得及變老', w: 8, age });
    if (net < 0) out.push({ d: '賬還沒還清', w: 4, age });
    if (g.recall('leftBehind') && g.recall('edu') === 'phd') out.push({ d: '從留守讀到博士', w: 8, age: 30 });
    if (kids >= 3) out.push({ d: put('養大了 {n} 個孩子', { n: kids }), w: 5, age: 40 });
    if (love === 'single' && !kids && age >= 50) out.push({ d: '一個人過完一輩子', w: 4, age });
    if (g.recall('remarried')) out.push({ d: '晚年又遇見一個人', w: 5, age: 70 });
    if (g.recall('hukou') === 'rural' && (g.recall('tier') || 5) === 1) out.push({ d: put('從村裡走到{c}', { c: placeOf(g) }), w: 4, age: 25 });
    if ((g.recall('workCity') || g.recall('city')) === g.recall('city')) out.push({ d: put('沒離開過{c}', { c: placeOf(g) }), w: 3, age });
    out.push({ d: put('在{c}過日子', { c: placeOf(g) }), w: 1, age });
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
    const both = ['{a} 歲離開時，有人記得你愛吃什麼。', '{a} 歲離開時，家裡給你留了一盞燈。', '{a} 歲離開時，飯桌上還是多擺了一副碗筷。', '{a} 歲離開時，他們正為一件小事爭著說你會怎麼選。'];
    const tail = s.kids && s.love !== 'single' ? both[(age + key.length + (key[0] ? key[0].age : 0)) % both.length] : s.kids ? '{a} 歲離開時，孩子記得你走路的聲音。' : age < 50 ? '{a} 歲離開時，桌上還有一杯沒喝完的水。' : '{a} 歲離開時，屋裡的燈是你自己關的。';
    return [put('生在{p}。', { p: String(c.birthplace).replace(/([\u4e00-\u9fff]) (?=[\u4e00-\u9fff])/g, '$1') })].concat(key.map((p) => put(p.check && !p.ok ? '{a} 歲那年，想“{c}”，沒有成。' : '{a} 歲那年，選了“{c}”。', { a: p.age, c: bare(p.c) })))
      .concat(put(tail, { a: age })).join('').trim();
  };

  /* ---------- 来送你的人 ---------- */
  const byeOf = (g, L) => {
    const r = (k) => g.recall(k), out = [], has = (id) => !!JY.byId[id] && !!g.knows(id) && B.outlives(id);
    const add = (w, id, s) => { if (s) out.push({ w, id: id || '', t: JY.BONDS && id ? JY.BONDS.fill(g, id, s) : s }); };
    (JY.BONDS ? JY.BONDS.of(g) : []).forEach((b) => { if (b.bye) out.push({ w: 10, id: b.face ? b.id : '', t: b.bye }); });
    if (has('sp') && r('love') === 'married' && !r('loveWed')) add(9, 'sp', ({ mended: '{n}把你的手機充滿了電，放在你手邊，說，有話記得打給我。', cold: '{n}擺了兩副碗筷，坐了一會兒，又收走了一副。', split: '' })[r('marriage')] || (r('fight') === 'cold' ? '{n}說，那句話，等了你一輩子也沒等到。說完替你理了理領子。' : '{n}往你口袋裡塞了一把鑰匙，怕你回來進不了門。'));
    if (has('sp') && r('love') === 'divorced') add(7, 'sp', '{n}也來了，坐在最後一排，走的時候把花擺正了。');
    if (has('sp2')) add(8, 'sp2', '{n}帶來你們搭伴那年買的杯子，兩隻，磕破的那只是你的。');
    ['k1', 'k2', 'k3'].forEach((id, i) => {
      if (!has(id)) return;
      if (g.ageOf(id) < 14) { add(9, id, '{n}還小，問你什麼時候睡醒。'); return; }
      if (i === 0) add(9, id, ({ close: '{n}把你們聊到半夜的那個夜宵攤的位置，標在了地圖上。', strict: '{n}說，小時候最怕你推門進來，現在總覺得門會響。', loose: '{n}說，你從來不問，但你都知道。' })[r('kidBond')] || '{n}翻出你手機裡幾百條沒發出去的語音，一條一條聽完了。');
      else add(5, id, '{n}和你吵過最多的架，這天一句話也說不出來。');
    });
    ['fa', 'mo'].forEach((id) => { if (has(id)) add(10, id, '{n}坐在第一排，把你小時候的一件毛衣疊了又疊。'); });
    ['sib0', 'sib1'].forEach((id) => { if (has(id) && !r('b1_sib')) add(5, id, ({ share: '{n}說，爸媽的事我們一人一半，你的事，我來辦。' })[r('familySibling')] || '{n}帶來一張小時候的合影，兩個人都缺著門牙。'); });
    if (B.outlives('gk1')) add(6, 'gk1', '{n}把你教的那首兒歌唱了一遍，唱到一半忘了詞。');
    if (r('oldFriend') === 'went') add(4, '', '有個多年沒見的朋友坐了一夜的車趕來，說，我結婚那年，你也是這麼來的。');
    if (r('preJob') === 'teacher' || r('job') === 'teacher') add(6, '', '來了一屋子學生，有的頭髮也白了，站得還是按當年的高矮。');
    if (['doctor', 'nurse'].includes(r('preJob') || r('job'))) add(5, '', '有位陌生人在門口鞠了一躬，說你值夜班時給過一杯熱水。');
    if (['shop', 'grocery', 'restaurant', 'beauty', 'parcel'].includes(r('preJob') || r('job'))) add(5, '', '店門口多了幾束花，是老顧客放的，有人把欠的 ¥12 壓在了花底下。');
    if (['soldier'].includes(r('job')) || r('army')) add(4, '', '幾位老戰友站成一排，喊了一聲你的名字，又替你答了到。');
    if (r('petNow')) { const p = CN.pet(g); if (p) add(5, '', put('{p}趴在你的拖鞋上，誰叫也不走。', { p: p.name })); }
    if (g.s('人缘') < 30 && out.length < 3) add(3, '', '椅子擺了十把，坐了三把。');
    if (!out.length) add(1, '', '來的人不多。風把門推開了一下，又輕輕帶上。');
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
    if (age === m.to) return put('你忽然心口一緊，說不上為什麼。{a} 歲那年要是選了“{o}”，另一個你，就是在今年走的。', { a: m.age, o: bare(m.o) });
    if (!s || !p || now.since !== age) return '';
    const v = { a: m.age, o: bare(m.o), city: s.city, job: s.job, n: s.kids };
    if (s.love !== p.love && s.love === 'married') return put('路過一家辦喜事的酒樓，你多看了兩眼。{a} 歲那年要是選了“{o}”，今年在{city}結婚的，會是你。', v);
    if (s.love !== p.love && s.love === 'divorced') return put('夜裡醒來，你覺得屋裡少了個人，又想不起是誰。那個選了“{o}”的你，今年離了婚。', v);
    if (s.kids > p.kids) return put('你夢見自己抱著一個孩子，很沉，醒來手臂還是酸的。那個選了“{o}”的你，今年有了第 {n} 個孩子。', v);
    if (s.city !== p.city && s.city) return put('車站的大屏滾過“{city}”兩個字，你站住看了一會兒。那個選了“{o}”的你，今年搬去了那裡。', v);
    if (s.k !== p.k && s.job && s.k !== 'retired' && s.k !== 'none') return put('你在街上看見一個背影，像極了自己。那個選了“{o}”的你，如今的身份是：{job}。', v);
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
    if (l.bye && l.bye[0]) out.splice(-1, 0, tr('來送我的人裡，') + l.bye[0].t);
    if (l.mirror) out.splice(-1, 0, put('沒走的那條路上，另一個我活到了 {n} 歲，成了“{t}”。', { n: l.mirror.to, t: l.mirror.end }));
    return out;
  });

  /* ---------- 画面 ---------- */
  const V = JY.branchView;
  GAME.branch.words = {
    other: '另一個你', age: '{n} 歲', chose: '{a} 歲那年，你選了“{c}”。這一位選了“{o}”。', gone: '走到 {n} 歲為止。',
    tree: '人生樹', lived: '{a} 歲選了“{c}”，活到 {n} 歲', more: '你比另一個你多看了 {n} 年的日出。', less: '另一個你，還替你多活了 {n} 年。', same: '你們幾乎同時合上了眼。',
    picked: '選了“{c}”，沒選“{o}”', back: '回到這天', lead: '想回到哪一天？之前的日子原樣保留，從那一天起重新選。', rest: '還有 {n} 個岔口',
    split: '從這一天起，有兩個你。', splitMore: '另一條路，在身後慢慢變窄。',
    title: '沒走的那條路', titleBack: '回到那一天', runs: '同一個人，已經活過 {n} 種',
  };
  GAME.branch.line = stateLine;
  wrap(GAME, 'sideCards', (own) => (c, u) => (own ? own(c, u) : '') + V.mirrorCard(c, u));
  const byeCard = (l, u) => (l.bye && l.bye.length ? u.card('來送你的人', '', '<ul class="bye">' + l.bye.map((b) => '<li>' + (b.id ? '<canvas class="px" data-portrait="' + u.esc(b.id) + '" data-age="' + Math.max(6, l.to - ((JY.byId[b.id] || {}).born || l.born)) + '"></canvas>' : '<i class="bye-dot"></i>') + '<p>' + u.esc(b.t) + '</p></li>').join('') + '</ul>', 'bye-card') : '');

  wrap(GAME, 'endLayout', (endLayout) => (l, u) => {
    if (!l.tale) return endLayout(l, u);
    // 主标题换成独有的一句，原来的结局名放到下面当类别
    const kind = l.end, shown = Object.assign({}, l, { end: { t: l.tale.t, d: l.tale.d } });
    const tag = kind ? '<p class="end-kind">' + u.esc(put('收入圖鑑：{t}', { t: kind.t })) + (l.newEnd ? '<em>' + u.esc('新') + '</em>' : '') + '</p>' : '';
    return endLayout(shown, u).replace('</section>', tag + '</section>' + byeCard(l, u) + V.forkCard(l, u, l.tale.t));
  });
  wrap(GAME, 'onAction', (onAction) => (a, d, api) => {
    if (a === 'fork-back') { if (B.rewind(d.id)) api.resume(); return; }
    if (onAction) onAction(a, d, api);
  });
  const TIP = ['沒走的那條路', '你做重大決定時，沒選的那條路也會真的往下活。另一個你和你同歲，在左邊的卡片裡。離世以後，還能回到任何一個岔口，換一種活法。'];
  if (!GAME.howto.includes(GAME._forkTip)) { GAME._forkTip = TIP; GAME.howto.splice(4, 0, TIP); } else GAME.howto[GAME.howto.indexOf(GAME._forkTip)] = GAME._forkTip = TIP;
})();
