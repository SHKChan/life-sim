/* 由 share/tools/tw.py 从简体版生成（OpenCC s2twp），不要手改。 */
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
    { id: 'y_b_sib', age: 19, t: '只供得起一個', major: true,
      cond: (g) => on(g, 'sib') && here(g, 'sib') && g.alive('fa') && ['uni', 'college'].includes(g.recall('lifePath')),
      text: S('sib', '爸爸搬貨時傷了腰，兩年幹不了重活，家裡只剩一份工資。{who}打來電話，說要不我不念了，反正我成績一般。你聽見媽媽在旁邊哭。'),
      stake: '家裡眼下只供得起一個。誰停下來，誰的一輩子就要改道。',
      choices: [
        { t: S('sib', '退學回去掙錢，讓{ta}接著念'), dev: 30, hint: '你的學歷停在高中，從工廠做起；那個孩子的路會寬很多',
          fx: (g) => { g.remember('b1_sib', 'gave'); g.remember('lifePath', 'work'); CN.setEdu(g, 'senior', '高中（大學肄業）'); CN.setJob(g, 'worker', '在廠裡上班'); CN.goCity(g, 3); g.stat('人缘', 5); g.stat('心情', -4); },
          res: S('sib', '你辦退學那天沒跟同學說。宿舍的被子送給了下鋪。電話裡{n}一直不吭聲，最後說，我會還你的。') },
        { t: S('sib', '讓{ta}先停一停，等你畢業再供{ta}'), canon: true, hint: '你把書唸完；停下來的人，未必還回得去',
          fx: (g) => { g.remember('b1_sib', 'took'); g.stat('学识', 2); g.stat('心情', -3); },
          res: S('sib', '{n}說好，聲音很輕鬆，像是早就想好了。過了兩天，{ta}把自己的舊課本都賣了，把錢轉給了你。') },
        { t: '兩個人都念，你去貸款', dev: 15, hint: '欠下 ¥5 萬，往後幾年邊唸書邊打工',
          fx: (g) => { g.remember('b1_sib', 'both'); g.remember('debt', (Number(g.recall('debt')) || 0) + 5); g.stat('健康', -3); g.stat('学识', -2); g.stat('人缘', 3); },
          res: S('sib', '你在合同上籤了三回名字。從那天起你一天打兩份工，食堂阿姨記得你，每次都多給一勺菜。') },
      ] },
    { id: 'y_b_sib_echo', age: 25, t: '另一份通知書', auto: true, echoOf: 'y_b_sib', cond: (g) => !!g.recall('b1_sib') && here(g, 'sib'),
      text: (g) => S('sib', ({
        gave: '{n}考上大學那天，通知書先拍給了你，才拍給爸媽。你在車間的更衣室裡把手洗了兩遍，才敢放大那張照片。',
        took: '{n}沒有回去唸書。{ta}在縣城站櫃檯，說挺好的，不用動腦子。過年{ta}給你買了一雙鞋，尺碼剛剛好。',
        both: '你們的助學貸款每個月同一天扣款。{n}給你發來截圖，說看誰先還完，輸的人請一頓火鍋。' })[g.recall('b1_sib')])(g),
      fx: (g) => g.stat('心情', g.recall('b1_sib') === 'took' ? -2 : 3) },
    { id: 'm_b_sib', age: 41, t: '那年的賬', major: true, echoOf: 'y_b_sib', cond: (g) => !!g.recall('b1_sib') && here(g, 'sib'),
      text: (g) => S('sib', ({
        gave: '{n}如今在省城有了自己的事務所。{ta}把一張卡推到你面前，裡面有 ¥20 萬。{ta}說，這是你當年沒念完的那幾年。',
        took: '{n}第一次開口向你借錢。店要轉讓，差 ¥10 萬。話剛說完，{ta}又趕緊補了一句，不方便就算了。',
        both: '兩份貸款早就還完了。{n}說爸媽的老房子漏雨，想翻修，兩家一起出，一家 ¥6 萬。' })[g.recall('b1_sib')])(g),
      stake: '二十多年了，這筆賬要怎麼算，你說了算。',
      choices: [
        { t: '收下，去把沒念完的書唸完', dev: 30, cond: (g) => g.recall('b1_sib') === 'gave', hint: '四十一歲重新坐進教室；事業要讓一讓',
          fx: (g) => { g.remember('b2_sib', 'study'); CN.earn(g, 80000); CN.setEdu(g, 'bachelor', '本科（四十五歲畢業）'); g.stat('学识', 12); g.stat('事业', -6); g.stat('心情', 8); },
          res: '開學那天，保安以為你是來送孩子的。你笑著把錄取通知書給他看，他站起來給你敬了個禮。' },
        { t: '收下，補貼家用', canon: true, cond: (g) => g.recall('b1_sib') === 'gave', hint: '手頭寬裕 ¥20 萬，兩不相欠',
          fx: (g) => { g.remember('b2_sib', 'money'); CN.earn(g, 200000); g.stat('人缘', -2); }, res: S('sib', '{n}鬆了一口氣，好像終於放下了什麼。往後你們見面，話反而少了一點。') },
        { t: '推回去，說那年是你自己願意的', dev: 20, cond: (g) => g.recall('b1_sib') === 'gave', hint: '一分不要；有些話說開了',
          fx: (g) => { g.remember('b2_sib', 'back'); g.stat('人缘', 6); g.stat('心情', 6); }, res: S('sib', '{n}把卡攥在手裡，低頭坐了很久。那天晚上你們喝了一整瓶白酒，聊的全是小時候偷西瓜的事。') },
        { t: '給，不用寫借條', dev: 15, cond: (g) => g.recall('b1_sib') === 'took' && cash(g) >= 100000, hint: '拿出 ¥10 萬，不指望還',
          fx: (g) => { g.remember('b2_sib', 'give'); CN.pay(g, 100000); g.stat('人缘', 5); g.stat('心情', 4); }, res: S('sib', '{n}的店保住了。招牌換了新的，用的是你的小名。{ta}沒提這件事，是你路過時自己看見的。') },
        { t: '錢不多說，先把那句對不起說了', dev: 25, cond: (g) => g.recall('b1_sib') === 'took', hint: '不花錢；這句話憋了二十多年',
          fx: (g) => { g.remember('b2_sib', 'sorry'); g.stat('心情', 7); g.stat('人缘', 4); }, res: S('sib', '{n}愣了一下，說都多少年了。{ta}轉過身去擦櫃檯，一個地方擦了很久。店後來還是轉讓了，你們卻常常通電話。') },
        { t: '說最近手頭也緊', canon: true, cond: (g) => g.recall('b1_sib') === 'took', hint: '錢留在自己手裡',
          fx: (g) => { g.remember('b2_sib', 'no'); g.stat('心情', -6); g.stat('人缘', -4); }, res: S('sib', '{n}說沒事沒事，還反過來勸你別太累。店在月底關了。') },
        { t: '一起出，一家 ¥6 萬', dev: 10, cond: (g) => g.recall('b1_sib') === 'both' && cash(g) >= 60000, hint: '花 ¥6 萬，老家還是那個老家',
          fx: (g) => { g.remember('b2_sib', 'build'); CN.pay(g, 60000); g.stat('心情', 6); g.stat('人缘', 4); }, res: S('sib', '新屋頂上樑那天，你和{n}站在底下，一人扶一邊梯子，像小時候一樣誰也不讓誰。') },
        { t: '錢不夠，請一個月假回去幹活', dev: 25, cond: (g) => g.recall('b1_sib') === 'both', hint: '不花錢，事業耽誤一陣',
          fx: (g) => { g.remember('b2_sib', 'hand'); g.stat('事业', -4); g.stat('健康', 2); g.stat('心情', 6); }, res: S('sib', '你搬了一個月的瓦，曬脫了一層皮。{n}每天中午送飯來，兩個人蹲在牆根底下吃，誰也沒聊工作。') },
        { t: '先放著，以後再說', canon: true, cond: (g) => g.recall('b1_sib') === 'both', hint: '不花錢，也不花時間',
          fx: (g) => { g.remember('b2_sib', 'leave'); g.stat('心情', -2); }, res: '你們都說好。那間屋子又漏了幾個雨季，後來誰也沒再提。' },
      ] },

    /* ================= 二、别问为什么 ================= */
    { id: 'c_b_pal', age: 12, t: '水渠', auto: true, cond: (g) => on(g, 'pal'),
      fx: (g) => meet(g, 'pal', { born: born(g) + CN.ri(-1, 1), sex: CN.sexOf(g), origin: '你小時候最好的朋友', death: { y: born(g) + CN.ri(74, 92), cause: '病逝' } }),
      text: S('pal', '那年夏天你掉進水渠，是{n}跳下去把你拽上來的。{ta}丟了一隻鞋，回家捱了頓打，從頭到尾沒說是為了你。') },
    { id: 'y_b_pal', age: 26, t: '別問為什麼', major: true, echoOf: 'c_b_pal', cond: (g) => on(g, 'pal') && here(g, 'pal') && !!g.recall('money0'),
      text: S('pal', '夜裡一點，{n}打來電話。{ta}說要 ¥3 萬，急用，別問。認識二十年，這是{ta}第一次跟你開口。'),
      stake: '你可以幫錢，可以幫人，也可以掛掉電話。三種選法，換來的是三個不同的老朋友。',
      choices: [
        { t: '轉過去，一句也沒問', dev: 15, cond: (g) => cash(g) >= 30000, hint: '花 ¥3 萬，可能收不回來', fx: (g) => { g.remember('b1_pal', 'lent'); CN.pay(g, 30000); g.stat('人缘', 3); news('pal', [[g.Y, '去了外地，沒有訊息']]); },
          res: S('pal', '對面沉默了一會兒，說，等我。第二天，{n}的號碼就打不通了。') },
        { t: S('pal', '不轉錢，連夜坐車去找{ta}'), dev: 25, hint: '請兩天假，路費 ¥600；人比錢難幫', fx: (g) => { g.remember('b1_pal', 'went'); CN.pay(g, 600); g.stat('事业', -2); g.stat('健康', -1); g.stat('人缘', 5); news('pal', [[g.Y, '在市場裡重新開始'], [g.Y + 9, '有了自己的攤位']]); },
          res: S('pal', '你在車站的快餐店找到{n}。{ta}替人作保，被騙光了。你陪{ta}去報案，又陪{ta}坐到天亮。回程的票，你買了兩張。') },
        { t: '說自己手頭也緊', canon: true, hint: '不花錢；這個電話你會記很久', fx: (g) => { g.remember('b1_pal', 'no'); g.stat('心情', -4); news('pal', [[g.Y, '賣了老房子，去了市裡']]); },
          res: S('pal', '{n}說沒事，早點睡。後來你聽人說，那個月{ta}賣掉了母親留下的房子。') },
      ] },
    { id: 'y_b_pal_echo', age: 31, t: '老朋友', auto: true, echoOf: 'y_b_pal', cond: (g) => !!g.recall('b1_pal') && here(g, 'pal'),
      text: (g) => S('pal', ({
        lent: '你把{n}的號碼又撥了一遍，還是空號。你沒刪，也沒跟別人提過那筆錢。',
        went: '{n}在批發市場從搬貨幹起，如今守著半個攤位。每年頭一筐橘子，{ta}都坐兩個鐘頭的車給你送來。',
        no: '群裡發紅包，{n}總是搶得最快的那個，發的時候也總挑你線上的時候。那通電話，你們誰都沒再提。' })[g.recall('b1_pal')])(g), fx: (g) => g.stat('心情', g.recall('b1_pal') === 'went' ? 4 : -1) },
    { id: 'm_b_pal', age: 48, t: '有人敲門', major: true, echoOf: 'y_b_pal', cond: (g) => !!g.recall('b1_pal') && here(g, 'pal'),
      text: (g) => S('pal', ({
        lent: '門口站著一個頭發白了一半的人，是{n}。{ta}提著布包，裡面是當年的 ¥3 萬，還有二十二年的利息，一共 ¥12 萬。{ta}說在船上幹了這些年，就為了有臉敲這個門。',
        went: '{n}的攤子做成了批發行，要開第二家。{ta}說股份早給你留好了，一分錢不用出，就等你點頭。',
        no: '你聽說{n}病了，住在市裡的醫院，沒告訴任何人。病房號是別人悄悄發給你的。' })[g.recall('b1_pal')])(g),
      stake: '人到這個歲數，老朋友用一隻手就數得過來。',
      choices: [
        { t: S('pal', '收下錢，留{ta}吃飯'), canon: true, cond: (g) => g.recall('b1_pal') === 'lent', hint: '收回 ¥12 萬', fx: (g) => { g.remember('b2_pal', 'dinner'); CN.earn(g, 120000); g.stat('心情', 6); }, res: S('pal', '你炒了四個菜。{n}吃到一半放下筷子，說海上沒有這種青菜。臨走時，{ta}在門口給你鞠了一躬。') },
        { t: S('pal', '只收本錢，幫{ta}在附近安個家'), dev: 20, cond: (g) => g.recall('b1_pal') === 'lent', hint: '只收 ¥3 萬；往後隔壁有個人', fx: (g) => { g.remember('b2_pal', 'stay'); CN.earn(g, 30000); g.stat('人缘', 8); g.stat('心情', 6); news('pal', [[g.Y, '住在你家隔壁的小區']]); }, res: S('pal', '你陪{n}看了七套房。{ta}挑了最小的一間，因為窗戶正對著你家陽臺。') },
        { t: '沒讓進門，說錢早忘了', dev: 10, cond: (g) => g.recall('b1_pal') === 'lent', hint: '不要錢，也不要這個人了', fx: (g) => { g.remember('b2_pal', 'shut'); g.stat('心情', -6); g.stat('人缘', -3); }, res: '門關上以後，你在貓眼裡看了很久。布包被放在了門墊上，你追下樓，人已經走了。你後來把那筆錢原樣捐了。' },
        { t: '辭掉工作，跟著一起幹', dev: 30, cond: (g) => g.recall('b1_pal') === 'went' && working(g), hint: '四十八歲從頭學做生意；穩當的飯碗就沒了', fx: (g) => { g.remember('b2_pal', 'partner'); CN.setJob(g, 'boss', '和發小合夥的批發商'); g.remember('biz', 'stall'); g.stat('事业', 8); g.stat('心情', 6); g.stat('健康', -3); }, res: S('pal', '凌晨三點的市場亮得像白天。{n}教你聽秤砣的聲音，你教{ta}怎麼用表格。招牌上是你們兩個人的姓。') },
        { t: '佔一成，年底分紅', canon: true, cond: (g) => g.recall('b1_pal') === 'went', hint: '一次分到 ¥3 萬，工作照舊', fx: (g) => { g.remember('b2_pal', 'share'); CN.earn(g, 30000); g.stat('人缘', 2); }, res: S('pal', '年底{n}把賬本拍給你看，一筆一筆都寫得很清楚。你說不用看，{ta}說，這個得看。') },
        { t: S('pal', '不要股份，叫{ta}記得按時吃飯'), dev: 15, cond: (g) => g.recall('b1_pal') === 'went', hint: '一分不拿', fx: (g) => { g.remember('b2_pal', 'friend'); g.stat('人缘', 6); g.stat('心情', 5); }, res: S('pal', '{n}罵你傻，罵完紅了眼睛。新店開張那天，剪綵的剪刀{ta}非要塞到你手裡。') },
        { t: '請一週假，去陪床', dev: 25, cond: (g) => g.recall('b1_pal') === 'no', hint: '耽誤工作；有些事來得及補', fx: (g) => { g.remember('b2_pal', 'sit'); g.stat('事业', -3); g.stat('人缘', 7); g.stat('心情', 4); }, res: S('pal', '{n}睜開眼看見你，第一句是：你怎麼來了，班不上了？第三天夜裡，你說起那通電話。{ta}說，早忘了。你們都知道沒忘。') },
        { t: '託人帶去 ¥2 萬', canon: true, cond: (g) => g.recall('b1_pal') === 'no' && cash(g) >= 20000, hint: '花 ¥2 萬，人沒露面', fx: (g) => { g.remember('b2_pal', 'sent'); CN.pay(g, 20000); g.stat('人缘', 1); }, res: S('pal', '錢第二天被退了回來，附言寫著：心領了。{n}出院以後，換了一個城市。') },
        { t: '想了一晚上，沒有去', dev: 5, cond: (g) => g.recall('b1_pal') === 'no', hint: '你不知道該說什麼', fx: (g) => { g.remember('b2_pal', 'away'); g.stat('心情', -6); }, res: '你把病房號存在手機裡，一直沒刪。後來那家醫院搬了，號碼對不上任何一間屋子。' },
      ] },

    /* ================= 三、单程票 ================= */
    { id: 'c_b_love', age: 14, t: '後排的人', auto: true, cond: (g) => on(g, 'love'),
      fx: (g) => meet(g, 'love', { born: born(g) + CN.ri(-1, 1), sex: opposite(g), origin: '你初中時坐在後排的人', death: { y: born(g) + CN.ri(72, 93), cause: '病逝' } }),
      text: S('love', '坐在你後排的{n}借走了你的傘，第二天忘了還，第三天也忘了。你其實帶了兩把。') },
    { id: 'y_b_love', age: 24, t: '單程票', major: true, echoOf: 'c_b_love', cond: (g) => on(g, 'love') && here(g, 'love') && !!g.recall('money0') && ['single', undefined, ''].includes(g.recall('love')) && !['soldier'].includes(g.recall('job')) && !g.recall('abroadStay'),
      text: S('love', '{n}在很遠的一座大城市租了房，發來一張陽臺的照片。下面寫著：你來不來？過了一會兒又補一句：不來也沒關係。'),
      stake: '去，就要把這邊的一切放下。不去，這個人多半就只是一張照片了。',
      choices: [
        { t: '去。辭職，買一張單程票', dev: 35, hint: '換城市、從頭找工作；你們會在一起', fx: (g) => { g.remember('b1_love', 'go'); CN.goCity(g, 1); if (working(g)) CN.setJob(g, 'office', '公司職員'); g.remember('lifePath', 'work'); g.remember('love', 'dating'); g.remember('loveFrom', 'campus'); g.info('婚姻', '戀愛中'); g.stat('事业', -6); g.stat('心情', 10); news('love', [[g.Y, '和你在同一座城市']]); },
          res: S('love', '火車開了十一個小時。{n}在出站口舉著一把傘，是你當年那把。') },
        { t: '回：再等等，等我站穩了', canon: true, hint: '眼前的日子照舊', fx: (g) => { g.remember('b1_love', 'wait'); g.stat('心情', -2); g.stat('事业', 2); news('love', [[g.Y + 3, '結婚了，在外地']]); }, res: S('love', '{n}回了一個好字。那張照片你存了下來，設成了一個不常開啟的相簿的封面。') },
        { t: S('love', '說清楚，祝{ta}過得好'), dev: 15, hint: '往前走，不留念想', fx: (g) => { g.remember('b1_love', 'bye'); g.stat('心情', 2); news('love', [[g.Y + 2, '開了一家花店']]); }, res: S('love', '你寫了很長一段，刪到只剩一句。{n}回：你也是。第二天，傘寄到了你公司。') },
      ] },
    { id: 'y_b_love_echo', age: 30, t: '那座城', auto: true, echoOf: 'y_b_love', cond: (g) => !!g.recall('b1_love') && (g.recall('loveWed') ? g.alive('sp') : here(g, 'love')),
      text: (g) => (g.recall('loveWed') ? S('love', '那張單程票壓在你家餐桌的玻璃板下面。{n}說，那年你要是沒來，陽臺上的花早就送人了。')
        : S('love', ({ go: '你和{n}沒有走到最後。分開那天，兩個人把鍋碗分了，誰也沒哭。傘留給了你。你還住在這座當初為一個人來的城市。',
          wait: '{n}的頭像換成了一張合影。你點了個贊，把手機扣在桌上，繼續吃麵。', bye: '路過一家花店，你進去買了一把百合。老闆問送誰，你說，擺家裡。' })[g.recall('b1_love')]))(g),
      fx: (g) => { g.stat('心情', g.recall('loveWed') ? 5 : -1); if (g.recall('b1_love') === 'go' && !g.recall('loveWed')) g.remember('loveLost', true); } },
    { id: 'm_b_love', age: 52, t: '三天', major: true, echoOf: 'y_b_love', cond: (g) => !!g.recall('b1_love') && !g.recall('loveWed') && here(g, 'love'),
      text: S('love', '{n}來你的城市看病，檢查結果要等三天。{ta}在這裡沒有別的熟人，問你有沒有空。'),
      stake: (g) => (g.recall('love') === 'married' ? '家裡有人等你吃飯。這三天怎麼過，回去怎麼說，都要你自己定。' : '當年借走的那把傘，你們都還記得。'),
      choices: [
        { t: S('love', '陪{ta}跑完三天，回家照實說'), dev: 20, hint: '坦坦蕩蕩，也可能有一場不好回答的問話', fx: (g) => { g.remember('b2_love', 'honest'); g.stat('心情', 6); g.stat('人缘', 4); }, res: S('love', '第三天報告出來，是良性的。{n}蹲在醫院門口笑，笑著笑著就哭了。你遞過去一把傘，外面其實沒有下雨。') },
        { t: '見一面，沒跟任何人提', dev: 10, hint: '心裡會多一件事', fx: (g) => { g.remember('b2_love', 'hid'); g.stat('心情', -3); }, res: S('love', '你們吃了一碗麵，說的都是別人的事。送{n}上車以後，你在車站坐了很久，回家說加班。') },
        { t: '回覆：最近實在走不開', canon: true, hint: '什麼也不會發生', fx: (g) => { g.remember('b2_love', 'busy'); g.stat('心情', -3); }, res: S('love', '{n}說理解理解。三天以後，你收到一條訊息：沒事了，回去了。後面跟著一個太陽。') },
      ] },

    /* ================= 四、填错的一行 ================= */
    { id: 'y_b_debt', age: 33, t: '填錯的一行', major: true, loc: 'office', cond: (g) => on(g, 'debt') && here(g, 'debt') && working(g) && !['farmer', 'freelance', 'creator', 'boss', 'shop'].includes(g.recall('job')) && !g.recall('tradeOwn'),
      text: S('debt', '月底對賬，少了 ¥8 萬。你很快看出來，是自己上個月填錯了一行。可領導已經認定是{n}，讓{ta}明天不用來了。{n}家裡剛添了孩子。'),
      stake: '只有你知道是誰的錯。說出來要自己扛，不說，有人替你扛一輩子。',
      choices: [
        { t: '去敲領導的門，說是自己', dev: 30, hint: '賠 ¥2 萬，事業掉一大截', fx: (g) => { g.remember('b1_debt', 'told'); CN.pay(g, 20000); g.stat('事业', -14); g.stat('心情', 3); g.stat('人缘', 4); news('debt', [[g.Y, '留了下來'], [g.Y + 12, '自己開了公司']]); }, res: S('debt', '你被調去了邊上的崗位。第二天早上，桌上多了一杯熱豆漿。往後三年，每天都有一杯，{n}從來沒說過為什麼。') },
        { t: '一個字也沒說', canon: true, hint: '位置保住了；夜裡會想起來', fx: (g) => { g.remember('b1_debt', 'silent'); g.stat('事业', 4); g.stat('心情', -8); news('debt', [[g.Y, '丟了工作，去跑夜車']]); }, res: S('debt', '{n}走的時候，把沒用完的飯卡給了你，說裡面還有兩百多。你一直沒有刷過它。') },
        { t: '寫一封匿名信，把賬講清楚', dev: 20, check: ['学识', 55], hint: '寫得明白，兩個人都能留下；寫不明白，和沒說一樣', fx: (g) => { g.remember('b1_debt', 'letter'); g.stat('心情', 1); news('debt', [[g.Y, '留了下來']]); }, res: S('debt', '賬查清了，按流程的漏洞處理，沒有人受罰。{n}在食堂說，這世上還是有好人。你低著頭喝湯。'),
          fail: { fx: (g) => { g.remember('b1_debt', 'silent'); g.stat('心情', -9); news('debt', [[g.Y, '丟了工作，去跑夜車']]); }, res: S('debt', '信沒有人當真。{n}還是走了，走之前把沒用完的飯卡給了你。你到底沒有再站出來。') } },
      ] },
    { id: 'm_b_debt', age: 54, t: '一杯豆漿', major: true, echoOf: 'y_b_debt', cond: (g) => !!g.recall('b1_debt') && here(g, 'debt'),
      text: (g) => S('debt', ({
        told: '{n}如今管著一家不小的公司，託人帶來一句話：有個位置，給你留了很多年。',
        silent: '有個年輕人來求職，請你幫忙看看簡歷。父親那一欄，寫著{n}。年輕人說，爸媽總講，從前也在你們這裡幹過，後來一直跑夜車。',
        letter: '{n}退休，請了一桌老同事。酒過三巡，{ta}忽然說，這輩子要是能知道那封信是誰寫的就好了。' })[g.recall('b1_debt')])(g),
      stake: '二十一年前那一行數字，又擺到了你面前。',
      choices: [
        { t: '去。最後幹一回大的', dev: 25, cond: (g) => g.recall('b1_debt') === 'told' && working(g), hint: '離開熟悉的崗位；事業漲一大截，也更累', fx: (g) => { g.remember('b2_debt', 'join'); CN.setJob(g, 'office', '老同事公司的顧問'); g.stat('事业', 16); g.stat('健康', -3); }, res: S('debt', '你的辦公桌上每天早上都有一杯熱豆漿。有新人問這是什麼規矩，{n}說，公司還沒有的時候，就有這個規矩了。') },
        { t: '謝過，沒有去', canon: true, cond: (g) => g.recall('b1_debt') === 'told', hint: '日子照舊', fx: (g) => { g.remember('b2_debt', 'thank'); g.stat('心情', 5); }, res: S('debt', '你說當年本來就是我的錯。{n}在電話那頭說，可是那天去敲門的只有你。') },
        { t: '把位置讓給自己帶的徒弟', dev: 20, cond: (g) => g.recall('b1_debt') === 'told', hint: '好處給別人；多一個記得你的人', fx: (g) => { g.remember('b2_debt', 'pass'); g.stat('人缘', 7); g.stat('心情', 4); }, res: '徒弟上班第一天，給你發來一張照片，桌上放著一杯豆漿。你看了一會兒，沒有解釋。' },
        { t: '把當年的事，原原本本講給年輕人聽', dev: 35, cond: (g) => g.recall('b1_debt') === 'silent', hint: '遲了二十一年；對方未必原諒你', fx: (g) => { g.remember('b2_debt', 'confess'); g.stat('心情', 6); g.stat('人缘', -4); }, res: S('debt', '年輕人聽完，站起來走了。一個星期後，{n}打來電話，沉默了半分鐘，說：那張飯卡，你刷了沒有？') },
        { t: '幫忙安排好工作，什麼也沒說', canon: true, cond: (g) => g.recall('b1_debt') === 'silent', hint: '算是還了一點', fx: (g) => { g.remember('b2_debt', 'hire'); g.stat('心情', -2); g.stat('人缘', 2); }, res: S('debt', '年輕人提著一箱蘋果來謝你，說爸媽讓帶的。箱底壓著一張紙條，是{n}的字：謝謝老同事。你把蘋果放到壞了。') },
        { t: '把簡歷放回去，說沒有空缺', dev: 5, cond: (g) => g.recall('b1_debt') === 'silent', hint: '誰也不會知道', fx: (g) => { g.remember('b2_debt', 'bin'); g.stat('心情', -9); }, res: '年輕人說了聲謝謝，把椅子輕輕推了回去。那個動作，你好像在哪裡見過。' },
        { t: '說：是我寫的，那行數也是我填錯的', dev: 25, cond: (g) => g.recall('b1_debt') === 'letter', hint: '一桌人都會知道', fx: (g) => { g.remember('b2_debt', 'me'); g.stat('心情', 8); g.stat('人缘', 3); }, res: S('debt', '桌上靜了幾秒。{n}端著酒杯繞過半張桌子走過來，抱了你一下，說，我猜過你。') },
        { t: S('debt', '給{ta}添了杯酒，什麼也沒說'), canon: true, cond: (g) => g.recall('b1_debt') === 'letter', hint: '讓它一直是個好人好事', fx: (g) => { g.remember('b2_debt', 'smile'); g.stat('心情', 2); }, res: S('debt', '{n}舉起杯子，對著空氣敬了一下，說，那就敬那個人。你也跟著舉了杯。') },
      ] },

    /* ================= 五、九个孩子 ================= */
    { id: 'c_b_school', age: 10, t: '窗臺上的書', auto: true, cond: (g) => on(g, 'school'),
      fx: (g) => meet(g, 'school', { born: born(g) - CN.ri(24, 32), origin: '你的小學老師', death: { y: born(g) + CN.ri(50, 64), cause: '病逝' } }),
      text: S('school', '{n}老師把自己的書擺在教室窗臺上，誰都能拿。你拿走一本，還回去的時候，發現{ta}在你折過的那一頁夾了一片葉子。') },
    { id: 'y_b_school', age: 28, t: '九個孩子', major: true, echoOf: 'c_b_school', cond: (g) => on(g, 'school') && here(g, 'school') && !!g.recall('money0') && !g.recall('abroadStay') && g.recall('job') !== 'soldier',
      text: S('school', '老家的小學只剩九個孩子。{n}老師心臟要動手術，沒有人接班。{ta}沒有求你，只是問，你認不認識願意來的人。'),
      stake: '九個孩子，一間教室。你去，外面的路就斷一截；你不去，學校多半撐不過這個冬天。',
      choices: [
        { t: '認識。就是你自己', dev: 40, hint: '辭職回鄉教書，收入低，清靜', fx: (g) => { g.remember('b1_school', 'went'); CN.goCity(g, 4); CN.setJob(g, 'teacher', '村小的老師'); g.remember('lifePath', 'work'); g.remember('backHome', 'late'); g.stat('心情', 9); g.stat('人缘', 8); g.stat('事业', -8); }, res: '你說好只教一年。第一節課，九個孩子齊刷刷站起來喊老師好，你回頭看了看，才明白是在叫你。' },
        { t: '出 ¥2 萬，請一位代課老師', dev: 15, cond: (g) => cash(g) >= 20000, hint: '花 ¥2 萬，你的生活不變', fx: (g) => { g.remember('b1_school', 'paid'); CN.pay(g, 20000); g.stat('人缘', 4); g.stat('心情', 3); }, res: '代課老師教到了夏天。你收到九封信，有一封只畫了一隻雞，背面寫著：老師說你愛吃雞蛋。' },
        { t: '說認識的人都走不開', canon: true, hint: '這是實話', fx: (g) => { g.remember('b1_school', 'none'); g.stat('心情', -4); }, res: S('school', '{n}老師說，知道了，你在外面好好的。秋天學校撤了，{ta}把大門的鑰匙寄給了你，沒有寫信。') },
      ] },
    { id: 'm_b_school', age: 56, t: '那間校舍', major: true, echoOf: 'y_b_school', cond: (g) => !!g.recall('b1_school'),
      text: (g) => ({ went: '你教過的九個孩子，最小的那個回村當了幹部，來問你的意見。', paid: '當年畫雞的那個孩子回村當了幹部，輾轉找到了你。', none: '你收拾抽屜，翻出那把生鏽的鑰匙。沒幾天，村裡就來了電話。' })[g.recall('b1_school')]
        + '舊校舍空了很多年，有人想改民宿，有人想改圖書室。村裡人說，這事聽你的。',
      stake: '一間舊教室，往後是給遊客住，還是給孩子坐，你說了算。',
      choices: [
        { t: '改圖書室，你出 ¥5 萬', dev: 25, cond: (g) => cash(g) >= 50000, hint: '花 ¥5 萬，沒有回報', fx: (g) => { g.remember('b2_school', 'lib'); CN.pay(g, 50000); g.stat('心情', 9); g.stat('人缘', 6); }, res: '開門那天，窗臺上擺了一排書，誰都能拿。你在其中一本里夾了一片葉子。' },
        { t: '改民宿，讓村裡多一份收入', canon: true, hint: '家家都能分到一點', fx: (g) => { g.remember('b2_school', 'inn'); g.stat('人缘', 5); CN.earn(g, 10000); }, res: '黑板留了下來，掛在前臺後面。城裡來的孩子在上面畫畫，老闆娘每天擦一遍。' },
        { t: '把教室留著，自己回去教寫字', dev: 30, hint: '週末來回跑，不掙錢', fx: (g) => { g.remember('b2_school', 'teach'); g.stat('心情', 8); g.stat('人缘', 6); g.stat('健康', -2); }, res: '來的有七八歲的，也有七八十歲的。有位奶奶學了一個冬天，終於會寫自己的名字了。' },
      ] },

    /* ================= 六、台阶上的孩子 ================= */
    { id: 'm_b_child', age: 37, t: '臺階上的孩子', major: true, cond: (g) => on(g, 'child') && here(g, 'child') && !!g.recall('money0') && !g.recall('hhPlace'),
      text: S('child', '樓下那戶夫妻出了車禍，留下六歲的{n}。親戚們在樓道里商量了一下午，誰也沒有開口。{n}抱著書包坐在臺階上，一直看著你。'),
      stake: '你說一句話，這個孩子往後二十年就不一樣了，你的也是。',
      choices: [
        { t: '走過去，說先上我家吃飯', dev: 40, hint: '辦領養要 ¥3 萬，往後家裡多一個人', fx: (g) => { g.remember('b1_child', 'took'); CN.pay(g, 30000); g.rel(JY.byId.b_child.sex === '女' ? '養女' : '養子', 'b_child'); CN.liveWith(g, ['b_child']); g.stat('人缘', 6); g.stat('心情', 4); }, res: S('child', '{n}把鞋脫在門口，擺得整整齊齊，隨時準備走的樣子。你給{ta}盛了一碗飯，{ta}先看了看你，才動筷子。') },
        { t: '每月去看望，把學費交了', canon: true, hint: '前後花 ¥2 萬；孩子跟著遠房親戚', fx: (g) => { g.remember('b1_child', 'help'); CN.pay(g, 20000); g.stat('人缘', 4); g.stat('心情', 2); }, res: S('child', '{n}跟著一位姑婆住到了城西。每個月第一個週末，{ta}都會提前在站牌下等你，不管晴天下雨。') },
        { t: '幫著聯絡了福利院', dev: 10, hint: '該辦的手續你都辦了', fx: (g) => { g.remember('b1_child', 'home'); g.stat('心情', -5); }, res: S('child', '車來的那天，{n}沒有哭，只是回頭看了一眼你家的窗戶。你站在窗簾後面。') },
      ] },
    { id: 'm_b_child_echo', age: 42, t: '一聲稱呼', auto: true, echoOf: 'm_b_child', cond: (g) => !!g.recall('b1_child') && here(g, 'child'),
      text: (g) => S('child', ({
        took: '五年了，{n}從來不主動要東西。這天在飯桌上，{ta}順口叫了你一聲爸媽才有的稱呼，叫完自己愣住了。你夾了一塊排骨過去，說，快吃，涼了。',
        help: '{n}考了全班第三，把卷子折成小塊揣在兜裡，見了你才掏出來。摺痕已經磨毛了。',
        home: '你路過那所福利院，聽見裡面在唱歌。你站在圍牆外面聽完了一整首，沒有進去。' })[g.recall('b1_child')])(g), fx: (g) => g.stat('心情', g.recall('b1_child') === 'home' ? -3 : 5) },
    { id: 'm_b_child2', age: 57, t: '牽著誰的手', major: true, echoOf: 'm_b_child', cond: (g) => !!g.recall('b1_child') && here(g, 'child'),
      text: (g) => (g.recall('b1_child') === 'home' ? S('child', '一個年輕人在樓下站了很久，說小時候住過這裡，想看看。你一眼就認出了{n}。')
        : S('child', '{n}要結婚了，問你那天能不能牽著{ta}走進去。當年沒開口的那位親叔叔也託人來說，這件事該由他來。'))(g),
      stake: (g) => (g.recall('b1_child') === 'home' ? '二十年前你站在窗簾後面。這一次，你就站在門口。' : '一條紅毯，走在旁邊的人只有一個位置。'),
      choices: [
        { t: '當然是你來牽', dev: 20, cond: (g) => g.recall('b1_child') !== 'home', hint: '親叔叔那邊會不高興', fx: (g) => { g.remember('b2_child', 'walk'); g.stat('心情', 10); g.stat('人缘', -1); }, res: S('child', '紅毯不長，你們走得很慢。{n}小聲說，你手心全是汗。你說，你六歲那年，手心也全是汗。') },
        { t: '讓親叔叔來，你坐第一排', canon: true, cond: (g) => g.recall('b1_child') !== 'home', hint: '兩家都體面', fx: (g) => { g.remember('b2_child', 'front'); g.stat('人缘', 5); g.stat('心情', 2); }, res: S('child', '敬茶的時候，{n}端著杯子繞過了一桌子長輩，第一杯給了你。') },
        { t: '請上樓，吃一頓飯', dev: 25, cond: (g) => g.recall('b1_child') === 'home', hint: '有些話遲了，還是可以說', fx: (g) => { g.remember('b2_child', 'dinner'); g.stat('心情', 7); g.stat('人缘', 4); }, res: S('child', '{n}把鞋擺得整整齊齊。吃完飯，{ta}說，那天我其實看見你了，在窗簾後面。你說，我知道。') },
        { t: '指了指那扇窗，說還是老樣子', canon: true, cond: (g) => g.recall('b1_child') === 'home', hint: '沒有說你是誰', fx: (g) => { g.remember('b2_child', 'point'); g.stat('心情', -4); }, res: '年輕人道了謝，仰頭看了一會兒。走之前，在臺階上坐了一下，正好是當年那一級。' },
      ] },
  ]);
  // 这两位要先认识、先有名字，所以在抉择的前一年出场
  JY.LIFE_NODES.unshift(
    { id: 'y_b_debt_in', age: 32, t: '新來的同事', auto: true, cond: (g) => on(g, 'debt') && working(g),
      fx: (g) => meet(g, 'debt', { born: born(g) + CN.ri(-3, 3), origin: '你的同事', death: { y: born(g) + CN.ri(72, 92), cause: '病逝' } }),
      text: S('debt', '{n}坐到了你對面。{ta}每天多帶一個煮雞蛋，放在兩張桌子中間，誰餓了誰吃。') },
    { id: 'm_b_child_in', age: 36, t: '樓下的孩子', auto: true, cond: (g) => on(g, 'child'),
      fx: (g) => meet(g, 'child', { born: g.Y - 5, origin: '樓下鄰居家的孩子', death: { y: g.Y + 75, cause: '病逝' } }),
      text: S('child', '樓下新搬來一家三口。孩子叫{n}，每次在樓道里碰見，都要把手裡的糖分你一顆。') });

  // 为一个人去了一座城，后来真的结了婚：配偶就是那个人
  const marry = CN.marry;
  CN.marry = (g, o) => {
    const p = JY.byId.b_love;
    if (g.recall('b1_love') !== 'go' || g.recall('loveLost') || g.recall('loveWed') || g.recall('love') !== 'dating' || !p || !g.alive('b_love')) return marry(g, o);
    const sp = marry(g, Object.assign({}, o, { name: p.name, sex: p.sex, born: p.born, look: p.look, origin: '你為 TA 換過一座城', death: p.death }));
    g.remember('loveWed', true);
    return sp;
  };

  /* ---------- 离世时谁来送你、别人怎么记得你（fork.js 读） ----------
   * 键：年轻时的选择，或“年轻时的选择.中年的选择”（以后者为准）。d 接在“……的手艺人”前面；f 是送别那天的一行。 */
  const T = {
    sib: {
      gave: ['把學費讓給{r}', '{n}把大學畢業照放在最上面，照片背後寫著：這張該有你。'],
      'gave.study': ['四十一歲重返課堂', '{n}把你那張遲到的畢業證裝了框，一路抱著來，誰要幫忙拿都不給。'],
      'gave.money': ['把學費讓給{r}', '{n}在門口站了很久才進來，說，那筆賬我以為還清了。'],
      'gave.back': ['退了學、也退了{r}那張卡', '{n}帶來半瓶白酒，說是那天晚上剩下的，一直沒捨得喝。'],
      took: ['欠著{r}一個大學', '{n}來得最早，走得最晚，什麼也沒說。'],
      'took.give': ['把{r}的店保了下來', '{n}關了一天店。捲簾門上貼著紙條：今天送家裡人。'],
      'took.sorry': ['遲了二十多年說對不起', '{n}帶來一本舊課本，說當年沒捨得全賣，留了一本你寫過名字的。'],
      'took.no': ['欠著{r}一個大學', '{n}送來一雙鞋，尺碼剛剛好。'],
      both: ['和{r}一起還完助學貸款', '{n}說，你還欠我一頓火鍋。說完就哭了。'],
      'both.build': ['和{r}一起翻修老屋', '{n}從老屋的樑上取下一塊木頭，刻了你們兩個人的名字。'],
      'both.hand': ['回鄉搬了一個月瓦', '{n}蹲在牆根底下吃完了一碗飯，旁邊留了一個空位。'],
      'both.leave': ['總說以後再說', '{n}說，老屋的雨，到底還是沒補。'],
    },
    pal: {
      lent: ['把錢借給朋友從不問為什麼', '有人說，門口來過一個曬得很黑的人，放下東西就走了。'],
      'lent.dinner': ['等一個朋友等了二十二年', '{n}帶來一把海邊的青菜，說這回輪到我炒。'],
      'lent.stay': ['給老朋友在隔壁留了盞燈', '{n}沒有坐車，是從隔壁小區走過來的。{ta}說，往後對面的陽臺不亮了。'],
      'lent.shut': ['沒給老朋友開門', '{n}站在門外，沒有進來。有人去請，{ta}說，上回也沒讓我進。'],
      went: ['連夜坐車去撈朋友', '{n}送來一筐橘子，今年的頭一筐。'],
      'went.partner': ['四十八歲和發小合開批發行', '{n}把招牌上你的姓擦了一遍又一遍，說這個字永遠不換。'],
      'went.share': ['連夜坐車去撈朋友', '{n}把今年的賬本燒給了你，一筆一筆唸了一遍。'],
      'went.friend': ['救過朋友卻一分不要', '{n}按時吃了飯才來的。{ta}說，你交代過。'],
      no: ['掛掉過一通半夜的電話', '{n}發來一個紅包，附言只有兩個字：走好。'],
      'no.sit': ['在朋友病床邊補上一句話', '{n}坐在你旁邊守了一夜，說，那年你也是這麼坐的。'],
      'no.sent': ['掛掉過一通半夜的電話', '花籃上沒有落款，送花的人說，是從外地訂的。'],
      'no.away': ['存著一個沒去過的病房號', '你的手機裡有一串沒人看得懂的數字，家裡人把它抄了下來，也不知道該問誰。'],
    },
    love: {
      wed: ['為一個人換了一座城', '{n}撐著那把舊傘。那天沒有下雨。'],
      go: ['為愛買過單程票', '有人寄來一張十一個小時的舊車票，沒有寫名字。'],
      wait: ['手機裡藏著一張陽臺照片', '你的手機裡有個不常開啟的相簿，封面是一個沒人認識的陽臺。'],
      bye: ['每年給自己買一把百合', '有人送來一把百合，卡片上寫著：祝你也過得好。'],
      honest: ['陪舊友等過三天報告', '{n}來了，把一把舊傘放在了門邊。'],
      hid: ['有件事一直沒對家裡講', '最後一排坐著一個沒人認識的人，散場時第一個走了。'],
      busy: ['總說最近走不開', '{n}發來一條訊息，後面跟著一個太陽。沒有人知道該怎麼回。'],
    },
    debt: {
      told: ['替自己的錯敲過領導的門', '桌上有一杯熱豆漿，沒人看見是誰放的。'],
      'told.join': ['五十四歲又幹了一回大的', '{n}讓公司停工一小時。新人問為什麼，老員工說，豆漿的規矩就是從這兒來的。'],
      'told.thank': ['替自己的錯敲過領導的門', '{n}提著一杯豆漿來的，說，還熱著。'],
      'told.pass': ['把好位置讓給了徒弟', '{n}和你的徒弟一起來的，一人端著一杯豆漿，誰也沒說話。'],
      silent: ['守著一個秘密過日子', '你的抽屜裡有一張沒刷過的飯卡，家裡人不知道是誰的。'],
      'silent.confess': ['遲到二十一年說出真相', '{n}來了，把那張飯卡放在你手邊，說，兩清了。'],
      'silent.hire': ['守著一個秘密過日子', '{n}帶著孩子來磕頭，說你是他們家的恩人。沒有人知道該不該糾正。'],
      'silent.bin': ['守著一個秘密過日子', '有個年輕人路過，把一把倒了的椅子輕輕扶正，走了。'],
      letter: ['寫過一封匿名信', '{n}說，單位裡的老人越來越少了，那封信的事，怕是沒人知道了。'],
      'letter.me': ['寫過匿名信又認了賬', '{n}繞過所有的人走到最前面，說，我早就猜到是你。'],
      'letter.smile': ['把一件好事瞞到最後', '{n}舉起杯子說，再敬那個寫信的人。你的家裡人也跟著舉了杯。'],
    },
    school: {
      went: ['給九個孩子當過老師', '九個孩子來了八個，還有一個在國外，打著影片，喊了一聲老師好。'],
      paid: ['養活過一間教室', '有人送來一幅畫，畫的是一隻雞。'],
      none: ['藏著一把學校鑰匙', '抽屜裡的那把鑰匙，被一起放進了你的口袋。'],
      lib: ['在村裡留下一屋子書', '村裡的孩子每人帶來一片葉子，夾在你最後看的那本書裡。'],
      inn: ['保住了一塊舊黑板', '有人用粉筆在黑板上寫了你的名字，那天沒有擦。'],
      teach: ['教一村老人寫自己名字', '輓聯是一位奶奶寫的，字歪歪扭扭，每一筆都很用力。'],
    },
    child: {
      took: ['從臺階上領回一個孩子', '{n}跪在最前面，填表時在關係一欄寫了：孩子。'],
      'took.walk': ['從臺階上領回一個孩子', '{n}牽著你的手，手心全是汗，一直沒有鬆開。'],
      'took.front': ['從臺階上領回一個孩子', '{n}倒了三杯茶，第一杯還是給你。'],
      help: ['在站牌下等過每個月的約', '{n}在站牌下等了一會兒才過來，說，習慣了。'],
      'help.walk': ['牽著別人的孩子走過紅毯', '{n}牽著你走完了最後一段路。這一次，是{ta}走在前面。'],
      'help.front': ['供大了鄰居家的孩子', '{n}把那張磨毛了的卷子帶來了，還是全班第三。'],
      home: ['在窗簾後面站過一回', '樓下的臺階上有人放了一顆糖。'],
      'home.dinner': ['請一個孩子回家吃了頓飯', '{n}把鞋擺得整整齊齊，在門口站了很久。'],
      'home.point': ['在窗簾後面站過一回', '有個年輕人在臺階上坐了一下午，正好是當年那一級。'],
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
