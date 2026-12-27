/* 十四亿分之一 · 游戏设定（共用代码 share/ 按这些字段名读取，改值不要改字段名） */
window.JY = window.JY || {};
JY.GAME = {
  id: '1in1.4b',                    // 存档前缀，必须唯一
  title: '十四亿分之一',
  titleHtml: '十四亿<i>分之</i>一',
  brand: '#d0473a',
  random: true,                     // 每一世随机投胎，不从名单里挑
  // 1× 时一年 12 秒（浮生录默认一分钟）：一生八十多年，1× 约二十分钟，2× 十分钟。大事停下来问，小事顺其自然（data/spine.js）
  yearMs: 12000,
  endDetailsLabel: '展开完整人生记录',
  // 有剧情翻译的语言（lang/<语言>/）。网站上只开中文（share/i18n.js），itch 版打开语言切换。
  // langFiles：已经翻好的数据文件，没列出的照旧载入中文原文（翻译一个文件，加一个）
  langs: ['en', 'zh-TW'],
  langFiles: {
    en: ['echo.js', 'turning.js', 'pets.js', 'daily.js', 'note.js', 'family.js', 'careers-land.js', 'careers-service.js', 'careers-small.js', 'careers-jobs.js', 'travel.js', 'health.js', 'lifetable.js', 'world.js', 'economy.js', 'childhood.js', 'youth.js', 'midlife.js', 'oldage.js', 'events.js', 'finance.js', 'tech.js', 'fate.js', 'spine.js', 'legacy.js', 'rarity.js', 'variety.js', 'bonds.js', 'fork.js'],
    // 繁体：share/tools/tw.py 从简体自动生成，全部文件都有
    'zh-TW': ['echo.js', 'turning.js', 'pets.js', 'daily.js', 'note.js', 'family.js', 'careers-land.js', 'careers-service.js', 'careers-small.js', 'careers-jobs.js', 'travel.js', 'health.js', 'world.js', 'economy.js', 'childhood.js', 'youth.js', 'midlife.js', 'oldage.js', 'events.js', 'finance.js', 'tech.js', 'fate.js', 'spine.js', 'legacy.js', 'rarity.js', 'lifetable.js', 'variety.js', 'bonds.js', 'fork.js'],
  },
  intro: '今年，中国大约有九百万个孩子出生。你是其中一个。省份、城乡、家境都是随机的，按真实的人口比例来。剩下的一生，由你来过。你没选的那条路，也会有另一个你在走。',
  freshLine: '一生只有一次，点一下，看你会投到哪里。',
  heroCount: '你打开这一页以来，约有 {n} 个孩子出生。', // 首页大图下面，按“今年约九百万”折算（data/hero.js）
  year: '公元',
  world: '世界',
  idcard: '人生档案',
  rumor: '新闻',
  newsLeft: true,
  chronicle: '世界大事',
  changed: '你留下的痕迹',
  changedMine: '我留下的痕迹',
  canon: '多数人',
  canonEvent: '人生大事',
  fateLabel: '和你一样出身的大多数人',
  compareTitle: '你和大多数人',
  yourEnd: '你的一生',
  legend: ['随大流', '走自己的路', '没走成', '离世'],
  noChange: '你走的路，和大多数人差不多。这也没什么不好。',
  devName: '与众不同',
  devShort: '不同',
  devTip: '这一生有多少选择和大多数人不一样',
  modTag: '少有人选',
  pauseTag: '人生关口',
  encTag: '意外',
  familyTitle: '家人',
  peersTitle: '同一年出生的人',
  peersSub: '散在全国各地<br>此刻',
  livesTitle: '投胎记录',
  randomBtn: '投胎',
  beginBtn: '开始这一生',
  travelFocus: '出去走走',          // 选这个年度重心时，意外更多
  // 引擎设定：属性、寿命
  engine: {
    stats: ['健康', '学识', '心情', '人缘', '财富', '事业'],
    signedStats: [],
    healthStat: '健康',
    hookDeathFirst: true,
    healthDeath: '久病不起，在医院去世',
    naturalDeath: '寿终正寝',
    lifespan: { base: 78, k: 0.3, rate: 0.03, decline: [[52, 1], [75, 1], [85, 1]] }, // 八十五岁以后老得更快
    oddsMod: (g, chk) => JY.ECON.oddsMod(g, chk),
    wakeBoost: [],
    endTitle: '离世',
    devMode: 'ratio',
    // 钱和同住的人在 data/economy.js 里算
    onStat: (g, k, d) => JY.ECON.onStat(g, k, d),
    yearEnd: (g, age) => {
      JY.ECON.yearEnd(g, age);
      const L = JY.engine.get().L;
      if (!L || L.death) return;
      const next = JY.engine.defaultFocus(JY.byId[g.me], age + 1);
      const manual = g.recall('focusManual');
      if (!JY.engine.focusOptions(age + 1).some((o) => o.name === manual)) {
        g.remember('focusManual', null);
        L.focus = next;
      }
    },
    onFocus: (g, name) => g.remember('focusManual', name),
    defaultFocus: (c, age, opts, g) => {
      if (age >= 23 && g.recall('job') && !['none', 'retired'].includes(g.recall('job'))
        && ['k1', 'k2', 'k3'].some((id) => JY.byId[id] && g.alive(id) && g.ageOf(id) + age - g.age < 18)) return '陪伴家人';
      // 不碰重心的人，晚年默认陪家人，不再默认“锻炼”（锻炼要自己选，才有活得更久的回报）
      if (age >= 60 && ['none', 'retired'].includes(g.recall('job') || 'none')) return '陪伴家人';
      return null;
    },
    deathLine: (g, id, cause) => JY.ECON.deathLine(g, id, cause),
    flavorRepeat: true,
  },
  choiceTags: false,              // 人群标签选完再展示，避免影响决定
  // 名帖精简：不显示“现居”“时代”（场景下面已经写了住哪儿），也不显示这些字段
  profile: { liveIn: false, era: false, hide: ['子女', '心结', '心愿', '志向', '遗愿'] },
  // 场景框：在家画家和家里人（还有宠物）；出门、上班、看病的那一年画那个地方和陪着的人
  scene: (g) => JY.ECON.scene(g),
  // 场景里画哪些人、场景下面那行字：和你住在一起的人（scene 没给时用）
  party: (g) => JY.ECON.party(g),
  sceneCap: (g) => JY.ECON.sceneCap(g),
  relTag: (g, id) => (JY.CN.livesWith(g, id) ? '同住' : ''),
  // simulate.js 的逻辑检查（已婚写成单身、一岁吃牛肉面……），规则在 data/economy.js
  lint: (g, t, kind) => JY.ECON.lint(g, t, kind),
  // 这些函数会改“和谁住”“房子”，后果检查把它们当作有后果
  stateCalls: ['CN.marry', 'CN.haveKid', 'CN.goCity', 'CN.goHome', 'CN.setJob', 'CN.setEdu', 'CN.buyHouse', 'CN.sellHouse', 'CN.liveWith', 'CN.moveOut', 'CN.invest', 'CN.adoptPet'],
  // 属性怎么显示
  statsUI: {
    bars: [
      { k: '健康', cls: 'gen', tip: '身体底子。生病会掉，锻炼会回，五十岁后慢慢下降，降到 0 人就没了。' },
      { k: '心情', cls: 'xin', tip: '过得开不开心。太低会生病，临终的话也会苦。' },
      { k: '学识', cls: 'wu', tip: '读书、学东西、看清局面的本事。考试和很多判定看它。' },
      { k: '人缘', cls: 'qing', tip: '和家人、朋友、同事的关系。求人、劝人、留人，看它。' },
    ],
    extras: [
      { k: '财富', tip: '成年前是家境；成年后是你的存款和理财，按人民币显示。房子和欠款在场景下面的小结里。', tier: [[10, '贫困'], [25, '拮据'], [45, '温饱'], [65, '小康'], [85, '宽裕'], [1e9, '富足']],
        label: (L, g) => (JY.ECON.wealthText(L, g) ? '存款' : '家境'), show: (L, g) => JY.ECON.wealthText(L, g) },
      // 下面几行只在电脑上的“状态”卡里显示（bar: false），没有就不显示（hideEmpty）
      { k: '财富', label: '年收入', show: (L, g) => JY.ECON.incomeText(L, g), hideEmpty: true, bar: false },
      { k: '财富', label: '年支出', show: (L, g) => JY.ECON.expenseText(L, g), hideEmpty: true, bar: false },
      { k: '财富', label: '房产', show: (L, g) => JY.ECON.houseText(L, g), hideEmpty: true, bar: false },
      { k: '财富', label: '理财', show: (L, g) => (JY.CN.pfText ? JY.CN.pfText(g) : ''), hideEmpty: true, bar: false },
      { k: '财富', label: '行情', show: (L, g) => (g.recall('money0') && JY.CN.marketMood ? JY.CN.moodName(JY.CN.marketMood(g)) : ''), hideEmpty: true, bar: false },
      { k: '财富', label: '欠款', show: (L, g) => JY.ECON.debtText(L, g), hideEmpty: true, bar: false },
      { k: '事业', tip: '工作上走到了哪一步', tier: [[10, '起步'], [30, '普通'], [55, '骨干'], [80, '出色'], [1e9, '顶尖']] },
    ],
    mood: '心情',
  },
  howto: [
    ['随机投胎', '省份、城乡、家境按真实比例随机。投到哪里，就从哪里开始。'],
    ['一年一年过', '1× 时一年约 12 秒，一生二十来分钟；嫌慢就开 2×–16×。每年选一个重心：读书、工作、陪家人、锻炼……重心攒下的属性，会决定大事的成败。'],
    ['只在大事上停下', '升学、工作、结婚、买房、孩子、钱、养老：弹出抉择，写明这一步赌的是什么。小事顺着你的性子自己过去。金色是大多数人的选择，青色是少有人走的路。'],
    ['选过的事会回来', '读什么书、去哪座城、和谁过日子，后面的路都跟着变。几年后的“回响”会提醒你当年选了什么。'],
    ['收集人生', '每一世都记进人生图鉴：去过的省份、走过的路、解锁的稀有人生。看看你能收集到多少种人生。'],
    ['快捷键', '空格暂停，数字键 1–4 直接选，Esc 收起抉择先看看局面。'],
  ],
  lastWords: {
    happy: '这辈子，挺好的。',
    sad: '要是能重来，我想换个活法。',
    plain: '都散了吧，好好过日子。',
    changed: '我走的路，和别人不太一样。',
    canon: '我这一辈子，和大多数人差不多。',
  },
  shareLead: '你也来投一次胎：',
  cardFooter: '十四亿分之一 · 你会投胎到哪里？',
  // 地区：名帖条颜色（color、ink）和分享图页眉的深色（card）
  sharePlaceholder: '例如：要是能重来，我还选这座城。',
  books: {
    '华北': { short: '华北', code: 'HB', color: '#c9a24a', ink: '#1b1408', card: '#8f6d22' },
    '东北': { short: '东北', code: 'DB', color: '#5b8fc9', ink: '#08121e', card: '#2f5f94' },
    '华东': { short: '华东', code: 'HD', color: '#4aa39a', ink: '#061614', card: '#2a7a72' },
    '华中': { short: '华中', code: 'HZ', color: '#c8566a', ink: '#1e070b', card: '#9a3348' },
    '华南': { short: '华南', code: 'HN', color: '#d98a3a', ink: '#1e1004', card: '#a85e1a' },
    '西南': { short: '西南', code: 'XN', color: '#6aa84f', ink: '#0b1806', card: '#3f7a2a' },
    '西北': { short: '西北', code: 'XB', color: '#b07a4f', ink: '#1a0f06', card: '#7d5230' },
  },
  endLayout: (l, u) => {
    const { esc } = u, age = l.to - l.born;
    const death = JY.GAME.share.story(l).death;
    return '<main class="end end-compact"><section class="life-hero"><div class="life-person"><canvas class="px" data-portrait="' + esc(l.id) + '" data-age="' + age + '"></canvas><div><p class="life-eyebrow">生平记录</p><h1>' + esc(l.name) + '</h1><p class="note">' + l.born + '—' + l.to + ' · 享年 ' + age + ' 岁</p><p class="note">' + esc(death) + '</p></div></div>'
      + '<div class="life-ending"><p class="life-eyebrow">这一生的结局</p><h2>' + esc(l.end ? l.end.t : '这一生，落下帷幕') + '</h2><p>' + esc(l.end ? l.end.d : l.review || '你把这一生，认真走完了。') + '</p></div>'
      + '<blockquote class="life-quote" data-end-quote>“' + esc(l.note || l.words || '') + '”</blockquote></section>'
      + u.primaryActions + '<div class="end-options"><details class="card end-records" open><summary>这一生的记录' + ((l.fresh || []).length || (l.newAch || []).length ? '<span class="note">有新的记录</span>' : '') + '</summary><div class="end-record-content">' + u.records + u.secondaryActions + '</div></details>'
      + '<div class="end-preparation">' + (JY.GAME.endPreparation ? JY.GAME.endPreparation(l, u) : '') + '<details class="card end-message"><summary>给这一世留句话<span class="note">可选</span></summary>' + u.note + '</details></div></div>'
      + JY.GAME.endAfterActions(l, u) + '</main>';
  },
  endAfterActions: () => '<aside class="next-life"><span>下一世，想试试武侠人生？</span><a href="../jianghuyimeng/">去江湖一梦 →</a></aside>',
  // 分享卡和文字总结
  share: {
    // 分享卡按人生结局组织；旧记录没有结局时不补算、不虚构。
    story: (l) => {
      const place = l.deathLoc === '家' ? '家中' : l.deathLoc;
      const natural = l.cause === '寿终正寝';
      const death = natural ? (l.to - l.born >= 80 ? '寿终正寝' + (place ? '于' + place : '') : (place ? '在' + place : '') + '安然离世')
        : [l.cause, place ? '卒于' + place : ''].filter(Boolean).join(' · ');
      return { end: l.end, death, residence: l.info && l.info['住处'], badges: [],
        wishes: (l.wish || []).filter((w) => w && typeof w.t === 'string' && w.t).slice(0, 3).map((w) => (w.ok ? '如愿 · ' : '惦念 · ') + (JY.FATE && JY.FATE.shortWish ? JY.FATE.shortWish(w.t) : w.t)) };
    },
    sub: (l) => [JY.t ? JY.t(l.book) : l.book, JY.t ? JY.t(l.sex) : l.sex, l.info && l.info['户籍']].filter(Boolean).join(' · '),
    fields: (l) => [
      ['出生于', l.birthplace || ''],
      [JY.t ? JY.t('学历') : '学历', (l.info && l.info['学历']) || '无'],
      [JY.t ? JY.t('职业') : '职业', (l.info && l.info['职业'] === '退休' && l.snap && JY.JOB_T && JY.JOB_T[l.snap.lastJob] ? '退休前：' + JY.JOB_T[l.snap.lastJob] : (l.info && l.info['职业']) || '无')],
      ...(l.end ? [['这一生的结局', l.end.t, true, 24]] : []),
    ],
    summary: (l) => {
      const age = l.to - l.born;
      const info = l.info || {};
      const story = JY.GAME.share.story(l);
      const out = [];
      out.push('【十四亿分之一】这一世，我投胎成了' + l.birthplace + '的' + l.name + '。');
      out.push(l.born + '—' + l.to + ' 年，享年 ' + age + '，' + story.death + '。');
      if (l.end) out.push('这一生的结局：' + l.end.t + '。' + (l.end.d || ''));
      const bits = [info['学历'], info['职业'], info['婚姻'], info['住处']].filter(Boolean);
      if (bits.length) out.push('这一生：' + bits.join('，') + '。');
      out.push('与众不同 ' + l.dev + '%，亲手做过 ' + l.picks.filter((p) => !p.auto).length + ' 个大抉择。');
      out.push('“' + (l.note || l.words) + '”');
      return out;
    },
  },
};
