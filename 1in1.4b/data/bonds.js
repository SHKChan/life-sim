/* 十四亿分之一 · 一辈子的人
 * 六条跨几十年的人情线，每一世按这一世的种子只遇到其中两条。每条：年轻时一次抉择 → 几年后的回响 → 中年再见一次 → 离世时谁来送你（fork.js 读 JY.BONDS）。
 * 选项互斥，没有哪条路把好处占全；对方有自己的人生，记得你做过的事。
 * 状态键（见 docs/SPEC.md）：bonds 这一世遇到哪两条；b1_<线> 年轻时的选择；b2_<线> 中年的选择。
 * 文字里的 {n} 名字、{who} “你的妹妹王雪”、{r} 关系、{ta} {he} {him} {his} 他／她（后三个给西文用）。
 */
(function () {
  'use strict';
  const JY = window.JY, CN = JY.CN, G = JY.G;
  const fmt = (x) => CN.fmt(x);
  const latin = () => !/^zh/.test(JY.LANG || 'zh');
  const pron = (id) => {
    const f = JY.byId[id] && JY.byId[id].sex === '女';
    if (latin()) return { ta: f ? 'she' : 'he', he: f ? 'she' : 'he', him: f ? 'her' : 'him', his: f ? 'her' : 'his' };
    const x = f ? '\u5979' : '\u4ed6';
    return { ta: x, he: x, him: x, his: x };
  };
  const fill = (g, id, s, o) => {
    const v = Object.assign({ n: g.name(id), who: g.who(id), r: JY.t ? JY.t(g.knows(id)) : g.knows(id) }, pron(id), o || {});
    return String(s).replace(/\{(\w+)\}/g, (m, k) => (v[k] == null ? m : v[k]));
  };
  const cash = (g) => CN.cash(g);
  const working = (g) => !g.recall('retired') && !['none', 'retired', 'soldier'].includes(g.recall('job') || 'none');
  const youngSib = (g) => ['sib0', 'sib1'].find((id) => { const p = JY.byId[id]; return p && g.knows(id) && p.born > JY.byId[g.me].born; }) || '';

  /* ---------- 这一世遇到哪两条 ---------- */
  const LINES = ['sib', 'pal', 'love', 'debt', 'school', 'child'];
  const may = {
    sib: (g) => !!youngSib(g) && !['rich', 'civil'].includes(g.recall('family')),
    school: (g) => g.recall('hukou') !== 'city',
    pal: () => true, love: () => true, debt: () => true, child: () => true,
  };
  const hash = (s) => { let h = 2166136261; for (let i = 0; i < s.length; i++) { h ^= s.charCodeAt(i); h = Math.imul(h, 16777619); } return (h >>> 0) / 4294967296; };
  const on = (g, k) => {
    let b = g.recall('bonds');
    if (!b) {
      const seed = g.recall('zzSeed') || g.me;
      // 有弟妹、出身乡镇的线条件苛刻，碰得上时排前面一些
      b = LINES.filter((x) => may[x](g)).map((x) => [x, hash(x + ':' + seed) * (x === 'sib' || x === 'school' ? 0.6 : 1)]).sort((p, q) => p[1] - q[1]).slice(0, 2).map((x) => x[0]);
      g.remember('bonds', b);
    }
    return b.includes(k);
  };
  const WHO = { pal: 'b_pal', love: 'b_love', debt: 'b_debt', school: 'b_school', child: 'b_child' };
  const idOf = (g, k) => (k === 'sib' ? youngSib(g) : WHO[k]);
  const here = (g, k) => { const id = idOf(g, k); return !!id && !!JY.byId[id] && (k === 'sib' || (g.recall('met') || []).includes(k)) && g.alive(id); };
  const meet = (g, k, o) => { const met = g.recall('met') || []; if (met.includes(k)) return; g.spawn(CN.person(Object.assign({ id: WHO[k] }, o))); g.remember('met', met.concat(k)); };
  const news = (k, list) => { const p = JY.byId[WHO[k]]; if (p) G.spawn(Object.assign({}, p, { arc: undefined, ms: (p.ms || []).concat(list) })); };
  const born = (g) => JY.byId[g.me].born;
  const opposite = (g) => (CN.sexOf(g) === '男' ? '女' : '男');
  const S = (k, s, o) => (g) => fill(g, idOf(g, k), s, typeof o === 'function' ? o(g) : o);

  JY.addLifeNodes([
    /* ================= 一、只供得起一个 ================= */
    { id: 'y_b_sib', age: 19, t: '只供得起一个', major: true,
      cond: (g) => on(g, 'sib') && here(g, 'sib') && g.alive('fa') && ['uni', 'college'].includes(g.recall('lifePath')),
      text: S('sib', '爸爸搬货时伤了腰，两年干不了重活，家里只剩一份工资。{who}打来电话，说要不我不念了，反正我成绩一般。你听见妈妈在旁边哭。'),
      stake: '家里眼下只供得起一个。谁停下来，谁的一辈子就要改道。',
      choices: [
        { t: S('sib', '退学回去挣钱，让{ta}接着念'), dev: 30, hint: '你的学历停在高中，从工厂做起；那个孩子的路会宽很多',
          fx: (g) => { g.remember('b1_sib', 'gave'); g.remember('lifePath', 'work'); CN.setEdu(g, 'senior', '高中（大学肄业）'); CN.setJob(g, 'worker', '在厂里上班'); CN.goCity(g, 3); g.stat('人缘', 5); g.stat('心情', -4); },
          res: S('sib', '你办退学那天没跟同学说。宿舍的被子送给了下铺。电话里{n}一直不吭声，最后说，我会还你的。') },
        { t: S('sib', '让{ta}先停一停，等你毕业再供{ta}'), canon: true, hint: '你把书念完；停下来的人，未必还回得去',
          fx: (g) => { g.remember('b1_sib', 'took'); g.stat('学识', 2); g.stat('心情', -3); },
          res: S('sib', '{n}说好，声音很轻松，像是早就想好了。过了两天，{ta}把自己的旧课本都卖了，把钱转给了你。') },
        { t: '两个人都念，你去贷款', dev: 15, hint: '欠下 ¥5 万，往后几年边念书边打工',
          fx: (g) => { g.remember('b1_sib', 'both'); g.remember('debt', (Number(g.recall('debt')) || 0) + 5); g.stat('健康', -3); g.stat('学识', -2); g.stat('人缘', 3); },
          res: S('sib', '你在合同上签了三回名字。从那天起你一天打两份工，食堂阿姨记得你，每次都多给一勺菜。') },
      ] },
    { id: 'y_b_sib_echo', age: 25, t: '另一份通知书', auto: true, echoOf: 'y_b_sib', cond: (g) => !!g.recall('b1_sib') && here(g, 'sib'),
      text: (g) => S('sib', ({
        gave: '{n}考上大学那天，通知书先拍给了你，才拍给爸妈。你在车间的更衣室里把手洗了两遍，才敢放大那张照片。',
        took: '{n}没有回去念书。{ta}在县城站柜台，说挺好的，不用动脑子。过年{ta}给你买了一双鞋，尺码刚刚好。',
        both: '你们的助学贷款每个月同一天扣款。{n}给你发来截图，说看谁先还完，输的人请一顿火锅。' })[g.recall('b1_sib')])(g),
      fx: (g) => g.stat('心情', g.recall('b1_sib') === 'took' ? -2 : 3) },
    { id: 'm_b_sib', age: 41, t: '那年的账', major: true, echoOf: 'y_b_sib', cond: (g) => !!g.recall('b1_sib') && here(g, 'sib'),
      text: (g) => S('sib', ({
        gave: '{n}如今在省城有了自己的事务所。{ta}把一张卡推到你面前，里面有 ¥20 万。{ta}说，这是你当年没念完的那几年。',
        took: '{n}第一次开口向你借钱。店要转让，差 ¥10 万。话刚说完，{ta}又赶紧补了一句，不方便就算了。',
        both: '两份贷款早就还完了。{n}说爸妈的老房子漏雨，想翻修，两家一起出，一家 ¥6 万。' })[g.recall('b1_sib')])(g),
      stake: '二十多年了，这笔账要怎么算，你说了算。',
      choices: [
        { t: '收下，去把没念完的书念完', dev: 30, cond: (g) => g.recall('b1_sib') === 'gave', hint: '四十一岁重新坐进教室；事业要让一让',
          fx: (g) => { g.remember('b2_sib', 'study'); CN.earn(g, 80000); CN.setEdu(g, 'bachelor', '本科（四十五岁毕业）'); g.stat('学识', 12); g.stat('事业', -6); g.stat('心情', 8); },
          res: '开学那天，保安以为你是来送孩子的。你笑着把录取通知书给他看，他站起来给你敬了个礼。' },
        { t: '收下，补贴家用', canon: true, cond: (g) => g.recall('b1_sib') === 'gave', hint: '手头宽裕 ¥20 万，两不相欠',
          fx: (g) => { g.remember('b2_sib', 'money'); CN.earn(g, 200000); g.stat('人缘', -2); }, res: S('sib', '{n}松了一口气，好像终于放下了什么。往后你们见面，话反而少了一点。') },
        { t: '推回去，说那年是你自己愿意的', dev: 20, cond: (g) => g.recall('b1_sib') === 'gave', hint: '一分不要；有些话说开了',
          fx: (g) => { g.remember('b2_sib', 'back'); g.stat('人缘', 6); g.stat('心情', 6); }, res: S('sib', '{n}把卡攥在手里，低头坐了很久。那天晚上你们喝了一整瓶白酒，聊的全是小时候偷西瓜的事。') },
        { t: '给，不用写借条', dev: 15, cond: (g) => g.recall('b1_sib') === 'took' && cash(g) >= 100000, hint: '拿出 ¥10 万，不指望还',
          fx: (g) => { g.remember('b2_sib', 'give'); CN.pay(g, 100000); g.stat('人缘', 5); g.stat('心情', 4); }, res: S('sib', '{n}的店保住了。招牌换了新的，用的是你的小名。{ta}没提这件事，是你路过时自己看见的。') },
        { t: '钱不多说，先把那句对不起说了', dev: 25, cond: (g) => g.recall('b1_sib') === 'took', hint: '不花钱；这句话憋了二十多年',
          fx: (g) => { g.remember('b2_sib', 'sorry'); g.stat('心情', 7); g.stat('人缘', 4); }, res: S('sib', '{n}愣了一下，说都多少年了。{ta}转过身去擦柜台，一个地方擦了很久。店后来还是转让了，你们却常常通电话。') },
        { t: '说最近手头也紧', canon: true, cond: (g) => g.recall('b1_sib') === 'took', hint: '钱留在自己手里',
          fx: (g) => { g.remember('b2_sib', 'no'); g.stat('心情', -6); g.stat('人缘', -4); }, res: S('sib', '{n}说没事没事，还反过来劝你别太累。店在月底关了。') },
        { t: '一起出，一家 ¥6 万', dev: 10, cond: (g) => g.recall('b1_sib') === 'both' && cash(g) >= 60000, hint: '花 ¥6 万，老家还是那个老家',
          fx: (g) => { g.remember('b2_sib', 'build'); CN.pay(g, 60000); g.stat('心情', 6); g.stat('人缘', 4); }, res: S('sib', '新屋顶上梁那天，你和{n}站在底下，一人扶一边梯子，像小时候一样谁也不让谁。') },
        { t: '钱不够，请一个月假回去干活', dev: 25, cond: (g) => g.recall('b1_sib') === 'both', hint: '不花钱，事业耽误一阵',
          fx: (g) => { g.remember('b2_sib', 'hand'); g.stat('事业', -4); g.stat('健康', 2); g.stat('心情', 6); }, res: S('sib', '你搬了一个月的瓦，晒脱了一层皮。{n}每天中午送饭来，两个人蹲在墙根底下吃，谁也没聊工作。') },
        { t: '先放着，以后再说', canon: true, cond: (g) => g.recall('b1_sib') === 'both', hint: '不花钱，也不花时间',
          fx: (g) => { g.remember('b2_sib', 'leave'); g.stat('心情', -2); }, res: '你们都说好。那间屋子又漏了几个雨季，后来谁也没再提。' },
      ] },

    /* ================= 二、别问为什么 ================= */
    { id: 'c_b_pal', age: 12, t: '水渠', auto: true, cond: (g) => on(g, 'pal'),
      fx: (g) => meet(g, 'pal', { born: born(g) + CN.ri(-1, 1), sex: CN.sexOf(g), origin: '你小时候最好的朋友', death: { y: born(g) + CN.ri(74, 92), cause: '病逝' } }),
      text: S('pal', '那年夏天你掉进水渠，是{n}跳下去把你拽上来的。{ta}丢了一只鞋，回家挨了顿打，从头到尾没说是为了你。') },
    { id: 'y_b_pal', age: 26, t: '别问为什么', major: true, echoOf: 'c_b_pal', cond: (g) => on(g, 'pal') && here(g, 'pal') && !!g.recall('money0'),
      text: S('pal', '夜里一点，{n}打来电话。{ta}说要 ¥3 万，急用，别问。认识二十年，这是{ta}第一次跟你开口。'),
      stake: '你可以帮钱，可以帮人，也可以挂掉电话。三种选法，换来的是三个不同的老朋友。',
      choices: [
        { t: '转过去，一句也没问', dev: 15, cond: (g) => cash(g) >= 30000, hint: '花 ¥3 万，可能收不回来', fx: (g) => { g.remember('b1_pal', 'lent'); CN.pay(g, 30000); g.stat('人缘', 3); news('pal', [[g.Y, '去了外地，没有消息']]); },
          res: S('pal', '对面沉默了一会儿，说，等我。第二天，{n}的号码就打不通了。') },
        { t: S('pal', '不转钱，连夜坐车去找{ta}'), dev: 25, hint: '请两天假，路费 ¥600；人比钱难帮', fx: (g) => { g.remember('b1_pal', 'went'); CN.pay(g, 600); g.stat('事业', -2); g.stat('健康', -1); g.stat('人缘', 5); news('pal', [[g.Y, '在市场里重新开始'], [g.Y + 9, '有了自己的摊位']]); },
          res: S('pal', '你在车站的快餐店找到{n}。{ta}替人作保，被骗光了。你陪{ta}去报案，又陪{ta}坐到天亮。回程的票，你买了两张。') },
        { t: '说自己手头也紧', canon: true, hint: '不花钱；这个电话你会记很久', fx: (g) => { g.remember('b1_pal', 'no'); g.stat('心情', -4); news('pal', [[g.Y, '卖了老房子，去了市里']]); },
          res: S('pal', '{n}说没事，早点睡。后来你听人说，那个月{ta}卖掉了母亲留下的房子。') },
      ] },
    { id: 'y_b_pal_echo', age: 31, t: '老朋友', auto: true, echoOf: 'y_b_pal', cond: (g) => !!g.recall('b1_pal') && here(g, 'pal'),
      text: (g) => S('pal', ({
        lent: '你把{n}的号码又拨了一遍，还是空号。你没删，也没跟别人提过那笔钱。',
        went: '{n}在批发市场从搬货干起，如今守着半个摊位。每年头一筐橘子，{ta}都坐两个钟头的车给你送来。',
        no: '群里发红包，{n}总是抢得最快的那个，发的时候也总挑你在线的时候。那通电话，你们谁都没再提。' })[g.recall('b1_pal')])(g), fx: (g) => g.stat('心情', g.recall('b1_pal') === 'went' ? 4 : -1) },
    { id: 'm_b_pal', age: 48, t: '有人敲门', major: true, echoOf: 'y_b_pal', cond: (g) => !!g.recall('b1_pal') && here(g, 'pal'),
      text: (g) => S('pal', ({
        lent: '门口站着一个头发白了一半的人，是{n}。{ta}提着布包，里面是当年的 ¥3 万，还有二十二年的利息，一共 ¥12 万。{ta}说在船上干了这些年，就为了有脸敲这个门。',
        went: '{n}的摊子做成了批发行，要开第二家。{ta}说股份早给你留好了，一分钱不用出，就等你点头。',
        no: '你听说{n}病了，住在市里的医院，没告诉任何人。病房号是别人悄悄发给你的。' })[g.recall('b1_pal')])(g),
      stake: '人到这个岁数，老朋友用一只手就数得过来。',
      choices: [
        { t: S('pal', '收下钱，留{ta}吃饭'), canon: true, cond: (g) => g.recall('b1_pal') === 'lent', hint: '收回 ¥12 万', fx: (g) => { g.remember('b2_pal', 'dinner'); CN.earn(g, 120000); g.stat('心情', 6); }, res: S('pal', '你炒了四个菜。{n}吃到一半放下筷子，说海上没有这种青菜。临走时，{ta}在门口给你鞠了一躬。') },
        { t: S('pal', '只收本钱，帮{ta}在附近安个家'), dev: 20, cond: (g) => g.recall('b1_pal') === 'lent', hint: '只收 ¥3 万；往后隔壁有个人', fx: (g) => { g.remember('b2_pal', 'stay'); CN.earn(g, 30000); g.stat('人缘', 8); g.stat('心情', 6); news('pal', [[g.Y, '住在你家隔壁的小区']]); }, res: S('pal', '你陪{n}看了七套房。{ta}挑了最小的一间，因为窗户正对着你家阳台。') },
        { t: '没让进门，说钱早忘了', dev: 10, cond: (g) => g.recall('b1_pal') === 'lent', hint: '不要钱，也不要这个人了', fx: (g) => { g.remember('b2_pal', 'shut'); g.stat('心情', -6); g.stat('人缘', -3); }, res: '门关上以后，你在猫眼里看了很久。布包被放在了门垫上，你追下楼，人已经走了。你后来把那笔钱原样捐了。' },
        { t: '辞掉工作，跟着一起干', dev: 30, cond: (g) => g.recall('b1_pal') === 'went' && working(g), hint: '四十八岁从头学做生意；稳当的饭碗就没了', fx: (g) => { g.remember('b2_pal', 'partner'); CN.setJob(g, 'boss', '和发小合伙的批发商'); g.remember('biz', 'stall'); g.stat('事业', 8); g.stat('心情', 6); g.stat('健康', -3); }, res: S('pal', '凌晨三点的市场亮得像白天。{n}教你听秤砣的声音，你教{ta}怎么用表格。招牌上是你们两个人的姓。') },
        { t: '占一成，年底分红', canon: true, cond: (g) => g.recall('b1_pal') === 'went', hint: '一次分到 ¥3 万，工作照旧', fx: (g) => { g.remember('b2_pal', 'share'); CN.earn(g, 30000); g.stat('人缘', 2); }, res: S('pal', '年底{n}把账本拍给你看，一笔一笔都写得很清楚。你说不用看，{ta}说，这个得看。') },
        { t: S('pal', '不要股份，叫{ta}记得按时吃饭'), dev: 15, cond: (g) => g.recall('b1_pal') === 'went', hint: '一分不拿', fx: (g) => { g.remember('b2_pal', 'friend'); g.stat('人缘', 6); g.stat('心情', 5); }, res: S('pal', '{n}骂你傻，骂完红了眼睛。新店开张那天，剪彩的剪刀{ta}非要塞到你手里。') },
        { t: '请一周假，去陪床', dev: 25, cond: (g) => g.recall('b1_pal') === 'no', hint: '耽误工作；有些事来得及补', fx: (g) => { g.remember('b2_pal', 'sit'); g.stat('事业', -3); g.stat('人缘', 7); g.stat('心情', 4); }, res: S('pal', '{n}睁开眼看见你，第一句是：你怎么来了，班不上了？第三天夜里，你说起那通电话。{ta}说，早忘了。你们都知道没忘。') },
        { t: '托人带去 ¥2 万', canon: true, cond: (g) => g.recall('b1_pal') === 'no' && cash(g) >= 20000, hint: '花 ¥2 万，人没露面', fx: (g) => { g.remember('b2_pal', 'sent'); CN.pay(g, 20000); g.stat('人缘', 1); }, res: S('pal', '钱第二天被退了回来，附言写着：心领了。{n}出院以后，换了一个城市。') },
        { t: '想了一晚上，没有去', dev: 5, cond: (g) => g.recall('b1_pal') === 'no', hint: '你不知道该说什么', fx: (g) => { g.remember('b2_pal', 'away'); g.stat('心情', -6); }, res: '你把病房号存在手机里，一直没删。后来那家医院搬了，号码对不上任何一间屋子。' },
      ] },

    /* ================= 三、单程票 ================= */
    { id: 'c_b_love', age: 14, t: '后排的人', auto: true, cond: (g) => on(g, 'love'),
      fx: (g) => meet(g, 'love', { born: born(g) + CN.ri(-1, 1), sex: opposite(g), origin: '你初中时坐在后排的人', death: { y: born(g) + CN.ri(72, 93), cause: '病逝' } }),
      text: S('love', '坐在你后排的{n}借走了你的伞，第二天忘了还，第三天也忘了。你其实带了两把。') },
    { id: 'y_b_love', age: 24, t: '单程票', major: true, echoOf: 'c_b_love', cond: (g) => on(g, 'love') && here(g, 'love') && !!g.recall('money0') && ['single', undefined, ''].includes(g.recall('love')) && !['soldier'].includes(g.recall('job')) && !g.recall('abroadStay'),
      text: S('love', '{n}在很远的一座大城市租了房，发来一张阳台的照片。下面写着：你来不来？过了一会儿又补一句：不来也没关系。'),
      stake: '去，就要把这边的一切放下。不去，这个人多半就只是一张照片了。',
      choices: [
        { t: '去。辞职，买一张单程票', dev: 35, hint: '换城市、从头找工作；你们会在一起', fx: (g) => { g.remember('b1_love', 'go'); CN.goCity(g, 1); if (working(g)) CN.setJob(g, 'office', '公司职员'); g.remember('lifePath', 'work'); g.remember('love', 'dating'); g.remember('loveFrom', 'campus'); g.info('婚姻', '恋爱中'); g.stat('事业', -6); g.stat('心情', 10); news('love', [[g.Y, '和你在同一座城市']]); },
          res: S('love', '火车开了十一个小时。{n}在出站口举着一把伞，是你当年那把。') },
        { t: '回：再等等，等我站稳了', canon: true, hint: '眼前的日子照旧', fx: (g) => { g.remember('b1_love', 'wait'); g.stat('心情', -2); g.stat('事业', 2); news('love', [[g.Y + 3, '结婚了，在外地']]); }, res: S('love', '{n}回了一个好字。那张照片你存了下来，设成了一个不常打开的相册的封面。') },
        { t: S('love', '说清楚，祝{ta}过得好'), dev: 15, hint: '往前走，不留念想', fx: (g) => { g.remember('b1_love', 'bye'); g.stat('心情', 2); news('love', [[g.Y + 2, '开了一家花店']]); }, res: S('love', '你写了很长一段，删到只剩一句。{n}回：你也是。第二天，伞寄到了你公司。') },
      ] },
    { id: 'y_b_love_echo', age: 30, t: '那座城', auto: true, echoOf: 'y_b_love', cond: (g) => !!g.recall('b1_love') && (g.recall('loveWed') ? g.alive('sp') : here(g, 'love')),
      text: (g) => (g.recall('loveWed') ? S('love', '那张单程票压在你家餐桌的玻璃板下面。{n}说，那年你要是没来，阳台上的花早就送人了。')
        : S('love', ({ go: '你和{n}没有走到最后。分开那天，两个人把锅碗分了，谁也没哭。伞留给了你。你还住在这座当初为一个人来的城市。',
          wait: '{n}的头像换成了一张合影。你点了个赞，把手机扣在桌上，继续吃面。', bye: '路过一家花店，你进去买了一把百合。老板问送谁，你说，摆家里。' })[g.recall('b1_love')]))(g),
      fx: (g) => { g.stat('心情', g.recall('loveWed') ? 5 : -1); if (g.recall('b1_love') === 'go' && !g.recall('loveWed')) g.remember('loveLost', true); } },
    { id: 'm_b_love', age: 52, t: '三天', major: true, echoOf: 'y_b_love', cond: (g) => !!g.recall('b1_love') && !g.recall('loveWed') && here(g, 'love'),
      text: S('love', '{n}来你的城市看病，检查结果要等三天。{ta}在这里没有别的熟人，问你有没有空。'),
      stake: (g) => (g.recall('love') === 'married' ? '家里有人等你吃饭。这三天怎么过，回去怎么说，都要你自己定。' : '当年借走的那把伞，你们都还记得。'),
      choices: [
        { t: S('love', '陪{ta}跑完三天，回家照实说'), dev: 20, hint: '坦坦荡荡，也可能有一场不好回答的问话', fx: (g) => { g.remember('b2_love', 'honest'); g.stat('心情', 6); g.stat('人缘', 4); }, res: S('love', '第三天报告出来，是良性的。{n}蹲在医院门口笑，笑着笑着就哭了。你递过去一把伞，外面其实没有下雨。') },
        { t: '见一面，没跟任何人提', dev: 10, hint: '心里会多一件事', fx: (g) => { g.remember('b2_love', 'hid'); g.stat('心情', -3); }, res: S('love', '你们吃了一碗面，说的都是别人的事。送{n}上车以后，你在车站坐了很久，回家说加班。') },
        { t: '回复：最近实在走不开', canon: true, hint: '什么也不会发生', fx: (g) => { g.remember('b2_love', 'busy'); g.stat('心情', -3); }, res: S('love', '{n}说理解理解。三天以后，你收到一条消息：没事了，回去了。后面跟着一个太阳。') },
      ] },

    /* ================= 四、填错的一行 ================= */
    { id: 'y_b_debt', age: 33, t: '填错的一行', major: true, loc: 'office', cond: (g) => on(g, 'debt') && here(g, 'debt') && working(g) && !['farmer', 'freelance', 'creator', 'boss', 'shop'].includes(g.recall('job')) && !g.recall('tradeOwn'),
      text: S('debt', '月底对账，少了 ¥8 万。你很快看出来，是自己上个月填错了一行。可领导已经认定是{n}，让{ta}明天不用来了。{n}家里刚添了孩子。'),
      stake: '只有你知道是谁的错。说出来要自己扛，不说，有人替你扛一辈子。',
      choices: [
        { t: '去敲领导的门，说是自己', dev: 30, hint: '赔 ¥2 万，事业掉一大截', fx: (g) => { g.remember('b1_debt', 'told'); CN.pay(g, 20000); g.stat('事业', -14); g.stat('心情', 3); g.stat('人缘', 4); news('debt', [[g.Y, '留了下来'], [g.Y + 12, '自己开了公司']]); }, res: S('debt', '你被调去了边上的岗位。第二天早上，桌上多了一杯热豆浆。往后三年，每天都有一杯，{n}从来没说过为什么。') },
        { t: '一个字也没说', canon: true, hint: '位置保住了；夜里会想起来', fx: (g) => { g.remember('b1_debt', 'silent'); g.stat('事业', 4); g.stat('心情', -8); news('debt', [[g.Y, '丢了工作，去跑夜车']]); }, res: S('debt', '{n}走的时候，把没用完的饭卡给了你，说里面还有两百多。你一直没有刷过它。') },
        { t: '写一封匿名信，把账讲清楚', dev: 20, check: ['学识', 55], hint: '写得明白，两个人都能留下；写不明白，和没说一样', fx: (g) => { g.remember('b1_debt', 'letter'); g.stat('心情', 1); news('debt', [[g.Y, '留了下来']]); }, res: S('debt', '账查清了，按流程的漏洞处理，没有人受罚。{n}在食堂说，这世上还是有好人。你低着头喝汤。'),
          fail: { fx: (g) => { g.remember('b1_debt', 'silent'); g.stat('心情', -9); news('debt', [[g.Y, '丢了工作，去跑夜车']]); }, res: S('debt', '信没有人当真。{n}还是走了，走之前把没用完的饭卡给了你。你到底没有再站出来。') } },
      ] },
    { id: 'm_b_debt', age: 54, t: '一杯豆浆', major: true, echoOf: 'y_b_debt', cond: (g) => !!g.recall('b1_debt') && here(g, 'debt'),
      text: (g) => S('debt', ({
        told: '{n}如今管着一家不小的公司，托人带来一句话：有个位置，给你留了很多年。',
        silent: '有个年轻人来求职，请你帮忙看看简历。父亲那一栏，写着{n}。年轻人说，爸妈总讲，从前也在你们这里干过，后来一直跑夜车。',
        letter: '{n}退休，请了一桌老同事。酒过三巡，{ta}忽然说，这辈子要是能知道那封信是谁写的就好了。' })[g.recall('b1_debt')])(g),
      stake: '二十一年前那一行数字，又摆到了你面前。',
      choices: [
        { t: '去。最后干一回大的', dev: 25, cond: (g) => g.recall('b1_debt') === 'told' && working(g), hint: '离开熟悉的岗位；事业涨一大截，也更累', fx: (g) => { g.remember('b2_debt', 'join'); CN.setJob(g, 'office', '老同事公司的顾问'); g.stat('事业', 16); g.stat('健康', -3); }, res: S('debt', '你的办公桌上每天早上都有一杯热豆浆。有新人问这是什么规矩，{n}说，公司还没有的时候，就有这个规矩了。') },
        { t: '谢过，没有去', canon: true, cond: (g) => g.recall('b1_debt') === 'told', hint: '日子照旧', fx: (g) => { g.remember('b2_debt', 'thank'); g.stat('心情', 5); }, res: S('debt', '你说当年本来就是我的错。{n}在电话那头说，可是那天去敲门的只有你。') },
        { t: '把位置让给自己带的徒弟', dev: 20, cond: (g) => g.recall('b1_debt') === 'told', hint: '好处给别人；多一个记得你的人', fx: (g) => { g.remember('b2_debt', 'pass'); g.stat('人缘', 7); g.stat('心情', 4); }, res: '徒弟上班第一天，给你发来一张照片，桌上放着一杯豆浆。你看了一会儿，没有解释。' },
        { t: '把当年的事，原原本本讲给年轻人听', dev: 35, cond: (g) => g.recall('b1_debt') === 'silent', hint: '迟了二十一年；对方未必原谅你', fx: (g) => { g.remember('b2_debt', 'confess'); g.stat('心情', 6); g.stat('人缘', -4); }, res: S('debt', '年轻人听完，站起来走了。一个星期后，{n}打来电话，沉默了半分钟，说：那张饭卡，你刷了没有？') },
        { t: '帮忙安排好工作，什么也没说', canon: true, cond: (g) => g.recall('b1_debt') === 'silent', hint: '算是还了一点', fx: (g) => { g.remember('b2_debt', 'hire'); g.stat('心情', -2); g.stat('人缘', 2); }, res: S('debt', '年轻人提着一箱苹果来谢你，说爸妈让带的。箱底压着一张纸条，是{n}的字：谢谢老同事。你把苹果放到坏了。') },
        { t: '把简历放回去，说没有空缺', dev: 5, cond: (g) => g.recall('b1_debt') === 'silent', hint: '谁也不会知道', fx: (g) => { g.remember('b2_debt', 'bin'); g.stat('心情', -9); }, res: '年轻人说了声谢谢，把椅子轻轻推了回去。那个动作，你好像在哪里见过。' },
        { t: '说：是我写的，那行数也是我填错的', dev: 25, cond: (g) => g.recall('b1_debt') === 'letter', hint: '一桌人都会知道', fx: (g) => { g.remember('b2_debt', 'me'); g.stat('心情', 8); g.stat('人缘', 3); }, res: S('debt', '桌上静了几秒。{n}端着酒杯绕过半张桌子走过来，抱了你一下，说，我猜过你。') },
        { t: S('debt', '给{ta}添了杯酒，什么也没说'), canon: true, cond: (g) => g.recall('b1_debt') === 'letter', hint: '让它一直是个好人好事', fx: (g) => { g.remember('b2_debt', 'smile'); g.stat('心情', 2); }, res: S('debt', '{n}举起杯子，对着空气敬了一下，说，那就敬那个人。你也跟着举了杯。') },
      ] },

    /* ================= 五、九个孩子 ================= */
    { id: 'c_b_school', age: 10, t: '窗台上的书', auto: true, cond: (g) => on(g, 'school'),
      fx: (g) => meet(g, 'school', { born: born(g) - CN.ri(24, 32), origin: '你的小学老师', death: { y: born(g) + CN.ri(50, 64), cause: '病逝' } }),
      text: S('school', '{n}老师把自己的书摆在教室窗台上，谁都能拿。你拿走一本，还回去的时候，发现{ta}在你折过的那一页夹了一片叶子。') },
    { id: 'y_b_school', age: 28, t: '九个孩子', major: true, echoOf: 'c_b_school', cond: (g) => on(g, 'school') && here(g, 'school') && !!g.recall('money0') && !g.recall('abroadStay') && g.recall('job') !== 'soldier',
      text: S('school', '老家的小学只剩九个孩子。{n}老师心脏要动手术，没有人接班。{ta}没有求你，只是问，你认不认识愿意来的人。'),
      stake: '九个孩子，一间教室。你去，外面的路就断一截；你不去，学校多半撑不过这个冬天。',
      choices: [
        { t: '认识。就是你自己', dev: 40, hint: '辞职回乡教书，收入低，清静', fx: (g) => { g.remember('b1_school', 'went'); CN.goCity(g, 4); CN.setJob(g, 'teacher', '村小的老师'); g.remember('lifePath', 'work'); g.remember('backHome', 'late'); g.stat('心情', 9); g.stat('人缘', 8); g.stat('事业', -8); }, res: '你说好只教一年。第一节课，九个孩子齐刷刷站起来喊老师好，你回头看了看，才明白是在叫你。' },
        { t: '出 ¥2 万，请一位代课老师', dev: 15, cond: (g) => cash(g) >= 20000, hint: '花 ¥2 万，你的生活不变', fx: (g) => { g.remember('b1_school', 'paid'); CN.pay(g, 20000); g.stat('人缘', 4); g.stat('心情', 3); }, res: '代课老师教到了夏天。你收到九封信，有一封只画了一只鸡，背面写着：老师说你爱吃鸡蛋。' },
        { t: '说认识的人都走不开', canon: true, hint: '这是实话', fx: (g) => { g.remember('b1_school', 'none'); g.stat('心情', -4); }, res: S('school', '{n}老师说，知道了，你在外面好好的。秋天学校撤了，{ta}把大门的钥匙寄给了你，没有写信。') },
      ] },
    { id: 'm_b_school', age: 56, t: '那间校舍', major: true, echoOf: 'y_b_school', cond: (g) => !!g.recall('b1_school'),
      text: (g) => ({ went: '你教过的九个孩子，最小的那个回村当了干部，来问你的意见。', paid: '当年画鸡的那个孩子回村当了干部，辗转找到了你。', none: '你收拾抽屉，翻出那把生锈的钥匙。没几天，村里就来了电话。' })[g.recall('b1_school')]
        + '旧校舍空了很多年，有人想改民宿，有人想改图书室。村里人说，这事听你的。',
      stake: '一间旧教室，往后是给游客住，还是给孩子坐，你说了算。',
      choices: [
        { t: '改图书室，你出 ¥5 万', dev: 25, cond: (g) => cash(g) >= 50000, hint: '花 ¥5 万，没有回报', fx: (g) => { g.remember('b2_school', 'lib'); CN.pay(g, 50000); g.stat('心情', 9); g.stat('人缘', 6); }, res: '开门那天，窗台上摆了一排书，谁都能拿。你在其中一本里夹了一片叶子。' },
        { t: '改民宿，让村里多一份收入', canon: true, hint: '家家都能分到一点', fx: (g) => { g.remember('b2_school', 'inn'); g.stat('人缘', 5); CN.earn(g, 10000); }, res: '黑板留了下来，挂在前台后面。城里来的孩子在上面画画，老板娘每天擦一遍。' },
        { t: '把教室留着，自己回去教写字', dev: 30, hint: '周末来回跑，不挣钱', fx: (g) => { g.remember('b2_school', 'teach'); g.stat('心情', 8); g.stat('人缘', 6); g.stat('健康', -2); }, res: '来的有七八岁的，也有七八十岁的。有位奶奶学了一个冬天，终于会写自己的名字了。' },
      ] },

    /* ================= 六、台阶上的孩子 ================= */
    { id: 'm_b_child', age: 37, t: '台阶上的孩子', major: true, cond: (g) => on(g, 'child') && here(g, 'child') && !!g.recall('money0') && !g.recall('hhPlace'),
      text: S('child', '楼下那户夫妻出了车祸，留下六岁的{n}。亲戚们在楼道里商量了一下午，谁也没有开口。{n}抱着书包坐在台阶上，一直看着你。'),
      stake: '你说一句话，这个孩子往后二十年就不一样了，你的也是。',
      choices: [
        { t: '走过去，说先上我家吃饭', dev: 40, hint: '办领养要 ¥3 万，往后家里多一个人', fx: (g) => { g.remember('b1_child', 'took'); CN.pay(g, 30000); g.rel(JY.byId.b_child.sex === '女' ? '养女' : '养子', 'b_child'); CN.liveWith(g, ['b_child']); g.stat('人缘', 6); g.stat('心情', 4); }, res: S('child', '{n}把鞋脱在门口，摆得整整齐齐，随时准备走的样子。你给{ta}盛了一碗饭，{ta}先看了看你，才动筷子。') },
        { t: '每月去看望，把学费交了', canon: true, hint: '前后花 ¥2 万；孩子跟着远房亲戚', fx: (g) => { g.remember('b1_child', 'help'); CN.pay(g, 20000); g.stat('人缘', 4); g.stat('心情', 2); }, res: S('child', '{n}跟着一位姑婆住到了城西。每个月第一个周末，{ta}都会提前在站牌下等你，不管晴天下雨。') },
        { t: '帮着联系了福利院', dev: 10, hint: '该办的手续你都办了', fx: (g) => { g.remember('b1_child', 'home'); g.stat('心情', -5); }, res: S('child', '车来的那天，{n}没有哭，只是回头看了一眼你家的窗户。你站在窗帘后面。') },
      ] },
    { id: 'm_b_child_echo', age: 42, t: '一声称呼', auto: true, echoOf: 'm_b_child', cond: (g) => !!g.recall('b1_child') && here(g, 'child'),
      text: (g) => S('child', ({
        took: '五年了，{n}从来不主动要东西。这天在饭桌上，{ta}顺口叫了你一声爸妈才有的称呼，叫完自己愣住了。你夹了一块排骨过去，说，快吃，凉了。',
        help: '{n}考了全班第三，把卷子折成小块揣在兜里，见了你才掏出来。折痕已经磨毛了。',
        home: '你路过那所福利院，听见里面在唱歌。你站在围墙外面听完了一整首，没有进去。' })[g.recall('b1_child')])(g), fx: (g) => g.stat('心情', g.recall('b1_child') === 'home' ? -3 : 5) },
    { id: 'm_b_child2', age: 57, t: '牵着谁的手', major: true, echoOf: 'm_b_child', cond: (g) => !!g.recall('b1_child') && here(g, 'child'),
      text: (g) => (g.recall('b1_child') === 'home' ? S('child', '一个年轻人在楼下站了很久，说小时候住过这里，想看看。你一眼就认出了{n}。')
        : S('child', '{n}要结婚了，问你那天能不能牵着{ta}走进去。当年没开口的那位亲叔叔也托人来说，这件事该由他来。'))(g),
      stake: (g) => (g.recall('b1_child') === 'home' ? '二十年前你站在窗帘后面。这一次，你就站在门口。' : '一条红毯，走在旁边的人只有一个位置。'),
      choices: [
        { t: '当然是你来牵', dev: 20, cond: (g) => g.recall('b1_child') !== 'home', hint: '亲叔叔那边会不高兴', fx: (g) => { g.remember('b2_child', 'walk'); g.stat('心情', 10); g.stat('人缘', -1); }, res: S('child', '红毯不长，你们走得很慢。{n}小声说，你手心全是汗。你说，你六岁那年，手心也全是汗。') },
        { t: '让亲叔叔来，你坐第一排', canon: true, cond: (g) => g.recall('b1_child') !== 'home', hint: '两家都体面', fx: (g) => { g.remember('b2_child', 'front'); g.stat('人缘', 5); g.stat('心情', 2); }, res: S('child', '敬茶的时候，{n}端着杯子绕过了一桌子长辈，第一杯给了你。') },
        { t: '请上楼，吃一顿饭', dev: 25, cond: (g) => g.recall('b1_child') === 'home', hint: '有些话迟了，还是可以说', fx: (g) => { g.remember('b2_child', 'dinner'); g.stat('心情', 7); g.stat('人缘', 4); }, res: S('child', '{n}把鞋摆得整整齐齐。吃完饭，{ta}说，那天我其实看见你了，在窗帘后面。你说，我知道。') },
        { t: '指了指那扇窗，说还是老样子', canon: true, cond: (g) => g.recall('b1_child') === 'home', hint: '没有说你是谁', fx: (g) => { g.remember('b2_child', 'point'); g.stat('心情', -4); }, res: '年轻人道了谢，仰头看了一会儿。走之前，在台阶上坐了一下，正好是当年那一级。' },
      ] },
  ]);
  // 这两位要先认识、先有名字，所以在抉择的前一年出场
  JY.LIFE_NODES.unshift(
    { id: 'y_b_debt_in', age: 32, t: '新来的同事', auto: true, cond: (g) => on(g, 'debt') && working(g),
      fx: (g) => meet(g, 'debt', { born: born(g) + CN.ri(-3, 3), origin: '你的同事', death: { y: born(g) + CN.ri(72, 92), cause: '病逝' } }),
      text: S('debt', '{n}坐到了你对面。{ta}每天多带一个煮鸡蛋，放在两张桌子中间，谁饿了谁吃。') },
    { id: 'm_b_child_in', age: 36, t: '楼下的孩子', auto: true, cond: (g) => on(g, 'child'),
      fx: (g) => meet(g, 'child', { born: g.Y - 5, origin: '楼下邻居家的孩子', death: { y: g.Y + 75, cause: '病逝' } }),
      text: S('child', '楼下新搬来一家三口。孩子叫{n}，每次在楼道里碰见，都要把手里的糖分你一颗。') });

  // 为一个人去了一座城，后来真的结了婚：配偶就是那个人
  const marry = CN.marry;
  CN.marry = (g, o) => {
    const p = JY.byId.b_love;
    if (g.recall('b1_love') !== 'go' || g.recall('loveLost') || g.recall('loveWed') || g.recall('love') !== 'dating' || !p || !g.alive('b_love')) return marry(g, o);
    const sp = marry(g, Object.assign({}, o, { name: p.name, sex: p.sex, born: p.born, look: p.look, origin: '你为 TA 换过一座城', death: p.death }));
    g.remember('loveWed', true);
    return sp;
  };

  /* ---------- 离世时谁来送你、别人怎么记得你（fork.js 读） ----------
   * 键：年轻时的选择，或“年轻时的选择.中年的选择”（以后者为准）。d 接在“……的手艺人”前面；f 是送别那天的一行。 */
  const T = {
    sib: {
      gave: ['把学费让给{r}', '{n}把大学毕业照放在最上面，照片背后写着：这张该有你。'],
      'gave.study': ['四十一岁重返课堂', '{n}把你那张迟到的毕业证装了框，一路抱着来，谁要帮忙拿都不给。'],
      'gave.money': ['把学费让给{r}', '{n}在门口站了很久才进来，说，那笔账我以为还清了。'],
      'gave.back': ['退了学、也退了{r}那张卡', '{n}带来半瓶白酒，说是那天晚上剩下的，一直没舍得喝。'],
      took: ['欠着{r}一个大学', '{n}来得最早，走得最晚，什么也没说。'],
      'took.give': ['把{r}的店保了下来', '{n}关了一天店。卷帘门上贴着纸条：今天送家里人。'],
      'took.sorry': ['迟了二十多年说对不起', '{n}带来一本旧课本，说当年没舍得全卖，留了一本你写过名字的。'],
      'took.no': ['欠着{r}一个大学', '{n}送来一双鞋，尺码刚刚好。'],
      both: ['和{r}一起还完助学贷款', '{n}说，你还欠我一顿火锅。说完就哭了。'],
      'both.build': ['和{r}一起翻修老屋', '{n}从老屋的梁上取下一块木头，刻了你们两个人的名字。'],
      'both.hand': ['回乡搬了一个月瓦', '{n}蹲在墙根底下吃完了一碗饭，旁边留了一个空位。'],
      'both.leave': ['总说以后再说', '{n}说，老屋的雨，到底还是没补。'],
    },
    pal: {
      lent: ['把钱借给朋友从不问为什么', '有人说，门口来过一个晒得很黑的人，放下东西就走了。'],
      'lent.dinner': ['等一个朋友等了二十二年', '{n}带来一把海边的青菜，说这回轮到我炒。'],
      'lent.stay': ['给老朋友在隔壁留了盏灯', '{n}没有坐车，是从隔壁小区走过来的。{ta}说，往后对面的阳台不亮了。'],
      'lent.shut': ['没给老朋友开门', '{n}站在门外，没有进来。有人去请，{ta}说，上回也没让我进。'],
      went: ['连夜坐车去捞朋友', '{n}送来一筐橘子，今年的头一筐。'],
      'went.partner': ['四十八岁和发小合开批发行', '{n}把招牌上你的姓擦了一遍又一遍，说这个字永远不换。'],
      'went.share': ['连夜坐车去捞朋友', '{n}把今年的账本烧给了你，一笔一笔念了一遍。'],
      'went.friend': ['救过朋友却一分不要', '{n}按时吃了饭才来的。{ta}说，你交代过。'],
      no: ['挂掉过一通半夜的电话', '{n}发来一个红包，附言只有两个字：走好。'],
      'no.sit': ['在朋友病床边补上一句话', '{n}坐在你旁边守了一夜，说，那年你也是这么坐的。'],
      'no.sent': ['挂掉过一通半夜的电话', '花篮上没有落款，送花的人说，是从外地订的。'],
      'no.away': ['存着一个没去过的病房号', '你的手机里有一串没人看得懂的数字，家里人把它抄了下来，也不知道该问谁。'],
    },
    love: {
      wed: ['为一个人换了一座城', '{n}撑着那把旧伞。那天没有下雨。'],
      go: ['为爱买过单程票', '有人寄来一张十一个小时的旧车票，没有写名字。'],
      wait: ['手机里藏着一张阳台照片', '你的手机里有个不常打开的相册，封面是一个没人认识的阳台。'],
      bye: ['每年给自己买一把百合', '有人送来一把百合，卡片上写着：祝你也过得好。'],
      honest: ['陪旧友等过三天报告', '{n}来了，把一把旧伞放在了门边。'],
      hid: ['有件事一直没对家里讲', '最后一排坐着一个没人认识的人，散场时第一个走了。'],
      busy: ['总说最近走不开', '{n}发来一条消息，后面跟着一个太阳。没有人知道该怎么回。'],
    },
    debt: {
      told: ['替自己的错敲过领导的门', '桌上有一杯热豆浆，没人看见是谁放的。'],
      'told.join': ['五十四岁又干了一回大的', '{n}让公司停工一小时。新人问为什么，老员工说，豆浆的规矩就是从这儿来的。'],
      'told.thank': ['替自己的错敲过领导的门', '{n}提着一杯豆浆来的，说，还热着。'],
      'told.pass': ['把好位置让给了徒弟', '{n}和你的徒弟一起来的，一人端着一杯豆浆，谁也没说话。'],
      silent: ['守着一个秘密过日子', '你的抽屉里有一张没刷过的饭卡，家里人不知道是谁的。'],
      'silent.confess': ['迟到二十一年说出真相', '{n}来了，把那张饭卡放在你手边，说，两清了。'],
      'silent.hire': ['守着一个秘密过日子', '{n}带着孩子来磕头，说你是他们家的恩人。没有人知道该不该纠正。'],
      'silent.bin': ['守着一个秘密过日子', '有个年轻人路过，把一把倒了的椅子轻轻扶正，走了。'],
      letter: ['写过一封匿名信', '{n}说，单位里的老人越来越少了，那封信的事，怕是没人知道了。'],
      'letter.me': ['写过匿名信又认了账', '{n}绕过所有的人走到最前面，说，我早就猜到是你。'],
      'letter.smile': ['把一件好事瞒到最后', '{n}举起杯子说，再敬那个写信的人。你的家里人也跟着举了杯。'],
    },
    school: {
      went: ['给九个孩子当过老师', '九个孩子来了八个，还有一个在国外，打着视频，喊了一声老师好。'],
      paid: ['养活过一间教室', '有人送来一幅画，画的是一只鸡。'],
      none: ['藏着一把学校钥匙', '抽屉里的那把钥匙，被一起放进了你的口袋。'],
      lib: ['在村里留下一屋子书', '村里的孩子每人带来一片叶子，夹在你最后看的那本书里。'],
      inn: ['保住了一块旧黑板', '有人用粉笔在黑板上写了你的名字，那天没有擦。'],
      teach: ['教一村老人写自己名字', '挽联是一位奶奶写的，字歪歪扭扭，每一笔都很用力。'],
    },
    child: {
      took: ['从台阶上领回一个孩子', '{n}跪在最前面，填表时在关系一栏写了：孩子。'],
      'took.walk': ['从台阶上领回一个孩子', '{n}牵着你的手，手心全是汗，一直没有松开。'],
      'took.front': ['从台阶上领回一个孩子', '{n}倒了三杯茶，第一杯还是给你。'],
      help: ['在站牌下等过每个月的约', '{n}在站牌下等了一会儿才过来，说，习惯了。'],
      'help.walk': ['牵着别人的孩子走过红毯', '{n}牵着你走完了最后一段路。这一次，是{ta}走在前面。'],
      'help.front': ['供大了邻居家的孩子', '{n}把那张磨毛了的卷子带来了，还是全班第三。'],
      home: ['在窗帘后面站过一回', '楼下的台阶上有人放了一颗糖。'],
      'home.dinner': ['请一个孩子回家吃了顿饭', '{n}把鞋摆得整整齐齐，在门口站了很久。'],
      'home.point': ['在窗帘后面站过一回', '有个年轻人在台阶上坐了一下午，正好是当年那一级。'],
    },
  };
  const LATER = {
    sib: (g) => g.recall('b2_sib'), pal: (g) => g.recall('b2_pal'), love: (g) => g.recall('b2_love'),
    debt: (g) => g.recall('b2_debt'), school: (g) => g.recall('b2_school'), child: (g) => g.recall('b2_child'),
  };
  const stateOf = (g, k) => {
    const a = g.recall('b1_' + k), b = LATER[k](g);
    if (k === 'love' && g.recall('loveWed')) return 'wed';
    if (!a) return '';
    if (k === 'school' && a === 'went') return a; // 教过的九个孩子，比后来那间屋子更要紧
    return b && T[k][a + '.' + b] ? a + '.' + b : b && T[k][b] ? b : a;
  };
  JY.BONDS = {
    LINES,
    // 这一世真正做过选择的几条：{ k, state, id, age, deed, bye }
    of: (g) => {
      const L = JY.engine.get().L;
      return LINES.map((k) => {
        const s = stateOf(g, k);
        if (!s || !T[k][s]) return null;
        const id = k === 'love' && s === 'wed' ? 'sp' : idOf(g, k), by = L.pickBy || {};
        const at = by[{ sib: 'y_b_sib', pal: 'y_b_pal', love: 'y_b_love', debt: 'y_b_debt', school: 'y_b_school', child: 'm_b_child' }[k]] || {};
        const alive = JY.branch ? JY.branch.outlives(id) : g.alive(id);
        // 送别那行里提到名字的，得还在世才来得了
        return { k, state: s, id, age: at.a, c: at.c, deed: fill(g, id, T[k][s][0]), face: alive && /\{n\}/.test(T[k][s][1]) /* 说的是一件旧物、一个没露面的人，就不配头像 */, bye: alive || !/\{n\}/.test(T[k][s][1]) ? fill(g, id, T[k][s][1]) : '' };
      }).filter(Boolean);
    },
    fill,
  };
})();
