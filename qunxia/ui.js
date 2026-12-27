/* 群侠 · 界面
 * 只管“怎么显示”：读 QX.state()，调用引擎的函数。界面用词写 t('中文')（其他语言查词表或机器翻译）。
 * 画面：顶栏（吸顶）、场景、此刻的事（事件 / 说话 / 战斗 / 行动）、右栏（状态、同伴、信物、传闻）、底栏。
 * 弹框：人物、武功、物品、队伍、地图、存档、店铺、练功、反馈。 */
(function () {
  'use strict';
  const JY = window.JY, QX = window.QX, CFG = window.JY_CONFIG || {};
  const t = (s, v) => (JY.t ? JY.t(s, v) : s);
  const VERSION = ((document.querySelector('meta[name="vg:version"]') || {}).content) || '';
    const app = document.getElementById('app');
  const esc = (s) => String(s == null ? '' : s).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
  const THEME_KEY = 'jianghuyimeng.theme'; // 和浮生录其他游戏共用
  const store = { get: (k) => { try { return localStorage.getItem(k); } catch (e) { return null; } }, set: (k, v) => { try { localStorage.setItem(k, v); } catch (e) { /* 忽略 */ } } };
  const th = store.get(THEME_KEY); if (th) document.documentElement.dataset.theme = th;
  if (CFG.fontCss) { const l = document.createElement('link'); l.rel = 'stylesheet'; l.href = CFG.fontCss; document.head.appendChild(l); }

  // 像素画：地点和人物给 share/pixel.js 用
  JY.LOCS = QX.LOCS;
  JY.byId = Object.assign({}, QX.PEOPLE);

  const ui = { modal: null, toast: '', form: { name: '', sex: Math.random() < 0.5 ? '男' : '女', origin: '', sect: '', skip: false }, autoT: null, fb: null, confirmNew: false, practiseHard: false };

  /* ---------- 小工具 ---------- */
  const MON = ['正月', '二月', '三月', '四月', '五月', '六月', '七月', '八月', '九月', '十月', '冬月', '腊月'];
  const DAYN = ['初一', '初二', '初三', '初四', '初五', '初六', '初七', '初八', '初九', '初十', '十一', '十二', '十三', '十四', '十五', '十六', '十七', '十八', '十九', '二十', '廿一', '廿二', '廿三', '廿四', '廿五', '廿六', '廿七', '廿八', '廿九', '三十'];
  function dateText(day) { const d = QX.date(day); return t('纪年') + ' ' + d.y + ' · ' + t(MON[d.m - 1]) + t(DAYN[d.d - 1]); }
  // 像素图标（icons.js）：kind 是类型或属性名，id 是物品或武功 id
  const ic = (kind, id) => (QX.iconHtml ? QX.iconHtml(kind, id, 'sm') : '');
  function bar(cls, v, max, label) {
    const p = Math.max(0, Math.min(100, Math.round((v / Math.max(1, max)) * 100)));
    return '<span class="qx-bar ' + cls + '" title="' + esc(label + ' ' + v + '/' + max) + '"><small>' + esc(label) + '</small><span class="qx-track"><i style="width:' + p + '%"></i></span><b>' + Math.max(0, Math.round(v)) + '</b></span>';
  }
  function meLook() { const S = QX.state(); return S.sex === '女' ? { hair: 'bun', robe: '#8a6a7a', accent: '#d8c070' } : { hair: 'topknot', robe: '#6a6f7a', accent: '#c9a45c' }; }
  function setMe() { const S = QX.state(); if (S) JY.byId.me = { id: 'me', name: S.name, sex: S.sex, look: meLook() }; }
  const ICON = {
    chat: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linejoin="round" aria-hidden="true"><path d="M4 5h16v11H9l-5 4z"/><path d="M8 9.5h8M8 12.5h5" stroke-linecap="round"/></svg>',
    theme: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" aria-hidden="true"><circle cx="12" cy="12" r="8.5"/><path d="M12 3.5a8.5 8.5 0 0 1 0 17z" fill="currentColor"/></svg>',
  };
  const THEMES = [['dark', '暗'], ['gray', '灰'], ['light', '白']];
  const themeNow = () => document.documentElement.dataset.theme || (matchMedia('(prefers-color-scheme: light)').matches ? 'light' : 'dark');
  function themeBtn() { const cur = THEMES.find((x) => x[0] === themeNow()) || THEMES[0]; return '<button class="b icon-b" data-act="theme" title="' + esc(t('切换主题')) + '">' + ICON.theme + '<span>' + esc(t(cur[1])) + '</span></button>'; }
  function modal(title, body, cls) {
    return '<div class="overlay center" data-act="bg"><div class="modal qx-modal ' + (cls || '') + '" role="dialog" aria-modal="true" aria-label="' + esc(title) + '"><div class="modal-h"><span>' + esc(title) + '</span><button class="b" data-act="close">' + t('关闭') + '</button></div><div class="modal-b">' + body + '</div></div></div>';
  }

  /* ---------- 开始 ---------- */
  /* 图鉴：跨局收集，默认收起，标题上写总数。点亮的写名字，没点亮的只计数 */
  function codexCard() {
    const c = QX.codex(), has = (k, id) => !!(c[k] && c[k][id]);
    let got = 0, all = 0;
    const sec = (title, ids, k, nm) => { const on = ids.filter((id) => has(k, id)); got += on.length; all += ids.length; return '<p class="qx-muted"><b>' + esc(t(title)) + ' ' + on.length + '/' + ids.length + '</b>' + (on.length ? '　' + on.map((id) => esc(nm(id))).join(' · ') : '') + '</p>'; };
    const comps = Object.keys(QX.PEOPLE).filter((id) => QX.PEOPLE[id].comp && id !== 'guren');
    const F = QX.saga.TX.fin, old = QX.ENDINGS.filter((e) => e.id && has('ends', e.id));
    const body = sec('信物', QX.relicIds(), 'relics', (id) => QX.ITEMS[id].name) + sec('武功', Object.keys(QX.ARTS), 'arts', (id) => QX.ARTS[id].name) + sec('同伴', comps, 'comps', (id) => QX.PEOPLE[id].name)
      + sec('结局', Object.keys(F).map((k) => 'f_' + k).concat(old.map((e) => e.id)), 'ends', (id) => (/^f_/.test(id) ? F[id.slice(2)].t : val2(QX.ENDINGS.find((e) => e.id === id).t)))
      + sec('出身', QX.ORIGINS.map((o) => o.id), 'origins', (id) => QX.ORIGINS.find((o) => o.id === id).name);
    if (!c.runs && !got) return '';
    return '<details class="card qx-fold"><summary><b>' + t('图鉴') + '</b><small>' + got + '/' + all + '</small></summary>' + body + '</details>';
  }
  const val2 = (v) => (typeof v === 'function' ? v({}) : v);
  /* 书架：走完的每一局都是一本 */
  function shelfCard() {
    const a = QX.saga.shelf(); if (!a.length) return '';
    return '<div class="card"><div class="card-h"><h3>' + t('书架') + '</h3><small>' + t('{n} 本', { n: a.length }) + '</small></div><div class="qx-shelf">'
      + a.map((b, i) => '<button class="qx-spine ' + esc(b.kind) + '" data-act="book" data-i="' + i + '" title="' + esc(b.epi + ' · ' + b.title) + '"><b>' + esc(b.t.replace(/[《》]/g, '')) + '</b><small>' + esc(b.title.split(' · ')[0]) + '</small></button>').join('') + '</div></div>';
  }
  const NAMES = ['陈小刀', '李归', '周平安', '吴铁', '阿青', '林小舟', '赵不语', '孙禾', '方一诺', '程野', '白露', '秦早', '罗小满', '何山', '谷雨', '唐九儿', '丁远', '莫问'];
  function startView() {
    const sl = QX.slots(), f = ui.form;
    if (!f.name) f.name = NAMES[Math.floor(Math.random() * NAMES.length)];
    // 旧版本的存档读不了（v2.4 加了装备、钱庄、货物），开始页说一声
    const oldSave = (sl.auto && sl.auto.old) || (sl.manual && sl.manual.old);
    if (sl.auto && sl.auto.old) sl.auto = null;
    if (sl.manual && sl.manual.old) sl.manual = null;
    const live = sl.auto && !sl.auto.over;
    const chips = (key, list) => '<div class="chips">' + list.map((x) => '<button class="chip" data-act="form" data-k="' + key + '" data-v="' + esc(x[0]) + '" aria-pressed="' + (f[key] === x[0]) + '">' + esc(t(x[1])) + '</button>').join('') + '</div>';
    const org = QX.ORIGINS.find((o) => o.id === f.origin), sc = QX.SECTS[f.sect];
    const go = '<button class="b big' + (live ? '' : ' primary') + '" data-act="new">' + t(live ? '翻开新的一本' : '翻开第一页') + '</button>';
    let h = '<main class="qx-start"><section class="hero"><canvas class="px" id="temple" aria-hidden="true"></canvas><div class="hero-in"><h1>' + t('群') + '<i>' + t('侠') + '</i></h1>'
      + '<p class="hero-hook">' + t('除夕，大雪，一座破庙。两个孩子分着半个冷饼，一个浑身是血的人撞开了门。') + '</p>'
      + '<p class="hero-sub">' + t('天亮时官道上来了两拨人，你只能跟一个走。你没选的那条路，有另一个人替你走。') + '</p>'
      + '<div class="hero-cta">' + (live ? '<button class="b primary big" data-act="load" data-v="auto">' + t('继续这一局') + '</button>' : '') + go + '</div>'
      + (live ? '<p class="hero-note">' + esc(sl.auto.name) + ' · ' + esc(dateText(sl.auto.day)) + ' · ' + esc(QX.LOCS[sl.auto.loc].short) + ' · ' + t('信物') + ' ' + sl.auto.relics + '/14' + '<br>' + t('翻开新的一本会盖掉它，手动存档不受影响。') + '</p>' : '<p class="hero-note">' + t('免费，打开就玩。每走完一局，你的江湖会写成一本章回小说。') + '</p>')
      + '</div></section><div class="qx-start-in">';
    if (oldSave) h += '<div class="card"><p class="qx-muted">' + t('群侠 v2.4 加了装备、钱庄、押镖和贩货，旧版本的存档读不了了，请开一局新的江湖。') + '</p></div>';
    if (sl.manual) h += '<div class="card"><button class="b big" data-act="load" data-v="manual">' + t('读取手动存档') + '：' + esc(sl.manual.name) + ' · ' + esc(dateText(sl.manual.day)) + '</button></div>';
    h += shelfCard();
    h += '<details class="card qx-fold qx-form"' + (ui.formOpen ? ' open' : '') + ' id="qx-form"><summary><b>' + t('你是谁') + '</b><small>' + esc(f.name) + ' · ' + esc(t(f.sex)) + ' · ' + esc(org ? org.name : t('出身随缘')) + '</small></summary>'
      + '<label class="lbl" for="f-name">' + t('姓名') + '</label><div class="qx-namerow"><input id="f-name" class="qx-input" maxlength="8" placeholder="' + esc(t('最多八个字')) + '" value="' + esc(f.name) + '"><button class="b" data-act="rename">' + t('换一个') + '</button></div>'
      + '<div class="lbl">' + t('性别') + '</div>' + chips('sex', [['男', '男'], ['女', '女']])
      + '<div class="lbl">' + t('出身') + '</div>' + chips('origin', [['', '随缘']].concat(QX.ORIGINS.map((o) => [o.id, o.name]))) + (org ? '<p class="qx-muted">' + esc(org.d) + '</p>' : '')
      + '<label class="fb-ctx" style="margin-top:14px"><input type="checkbox" id="f-skip"' + (f.skip ? ' checked' : '') + '> ' + t('跳过开篇，自己挑门派（没有故人这条线，也不成书）') + '</label>'
      + (f.skip ? '<div class="lbl">' + t('门派') + '</div>' + chips('sect', [['', '无门无派']].concat(Object.keys(QX.SECTS).map((k) => [k, QX.SECTS[k].name]))) + '<p class="qx-muted">' + esc(sc ? sc.d + ' ' + t('从{a}出发。', { a: QX.LOCS[sc.home].short }) : t('一个人闯荡，谁也不管你，谁也不教你。')) + '</p>' : '') + '</details>';
    h += codexCard();
    h += '<div class="how"><div><b>' + t('走') + '</b>' + t('倚天年间，十二处地方，大事到了日子就会发生，你可以赶上，也可以错过。') + '</div><div><b>' + t('练') + '</b>' + t('拜师、读秘籍、奇遇都能学武功。冒进练得快，也容易走火入魔。') + '</div><div><b>' + t('打') + '</b>' + t('回合制。对手先亮意图，看懂了再出手，打不过可以跑。') + '</div><div><b>' + t('故人') + '</b>' + t('他会长大，会抢在你前头，会在半夜敲你的门。最后一个除夕，你们在庙里见。') + '</div></div>'
      + '</div></main>';
    return h;
  }

  /* ---------- 顶栏 ---------- */
  function topView() {
    const S = QX.state();
    const btn = (k, label) => '<button class="b" data-act="open" data-v="' + k + '">' + t(label) + '</button>';
    return '<header class="top qx-top"><div class="top-in wide">'
      + '<button class="logo" data-act="home" title="' + esc(t('回到开始')) + '">' + t('群') + '<i>' + t('侠') + '</i></button>'
      + '<div class="qx-when"><span class="qx-date">' + esc(dateText(S.day)) + '</span><span class="qx-age">' + t('{n} 岁', { n: QX.age() }) + '</span></div>'
      + '<div class="qx-bars">' + bar('hp', S.hp, QX.maxHp(), t('气血')) + bar('mp', S.mp, QX.maxMp(), t('内力')) + '</div>'
      + '<div class="ctl' + (ui.more ? ' open' : '') + '">' + btn('list', '单子') + (S.deeds ? btn('mybook', '传') : '') + btn('char', '人物') + btn('arts', '武功') + btn('items', '物品') + btn('map', '地图')
      + '<button class="b qx-moreb" data-act="more" aria-expanded="' + !!ui.more + '">' + t('更多') + '</button><span class="qx-more">' + (QX.CFG.companions ? btn('party', '队伍') : '') + btn('save', '存档') + themeBtn()
      + '<button class="b icon-b" data-act="feedback">' + ICON.chat + '<span>' + t('反馈') + '</span></button></span></div></div></header>';
  }

  /* ---------- 中间：场景与此刻的事 ---------- */
  function sceneCard() {
    const S = QX.state(), L = QX.LOCS[S.loc];
    return '<div class="card scene"><canvas class="px" id="scene" width="240" height="76" aria-label="' + esc(L.name) + '"></canvas>'
      + '<div class="scene-cap"><b class="qx-locname">' + esc(L.name) + '</b> <span class="tag book">' + esc(QX.REGIONS[L.region].name) + '</span><p>' + esc(L.desc) + '</p></div></div>';
  }
  function eventCard() {
    const S = QX.state(), E = S.ev;
    const paras = (x, cls) => String(x).split('\n').filter(Boolean).map((p, i) => '<p class="' + cls + '" style="--i:' + i + '">' + esc(p) + '</p>').join('');
    let h = '<div class="card qx-ev" id="qx-ev">';
    if (E.who && QX.PEOPLE[E.who]) h += '<div class="qx-who"><canvas class="px" data-portrait="' + esc(E.who) + '" width="20" height="24"></canvas><div><h3>' + esc(E.title || QX.PEOPLE[E.who].name) + '</h3><small>' + esc(typeof QX.PEOPLE[E.who].title === 'function' ? QX.PEOPLE[E.who].title(QX.G()) : QX.PEOPLE[E.who].title || '') + '</small></div></div>';
    else if (E.title) h += '<h3 class="qx-evt">' + esc(E.title) + '</h3>';
    // 和人说话：先写他此刻待你怎样（四档加一句，不显示数字）
    if (E.talk && E.mood) h += '<p class="qx-mood"><span class="qx-cred t-' + esc(E.tier) + '">' + esc(t(E.tier)) + '</span> ' + esc(E.mood) + '</p>';
    if (E.text && !(E.res && !E.choices.length && E.talk)) h += (E.picked && cinema() ? '' : paras(E.text, 'qx-text'));
    if (E.res !== null && E.res !== undefined && !E.choices.length) {
      if (E.picked) h += '<p class="qx-picked">' + esc(t('你选择：')) + esc(E.picked) + '</p>';
      if (E.roll) h += '<p class="roll ' + (E.roll.great ? 'great' : E.roll.ok ? 'ok' : 'no') + '">' + esc(t(E.roll.great ? '{k}判定大成功（成功率 {p}%）' : E.roll.ok ? '{k}判定成功（成功率 {p}%）' : '{k}判定失败（成功率 {p}%）', { k: t(E.roll.k) + (E.roll.lv ? ' · ' + t(E.roll.lv) : ''), p: E.roll.p })) + '</p>';
      if (E.res) h += '<div class="result">' + paras(E.res, 'qx-rp') + '</div>';
      // 这个选择写进了这一局的书
      if (E.hui) h += '<p class="qx-hui"><small>' + t('写进你的传') + '</small><b>' + esc(E.hui) + '</b></p>';
      h += '<div class="choices"><button class="b primary big" data-act="cont" id="cont">' + t('继续') + '</button></div>';
    } else {
      h += '<div class="choices">' + E.choices.map((c, i) => '<button class="choice" data-act="choose" data-i="' + i + '"' + (c.dis ? ' disabled aria-disabled="true"' : '') + '><span class="t"><kbd>' + (i + 1) + '</kbd> ' + esc(c.t) + '</span><span class="m">'
        + (c.p != null ? '<span>' + esc(t(c.ck)) + (c.lv ? ' · ' + esc(t(c.lv)) : '') + ' ' + c.p + '%</span>' : '') + (c.cost ? '<span class="tag">' + esc(c.cost) + '</span>' : '') + (c.fight ? '<span class="tag ' + (c.deadly ? 'bad' : 'mod') + '">' + t(c.deadly ? '死斗' : '动手') + '</span>' : '') + (c.sub ? '<span>' + esc(t(c.sub)) + '</span>' : '')
        + (c.need && !c.dis ? '<span class="tag">' + esc(c.need) + '</span>' : '') + (c.dis ? '<span class="qx-dis">' + esc(c.dis) + '</span>' : '') + '</span></button>').join('') + '</div>';
      if (E.choices.some((c) => c.deadly)) h += '<p class="hint qx-warn">' + t('标着“死斗”的，输了就是死。动手前先存档。') + '</p>';
    }
    return h + '</div>';
  }
  function fightCard() {
    const F = QX.state().fight;
    const unit = (u, i, foe) => '<button class="qx-unit' + (foe ? ' foe' : '') + (u.hp <= 0 ? ' down' : '') + (foe && F.target === i ? ' tgt' : '') + '"' + (foe ? ' data-act="target" data-i="' + i + '"' : ' disabled') + '><b>' + esc(u.name) + '</b>'
      + '<span class="qx-track hp"><i style="width:' + Math.max(0, Math.round((u.hp / u.max) * 100)) + '%"></i></span><small>' + Math.max(0, u.hp) + '/' + u.max + (u.id === 'me' ? ' · ' + t('内力') + ' ' + u.mp + '/' + u.maxMp : '') + '</small>'
      + (foe && u.hp > 0 && !F.result ? '<small class="qx-int ' + QX.foeIntent(i) + '">' + esc(t('擅长{s}', { s: u.style })) + ' · ' + esc(QX.tx('意图_' + QX.foeIntent(i))) + '</small>' : '') + '</button>';
    // 小擂台：左边是你，右边是此刻的目标；出招、挨打时在这里放动画（fightFx）
    const tg = F.foes[F.target] && F.foes[F.target].hp > 0 ? F.foes[F.target] : F.foes.find((x) => x.hp > 0) || F.foes[0];
    const stage = '<div class="qx-stage" aria-hidden="true"><div class="qx-actor" id="fx-me"><canvas class="px" data-portrait="me" width="20" height="24"></canvas></div>'
      + '<div class="qx-actor foe" id="fx-foe">' + (QX.PEOPLE[tg.id] ? '<canvas class="px" data-portrait="' + esc(tg.id) + '" width="20" height="24"></canvas>' : '<span class="qx-foeglyph">' + esc(String(tg.name).slice(0, 1)) + '</span>') + '<small>' + esc(tg.name) + '</small></div></div>';
    let h = '<div class="card qx-fight" id="qx-ev"><div class="card-h"><h3>' + t('交手') + '</h3><small>' + t('第 {n} 回合', { n: F.round }) + '</small>'
      + (F.result ? '' : '<button class="b" data-act="auto" aria-pressed="' + !!F.auto + '">' + t(F.auto ? '停止自动' : '自动战斗') + '</button>') + '</div>'
      + stage + '<div class="qx-side"><div class="qx-units">' + F.foes.map((u, i) => unit(u, i, true)).join('') + '</div><div class="qx-vs">' + t('对') + '</div><div class="qx-units">' + F.allies.map((u, i) => unit(u, i, false)).join('') + '</div></div>'
      + '<ol class="qx-flog">' + F.lines.slice(-7).map((l) => '<li>' + esc(l) + '</li>').join('') + '</ol>';
    if (F.result) h += '<div class="choices"><button class="b primary big" data-act="fightdone" id="cont">' + t('继续') + '</button></div>';
    else {
      if (F.allies.length > 1) h += '<div class="qx-cmds">' + ['focus', 'guard', 'free'].map((c) => '<button class="b' + (F.cmd === c ? ' primary' : '') + '" data-act="fightcmd" data-c="' + c + '"' + (F.auto ? ' disabled' : '') + '>' + esc(QX.tx('同伴指令_' + c)) + '</button>').join('') + '</div>';
      h += '<div class="qx-opts">' + QX.fightOptions().map((o, i) => '<button class="choice qx-opt" data-act="fight" data-i="' + i + '"' + (o.dis || F.auto ? ' disabled' : '') + '><span class="t">' + esc(t(o.label)) + '</span><span class="m">' + esc(o.dis || t(o.sub)) + (o.cost ? ' · ' + t('内力') + ' ' + o.cost : '') + '</span></button>').join('') + '</div>'
        + '<p class="hint" style="margin-top:8px">' + t('点对手的名字可以换目标。看对手的意图：重击用闪避，普通招架可以反击，蓄力时打断它，对手防守时别硬打。拳掌克兵器，兵器克内功，内功克拳掌。') + '</p>';
    }
    return h + '</div>';
  }
  const ACT_LABEL = { explore: ['探索', '三天'], shop: ['店铺', '买药、买书'], inn: ['住店', ''], ask: ['打听', ''], clinic: ['医馆', ''], work: ['做工', '五天，挣点银子'],
    smith: ['铁匠铺', '兵器、护身、鞋，修装备'], bankui: ['钱庄', '存着的钱抢不走'], trade: ['货栈', '进货、出货'], escort: ['镖局', '押镖挣镖银'], donate: ['门派捐献', ''], chore: ['门派差事', '十天，升门中地位'], practise: ['练功', '十天'], rest: ['打坐', '三天，回气血'], wait: ['等候', '一个月'], travel: ['出行', '看地图'], retire: ['了结江湖', '结束这一局'] };
  // 天天能做的营生：跟故事分开摆，不抢眼
  const DAILY = ['bounty', 'gamble', 'rob_road', 'cp_zhou_drink'];
  const MAIN = ['explore', 'practise', 'travel', 'chore', 'rest'];
  function leadsHtml() {
    const S = QX.state(), L = QX.saga.leads(); if (!L.length) return '';
    return '<div class="lbl">' + t('眼下') + (S.day < 90 ? '<small>' + t('不知道做什么，就从这里挑一条') + '</small>' : '') + '</div><ul class="qx-leads">' + L.map((x) => {
      let b = '';
      if (x.k === '除夕') b = '<button class="b" data-act="do" data-k="retire">' + t(S.gu ? '回破庙' : '了结') + '</button>';
      else if (x.k === '学武') b = '';
      else if (x.loc === S.loc && x.wait > 0) b = '<button class="b" data-act="do" data-k="until" data-id="' + x.wait + '">' + t('等到那天') + '</button>';
      else if (x.loc === S.loc) b = '<span class="qx-muted">' + t('就在这里') + '</span>';
      else if (x.loc) { const rt = QX.route(x.loc, QX.canHorse() && ui.horse); b = rt ? '<button class="b" data-act="go" data-id="' + esc(x.loc) + '"' + (rt.why ? ' disabled title="' + esc(rt.why) + '"' : '') + '>' + esc(QX.LOCS[x.loc].short) + ' · ' + t('{n} 天', { n: rt.days }) + '</button>' : ''; }
      return '<li class="k-' + esc(x.k) + '"><span class="qx-cred">' + esc(t(x.k)) + '</span><span class="tx">' + esc(x.t) + '</span>' + b + '</li>';
    }).join('') + '</ul>';
  }
  function actionsCard() {
    const S = QX.state(), acts = QX.actions();
    const people = acts.filter((a) => a.k === 'talk'), all = acts.filter((a) => a.k === 'ev'), evs = all.filter((a) => !DAILY.includes(a.id)), day = all.filter((a) => DAILY.includes(a.id)), rest = acts.filter((a) => a.k !== 'talk' && a.k !== 'ev' && a.k !== 'retire');
    const main = MAIN.map((k) => rest.find((a) => a.k === k)).filter(Boolean), town = rest.filter((a) => !MAIN.includes(a.k));
    const subOf = (a) => { const L = ACT_LABEL[a.k] || [a.k, '']; return a.k === 'inn' ? t('{n} 两，一夜', { n: a.cost }) : a.k === 'ask' ? t('{n} 两，问大事、问人', { n: a.cost }) : a.k === 'clinic' ? t('{n} 两，治一层内伤', { n: a.cost }) : a.k === 'donate' ? t('{n} 两，抵三十天差事', { n: a.cost }) : t(L[1]); };
    let h = '<div class="card qx-acts" id="qx-ev">';
    if (ui.toast) h += '<div class="result qx-toast"><p>' + esc(ui.toast) + '</p></div>';
    if (ui.confirmRetire && QX.canRetire()) h += '<div class="result qx-toast"><p>' + t(S.gu ? '回破庙去，日子会一直走到这一年的除夕。这一局就到最后一夜了。' : '这一局到此为止。') + '</p><div class="end-btns"><button class="b primary" data-act="retire">' + t(S.gu ? '动身' : '了结江湖') + '</button><button class="b" data-act="noretire">' + t('再走走') + '</button></div></div>';
    h += leadsHtml();
    if (people.length) h += '<div class="lbl">' + t('这里的人') + '</div><div class="qx-grid">' + people.map((a) => '<button class="qx-act person' + (a.id === 'guren' ? ' guren' : '') + '" data-act="do" data-k="talk" data-id="' + esc(a.id) + '"><canvas class="px" data-portrait="' + esc(a.id) + '" width="20" height="24"></canvas><span><b>' + esc(a.label) + '</b><small>' + esc(a.sub) + '</small></span></button>').join('') + '</div>';
    if (evs.length) h += '<div class="lbl">' + t('可以去做的事') + '</div><div class="qx-grid">' + evs.map((a) => '<button class="qx-act ev" data-act="do" data-k="ev" data-id="' + esc(a.id) + '"><span><b>' + esc(a.label) + '</b></span></button>').join('') + '</div>';
    h += '<div class="lbl">' + t('行动') + '</div><div class="qx-grid qx-main5">' + main.map((a) => '<button class="qx-act" data-act="do" data-k="' + a.k + '"><span><b>' + t((ACT_LABEL[a.k] || [a.k])[0]) + '</b><small>' + esc(subOf(a)) + '</small></span></button>').join('') + '</div>';
    if (town.length || day.length) h += '<div class="lbl">' + t(QX.LOCS[S.loc].inn ? '街上' : '别的') + '</div><div class="qx-town">' + town.map((a) => '<button class="b" data-act="do" data-k="' + a.k + '" title="' + esc(subOf(a)) + '">' + t((ACT_LABEL[a.k] || [a.k])[0]) + (a.cost ? '<small>' + t('{n} 两', { n: a.cost }) + '</small>' : '') + '</button>').join('')
      + day.map((a) => '<button class="b" data-act="do" data-k="ev" data-id="' + esc(a.id) + '">' + esc(a.label) + '</button>').join('') + '</div>';
    return h + '</div>';
  }

  /* ---------- 右栏 ---------- */
  /* 属性分三类：资质（拿来判定、管成长）画进度条、写档位；战斗的气血内力在顶栏，攻击防御在人物页；路线（品德、声望、银两）写成一行字 */
  const APT = ['资质', '根骨', '轻功'];
  const TIER_WORD = { '': '尚浅', 易: '平平', 中: '中等', 难: '上佳', 极难: '出类拔萃' };
  const deWord = (v) => (v >= 70 ? '侠义' : v >= 50 ? '正直' : v >= 30 ? '亦正亦邪' : '心狠手辣');
  const fameWord = (v) => (v >= 120 ? '天下闻名' : v >= 60 ? '威震江湖' : v >= 30 ? '名动一方' : v >= 10 ? '小有名气' : '无名小卒');
  function aptRow(k) {
    const T = QX.CHECKS[k], v = QX.eff(k), top = T ? T.极难 * 1.25 : 100;
    return '<div class="qx-apt"><span class="qx-irow">' + ic(k) + t(k) + '</span><span class="qx-track"><i style="width:' + Math.min(100, Math.round((v / top) * 100)) + '%"></i></span><b>' + v + '</b><small>' + esc(t(TIER_WORD[QX.tierOf(k)])) + '</small></div>';
  }
  function bodyNote(S) {
    const bits = [];
    if (S.inj) bits.push(t('内伤 {n} 层', { n: S.inj }) + (S.inj > QX.INJ.self ? '' : ' · ' + t('自己养不好了')));
    if (S.mer) bits.push(t('经脉受损'));
    return bits.length ? '<p class="qx-body qx-badv">' + esc(bits.join('；')) + '</p>' : '';
  }
  // 托付和差事：别人托你的事、门派派的差事（带地点和期限）
  function tasksHtml(S) {
    const ids = Object.keys(S.tasks || {});
    if (!ids.length) return '';
    return '<div class="lbl qx-tasks-h">' + t('身上的事') + '</div><ul class="qx-tasks">' + ids.map((id) => {
      const T = S.tasks[id], left = T.until != null ? T.until - S.day : null;
      return '<li><span>' + esc(T.t) + '</span>' + (T.loc && QX.LOCS[T.loc] ? ' <button class="b qx-look" data-act="look" data-id="' + esc(T.loc) + '">' + (T.loc === S.loc ? t('就在这里') : esc(QX.LOCS[T.loc].short)) + '</button>' : '')
        + (left != null ? ' <small class="' + (left < 20 ? 'qx-badv' : 'qx-muted') + '">' + t('还剩 {n} 天', { n: Math.max(0, left) }) + '</small>' : '') + '</li>';
    }).join('') + '</ul>';
  }
  function statusCard() {
    const S = QX.state();
    const sect = S.sect ? QX.SECTS[S.sect].name + ' · ' + QX.sectRank() : t('无门无派');
    return '<div class="card"><div class="card-h"><h3>' + esc(S.name) + '</h3><small>' + esc(t(S.sex)) + ' · ' + esc(QX.ORIGINS.find((o) => o.id === S.origin).name) + '</small></div>'
      + '<p class="qx-way">' + ic('门派') + esc(sect) + '</p>'
      + '<div class="qx-apts">' + APT.map(aptRow).join('') + '</div>' + bodyNote(S)
      + '<p class="qx-way"><b>' + esc(QX.rankName()) + '</b> · ' + esc(t(deWord(S.st.品德))) + ' · ' + t('银两') + ' ' + Math.round(S.st.银两) + (S.bank ? ' · ' + t('钱庄 {n}', { n: S.bank }) : '') + (QX.cargoCount() ? ' · ' + t('货 {n} 包', { n: QX.cargoCount() }) : '') + '</p>'
      + '<p class="qx-way qx-gear">' + QX.SLOTS.map((sl) => { const x = S.gear && S.gear[sl]; return x ? '<span class="' + (x.wear >= QX.gearDur(x.id) ? 'qx-badv' : '') + '">' + esc(QX.GEAR[x.id].name) + '</span>' : '<span class="qx-muted">' + t('无{a}', { a: t(sl) }) + '</span>'; }).join(' · ') + '</p>'
      + tasksHtml(S)
      + '<div class="qx-zx" title="' + esc(t('品德') + ' ' + Math.round(S.st.品德)) + '"><i style="left:' + S.st.品德 + '%"></i></div><div class="qx-zxl"><span>' + t('魔') + '</span><span>' + t('侠') + '</span></div></div>';
  }
  function partyCard() {
    const S = QX.state();
    return '<div class="card"><div class="card-h"><h3>' + t('同伴') + '</h3><small>' + S.party.length + '/' + QX.CFG.partyMax + '</small></div>'
      + (S.party.length ? '<div class="rows">' + S.party.map((p) => '<div class="row"><span class="nm">' + esc(QX.PEOPLE[p].name) + '</span><span class="v qx-muted">' + esc(typeof QX.PEOPLE[p].title === 'function' ? QX.PEOPLE[p].title(QX.G()) : QX.PEOPLE[p].title) + '</span></div>').join('') + '</div>' : '<p class="empty">' + t('独自一人。') + '</p>') + '</div>';
  }
  /* 故人：他此刻是什么光景。只写你能知道的 */
  function gurenCard() {
    const S = QX.state(), u = S.gu; if (!u || !u.path) return '';
    const P = QX.PEOPLE.guren, b = QX.saga.bond(), tr = QX.affTier('guren'), w = QX.where('guren');
    const line = { dead: t('不在了。'), gone: t('再没有消息。') }[b] || (u.jailed ? t('被王府的人带走了。') : w === 'party' ? t('走在你身边。') : w ? t('在{a}。', { a: QX.LOCS[w].short }) : '');
    return '<div class="card qx-gu"><div class="card-h"><h3>' + t('故人') + '</h3><small>' + esc(t(u.left ? '离开了师门' : QX.saga.PATHS[u.path].name)) + '</small></div>'
      + '<div class="qx-who"><canvas class="px" data-portrait="guren" width="20" height="24"></canvas><div><b class="nm">' + esc(u.name) + '</b>' + (b === 'dead' || b === 'gone' ? '' : ' <span class="qx-cred t-' + esc(tr) + '">' + esc(t(tr)) + '</span>') + '<br><small class="qx-muted">' + esc(line) + (u.relics.length && b !== 'dead' ? ' ' + t('手里有') + u.relics.map((r) => QX.ITEMS[r].name).map(esc).join('、') + '。' : '') + '</small></div></div>'
      + (w && w !== 'party' && w !== S.loc && S.ev === null ? '<button class="b qx-look" data-act="look" data-id="' + esc(w) + '">' + t('去看看') + '</button>' : '') + '</div>';
  }
  function relicCard() {
    const S = QX.state();
    return '<div class="card"><div class="card-h"><h3>' + t('十四件信物') + '</h3><small>' + S.relics.length + '/14</small></div><div class="qx-relics">'
      + QX.relicIds().map((r) => { const got = S.relics.includes(r), li = QX.saga.listed(r); return '<span class="qx-relic' + (got ? ' got' : li ? ' li' : '') + '">' + esc(got || li ? QX.ITEMS[r].name : '？') + '</span>'; }).join('') + '</div><button class="b qx-look" style="margin:10px 0 0" data-act="open" data-v="list">' + t('看下落') + '</button></div>';
  }
  /* 单子：每件信物此刻的下落。没认出来的只写问号，找故人对一对、打听都能认出更多 */
  function listModal() {
    const S = QX.state(), ids = QX.relicIds(), un = ids.filter((r) => !S.relics.includes(r) && !QX.saga.listed(r)).length;
    const row = (r) => {
      const got = S.relics.includes(r); if (!got && !QX.saga.listed(r)) return '';
      const h = got ? null : QX.saga.hint(r), rt = h && h.loc && h.loc !== S.loc && QX.locKnown(h.loc) ? QX.route(h.loc, QX.canHorse() && ui.horse) : null;
      return '<div class="row' + (got ? ' got' : '') + '"><span class="qx-irow">' + ic('信物', r) + '<span><b class="nm">' + esc(QX.ITEMS[r].name) + '</b><br><small class="qx-muted">' + esc(got ? t('在你手里') : h ? h.t : '') + '</small></span></span><span class="v">'
        + (rt && h.now && !S.ev ? '<button class="b" data-act="go" data-id="' + esc(h.loc) + '"' + (rt.why ? ' disabled title="' + esc(rt.why) + '"' : '') + '>' + esc(QX.LOCS[h.loc].short) + ' · ' + t('{n} 天', { n: rt.days }) + '</button>' : h && h.now && h.loc === S.loc ? '<span class="qx-muted">' + t('就在这里') + '</span>' : '') + '</span></div>';
    };
    return modal(t('单子') + ' · ' + S.relics.length + '/14', '<p class="qx-muted">' + t(S.gu ? '汝阳王府要在八年内收齐的十四件东西。除夕一把火烧净，叫天下再没有江湖。' : '散在天下的十四件信物。') + '</p><div class="rows qx-list">' + ids.filter((r) => !S.relics.includes(r)).map(row).join('') + ids.filter((r) => S.relics.includes(r)).map(row).join('') + '</div>'
      + (un ? '<p class="hint">' + t('还有 {n} 件，你不知道是什么。', { n: un }) + (S.gu && !S.gu.dead && !S.gu.gone ? t('跟{a}对一对，也许就知道了。', { a: S.gu.nick }) : t('去客店打听打听。')) + '</p>' : ''));
  }
  /* 我的传：写到第几回了 */
  const chapterList = (ch) => '<ol class="qx-toc">' + ch.map((x, i) => '<li style="--i:' + i + '"><small>' + esc(x.n) + '</small><b>' + esc(x.a) + '</b><b>' + (x.b ? esc(x.b) : '<span class="qx-muted">' + t('未完') + '</span>') + '</b></li>').join('') + '</ol>';
  function mybookModal() {
    const S = QX.state(), ch = QX.saga.chapters();
    return modal('《' + S.name + '传》', (ch.length ? chapterList(ch) : '<p class="empty">' + t('还没有写下第一回。') + '</p>') + '<p class="hint">' + t('要紧的抉择会写成回目。这一局走完，就成了一本书，留在书架上。') + '</p>');
  }
  function bookModal(b) {
    return modal(b.t, '<p class="qx-epi">' + t('人称') + '「' + esc(b.epi) + '」</p><p class="qx-muted">' + esc(b.title) + ' · ' + t('信物') + ' ' + b.n + '/14 · ' + esc(dateText(b.d)) + '</p>' + chapterList(b.ch) + '<p class="qx-text">' + esc(b.text) + '</p><p class="qx-text">' + esc(b.fate || '') + '</p>');
  }
  function newsCard() {
    const S = QX.state();
    const lines = S.log.slice(-14).reverse();
    // 江湖传闻放在上面：玩家靠它知道哪儿要出事、该去哪儿赶热闹；自己的经历在下面
    // 带地点的传闻有“去看看”（打开地图、标出那里）；风声过了日子就灰掉
    const item = (n) => {
      const past = n.to != null && S.day > n.to;
      return '<li class="' + (past ? 'past' : n.loc ? 'lead' : '') + '">' + (n.d != null ? '<span class="qx-muted">' + esc(QX.date(n.d).y + '.' + QX.date(n.d).m) + '</span> ' : '')
        + (n.cred ? '<span class="qx-cred c-' + esc(n.cred) + '">' + esc(t(n.cred)) + '</span> ' : '') + esc(n.t)
        + (n.loc && !past && QX.LOCS[n.loc] ? ' <button class="b qx-look" data-act="look" data-id="' + esc(n.loc) + '">' + (n.loc === S.loc ? t('就在这里') : t('去看看') + ' · ' + esc(QX.LOCS[n.loc].short)) + '</button>' : '') + '</li>';
    };
    return '<div class="card"><div class="card-h"><h3>' + t('江湖传闻') + '</h3><small>' + t('最新在上') + '</small></div>'
      + (S.news.length ? '<ul class="ulist qx-news">' + S.news.slice(-8).reverse().map(item).join('') + '</ul>' : '<p class="empty">' + t('江湖上暂时还算平静。') + '</p>') + '</div>'
      + '<div class="card log-card"><div class="card-h"><h3>' + t('经历') + '</h3><small>' + t('最新在上') + '</small></div><ul class="log qx-log">' + lines.map((l) => '<li class="k-' + esc(l.k) + '"><span class="a">' + esc(QX.date(l.d).y + '.' + QX.date(l.d).m) + '</span><span class="t">' + esc(l.t) + '</span><span class="s"></span></li>').join('') + '</ul>'
      + '</div>';
  }

  /* ---------- 弹框 ---------- */
  function charModal() {
    const S = QX.state();
    const row = (k, v) => '<div class="row"><span class="k qx-irow">' + ic(k) + t(k) + '</span><span class="v">' + v + '</span></div>';
    const sect = S.sect ? QX.SECTS[S.sect].name + ' · ' + QX.sectRank() : t('无门无派');
    const head = '<div class="qx-charhead"><canvas class="px" data-portrait="me" width="20" height="24"></canvas><div><h3>' + esc(S.name) + '</h3><p class="qx-muted">' + esc(t(S.sex)) + ' · ' + t('{n} 岁', { n: QX.age() }) + ' · ' + esc(sect) + '</p>'
      + '<p class="qx-muted">' + esc(QX.ORIGINS.find((o) => o.id === S.origin).name) + '</p></div></div>';
    const injPct = Math.round(QX.INJ.hit * S.inj * 100);
    return modal(t('人物'), head
      + '<div class="lbl">' + t('资质') + ' · ' + t('判定看这几样') + '</div><div class="qx-apts">' + APT.map(aptRow).join('') + '</div>'
      + '<div class="lbl">' + t('战斗') + '</div><div class="rows">' + row('气血', S.hp + '/' + QX.maxHp()) + row('内力', S.mp + '/' + QX.maxMp()) + row('攻击', QX.eff('攻击')) + row('防御', QX.eff('防御'))
      + row('历练', S.xp) + row('战绩', t('{w} 胜 / {n} 战', { w: S.wins, n: S.fights })) + QX.SLOTS.map((sl) => '<div class="row"><span class="k">' + t(sl) + '</span><span class="v">' + esc(gearLine(S, sl)) + '</span></div>').join('') + '</div>' + bodyNote(S)
      + (S.inj ? '<p class="hint">' + t('内伤让攻击和内力上限各少了 {p}%。自己只能养好到 {n} 层，剩下的要去医馆、吃药或找高人。', { p: injPct, n: QX.INJ.self }) + '</p>' : '')
      + '<div class="lbl">' + t('路线') + '</div><div class="rows">' + row('品德', Math.round(S.st.品德) + ' · ' + t(deWord(S.st.品德))) + row('声望', Math.round(S.st.声望) + ' · ' + t(fameWord(S.st.声望))) + row('银两', Math.round(S.st.银两) + ' ' + t('两')) + '</div>'
      + (Object.keys(S.clues || {}).filter((k) => S.clues[k] && !QX.locKnown(QX.SECRETS[k].loc)).map((k) => '<p class="qx-muted">' + esc(t('关于一处秘地的线索：{n}/{m}', { n: S.clues[k], m: QX.SECRETS[k].need || 3 })) + '</p>').join(''))
      + '<p class="hint">' + t('资质管学武快慢；根骨管气血；轻功管身法、躲闪和赶路。事件里的判定分易、中、难、极难四档，属性到了那一档，成功率大约一半。品德和声望不掷骰，够了才有的选项，不够就灰着。品德 50 以上是侠的结局，以下是魔。') + '</p>');
  }
  function artsModal() {
    const S = QX.state(), ids = Object.keys(S.arts), block = QX.hardBlock();
    if (!ids.length) return modal(t('武功'), '<p class="empty">' + t('还什么都不会。') + '</p>');
    const body = ids.map((id) => {
      const A = QX.ARTS[id], a = S.arts[id], can = QX.canPractise(id);
      const r1 = Math.round(QX.practiseRisk(id, false) * 100), r2 = Math.round(QX.practiseRisk(id, true) * 100);
      const gate = QX.atGate(id), stuck = QX.stuck(id);
      const where = QX.gateLocs(id).map((l) => QX.LOCS[l].short).join('、');
      return '<div class="qx-art"><div class="qx-art-h">' + ic(A.type, id) + '<b>' + esc(A.name) + '</b><span class="tag book">' + esc(t(A.type)) + '</span>' + (gate ? '<span class="tag ' + (stuck ? 'bad' : '') + '">' + t(stuck ? '卡在瓶颈' : '前面是关口') + '</span>' : '') + '<span class="qx-lv">' + t('{n} 级', { n: a.lv }) + '</span></div>'
        + (a.lv < QX.CFG.maxLv ? '<span class="qx-track xp' + (stuck ? ' stuck' : '') + '"><i style="width:' + Math.round((a.xp / QX.need(a.lv)) * 100) + '%"></i></span>' : '<p class="qx-muted">' + t('已经练到顶了。') + '</p>')
        + (stuck ? '<p class="qx-muted qx-badv">' + esc(t('第 {n} 级是个关口：找会这门功夫的人请教、带着秘籍练、去{w}闭关，或者打赢一场硬仗。', { n: a.lv, w: where || t('合适的地方') })) + '</p>' : '')
        + '<p class="qx-muted">' + esc(A.d) + '</p>'
        + (can ? '<div class="end-btns">' + [[1, '十天'], [3, '一个月'], [9, '三个月']].map((x) => '<button class="b" data-act="practise" data-id="' + id + '" data-n="' + x[0] + '">' + t('稳练') + t(x[1]) + (r1 && x[0] === 1 ? ' · ' + t('风险 {p}%', { p: r1 }) : '') + '</button>').join('') + '</div><div class="end-btns">' + [[1, '十天'], [3, '一个月'], [9, '三个月']].map((x) => '<button class="b" data-act="practise" data-id="' + id + '" data-hard="1" data-n="' + x[0] + '"' + (block ? ' disabled title="' + esc(block) + '"' : '') + '>' + t('冒进') + t(x[1]) + (x[0] === 1 ? ' · ' + (block ? esc(t('伤重')) : t('风险 {p}%', { p: r2 })) : '') + '</button>').join('') + '</div>' : '') + '</div>';
    }).join('');
    return modal(t('武功'), '<p class="qx-muted">' + t('心得 {n}/{m}：练功每次用一点；打架、探索、深谈、读秘籍、差事能攒。', { n: QX.insight(), m: QX.INSIGHT_MAX }) + '</p>' + (ui.toast && ui.modal === 'arts' ? '<div class="result"><p>' + esc(ui.toast) + '</p></div>' : '') + body + '<p class="hint">' + t('冒进苦练长进加倍，可能受内伤或走火入魔；走火入魔还会伤了经脉。内功越深越安全。内伤三层以上不能冒进。') + '</p>');
  }
  function itemsModal() {
    const S = QX.state(), ids = Object.keys(S.items).filter((k) => !QX.ITEMS[k].relic);
    const body = ids.length ? ids.map((id) => { const it = QX.ITEMS[id]; return '<div class="row"><span class="qx-irow">' + ic(it.type, id) + '<span><b class="nm">' + esc(it.name) + '</b> ×' + S.items[id] + '<br><small class="qx-muted">' + esc(it.d) + '</small></span></span><span class="v">' + (it.use || it.teaches ? '<button class="b" data-act="use" data-id="' + id + '">' + t(it.teaches ? '研读' : '使用') + '</button>' : '') + '</span></div>'; }).join('') : '<p class="empty">' + t('包袱里空空的。') + '</p>';
    const slots = '<div class="qx-relics grid">' + QX.relicIds().map((r) => { const got = S.relics.includes(r); return '<span class="qx-relic slot' + (got ? ' got' : '') + '" title="' + esc(got ? QX.ITEMS[r].d : t('还没找到')) + '">' + ic('信物', r) + '<span>' + esc(got ? QX.ITEMS[r].name : t('未得')) + '</span></span>'; }).join('') + '</div>';
    const relics = S.relics.filter((id) => { const it = QX.ITEMS[id]; return it.use || it.teaches; }).map((id) => { const it = QX.ITEMS[id]; return '<div class="row"><span><b class="nm">' + esc(it.name) + '</b><br><small class="qx-muted">' + esc(it.d) + '</small></span><span class="v">' + (it.use || it.teaches ? '<button class="b" data-act="use" data-id="' + id + '">' + t(it.teaches ? '研读' : '使用') + '</button>' : '') + '</span></div>'; }).join('');
    return modal(t('物品'), (ui.toast && ui.modal === 'items' ? '<div class="result"><p>' + esc(ui.toast) + '</p></div>' : '') + '<div class="lbl">' + t('包袱') + '</div><div class="rows">' + body + '</div>'
      + '<div class="lbl">' + t('十四件信物') + ' · ' + S.relics.length + '/14</div>' + slots + (relics ? '<div class="rows" style="margin-top:8px">' + relics + '</div>' : ''));
  }
  function partyModal() {
    const S = QX.state();
    const body = S.party.length ? S.party.map((p) => { const P = QX.PEOPLE[p], C = P.comp.st; return '<div class="row"><span class="qx-who"><canvas class="px" data-portrait="' + p + '" width="20" height="24"></canvas><span><b class="nm">' + esc(P.name) + '</b><br><small class="qx-muted">' + esc(C.moves.map((m) => m[0]).join('、')) + '</small></span></span><span class="v"><button class="b" data-act="dismiss" data-id="' + p + '">' + t('分手') + '</button></span></div>'; }).join('') : '<p class="empty">' + t('身边没有同伴。在各地和人说话，可以邀请同行。') + '</p>';
    return modal(t('队伍'), '<div class="rows">' + body + '</div><p class="hint">' + t('最多带两个同伴。有的人互相合不来，有的人到了时候会自己走。') + '</p>');
  }
  function mapModal() {
    const S = QX.state();
    // 传闻里还没过日子的地点，地图上标出来；从传闻点“去看看”进来的那一处标得更醒目
    const leads = new Set(S.news.filter((n) => n.loc && !(n.to != null && S.day > n.to)).map((n) => n.loc));
    const pins = Object.keys(QX.LOCS).filter((id) => QX.locKnown(id)).map((id) => { const L = QX.LOCS[id]; return '<button class="qx-pin' + (id === S.loc ? ' here' : '') + (L.sea ? ' sea' : '') + (leads.has(id) ? ' lead' : '') + (ui.mapHi === id ? ' hi' : '') + '" style="left:' + L.x + '%;top:' + L.y + '%" data-act="' + (id === S.loc ? 'noop' : 'go') + '" data-id="' + id + '" title="' + esc(L.name) + '"><i></i><span>' + esc(L.short) + '</span></button>'; }).join('');
    const horse = QX.canHorse() && ui.horse;
    const regs = Object.keys(QX.REGIONS).map((rid) => {
      const locs = Object.keys(QX.LOCS).filter((id) => QX.LOCS[id].region === rid && QX.locKnown(id));
      if (!locs.length) return '';
      return '<div class="qx-reg"><div class="lbl">' + esc(QX.REGIONS[rid].name) + '</div>' + locs.map((id) => {
        const tag = leads.has(id) ? ' <span class="qx-cred c-确凿">' + t('有风声') + '</span>' : '';
        if (id === S.loc) return '<div class="row' + (ui.mapHi === id ? ' hi' : '') + '"><span class="nm">' + esc(QX.LOCS[id].short) + tag + '</span><span class="v qx-muted">' + t('你在这里') + '</span></div>';
        const r = QX.route(id, horse);
        return '<div class="row' + (ui.mapHi === id ? ' hi' : '') + '"><span class="nm">' + esc(QX.LOCS[id].short) + tag + '</span><span class="v"><button class="b" data-act="go" data-id="' + id + '"' + (r.why ? ' disabled title="' + esc(r.why) + '"' : '') + '>' + t('{n} 天', { n: r.days }) + (r.cost ? ' · ' + t('{n} 两', { n: r.cost }) : '') + '</button></span>' + (r.why ? '<span class="n">' + esc(r.why) + '</span>' : '') + '</div>';
      }).join('') + '</div>';
    }).join('');
    const horseRow = QX.canHorse() ? '<label class="qx-horse"><input type="checkbox" id="qx-horse"' + (ui.horse ? ' checked' : '') + '> ' + t('雇快马：陆路少三成天数，按路程收钱（四天以上的陆路才雇得到）') + '</label>' : '<p class="qx-muted">' + t('这里雇不到马。') + '</p>';
    return modal(t('地图'), '<div class="qx-map" role="img" aria-label="' + esc(t('地图')) + '"><canvas class="qx-mapbg" id="qx-mapbg"></canvas>' + pins + '</div>' + horseRow + '<div class="qx-regs">' + regs + '</div><p class="hint">' + t('路上可能遇到强人、流民或比武的人。东海诸岛从临安坐船，去冰火岛要有海图。标着“有风声”的地方，传闻里说那里要出事。') + '</p>', 'wide');
  }
  function shopModal() {
    const S = QX.state(), L = QX.LOCS[S.loc];
    const body = (L.shop || []).map((id) => { const it = QX.ITEMS[id]; return '<div class="row"><span class="qx-irow">' + ic(it.type, id) + '<span><b class="nm">' + esc(it.name) + '</b><br><small class="qx-muted">' + esc(it.d) + '</small></span></span><span class="v"><button class="b" data-act="buy" data-id="' + id + '"' + (S.st.银两 < it.price ? ' disabled' : '') + '>' + t('{n} 两', { n: it.price }) + '</button></span></div>'; }).join('');
    return modal(t('店铺') + ' · ' + L.short, (ui.toast && ui.modal === 'shop' ? '<div class="result"><p>' + esc(ui.toast) + '</p></div>' : '') + '<p class="qx-muted">' + t('身上有 {n} 两银子。', { n: Math.round(S.st.银两) }) + '</p><div class="rows">' + body + '</div>');
  }
  /* ---------- 银两：铁匠铺、钱庄、货栈、镖局 ---------- */
  const toastIn = (k) => (ui.toast && ui.modal === k ? '<div class="result"><p>' + esc(ui.toast) + '</p></div>' : '');
  const money = (S) => '<p class="qx-muted">' + t('身上有 {n} 两银子。', { n: Math.round(S.st.银两) }) + (S.bank ? ' ' + t('钱庄里有 {n} 两。', { n: S.bank }) : '') + '</p>';
  function gearLine(S, slot) {
    const x = S.gear && S.gear[slot], Gd = x && QX.GEAR[x.id];
    if (!Gd) return t('没有');
    const dur = QX.gearDur(x.id), worn = x.wear >= dur;
    return Gd.name + ' · ' + Object.keys(Gd.bonus).map((k) => t(k) + ' +' + (worn ? Gd.bonus[k] / 2 : Gd.bonus[k])).join('、') + ' · ' + (worn ? t('钝了') : t('磨损 {a}/{b}', { a: x.wear, b: dur }));
  }
  function smithModal() {
    const S = QX.state(), L = QX.LOCS[S.loc];
    const mine = QX.SLOTS.map((sl) => { const x = S.gear[sl], c = QX.repairCost(sl); return '<div class="row"><span><b class="nm">' + t(sl) + '</b><br><small class="qx-muted">' + esc(gearLine(S, sl)) + '</small></span><span class="v">' + (x && x.wear ? '<button class="b" data-act="repair" data-v="' + sl + '"' + (S.st.银两 < c ? ' disabled' : '') + '>' + t('修 · {n} 两', { n: c }) + '</button>' : '') + '</span></div>'; }).join('');
    const sell = (L.smith || []).map((id) => { const Gd = QX.GEAR[id], cur = S.gear[Gd.slot] && S.gear[Gd.slot].id === id;
      return '<div class="row"><span><b class="nm">' + esc(Gd.name) + '</b> <span class="tag">' + t(Gd.slot) + '</span><br><small class="qx-muted">' + esc(Object.keys(Gd.bonus).map((k) => t(k) + ' +' + Gd.bonus[k]).join('、') + ' · ' + Gd.d) + '</small></span><span class="v"><button class="b" data-act="buygear" data-id="' + id + '"' + (S.st.银两 < Gd.price || cur ? ' disabled' : '') + '>' + (cur ? t('穿着') : t('{n} 两', { n: Gd.price })) + '</button></span></div>'; }).join('');
    return modal(t('铁匠铺') + ' · ' + L.short, toastIn('smith') + money(S) + '<div class="lbl">' + t('身上的') + '</div><div class="rows">' + mine + '</div><div class="lbl">' + t('铺子里的') + '</div><div class="rows">' + sell + '</div>'
      + '<p class="hint">' + t('打一架磨一点，输了磨得多；磨到头就钝了，只剩一半的用处。换新的，旧的折价三成。') + '</p>');
  }
  function bankModal() {
    const S = QX.state(), L = QX.LOCS[S.loc], m = Math.floor(S.st.银两), b = S.bank || 0;
    const btn = (v, label, dis) => '<button class="b" data-act="bank" data-v="' + v + '"' + (dis ? ' disabled' : '') + '>' + label + '</button>';
    return modal(t('钱庄') + ' · ' + L.short, toastIn('bank') + money(S)
      + '<div class="end-btns">' + btn(50, t('存 50 两'), m < 1) + btn(m, t('全存进去'), m < 1) + btn(-50, t('取 50 两'), !b) + btn(-b, t('全取出来'), !b) + '</div>'
      + '<p class="hint">' + t('打输了、被劫了，只会丢身上带着的钱，钱庄里的抢不走。襄阳、大都、临安有钱庄，哪一家都能存取。') + '</p>');
  }
  function tradeModal() {
    const S = QX.state(), L = QX.LOCS[S.loc];
    const rows = Object.keys(QX.GOODS).map((id) => {
      const Gd = QX.GOODS[id], b = QX.goodPrice(id, 'buy'), s = QX.goodPrice(id, 'sell'), have = (S.cargo || {})[id] || 0;
      if (!b && !(s && have)) return '';
      const where = Object.keys(Gd.sell).map((l) => QX.LOCS[l].short).join('、');
      return '<div class="row"><span><b class="nm">' + esc(Gd.name) + '</b>' + (have ? ' ×' + have : '') + '<br><small class="qx-muted">' + esc(Gd.d) + ' ' + t('好卖的地方：{a}', { a: where }) + '</small></span><span class="v">'
        + (b ? '<button class="b" data-act="trade" data-id="' + id + '" data-v="1">' + t('进一包 {n} 两', { n: b }) + '</button> <button class="b" data-act="trade" data-id="' + id + '" data-v="5">' + t('进五包') + '</button>' : '')
        + (s && have ? '<button class="b" data-act="trade" data-id="' + id + '" data-v="-' + have + '">' + t('全卖 · 每包 {n} 两', { n: s }) + '</button>' : '') + '</span></div>';
    }).join('');
    return modal(t('货栈') + ' · ' + L.short, toastIn('trade') + money(S) + '<p class="qx-muted">' + t('身上带着 {n}/{m} 包货。', { n: QX.cargoCount(), m: QX.CARGO_MAX }) + '</p><div class="rows">' + (rows || '<p class="empty">' + t('这里没有你能做的买卖。') + '</p>') + '</div>'
      + '<p class="hint">' + t('价钱每个月都在变。打输了，带着的货会丢一半。') + '</p>');
  }
  function escortModal() {
    const S = QX.state(), L = QX.LOCS[S.loc], cur = S.tasks && S.tasks.escort;
    const rows = QX.escortOffers().map((o) => '<div class="row"><span><b class="nm">' + t('送到{a}', { a: QX.LOCS[o.to].short }) + '</b><br><small class="qx-muted">' + t('镖银 {n} 两 · 限 {d} 天 · 路程约 {k} 天', { n: o.pay, d: o.limit, k: o.days }) + '</small></span><span class="v"><button class="b" data-act="takeescort" data-id="' + o.to + '"' + (cur || S.st.声望 < QX.ESCORT_FAME ? ' disabled' : '') + '>' + t('接镖') + '</button></span></div>').join('');
    return modal(t('镖局') + ' · ' + L.short, toastIn('escort') + (cur ? '<p class="qx-muted">' + esc(t('手上的镖：{a}', { a: cur.t })) + '</p>' : '') + (S.st.声望 < QX.ESCORT_FAME ? '<p class="qx-muted qx-badv">' + t('镖局只把镖交给有名有姓的人（声望 {n} 以上）。', { n: QX.ESCORT_FAME }) + '</p>' : '')
      + '<div class="rows">' + rows + '</div><p class="hint">' + t('押着镖赶路，四成会碰上劫镖的。丢了镖或者误了期，要赔一半的镖银。') + '</p>');
  }
  function saveModal() {
    const sl = QX.slots();
    const line = (s) => (s ? esc(s.name) + ' · ' + esc(dateText(s.day)) + ' · ' + t('信物') + ' ' + s.relics + '/14' : t('（空）'));
    return modal(t('存档'), '<div class="rows"><div class="row"><span><b class="nm">' + t('自动存档') + '</b><br><small class="qx-muted">' + line(sl.auto) + '</small></span><span class="v qx-muted">' + t('每一步都会存') + '</span></div>'
      + '<div class="row"><span><b class="nm">' + t('手动存档') + '</b><br><small class="qx-muted">' + line(sl.manual) + '</small></span><span class="v"><button class="b" data-act="savem">' + t('存到这里') + '</button> <button class="b" data-act="load" data-v="manual"' + (sl.manual ? '' : ' disabled') + '>' + t('读取') + '</button></span></div></div>'
      + (ui.toast && ui.modal === 'save' ? '<p class="hint">' + esc(ui.toast) + '</p>' : '')
      + '<div class="end-btns" style="margin-top:10px">' + (ui.confirmNew ? '<span class="confirm">' + t('确定放弃这一局？自动存档会被覆盖。') + '</span><button class="b" data-act="home">' + t('确定') + '</button><button class="b" data-act="cancelnew">' + t('算了') + '</button>' : '<button class="b" data-act="asknew">' + t('新的江湖') + '</button>') + '</div>');
  }
  const FB_KINDS = [['bug', '程序出错'], ['story', '剧情不合理'], ['idea', '建议'], ['other', '其他']];
  function feedbackModal() {
    const f = ui.fb;
    return modal(t('问题反馈'), '<div class="fb-kinds">' + FB_KINDS.map((k) => '<button class="chip" data-act="fbkind" data-v="' + k[0] + '" aria-pressed="' + (f.kind === k[0]) + '">' + t(k[1]) + '</button>').join('') + '</div>'
      + '<label for="fb-text" class="lbl">' + t('遇到了什么？越具体越好') + '</label><textarea id="fb-text" maxlength="2000" rows="6">' + esc(f.text) + '</textarea>'
      + '<label class="fb-ctx"><input type="checkbox" id="fb-ctx"' + (f.ctx ? ' checked' : '') + '> ' + t('附上当前的游戏进度') + '</label>'
      + '<div class="share-grid">' + (CFG.feedbackRepo ? '<button class="b primary" data-act="fbgh">' + t('提交到 GitHub') + '</button>' : '') + '<button class="b" data-act="fbcopy">' + t('复制反馈内容') + '</button></div><p class="hint" id="fb-msg">' + esc(f.msg || '') + '</p>');
  }
  function fbBody() {
    const S = QX.state(), f = ui.fb;
    let ctx = '';
    if (f.ctx) ctx = '\n\n---\n群侠 v' + VERSION + ' · ' + (JY.LANG || 'zh') + '\n' + (S ? S.name + ' · ' + dateText(S.day) + ' · ' + S.loc + (S.ev ? ' · ' + (S.ev.id || S.ev.talk) : '') + '\n' + S.log.slice(-3).map((l) => '  ' + l.t).join('\n') : '') + '\n' + navigator.userAgent;
    return { title: '[群侠][' + t((FB_KINDS.find((k) => k[0] === f.kind) || FB_KINDS[3])[1]) + '] ' + f.text.split('\n')[0].slice(0, 60), body: f.text + ctx };
  }

  /* ---------- 结局 ---------- */
  /* 结局写成一页书：书名、名号、回目、正文、他后来、后来的他们 */
  function bookEnd(S, o) {
    const b = o.book, dead = o.kind === 'dead', flags = Object.keys(S.flags).filter((f) => QX.FLAGS[f]);
    return '<main class="qx-book"><canvas class="px" id="temple" aria-hidden="true"></canvas><div class="qx-page">'
      + '<div class="qx-title"><div><h1>' + esc(b.t) + '</h1><p class="qx-epi">' + t('人称') + '「' + esc(b.epi) + '」</p></div><div class="qx-seal">' + b.title.split(' · ').map((x) => '<span>' + esc(x) + '</span>').join('') + '</div></div>'
      + chapterList(b.ch)
      + '<p class="qx-text">' + esc(b.text).replace(/\n/g, '<br>') + '</p>' + (b.fate ? '<p class="qx-text">' + esc(b.fate) + '</p>' : '')
      + (b.after.length ? '<h3>' + t('后来的他们') + '</h3>' + b.after.map((x) => '<p class="qx-text sm">' + esc(x) + '</p>').join('') : '')
      + '<p class="qx-tail">' + esc(b.tail) + '</p>'
      + '<div class="end-btns"><button class="b primary big" data-act="bookimg">' + t('存成一张图') + '</button><button class="b big" data-act="booktext">' + t('复制文字') + '</button><button class="b big" data-act="again">' + t('再翻开一本') + '</button></div>' + (ui.shareMsg ? '<p class="hint">' + esc(ui.shareMsg) + '</p>' : '')
      + '<p class="hint">' + t(dead ? '倒在半路，也是一本书。' : '下一回，在庙里换一个选法：包袱给谁，谁藏起来，天亮跟谁走。他会变成另一个人，你也会。') + '</p></div>'
      + '<div class="qx-start-in"><div class="card"><div class="big-num"><div><span>' + t('信物') + '</span><b>' + S.relics.length + '/14</b></div><div><span>' + t('品德') + '</span><b>' + Math.round(S.st.品德) + '</b></div><div><span>' + t('声望') + '</span><b>' + Math.round(S.st.声望) + '</b></div><div><span>' + t('战绩') + '</span><b>' + S.wins + '/' + S.fights + '</b></div></div></div>'
      + '<div class="card">' + relicsList(S) + '</div>'
      + (flags.length ? '<details class="card qx-fold"><summary><b>' + t('江湖因你而变') + '</b><small>' + flags.length + '</small></summary><ul class="ulist">' + flags.map((f) => '<li class="mod">' + esc(QX.FLAGS[f]) + '</li>').join('') + '</ul></details>' : '')
      + '<div class="end-btns"><button class="b" data-act="home">' + t('回到开始') + '</button>' + (QX.slots().manual ? '<button class="b" data-act="load" data-v="manual">' + t('读取手动存档') + '</button>' : '') + '</div></div></main>';
  }
  const shareUrl = () => CFG.siteUrl || location.href.split('?')[0];
  function bookText() {
    const S = QX.state(), b = S.over.book;
    return b.t + '　' + b.title + '\n' + t('人称') + '「' + b.epi + '」\n\n' + b.ch.map((x) => x.n + '　' + x.a + '　' + x.b).join('\n') + '\n\n' + b.text + '\n\n' + t('《群侠》，你的江湖会写成哪一本？') + '\n' + shareUrl();
  }
  function endView() {
    const S = QX.state(), o = S.over;
    if (o.book) return bookEnd(S, o);
    const title = o.kind === 'dead' ? t('命丧江湖') : o.title;
    const text = o.kind === 'dead' ? o.text : o.text;
    return '<main class="end"><div class="stele"><div class="vname">' + esc(S.name) + '</div><div class="yrs">' + esc(dateText(S.day)) + '</div><div class="words">' + esc(title) + '</div><div class="cause">' + esc(o.kind === 'xia' ? t('侠') : o.kind === 'mo' ? t('魔') : t('死')) + '</div></div>'
      + '<div class="end-main"><p class="qx-text">' + esc(text) + '</p>'
      + '<div class="big-num"><div><span>' + t('信物') + '</span><b>' + S.relics.length + '/14</b></div><div><span>' + t('品德') + '</span><b>' + Math.round(S.st.品德) + '</b></div><div><span>' + t('声望') + '</span><b>' + Math.round(S.st.声望) + '</b></div><div><span>' + t('战绩') + '</span><b>' + S.wins + '/' + S.fights + '</b></div></div>'
      + '<div class="card">' + relicsList(S) + '</div>'
      + (Object.keys(S.flags).some((f) => QX.FLAGS[f]) ? '<div class="card"><div class="card-h"><h3>' + t('江湖因你而变') + '</h3></div><ul class="ulist">' + Object.keys(S.flags).filter((f) => QX.FLAGS[f]).map((f) => '<li class="mod">' + esc(QX.FLAGS[f]) + '</li>').join('') + '</ul></div>' : '')
      + '<div class="end-btns"><button class="b primary big" data-act="home">' + t('新的江湖') + '</button>' + (QX.slots().manual ? '<button class="b big" data-act="load" data-v="manual">' + t('读取手动存档') + '</button>' : '') + '</div></div></main>';
  }
  function relicsList(S) { return '<div class="card-h"><h3>' + t('十四件信物') + '</h3></div><div class="qx-relics">' + QX.relicIds().map((r) => '<span class="qx-relic' + (S.relics.includes(r) ? ' got' : '') + '">' + esc(QX.ITEMS[r].name) + '</span>').join('') + '</div>'; }

  /* ---------- 渲染 ---------- */
  function render() {
    const S = QX.state();
    const y = window.scrollY;
    let h;
    if (!S || ui.screen === 'start') h = startView();
    else if (S.over) h = endView();
    else {
      setMe();
      if (cinema()) return cineRender(S, y);
      // 打架用弹框：盖在画面上，点外面不关
      const mid = S.fight ? '' : S.ev ? eventCard() : actionsCard();
      h = topView() + '<div class="qx-shell"><div class="col qx-main">' + sceneCard() + mid + '</div><aside class="col qx-sidecol">' + statusCard() + gurenCard() + (QX.CFG.companions ? partyCard() : '') + relicCard() + newsCard() + '</aside></div>';
      const M = { char: charModal, arts: artsModal, items: itemsModal, party: partyModal, map: mapModal, shop: shopModal, save: saveModal, smith: smithModal, bank: bankModal, trade: tradeModal, escort: escortModal, list: listModal, mybook: mybookModal };
      if (S.fight) h += '<div class="overlay center"><div class="modal qx-modal wide qx-fightm" role="dialog" aria-modal="true" aria-label="' + esc(t('交手')) + '">' + fightCard() + '</div></div>';
      else if (ui.modal && M[ui.modal]) h += M[ui.modal]();
    }
    const bk = ui.book != null && QX.saga.shelf()[ui.book];
    if (bk && (!S || ui.screen === 'start')) h += bookModal(bk);
    if (ui.img && S && S.over) h += modal(t('存成一张图'), '<img class="qx-img" src="' + ui.img + '" alt="' + esc(S.over.book.t) + '"><p class="hint">' + t('没有自动下载的话，长按或右键图片保存。') + '</p>', 'wide');
    if (ui.fb) h += feedbackModal();
    app.innerHTML = h;
    paint();
    window.scrollTo(0, y);
  }
  /* 开篇和最后一夜：收起顶栏和右栏，只剩画面、文字、选项 */
  function cinema() { const S = QX.state(); return !!(S && ui.screen !== 'start' && !S.over && (S.pro || S.finale || (S.ev && S.ev.id === 'pro_4'))); }
  let fightHtml = () => '<div class="overlay center"><div class="modal qx-modal wide qx-fightm" role="dialog" aria-modal="true" aria-label="' + esc(t('交手')) + '">' + fightCard() + '</div></div>';
  function cineRender(S, y) {
    app.innerHTML = '<main class="qx-cine"><canvas class="px" id="temple" aria-label="' + esc(t('大雪里的破庙')) + '"></canvas><div class="qx-cine-in">' + (S.ev ? eventCard() : S.fight ? '' : '<div class="card"><button class="b primary big" data-act="cont" id="cont">' + t('继续') + '</button></div>') + '</div></main>' + (S.fight ? fightHtml() : '') + (ui.fb ? feedbackModal() : '');
    paint();
    window.scrollTo(0, y);
  }
  // 此刻破庙里是什么样子：由正在发生的事决定
  let sceneT0 = 0, sceneKey = '';
  function templeOpt() {
    const S = QX.state(), narrow = window.innerWidth <= 820, size = { w: narrow ? 200 : 300, h: narrow ? 92 : 104 };
    if (!S || ui.screen === 'start') return () => Object.assign({ mode: 'night', kids: true, bag: true }, size, { w: narrow ? 200 : 340, h: narrow ? 128 : 128, torch: 0.3 + 0.2 * Math.sin((QX._templeT || 0) * 0.15) });
    const me = meLook(), P = QX.PEOPLE.guren.look, robe = [me.robe, P.robe || '#8a6a5a'], hair = [S.sex === '女' ? 1 : 0, S.gu && S.gu.sex === '女' ? 1 : 0];
    const b = QX.saga.bond(), both = !['dead', 'gone'].includes(b), id = (S.ev && S.ev.id) || (S.fight && S.fight.after && S.fight.after.ev) || '', done = !!(S.ev && S.ev.res !== null);
    const key = id + done; if (key !== sceneKey) { sceneKey = key; sceneT0 = QX._templeT || 0; }
    const rise = (a, z, sec) => { const k = Math.min(1, ((QX._templeT || 0) - sceneT0) / sec); return a + (z - a) * k; };
    const base = Object.assign({ robe, hair, both }, size);
    if (S.over) { const o = S.over; return () => Object.assign(base, { mode: o.kind === 'dead' ? 'night' : 'dawn', kids: false, both: both && ['same', 'again', 'almost'].includes(o.tie), arm: o.why === 'miao', out: ['same', 'apart', 'almost'].includes(o.tie) }); }
    return () => Object.assign(base, {
      pro_1: { mode: 'night', kids: true, bag: !done || S.gu.bag !== 'burn', torch: rise(0.05, 0.5, 14) }, pro_2: done ? { mode: 'night', kids: true, out: S.gu.hide === 'both', torch: rise(0.9, 0.2, 10) } : { mode: 'night', kids: true, torch: rise(0.5, 0.94, 14) },
      pro_3: { mode: 'dawn', kids: true, out: true, fire: false }, pro_4: { mode: 'dawn', kids: true, out: true, both: false, fire: false },
      fin_1: { mode: 'night', kids: false, torch: b === 'foe' ? 0.94 : null, both: both && b !== 'foe' }, fin_2: { mode: 'night', kids: false, torch: done ? null : rise(0.2, 0.92, 12) }, fin_foe: { mode: 'night', kids: false, out: true, torch: 0.94 }, fin_foe2: { mode: 'night', kids: false, out: true, torch: 0.9 },
      fin_3: { mode: 'dawn', kids: false }, fin_4: { mode: 'dawn', kids: false, out: true },
    }[id] || { mode: 'night', kids: !!S.pro });
  }
  function paint() {
    const S = QX.state();
    const tp = document.getElementById('temple');
    if (tp && QX.playTemple) { if (S && ui.screen !== 'start') setMe(); QX.playTemple(tp, templeOpt()); }
    if (QX.paintIcons) QX.paintIcons(app);
    const mb = document.getElementById('qx-mapbg');
    if (mb && QX.drawMap) QX.drawMap(mb);
    const c = document.getElementById('scene');
    if (c && JY.drawScene) JY.drawScene(c, { loc: S.loc, year: S.day, me: 'me', age: QX.age(), party: S.party.slice(0, 2), partyAges: S.party.map(() => 30) });
    document.querySelectorAll('canvas[data-portrait]').forEach((cv) => { if (JY.drawPortrait) JY.drawPortrait(cv, cv.dataset.portrait, 30); });
  }
  /* 简易的对战动画（照 typing-game 的做法）：打中对手，你往前一冲、对手身上一道斩光、飘伤害数；挨了打，你晃一下、飘红字 */
  function fightSnap() { const F = QX.state() && QX.state().fight; return F ? { me: F.allies[0].hp, foes: F.foes.map((x) => x.hp) } : null; }
  function fxEl(host, cls, text) { if (!host) return; const s = document.createElement('div'); s.className = cls; s.textContent = text || ''; s.onanimationend = () => s.remove(); host.appendChild(s); }
  function bump(el, cls) { if (!el) return; el.classList.remove(cls); void el.offsetWidth; el.classList.add(cls); }
  function fightFx(b) {
    const F = QX.state() && QX.state().fight;
    if (!b || !F) return;
    const dealt = b.foes.reduce((s, h, i) => s + Math.max(0, h - Math.max(0, F.foes[i].hp)), 0), took = Math.max(0, b.me - Math.max(0, F.allies[0].hp));
    const me = document.getElementById('fx-me'), foe = document.getElementById('fx-foe');
    if (dealt) { bump(me, 'lunge'); fxEl(foe, 'qx-slash'); fxEl(foe, 'qx-dmg hit', '-' + dealt); }
    if (took) setTimeout(() => { bump(me, 'shake'); fxEl(me, 'qx-dmg hurt', '-' + took); }, 200);
  }
  function focusMid() { if (cinema()) { window.scrollTo(0, 0); return; } if (QX.state() && QX.state().over) { window.scrollTo(0, 0); return; } const el = document.getElementById('qx-ev'); if (el && window.innerWidth <= 820) el.scrollIntoView({ block: 'start', behavior: 'smooth' }); }
  function stopAuto() { if (ui.autoT) { clearInterval(ui.autoT); ui.autoT = null; } }
  function startAuto() {
    stopAuto();
    ui.autoT = setInterval(() => { const F = QX.state() && QX.state().fight; if (!F || F.result || !F.auto) { stopAuto(); render(); return; } const b = fightSnap(); QX.fightAct(QX.aiOption()); render(); fightFx(b); }, 380);
  }

  /* ---------- 操作 ---------- */
  function act(a, d) {
    const S = QX.state();
    switch (a) {
      case 'form': ui.form[d.k] = d.v; ui.formOpen = true; render(); break;
      case 'rename': ui.form.name = ''; ui.formOpen = true; render(); break;
      case 'book': ui.book = Number(d.i); render(); break;
      case 'more': ui.more = !ui.more; render(); break;
      case 'again': ui.form.name = S.name; ui.form.sex = S.sex; act('new', {}); break;
      case 'retire': ui.confirmRetire = false; QX.act('retire'); render(); window.scrollTo(0, 0); break;
      case 'noretire': ui.confirmRetire = false; render(); break;
      case 'booktext': { const ok = () => { ui.shareMsg = t('已复制，可以发给朋友。'); render(); }; const no = () => { ui.shareMsg = t('复制失败，请手动选中文字复制。'); render(); }; try { navigator.clipboard.writeText(bookText()).then(ok, no); } catch (e) { no(); } break; }
      case 'bookimg': {
        const b = S.over.book, me = meLook(), P = QX.PEOPLE.guren.look, bd = QX.saga.bond();
        const cv = QX.bookImage(Object.assign({ art: { kids: true, bag: b.bag !== 'burn', torch: 0.6, robe: [me.robe, P.robe], hair: [S.sex === '女' ? 1 : 0, S.gu && S.gu.sex === '女' ? 1 : 0] } }, b), { relics: S.relics.length, url: shareUrl(), bond: bd });
        ui.img = cv.toDataURL('image/png'); render();
        const nm = b.t.replace(/[《》]/g, '') + '.png';
        cv.toBlob((bl) => {
          if (!bl) return;
          const f = typeof File === 'function' ? new File([bl], nm, { type: 'image/png' }) : null;
          if (f && navigator.canShare && navigator.canShare({ files: [f] }) && matchMedia('(pointer: coarse)').matches) { navigator.share({ files: [f], title: b.t }).catch(() => {}); return; }
          const a2 = document.createElement('a'); a2.href = URL.createObjectURL(bl); a2.download = nm; document.body.appendChild(a2); a2.click(); a2.remove(); setTimeout(() => URL.revokeObjectURL(a2.href), 5000);
        });
        break;
      }
      case 'new': { const n = document.getElementById('f-name'); if (n) ui.form.name = n.value; const F = Object.assign({}, ui.form, { origin: ui.form.origin || QX.ORIGINS[Math.floor(Math.random() * QX.ORIGINS.length)].id, prologue: !ui.form.skip, sect: ui.form.skip ? ui.form.sect : '' }); QX.newGame(F); ui.shareMsg = ''; ui.img = ''; ui.screen = 'game'; ui.toast = ''; ui.modal = null; render(); window.scrollTo(0, 0); break; }
      case 'load': if (QX.load(d.v)) { ui.screen = 'game'; ui.modal = null; ui.toast = ''; render(); } break;
      case 'home': stopAuto(); ui.formOpen = false; ui.img = ''; ui.shareMsg = ''; ui.screen = 'start'; ui.modal = null; ui.confirmNew = false; render(); window.scrollTo(0, 0); break;
      case 'asknew': ui.confirmNew = true; render(); break;
      case 'cancelnew': ui.confirmNew = false; render(); break;
      case 'open': ui.more = false; ui.modal = d.v; ui.toast = ''; ui.confirmNew = false; render(); break;
      case 'close': case 'bg': ui.modal = null; ui.book = null; ui.img = ''; ui.mapHi = ''; ui.toast = ''; if (ui.fb && a === 'close') ui.fb = null; render(); break;
      case 'theme': { const i = THEMES.findIndex((x) => x[0] === themeNow()); const nx = THEMES[(i + 1) % THEMES.length][0]; document.documentElement.dataset.theme = nx; store.set(THEME_KEY, nx); render(); break; }
      case 'choose': {
        QX.choose(Number(d.i)); ui.toast = '';
        if (QX.lightResult()) { ui.toast = QX.state().ev.res; QX.cont(); }
        render(); focusMid(); break;
      }
      case 'cont': QX.cont(); ui.toast = ''; render(); focusMid(); break;
      case 'do': {
        ui.toast = '';
        if (d.k === 'retire') { ui.confirmRetire = true; render(); focusMid(); break; }
        const MOD = { shop: 'shop', travel: 'map', practise: 'arts', smith: 'smith', bankui: 'bank', trade: 'trade', escort: 'escort' };
        if (MOD[d.k]) { ui.modal = MOD[d.k]; render(); break; }
        if (d.k === 'talk') QX.talk(d.id); else { const r = QX.act(d.k, d.id); if (r) ui.toast = r; }
        render(); focusMid(); break;
      }
      case 'go': { const why = QX.travel(d.id, QX.canHorse() && ui.horse); ui.modal = null; ui.mapHi = ''; ui.toast = why || ''; render(); window.scrollTo(0, 0); break; }
      case 'look': ui.modal = 'map'; ui.mapHi = d.id; ui.toast = ''; render(); break;
      case 'practise': {
        const r = QX.practiseSpan(d.id, !!d.hard, Number(d.n) || 1);
        if (r) {
          const A = QX.ARTS[d.id];
          const stop = { event: t('半路有事，先停下。'), stuck: t('卡在瓶颈了。'), broke: t('破关了！'), noinsight: t('心得用完了，先出去走走。'), hard: t('伤重不能再冒进。'), max: t('练到顶了。') }[r.stop] || '';
          ui.toast = (r.hurt === 'zouhuo' ? t('走火入魔！功力倒退。') : r.hurt === 'neishang' ? t('受了内伤。') + ' ' : '') + t('{a}练了 {d} 天，长进 {n}。', { a: A.name, d: r.days, n: r.gain }) + (r.up ? ' ' + t('升到第 {n} 级！', { n: QX.artLv(d.id) }) : '') + (r.low ? ' ' + t('没有心得，长进打了折扣。') : '') + (stop ? ' ' + stop : '');
        }
        if (QX.state().ev || QX.state().fight) ui.modal = null;
        render(); break;
      }
      case 'use': { const r = QX.useItem(d.id); ui.toast = r || ''; if (QX.state().ev) ui.modal = null; render(); break; }
      case 'buy': ui.toast = QX.buy(d.id) || ''; render(); break;
      case 'buygear': ui.toast = QX.buyGear(d.id) || ''; render(); break;
      case 'repair': ui.toast = QX.repairGear(d.v) || ''; render(); break;
      case 'bank': ui.toast = QX.bank(Number(d.v)) || ''; render(); break;
      case 'trade': ui.toast = QX.trade(d.id, Number(d.v)) || ''; render(); break;
      case 'takeescort': { const r = QX.takeEscort(d.id); ui.toast = r || ''; render(); break; }
      case 'dismiss': QX.dismiss(d.id); render(); break;
      case 'savem': QX.saveManual(); ui.toast = t('已存档。'); render(); break;
      case 'fight': { const o = QX.fightOptions()[Number(d.i)]; const b = fightSnap(); if (o && !o.dis) QX.fightAct(o); render(); fightFx(b); break; }
      case 'fightcmd': QX.fightCmd(d.c); render(); break;
      case 'target': QX.fightTarget(Number(d.i)); render(); break;
      case 'auto': QX.fightAuto(); if (S.fight.auto) startAuto(); else stopAuto(); render(); break;
      case 'fightdone': stopAuto(); QX.fightDone(); render(); focusMid(); break;
      case 'feedback': ui.fb = { kind: 'story', text: '', ctx: true, msg: '' }; render(); break;
      case 'fbkind': ui.fb.kind = d.v; render(); break;
      case 'fbgh': case 'fbcopy': {
        if (!ui.fb.text.trim()) { ui.fb.msg = t('先写几句再提交。'); render(); break; }
        const p = fbBody();
        if (a === 'fbgh') { window.open('https://github.com/' + CFG.feedbackRepo + '/issues/new?title=' + encodeURIComponent(p.title) + '&body=' + encodeURIComponent(p.body.slice(0, 6000)), '_blank', 'noopener'); ui.fb.msg = t('已在新窗口打开 GitHub，确认后点提交即可。'); }
        else { try { navigator.clipboard.writeText(p.title + '\n\n' + p.body).then(() => { ui.fb.msg = t('已复制，可以粘贴给作者。'); render(); }); } catch (e) { ui.fb.msg = t('复制失败，请手动选中文字复制。'); } }
        render(); break;
      }
      default: break;
    }
  }
  app.addEventListener('click', (e) => {
    const el = e.target.closest('[data-act]');
    if (!el || el.disabled) return;
    if ((el.dataset.act === 'bg') && e.target !== el) return; // 点弹框里面不关
    act(el.dataset.act, el.dataset);
  });
  app.addEventListener('input', (e) => {
    if (e.target.id === 'f-name') ui.form.name = e.target.value;
    if (e.target.id === 'fb-text' && ui.fb) ui.fb.text = e.target.value;
  });
  window.VG_FEEDBACK = () => act('feedback', {}); // 全站顶栏的“问题反馈”
  app.addEventListener('change', (e) => {
    if (e.target.id === 'fb-ctx' && ui.fb) ui.fb.ctx = e.target.checked;
    if (e.target.id === 'f-skip') { ui.form.skip = e.target.checked; ui.formOpen = true; render(); }
    if (e.target.id === 'qx-horse') { ui.horse = e.target.checked; render(); }
  });
  document.addEventListener('keydown', (e) => {
    if (e.target.matches && e.target.matches('input, textarea, select')) return;
    const S = QX.state();
    if (e.key === 'Escape' && (ui.modal || ui.fb || ui.book != null || ui.img)) { ui.modal = null; ui.fb = null; ui.book = null; ui.img = ''; render(); return; }
    if (!S || ui.modal || ui.fb || S.over || ui.screen === 'start') return;
    if (S.ev && /^[1-9]$/.test(e.key)) { const i = Number(e.key) - 1; if (S.ev.choices[i] && !S.ev.choices[i].dis) act('choose', { i }); }
    else if ((e.key === 'Enter' || e.key === ' ') && document.getElementById('cont')) { e.preventDefault(); document.getElementById('cont').click(); }
  });

  // 开局：有自动存档就接着玩，没有就到开始页
  if (QX.load('auto') && !QX.state().over) ui.screen = 'game'; else ui.screen = 'start';
  // 截图用：?demo=1 开一局示例；&open=map 打开弹框；&fight=1 进一场战斗；&theme=light 换主题
  const q = new URLSearchParams(location.search);
  if (q.get('demo') && !QX.state()) { QX.newGame({ name: '阿青', sex: '女', origin: 'fisher', sect: 'emei', prologue: q.get('demo') === 'pro' }); ui.screen = 'game'; } // demo=pro 从开篇一夜开始
  if (q.get('demo') && QX.state()) {
    if (q.get('theme')) document.documentElement.dataset.theme = q.get('theme');
    // &day=134,3 让日子走到那一天（看风声、传闻）；&inj=3 带上内伤
    if (q.get('day')) { const S = QX.state(), d = q.get('day').split(',').map(Number); const n = QX.dv(d[0], d[1] || 1, d[2] || 1) - S.day; if (n > 0) { QX._internal.passDays(n); S.ev = null; S.queue = []; } }
    if (q.get('inj')) { const S = QX.state(); S.inj = Number(q.get('inj')); S.mer = q.get('mer') ? 1 : 0; QX.save(); }
    if (q.get('talk')) { const S = QX.state(); S.ev = null; S.queue = []; S.loc = QX.where(q.get('talk')) || S.loc; QX.talk(q.get('talk')); }
    if (q.get('ev')) { const S = QX.state(); S.ev = null; S.mp = QX.maxMp(); if (q.get('silver')) S.st.银两 = Number(q.get('silver')); QX._internal.startEvent(q.get('ev')); }
    if (q.get('book')) { const S = QX.state(); S.ev = null; S.queue = []; QX._internal.passDays(QX.dv(138, 12, 30) - S.day); }
    if (q.get('open')) ui.modal = q.get('open');
    if (q.get('fight')) { const S = QX.state(); S.ev = null; S.party = QX.CFG.companions ? ['zhoudian'] : []; QX.startFight({ foes: ['shanzei', 'zeitou'] }); QX.fightAct(QX.aiOption()); QX.fightAct(QX.aiOption()); }
  }
  render();
})();
