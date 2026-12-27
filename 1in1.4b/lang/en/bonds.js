/* 由 share/tools/tr.js 从 data/bonds.js 和 lang/en/tr/bonds.json 生成，不要手改。 */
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
    { id: 'y_b_sib', age: 19, t: 'Only enough for one', major: true,
      cond: (g) => on(g, 'sib') && here(g, 'sib') && g.alive('fa') && ['uni', 'college'].includes(g.recall('lifePath')),
      text: S('sib', 'Your father hurt his back hauling freight and can\'t do heavy work for two years. The family is down to one paycheck. {who} calls and says maybe I should quit, my grades are nothing special anyway. In the background you can hear your mother crying.'),
      stake: 'Right now the family can only put one child through school. Whoever stops, their whole life changes course.',
      choices: [
        { t: S('sib', 'Drop out and earn money so {he} can stay in school'), dev: 30, hint: 'Your education stops at high school and you start in a factory; that kid\'s road gets much wider',
          fx: (g) => { g.remember('b1_sib', 'gave'); g.remember('lifePath', 'work'); CN.setEdu(g, 'senior', 'High school (left college)'); CN.setJob(g, 'worker', 'Factory hand'); CN.goCity(g, 3); g.stat('人缘', 5); g.stat('心情', -4); },
          res: S('sib', 'You didn\'t tell your classmates the day you withdrew. You gave your quilt to the guy in the lower bunk. On the phone {n} said nothing for a long time, then: I\'ll pay you back.') },
        { t: S('sib', 'Ask {him} to pause until you graduate and can pay'), canon: true, hint: 'You finish your degree; the one who stops may never get back',
          fx: (g) => { g.remember('b1_sib', 'took'); g.stat('学识', 2); g.stat('心情', -3); },
          res: S('sib', '{n} said sure, very lightly, as if it had been decided long ago. Two days later {he} sold all {his} old textbooks and sent you the money.') },
        { t: 'You both stay in school. Take out loans', dev: 15, hint: 'Owe $7,000 and work your way through the next few years',
          fx: (g) => { g.remember('b1_sib', 'both'); g.remember('debt', (Number(g.recall('debt')) || 0) + 5); g.stat('健康', -3); g.stat('学识', -2); g.stat('人缘', 3); },
          res: S('sib', 'You signed your name on the contract three times. From then on you worked two jobs a day. The canteen lady knew you and always gave you an extra ladle.') },
      ] },
    { id: 'y_b_sib_echo', age: 25, t: 'The other acceptance letter', auto: true, echoOf: 'y_b_sib', cond: (g) => !!g.recall('b1_sib') && here(g, 'sib'),
      text: (g) => S('sib', ({
        gave: 'The day {n} got into college, the letter was photographed for you first, then for your parents. In the factory changing room you washed your hands twice before you dared zoom in.',
        took: '{n} never went back to school. {he} works a shop counter in the county town and says it\'s fine, no thinking required. At New Year {he} bought you a pair of shoes. They fit exactly.',
        both: 'Your student loans are charged on the same day each month. {n} sends you a screenshot: first one to pay it off wins, loser buys hot pot.' })[g.recall('b1_sib')])(g),
      fx: (g) => g.stat('心情', g.recall('b1_sib') === 'took' ? -2 : 3) },
    { id: 'm_b_sib', age: 41, t: 'The old account', major: true, echoOf: 'y_b_sib', cond: (g) => !!g.recall('b1_sib') && here(g, 'sib'),
      text: (g) => S('sib', ({
        gave: '{n} has a firm of {his} own in the provincial capital now. {he} slides a card across the table with $28,000 on it. This, {he} says, is for the years you didn\'t finish.',
        took: 'For the first time ever, {n} asks to borrow money. The shop is about to go under and {he} is $14,000 short. Before you can answer {he} adds quickly: only if it\'s no trouble.',
        both: 'Both loans were paid off long ago. {n} says the roof of your parents\' old house leaks and wants to rebuild it together, $8,500 each.' })[g.recall('b1_sib')])(g),
      stake: 'It has been more than twenty years. How this account gets settled is up to you.',
      choices: [
        { t: 'Take it, and go finish that degree', dev: 30, cond: (g) => g.recall('b1_sib') === 'gave', hint: 'Back in a classroom at forty-one; your career will have to wait',
          fx: (g) => { g.remember('b2_sib', 'study'); CN.earn(g, 80000); CN.setEdu(g, 'bachelor', 'Bachelor\'s degree (finished at forty-five)'); g.stat('学识', 12); g.stat('事业', -6); g.stat('心情', 8); },
          res: 'On the first day the guard thought you were dropping off your child. You laughed and showed him your letter. He stood up and saluted.' },
        { t: 'Take it for the household', canon: true, cond: (g) => g.recall('b1_sib') === 'gave', hint: '$28,000 richer, and nobody owes anybody',
          fx: (g) => { g.remember('b2_sib', 'money'); CN.earn(g, 200000); g.stat('人缘', -2); }, res: S('sib', '{n} let out a breath, as if finally putting something down. After that, when you met, there was a little less to say.') },
        { t: 'Push it back. That year was your own choice', dev: 20, cond: (g) => g.recall('b1_sib') === 'gave', hint: 'Not a cent; some things finally get said',
          fx: (g) => { g.remember('b2_sib', 'back'); g.stat('人缘', 6); g.stat('心情', 6); }, res: S('sib', '{n} held the card tight and looked down for a long while. That night you two finished a whole bottle of baijiu and talked only about stealing watermelons as kids.') },
        { t: 'Give it. No IOU needed', dev: 15, cond: (g) => g.recall('b1_sib') === 'took' && cash(g) >= 100000, hint: 'Hand over $14,000 and don\'t expect it back',
          fx: (g) => { g.remember('b2_sib', 'give'); CN.pay(g, 100000); g.stat('人缘', 5); g.stat('心情', 4); }, res: S('sib', '{n}\'s shop survived. It got a new sign, and the name on it is your childhood nickname. {he} never mentioned it. You saw it walking past.') },
        { t: 'Leave the money aside and say sorry first', dev: 25, cond: (g) => g.recall('b1_sib') === 'took', hint: 'Costs nothing; you\'ve been holding it in for twenty years',
          fx: (g) => { g.remember('b2_sib', 'sorry'); g.stat('心情', 7); g.stat('人缘', 4); }, res: S('sib', '{n} froze, then said it was ages ago. {he} turned to wipe the counter and wiped the same spot for a long time. The shop was sold in the end, but the two of you call each other often now.') },
        { t: 'Say money is tight for you too', canon: true, cond: (g) => g.recall('b1_sib') === 'took', hint: 'Your money stays with you',
          fx: (g) => { g.remember('b2_sib', 'no'); g.stat('心情', -6); g.stat('人缘', -4); }, res: S('sib', '{n} said no worries, no worries, and even told you not to work too hard. The shop closed at the end of the month.') },
        { t: 'Split it, $8,500 each', dev: 10, cond: (g) => g.recall('b1_sib') === 'both' && cash(g) >= 60000, hint: 'Costs $8,500; home stays home',
          fx: (g) => { g.remember('b2_sib', 'build'); CN.pay(g, 60000); g.stat('心情', 6); g.stat('人缘', 4); }, res: S('sib', 'The day the new roof beam went up, you and {n} each held one side of the ladder, neither giving way, just like when you were small.') },
        { t: 'Not enough cash. Take a month off and do the work', dev: 25, cond: (g) => g.recall('b1_sib') === 'both', hint: 'No money spent, but your career loses a little ground',
          fx: (g) => { g.remember('b2_sib', 'hand'); g.stat('事业', -4); g.stat('健康', 2); g.stat('心情', 6); }, res: S('sib', 'You carried roof tiles for a month and lost a layer of skin to the sun. {n} brought lunch every day. You both ate squatting against the wall, and nobody talked about work.') },
        { t: 'Leave it for now, maybe later', canon: true, cond: (g) => g.recall('b1_sib') === 'both', hint: 'Costs no money and no time',
          fx: (g) => { g.remember('b2_sib', 'leave'); g.stat('心情', -2); }, res: 'You both said fine. The rooms leaked through a few more rainy seasons, and after a while nobody brought it up.' },
      ] },

    /* ================= 二、别问为什么 ================= */
    { id: 'c_b_pal', age: 12, t: 'The canal', auto: true, cond: (g) => on(g, 'pal'),
      fx: (g) => meet(g, 'pal', { born: born(g) + CN.ri(-1, 1), sex: CN.sexOf(g), origin: 'your best friend when you were little', death: { y: born(g) + CN.ri(74, 92), cause: 'died of illness' } }),
      text: S('pal', 'That summer you fell into the canal, and {n} jumped in and hauled you out. {he} lost a shoe, got a beating at home for it, and never once said it was because of you.') },
    { id: 'y_b_pal', age: 26, t: 'Don\'t ask why', major: true, echoOf: 'c_b_pal', cond: (g) => on(g, 'pal') && here(g, 'pal') && !!g.recall('money0'),
      text: S('pal', 'One in the morning, {n} calls. {he} needs $4,300, urgently, don\'t ask. In twenty years, this is the first time {he} has ever asked you for anything.'),
      stake: 'You can help with money, help in person, or hang up. Each one gives you a different old friend.',
      choices: [
        { t: 'Send it without a single question', dev: 15, cond: (g) => cash(g) >= 30000, hint: 'Costs $4,300, and you may never see it again', fx: (g) => { g.remember('b1_pal', 'lent'); CN.pay(g, 30000); g.stat('人缘', 3); news('pal', [[g.Y, 'moved away, no word since']]); },
          res: S('pal', 'There was a silence on the line, then: wait for me. The next day {n}\'s number was out of service.') },
        { t: S('pal', 'Send nothing. Take the night bus and find {him}'), dev: 25, hint: 'Two days off, $86 in fares; people are harder to help than money is to send', fx: (g) => { g.remember('b1_pal', 'went'); CN.pay(g, 600); g.stat('事业', -2); g.stat('健康', -1); g.stat('人缘', 5); news('pal', [[g.Y, 'starting over at the market'], [g.Y + 9, 'has a stall of {his} own now']]); },
          res: S('pal', 'You found {n} in a fast-food place by the station. {he} had stood guarantor for someone and been cleaned out. You went with {him} to the police and sat with {him} until daylight. You bought two tickets home.') },
        { t: 'Say money is tight for you too right now', canon: true, hint: 'Costs nothing; you will remember this call for a long time', fx: (g) => { g.remember('b1_pal', 'no'); g.stat('心情', -4); news('pal', [[g.Y, 'sold the old house and moved to the city']]); },
          res: S('pal', '{n} said never mind, get some sleep. Later you heard that {he} sold the house {his} mother had left behind that month.') },
      ] },
    { id: 'y_b_pal_echo', age: 31, t: 'Old friend', auto: true, echoOf: 'y_b_pal', cond: (g) => !!g.recall('b1_pal') && here(g, 'pal'),
      text: (g) => S('pal', ({
        lent: 'You dialed {n}\'s number once more. Still out of service. You didn\'t delete it, and you never told anyone about the money.',
        went: '{n} started out hauling boxes at the wholesale market and now runs half a stall. Every year {he} rides two hours to bring you the first basket of tangerines.',
        no: 'When red envelopes go out in the group chat, {n} always grabs first, and always sends them when you are online. Neither of you has ever mentioned that call.' })[g.recall('b1_pal')])(g), fx: (g) => g.stat('心情', g.recall('b1_pal') === 'went' ? 4 : -1) },
    { id: 'm_b_pal', age: 48, t: 'A knock at the door', major: true, echoOf: 'y_b_pal', cond: (g) => !!g.recall('b1_pal') && here(g, 'pal'),
      text: (g) => S('pal', ({
        lent: 'Someone with half-white hair is standing at the door. It\'s {n}, holding a cloth bag with the $4,300 from back then and twenty-two years of interest, $17,000 in all. {he} says all those years on ships were so {he} could face knocking on this door.',
        went: '{n}\'s stall has grown into a wholesale business, and there\'s going to be a second one. {he} says your share was set aside long ago. You don\'t pay a cent, just say yes.',
        no: 'You hear that {n} is ill, in a city hospital, and has told no one. Somebody else quietly sent you the room number.' })[g.recall('b1_pal')])(g),
      stake: 'At this age, you can count your old friends on one hand.',
      choices: [
        { t: S('pal', 'Take the money and ask {him} to stay for dinner'), canon: true, cond: (g) => g.recall('b1_pal') === 'lent', hint: 'Get back $17,000', fx: (g) => { g.remember('b2_pal', 'dinner'); CN.earn(g, 120000); g.stat('心情', 6); }, res: S('pal', 'You cooked four dishes. Halfway through {n} put down the chopsticks and said there are no greens like this at sea. On the way out, {he} bowed to you in the doorway.') },
        { t: S('pal', 'Take only the original sum and help {him} settle nearby'), dev: 20, cond: (g) => g.recall('b1_pal') === 'lent', hint: 'Keep only $4,300; from now on there\'s someone next door', fx: (g) => { g.remember('b2_pal', 'stay'); CN.earn(g, 30000); g.stat('人缘', 8); g.stat('心情', 6); news('pal', [[g.Y, 'lives in the block next to yours']]); }, res: S('pal', 'You saw seven apartments with {n}. {he} picked the smallest one, because the window faces your balcony.') },
        { t: 'Keep the door closed. Say you forgot that money long ago', dev: 10, cond: (g) => g.recall('b1_pal') === 'lent', hint: 'No money, and no friend either', fx: (g) => { g.remember('b2_pal', 'shut'); g.stat('心情', -6); g.stat('人缘', -3); }, res: 'After the door shut you watched through the peephole for a long time. The bag was left on the mat. You ran downstairs, but there was no one there. Later you gave all of it to charity.' },
        { t: 'Quit your job and go in together', dev: 30, cond: (g) => g.recall('b1_pal') === 'went' && working(g), hint: 'Learning business from scratch at forty-eight; goodbye to the steady job', fx: (g) => { g.remember('b2_pal', 'partner'); CN.setJob(g, 'boss', 'Wholesaler, in business with a childhood friend'); g.remember('biz', 'stall'); g.stat('事业', 8); g.stat('心情', 6); g.stat('健康', -3); }, res: S('pal', 'At three in the morning the market is as bright as day. {n} teaches you to judge a scale by its sound, you teach {him} spreadsheets. The sign has both your surnames on it.') },
        { t: 'Take a tenth and a yearly dividend', canon: true, cond: (g) => g.recall('b1_pal') === 'went', hint: '$4,300 up front, and your job stays the same', fx: (g) => { g.remember('b2_pal', 'share'); CN.earn(g, 30000); g.stat('人缘', 2); }, res: S('pal', 'At year\'s end {n} sends you photos of the ledger, every entry neat. You say there\'s no need. {he} says yes, there is.') },
        { t: S('pal', 'No shares. Tell {him} to eat on time'), dev: 15, cond: (g) => g.recall('b1_pal') === 'went', hint: 'You take nothing at all', fx: (g) => { g.remember('b2_pal', 'friend'); g.stat('人缘', 6); g.stat('心情', 5); }, res: S('pal', '{n} called you an idiot, and then {his} eyes went red. On opening day {he} insisted on putting the ribbon scissors in your hand.') },
        { t: 'Take a week off and sit by the bed', dev: 25, cond: (g) => g.recall('b1_pal') === 'no', hint: 'Sets work back; some things can still be mended', fx: (g) => { g.remember('b2_pal', 'sit'); g.stat('事业', -3); g.stat('人缘', 7); g.stat('心情', 4); }, res: S('pal', '{n} opened {his} eyes, saw you and said: what are you doing here, don\'t you have work? On the third night you brought up that phone call. Forgot it ages ago, {he} said. You both knew that wasn\'t true.') },
        { t: 'Have someone take over $2,900', canon: true, cond: (g) => g.recall('b1_pal') === 'no' && cash(g) >= 20000, hint: 'Costs $2,900, and you don\'t show up', fx: (g) => { g.remember('b2_pal', 'sent'); CN.pay(g, 20000); g.stat('人缘', 1); }, res: S('pal', 'The money came back the next day with a note: I appreciate the thought. After leaving hospital, {n} moved to a different city.') },
        { t: 'Think about it all night, and don\'t go', dev: 5, cond: (g) => g.recall('b1_pal') === 'no', hint: 'You don\'t know what you\'d say', fx: (g) => { g.remember('b2_pal', 'away'); g.stat('心情', -6); }, res: 'You saved the room number in your phone and never deleted it. Later the hospital moved, and the number no longer matched any room.' },
      ] },

    /* ================= 三、单程票 ================= */
    { id: 'c_b_love', age: 14, t: 'The seat behind you', auto: true, cond: (g) => on(g, 'love'),
      fx: (g) => meet(g, 'love', { born: born(g) + CN.ri(-1, 1), sex: opposite(g), origin: 'the one who sat behind you in middle school', death: { y: born(g) + CN.ri(72, 93), cause: 'died of illness' } }),
      text: S('love', '{n}, who sits behind you, borrowed your umbrella. {he} forgot to return it the next day, and the day after. You always carried two anyway.') },
    { id: 'y_b_love', age: 24, t: 'One-way ticket', major: true, echoOf: 'c_b_love', cond: (g) => on(g, 'love') && here(g, 'love') && !!g.recall('money0') && ['single', undefined, ''].includes(g.recall('love')) && !['soldier'].includes(g.recall('job')) && !g.recall('abroadStay'),
      text: S('love', '{n} has rented a place in a big city far away and sends you a photo of the balcony. Under it: are you coming or not? A moment later: it\'s fine if you don\'t.'),
      stake: 'Go, and you leave everything here behind. Stay, and this person will probably only ever be a photo.',
      choices: [
        { t: 'Go. Quit, and buy a one-way ticket', dev: 35, hint: 'New city, new job hunt; you\'ll be together', fx: (g) => { g.remember('b1_love', 'go'); CN.goCity(g, 1); if (working(g)) CN.setJob(g, 'office', 'Office worker'); g.remember('lifePath', 'work'); g.remember('love', 'dating'); g.remember('loveFrom', 'campus'); g.info('婚姻', 'In a relationship'); g.stat('事业', -6); g.stat('心情', 10); news('love', [[g.Y, 'in the same city as you']]); },
          res: S('love', 'The train took eleven hours. {n} was waiting at the exit with an umbrella. It was yours, the old one.') },
        { t: 'Reply: wait a bit, until I\'m on my feet', canon: true, hint: 'Life goes on as it is', fx: (g) => { g.remember('b1_love', 'wait'); g.stat('心情', -2); g.stat('事业', 2); news('love', [[g.Y + 3, 'married, living far away']]); }, res: S('love', '{n} answered with one word: okay. You saved the photo and made it the cover of an album you rarely open.') },
        { t: S('love', 'Say it clearly, and wish {him} well'), dev: 15, hint: 'Move on, leave nothing hanging', fx: (g) => { g.remember('b1_love', 'bye'); g.stat('心情', 2); news('love', [[g.Y + 2, 'opened a flower shop']]); }, res: S('love', 'You wrote a long message and cut it down to one line. {n} replied: you too. The next day an umbrella arrived at your office.') },
      ] },
    { id: 'y_b_love_echo', age: 30, t: 'That city', auto: true, echoOf: 'y_b_love', cond: (g) => !!g.recall('b1_love') && (g.recall('loveWed') ? g.alive('sp') : here(g, 'love')),
      text: (g) => (g.recall('loveWed') ? S('love', 'That one-way ticket lies under the glass on your dining table. {n} says if you hadn\'t come that year, the balcony flowers would have been given away.')
        : S('love', ({ go: 'You and {n} didn\'t make it to the end. The day you parted you divided the pots and bowls, and nobody cried. The umbrella stayed with you. You still live in the city you once came to for somebody.',
          wait: '{n}\'s profile picture is now a photo of two people. You tapped like, turned the phone face down and went on eating your noodles.', bye: 'You passed a flower shop and went in for a bunch of lilies. The owner asked who they were for. For my own table, you said.' })[g.recall('b1_love')]))(g),
      fx: (g) => { g.stat('心情', g.recall('loveWed') ? 5 : -1); if (g.recall('b1_love') === 'go' && !g.recall('loveWed')) g.remember('loveLost', true); } },
    { id: 'm_b_love', age: 52, t: 'Three days', major: true, echoOf: 'y_b_love', cond: (g) => !!g.recall('b1_love') && !g.recall('loveWed') && here(g, 'love'),
      text: S('love', '{n} is in your city to see a doctor, and the results take three days. {he} knows no one else here and asks if you have time.'),
      stake: (g) => (g.recall('love') === 'married' ? 'Someone at home is waiting for you with dinner. How you spend these three days, and what you say when you get back, is up to you.' : 'That borrowed umbrella, you both still remember it.'),
      choices: [
        { t: S('love', 'Go with {him} for all three days, and tell the truth at home'), dev: 20, hint: 'Everything in the open, maybe with a hard question or two', fx: (g) => { g.remember('b2_love', 'honest'); g.stat('心情', 6); g.stat('人缘', 4); }, res: S('love', 'On the third day the report came: benign. {n} crouched by the hospital door laughing, and then the laughing turned into crying. You held out an umbrella. It wasn\'t actually raining.') },
        { t: 'Meet once and tell no one', dev: 10, hint: 'One more thing to carry around', fx: (g) => { g.remember('b2_love', 'hid'); g.stat('心情', -3); }, res: S('love', 'You had a bowl of noodles and talked only about other people. After {n}\'s bus left you sat in the station for a long time, then went home and said you\'d worked late.') },
        { t: 'Reply: I really can\'t get away right now', canon: true, hint: 'Nothing will happen', fx: (g) => { g.remember('b2_love', 'busy'); g.stat('心情', -3); }, res: S('love', '{n} said of course, of course. Three days later a message came: all clear, heading home. There was a little sun after it.') },
      ] },

    /* ================= 四、填错的一行 ================= */
    { id: 'y_b_debt', age: 33, t: 'The wrong line', major: true, loc: 'office', cond: (g) => on(g, 'debt') && here(g, 'debt') && working(g) && !['farmer', 'freelance', 'creator', 'boss', 'shop'].includes(g.recall('job')) && !g.recall('tradeOwn'),
      text: S('debt', 'The month-end books are $11,000 short. You see it at once: you filled in one line wrong last month. But the boss has already decided it was {n}, who is told not to come back tomorrow. There\'s a new baby in {n}\'s family.'),
      stake: 'Only you know whose mistake it was. Speak up and you carry it. Keep quiet and somebody carries it for you, for life.',
      choices: [
        { t: 'Knock on the boss\'s door and say it was you', dev: 30, hint: 'Pay back $2,900, and your career takes a big hit', fx: (g) => { g.remember('b1_debt', 'told'); CN.pay(g, 20000); g.stat('事业', -14); g.stat('心情', 3); g.stat('人缘', 4); news('debt', [[g.Y, 'kept the job'], [g.Y + 12, 'started a company']]); }, res: S('debt', 'You were moved to a side post. The next morning there was a cup of hot soy milk on your desk. For three years there was one every day. {n} never said why.') },
        { t: 'Say nothing at all', canon: true, hint: 'You keep your place; it will come back to you at night', fx: (g) => { g.remember('b1_debt', 'silent'); g.stat('事业', 4); g.stat('心情', -8); news('debt', [[g.Y, 'lost the job, drives nights now']]); }, res: S('debt', 'When {n} left, {he} gave you a half-used canteen card and said there was still thirty dollars on it. You have never once swiped it.') },
        { t: 'Write an anonymous letter explaining the books', dev: 20, check: ['学识', 55], hint: 'Write it well and you both keep your jobs; write it badly and it\'s the same as silence', fx: (g) => { g.remember('b1_debt', 'letter'); g.stat('心情', 1); news('debt', [[g.Y, 'kept the job']]); }, res: S('debt', 'The books were checked and put down to a flaw in the process. No one was punished. In the canteen {n} said there are still good people in this world. You kept your head down over your soup.'),
          fail: { fx: (g) => { g.remember('b1_debt', 'silent'); g.stat('心情', -9); news('debt', [[g.Y, 'lost the job, drives nights now']]); }, res: S('debt', 'Nobody took the letter seriously. {n} still had to go, and gave you a half-used canteen card before leaving. In the end you never did step forward.') } },
      ] },
    { id: 'm_b_debt', age: 54, t: 'A cup of soy milk', major: true, echoOf: 'y_b_debt', cond: (g) => !!g.recall('b1_debt') && here(g, 'debt'),
      text: (g) => S('debt', ({
        told: '{n} runs a good-sized company now and sends word: there\'s a position here, it\'s been kept for you for years.',
        silent: 'A young person looking for work asks you to look over a résumé. In the space for a parent\'s name it says {n}. The kid tells you {n} used to work here too, then drove nights ever since.',
        letter: '{n} is retiring and has invited a table of old colleagues. Three rounds in, {he} suddenly says: if only I could find out in this life who wrote that letter.' })[g.recall('b1_debt')])(g),
      stake: 'That one line of numbers from twenty-one years ago is in front of you again.',
      choices: [
        { t: 'Go. One last big thing', dev: 25, cond: (g) => g.recall('b1_debt') === 'told' && working(g), hint: 'Leave the job you know; a big career jump, and more tiring', fx: (g) => { g.remember('b2_debt', 'join'); CN.setJob(g, 'office', 'Adviser at an old colleague\'s company'); g.stat('事业', 16); g.stat('健康', -3); }, res: S('debt', 'There\'s a cup of hot soy milk on your desk every morning. A newcomer asked what the custom was. {n} said it\'s older than the company.') },
        { t: 'Say thank you, and stay where you are', canon: true, cond: (g) => g.recall('b1_debt') === 'told', hint: 'Life goes on the same', fx: (g) => { g.remember('b2_debt', 'thank'); g.stat('心情', 5); }, res: S('debt', 'You said it was my own mistake to begin with. On the other end {n} said: but you were the only one who knocked on that door.') },
        { t: 'Give the position to your apprentice', dev: 20, cond: (g) => g.recall('b1_debt') === 'told', hint: 'Someone else gets the benefit; one more person remembers you', fx: (g) => { g.remember('b2_debt', 'pass'); g.stat('人缘', 7); g.stat('心情', 4); }, res: 'On the first day at work your apprentice sent you a photo: a cup of soy milk on the desk. You looked at it for a while and didn\'t explain.' },
        { t: 'Tell the kid the whole story of what happened', dev: 35, cond: (g) => g.recall('b1_debt') === 'silent', hint: 'Twenty-one years late; you may not be forgiven', fx: (g) => { g.remember('b2_debt', 'confess'); g.stat('心情', 6); g.stat('人缘', -4); }, res: S('debt', 'The kid listened, stood up and left. A week later {n} called, was silent for half a minute, then said: that canteen card, did you ever use it?') },
        { t: 'Help find the kid a job, and say nothing', canon: true, cond: (g) => g.recall('b1_debt') === 'silent', hint: 'It pays back a little', fx: (g) => { g.remember('b2_debt', 'hire'); g.stat('心情', -2); g.stat('人缘', 2); }, res: S('debt', 'The kid came to thank you with a crate of apples from home. At the bottom was a slip in {n}\'s handwriting: thank you, old colleague. You let the apples go bad.') },
        { t: 'Put the résumé back and say there are no openings', dev: 5, cond: (g) => g.recall('b1_debt') === 'silent', hint: 'Nobody will ever know', fx: (g) => { g.remember('b2_debt', 'bin'); g.stat('心情', -9); }, res: 'The kid said thank you and gently pushed the chair back in. You had seen someone do that before.' },
        { t: 'Say: I wrote it, and the wrong line was mine too', dev: 25, cond: (g) => g.recall('b1_debt') === 'letter', hint: 'The whole table will know', fx: (g) => { g.remember('b2_debt', 'me'); g.stat('心情', 8); g.stat('人缘', 3); }, res: S('debt', 'The table went quiet for a few seconds. {n} came around with a glass in hand, hugged you and said: I did guess it might be you.') },
        { t: S('debt', 'Fill {his} glass and say nothing'), canon: true, cond: (g) => g.recall('b1_debt') === 'letter', hint: 'Let it stay a good deed by a good stranger', fx: (g) => { g.remember('b2_debt', 'smile'); g.stat('心情', 2); }, res: S('debt', '{n} raised the glass to the empty air and said, then here\'s to that person. You raised yours too.') },
      ] },

    /* ================= 五、九个孩子 ================= */
    { id: 'c_b_school', age: 10, t: 'Books on the windowsill', auto: true, cond: (g) => on(g, 'school'),
      fx: (g) => meet(g, 'school', { born: born(g) - CN.ri(24, 32), origin: 'your primary school teacher', death: { y: born(g) + CN.ri(50, 64), cause: 'died of illness' } }),
      text: S('school', 'Teacher {n} keeps {his} own books on the classroom windowsill for anyone to take. You took one home. When you brought it back, you later found a leaf pressed in the page you had folded.') },
    { id: 'y_b_school', age: 28, t: 'Nine children', major: true, echoOf: 'c_b_school', cond: (g) => on(g, 'school') && here(g, 'school') && !!g.recall('money0') && !g.recall('abroadStay') && g.recall('job') !== 'soldier',
      text: S('school', 'The primary school back home is down to nine children. Teacher {n} needs heart surgery, and there\'s nobody to take over. {he} doesn\'t beg, only asks if you know anyone who might come.'),
      stake: 'Nine children, one classroom. Go, and part of your road out here is cut off. Don\'t, and the school probably won\'t last the winter.',
      choices: [
        { t: 'You do know someone. It\'s you', dev: 40, hint: 'Quit and teach in the village; low pay, quiet days', fx: (g) => { g.remember('b1_school', 'went'); CN.goCity(g, 4); CN.setJob(g, 'teacher', 'Village school teacher'); g.remember('lifePath', 'work'); g.remember('backHome', 'late'); g.stat('心情', 9); g.stat('人缘', 8); g.stat('事业', -8); }, res: 'You said one year only. In your first class nine children stood up together and said good morning, teacher. You looked behind you before you understood they meant you.' },
        { t: 'Pay $2,900 for a substitute teacher', dev: 15, cond: (g) => cash(g) >= 20000, hint: 'Costs $2,900; your own life stays the same', fx: (g) => { g.remember('b1_school', 'paid'); CN.pay(g, 20000); g.stat('人缘', 4); g.stat('心情', 3); }, res: 'The substitute taught until summer. You received nine letters. One was just a drawing of a hen, and on the back: Teacher says you like eggs.' },
        { t: 'Say everyone you know is tied up', canon: true, hint: 'Which is true', fx: (g) => { g.remember('b1_school', 'none'); g.stat('心情', -4); }, res: S('school', 'Teacher {n} said, I see, take care of yourself out there. In autumn the school was closed. {he} mailed you the key to the gate, with no letter.') },
      ] },
    { id: 'm_b_school', age: 56, t: 'The old schoolhouse', major: true, echoOf: 'y_b_school', cond: (g) => !!g.recall('b1_school'),
      text: (g) => ({ went: 'Of the nine children you taught, the youngest is a village official now and has come to ask your opinion. ', paid: 'The child who drew the hen is a village official now and has tracked you down. ', none: 'Clearing out a drawer, you find that rusty key. A few days later the village calls. ' })[g.recall('b1_school')]
        + 'The old schoolhouse has been empty for years. Some want a guesthouse, some want a library. The villagers say they\'ll go with what you decide.',
      stake: 'An old classroom: from now on a bed for tourists, or a seat for children. Your call.',
      choices: [
        { t: 'A library. You\'ll put in $7,000', dev: 25, cond: (g) => cash(g) >= 50000, hint: 'Costs $7,000, with nothing coming back', fx: (g) => { g.remember('b2_school', 'lib'); CN.pay(g, 50000); g.stat('心情', 9); g.stat('人缘', 6); }, res: 'On opening day there was a row of books along the windowsill, free for anyone. Inside one of them you pressed a leaf.' },
        { t: 'A guesthouse, so the village earns a bit more', canon: true, hint: 'Every household gets a little', fx: (g) => { g.remember('b2_school', 'inn'); g.stat('人缘', 5); CN.earn(g, 10000); }, res: 'The blackboard stayed, hung behind the front desk. City children draw on it, and the landlady wipes it down every day.' },
        { t: 'Keep it a classroom, and go back to teach writing', dev: 30, hint: 'Weekends on the road, no pay', fx: (g) => { g.remember('b2_school', 'teach'); g.stat('心情', 8); g.stat('人缘', 6); g.stat('健康', -2); }, res: 'Some who came were seven or eight, some were seventy or eighty. One grandmother studied all winter and finally could write her own name.' },
      ] },

    /* ================= 六、台阶上的孩子 ================= */
    { id: 'm_b_child', age: 37, t: 'The child on the steps', major: true, cond: (g) => on(g, 'child') && here(g, 'child') && !!g.recall('money0') && !g.recall('hhPlace'),
      text: S('child', 'The couple downstairs were killed in a car crash, leaving {n}, six years old. The relatives talked in the stairwell all afternoon and nobody offered. {n} is sitting on the steps hugging a school bag, looking at you the whole time.'),
      stake: 'One sentence from you and this child\'s next twenty years are different. So are yours.',
      choices: [
        { t: 'Walk over and say, come eat at my place first', dev: 40, hint: 'Adoption costs $4,300, and from now on there\'s one more at home', fx: (g) => { g.remember('b1_child', 'took'); CN.pay(g, 30000); g.rel(JY.byId.b_child.sex === '女' ? 'adopted daughter' : 'adopted son', 'b_child'); CN.liveWith(g, ['b_child']); g.stat('人缘', 6); g.stat('心情', 4); }, res: S('child', '{n} took off {his} shoes at the door and lined them up neatly, as if ready to leave at any moment. You filled a bowl of rice. {he} looked at you first before picking up the chopsticks.') },
        { t: 'Visit every month and pay the school fees', canon: true, hint: 'About $2,900 in all; the child lives with a distant relative', fx: (g) => { g.remember('b1_child', 'help'); CN.pay(g, 20000); g.stat('人缘', 4); g.stat('心情', 2); }, res: S('child', '{n} went to live with a great-aunt across town. On the first weekend of every month {he} was at the bus stop early, waiting for you, rain or shine.') },
        { t: 'Help contact the children\'s home', dev: 10, hint: 'You did all the paperwork there was to do', fx: (g) => { g.remember('b1_child', 'home'); g.stat('心情', -5); }, res: S('child', 'The day the car came {n} didn\'t cry, only looked back once at your window. You were standing behind the curtain.') },
      ] },
    { id: 'm_b_child_echo', age: 42, t: 'A word at dinner', auto: true, echoOf: 'm_b_child', cond: (g) => !!g.recall('b1_child') && here(g, 'child'),
      text: (g) => S('child', ({
        took: 'Five years, and {n} has never asked for anything. Tonight at the table {he} called you what a child calls a parent, then froze. You put a piece of pork rib in {his} bowl and said, eat up, it\'s getting cold.',
        help: '{n} came third in class and carried the exam paper folded small in a pocket, taking it out only when you came. The creases were already worn fuzzy.',
        home: 'You passed the children\'s home and heard singing inside. You stood outside the wall through the whole song and didn\'t go in.' })[g.recall('b1_child')])(g), fx: (g) => g.stat('心情', g.recall('b1_child') === 'home' ? -3 : 5) },
    { id: 'm_b_child2', age: 57, t: 'Whose hand to hold', major: true, echoOf: 'm_b_child', cond: (g) => !!g.recall('b1_child') && here(g, 'child'),
      text: (g) => (g.recall('b1_child') === 'home' ? S('child', 'A young person has been standing downstairs for a long time, and says: I lived here when I was little, I just wanted to look. You know at a glance that it\'s {n}.')
        : S('child', '{n} is getting married and asks if you would walk {him} in. The uncle who said nothing back then has sent word too: this ought to be his place.'))(g),
      stake: (g) => (g.recall('b1_child') === 'home' ? 'Twenty years ago you stood behind the curtain. This time you are standing at the door.' : 'One red carpet, and room for only one person alongside.'),
      choices: [
        { t: 'Of course it\'s you', dev: 20, cond: (g) => g.recall('b1_child') !== 'home', hint: 'The uncle\'s side won\'t be pleased', fx: (g) => { g.remember('b2_child', 'walk'); g.stat('心情', 10); g.stat('人缘', -1); }, res: S('child', 'It was a short carpet and you both walked slowly. {n} whispered, your palm is all sweat. You said, so was yours, when you were six.') },
        { t: 'Let the uncle do it. You sit in the front row', canon: true, cond: (g) => g.recall('b1_child') !== 'home', hint: 'Both families keep face', fx: (g) => { g.remember('b2_child', 'front'); g.stat('人缘', 5); g.stat('心情', 2); }, res: S('child', 'When it was time to serve tea, {n} walked past a whole table of elders and gave you the first cup.') },
        { t: 'Ask them up for a meal', dev: 25, cond: (g) => g.recall('b1_child') === 'home', hint: 'Some things can still be said, even late', fx: (g) => { g.remember('b2_child', 'dinner'); g.stat('心情', 7); g.stat('人缘', 4); }, res: S('child', '{n} lined up the shoes neatly. After dinner {he} said, I did see you that day, you know, behind the curtain. You said, I know.') },
        { t: 'Point out the window and say it hasn\'t changed', canon: true, cond: (g) => g.recall('b1_child') === 'home', hint: 'You didn\'t say who you were', fx: (g) => { g.remember('b2_child', 'point'); g.stat('心情', -4); }, res: 'The young person thanked you and looked up for a while. Before leaving, they sat down on the steps for a moment. It was the very same step.' },
      ] },
  ]);
  // 这两位要先认识、先有名字，所以在抉择的前一年出场
  JY.LIFE_NODES.unshift(
    { id: 'y_b_debt_in', age: 32, t: 'A new colleague', auto: true, cond: (g) => on(g, 'debt') && working(g),
      fx: (g) => meet(g, 'debt', { born: born(g) + CN.ri(-3, 3), origin: 'your colleague', death: { y: born(g) + CN.ri(72, 92), cause: 'died of illness' } }),
      text: S('debt', '{n} sits down across from you. {he} brings an extra boiled egg every day and leaves it between the two desks for whoever gets hungry.') },
    { id: 'm_b_child_in', age: 36, t: 'The kid downstairs', auto: true, cond: (g) => on(g, 'child'),
      fx: (g) => meet(g, 'child', { born: g.Y - 5, origin: 'the neighbors\' child downstairs', death: { y: g.Y + 75, cause: 'died of illness' } }),
      text: S('child', 'A family of three has moved in downstairs. The child is called {n}, and shares {his} candy with you every time you meet on the stairs.') });

  // 为一个人去了一座城，后来真的结了婚：配偶就是那个人
  const marry = CN.marry;
  CN.marry = (g, o) => {
    const p = JY.byId.b_love;
    if (g.recall('b1_love') !== 'go' || g.recall('loveLost') || g.recall('loveWed') || g.recall('love') !== 'dating' || !p || !g.alive('b_love')) return marry(g, o);
    const sp = marry(g, Object.assign({}, o, { name: p.name, sex: p.sex, born: p.born, look: p.look, origin: 'the one you changed cities for', death: p.death }));
    g.remember('loveWed', true);
    return sp;
  };

  /* ---------- 离世时谁来送你、别人怎么记得你（fork.js 读） ----------
   * 键：年轻时的选择，或“年轻时的选择.中年的选择”（以后者为准）。d 接在“……的手艺人”前面；f 是送别那天的一行。 */
  const T = {
    sib: {
      gave: ['gave up college for a {r}', '{n} put {his} graduation photo on top of everything. On the back it says: you should be in this one.'],
      'gave.study': ['went back to class at forty-one', '{n} had your late diploma framed and carried it all the way, not letting anyone else hold it.'],
      'gave.money': ['gave up college for a {r}', '{n} stood at the door a long time before coming in, and said, I thought that account was settled.'],
      'gave.back': ['left college and sent back a {r}\'s card', '{n} brought half a bottle of baijiu. It was left over from that night, and {he} never had the heart to drink it.'],
      took: ['owed a {r} a college education', '{n} was the first to come and the last to leave, and said nothing at all.'],
      'took.give': ['saved a {r}\'s shop', '{n} closed the shop for the day. There\'s a note on the shutter: seeing off family today.'],
      'took.sorry': ['said sorry twenty years late', '{n} brought an old textbook. Not all of them were sold back then. {he} kept the one with your name written in it.'],
      'took.no': ['owed a {r} a college education', '{n} sent a pair of shoes. They fit exactly.'],
      both: ['paid off student loans in step with a {r}', '{n} said, you still owe me a hot pot, and then cried.'],
      'both.build': ['rebuilt the old house with a {r}', '{n} took a piece of wood from the old house\'s beam and carved both your names in it.'],
      'both.hand': ['went home and laid roof tiles for a month', '{n} squatted by the wall and finished a bowl of rice, leaving a space alongside.'],
      'both.leave': ['always said maybe later', '{n} said, we never did fix that roof.'],
    },
    pal: {
      lent: ['lent a friend money and never asked why', 'Someone said a very sunburnt stranger had come to the door, left something and gone.'],
      'lent.dinner': ['waited twenty-two years for a friend', '{n} brought a bunch of greens from the seaside and said, my turn to cook.'],
      'lent.stay': ['kept a light on for an old friend next door', '{n} didn\'t take a bus, just walked over from the next block, and said the balcony across the way won\'t be lit any more.'],
      'lent.shut': ['wouldn\'t open the door to an old friend', '{n} stood outside and didn\'t come in. When someone went to ask, {he} said, I wasn\'t let in last time either.'],
      went: ['took a night bus to rescue a friend', '{n} sent a basket of tangerines, the first of the year.'],
      'went.partner': ['went into wholesale with a childhood friend at forty-eight', '{n} wiped your surname on the sign again and again, and said that one will never be taken down.'],
      'went.share': ['took a night bus to rescue a friend', '{n} read this year\'s ledger out to you, line by line, then burned it for you.'],
      'went.friend': ['rescued a friend and wouldn\'t take a cent', '{n} came only after eating on time. You told me to, {he} said.'],
      no: ['hung up on a midnight call', '{n} sent a red envelope with a two-word note: travel safely.'],
      'no.sit': ['finally said it at a friend\'s sickbed', '{n} sat beside you all night and said, this is how you sat with me.'],
      'no.sent': ['hung up on a midnight call', 'There was no name on the flowers. The delivery man said they were ordered from another city.'],
      'no.away': ['kept the number of a room never visited', 'There\'s a number in your phone that no one can make sense of. Your family copied it down but didn\'t know whom to ask.'],
    },
    love: {
      wed: ['changed cities for one person', '{n} held up that old umbrella. It wasn\'t raining.'],
      go: ['once bought a one-way ticket for love', 'Someone mailed an old ticket for an eleven-hour train. There was no name on it.'],
      wait: ['kept a photo of a balcony', 'There\'s an album in your phone that was rarely opened. The cover is a balcony nobody recognizes.'],
      bye: ['bought lilies for no one else', 'Someone sent lilies. The card says: hope life was good to you too.'],
      honest: ['waited three days with an old love', '{n} came and left an old umbrella by the door.'],
      hid: ['kept one thing from the family', 'In the last row sat someone nobody knew, who was the first to leave.'],
      busy: ['could never get away', '{n} sent a message with a little sun after it. Nobody knew how to answer.'],
    },
    debt: {
      told: ['knocked on the boss\'s door and owned up', 'There\'s a cup of hot soy milk on the table. No one saw who left it.'],
      'told.join': ['did one last big thing at fifty-four', '{n} stopped the whole company for an hour. A newcomer asked why. The old hands said, this is where the soy milk rule comes from.'],
      'told.thank': ['knocked on the boss\'s door and owned up', '{n} came with a cup of soy milk and said, it\'s still hot.'],
      'told.pass': ['gave the good job to an apprentice', '{n} and your apprentice came together, each holding a cup of soy milk, and neither said a word.'],
      silent: ['lived with a secret', 'There\'s an unused canteen card in your drawer. Your family doesn\'t know whose it is.'],
      'silent.confess': ['told the truth twenty-one years late', '{n} came, put that canteen card by your hand and said, we\'re even.'],
      'silent.hire': ['lived with a secret', '{n} brought the whole family to bow to you and called you their benefactor. No one knew whether to correct it.'],
      'silent.bin': ['lived with a secret', 'A young person passing by gently set a fallen chair upright, and walked on.'],
      letter: ['wrote an anonymous letter', '{n} said there are fewer and fewer of the old crowd left, and soon nobody will know about that letter.'],
      'letter.me': ['wrote an anonymous letter and then owned up', '{n} walked past everyone to the front and said, I knew it was you.'],
      'letter.smile': ['kept a good deed secret to the end', '{n} raised a glass and said, once more, to whoever wrote that letter. Your family raised theirs too.'],
    },
    school: {
      went: ['taught nine children', 'Eight of the nine children came. The ninth is abroad, and called in on video to say: good morning, teacher.'],
      paid: ['kept a classroom alive', 'Someone sent a drawing. It\'s of a hen.'],
      none: ['kept the key to a school', 'That key from the drawer was put in your pocket to go with you.'],
      lib: ['left a village a room full of books', 'Each village child brought a leaf and pressed it in the last book you were reading.'],
      inn: ['saved an old blackboard', 'Someone chalked your name on the blackboard. That day it wasn\'t wiped.'],
      teach: ['taught a village\'s elders to write their names', 'A grandmother wrote the memorial scroll. The letters wobble, and every stroke is pressed hard.'],
    },
    child: {
      took: ['brought home a child from the steps', '{n} knelt at the very front. On the form, under relationship, {he} wrote: child.'],
      'took.walk': ['brought home a child from the steps', '{n} held your hand, palm all sweat, and never let go.'],
      'took.front': ['brought home a child from the steps', '{n} poured three cups of tea. The first was still for you.'],
      help: ['kept a monthly date at a bus stop', '{n} waited at the bus stop for a while before coming over. Habit, {he} said.'],
      'help.walk': ['walked someone else\'s child down the aisle', '{n} held your hand for the last stretch. This time, {he} walked in front.'],
      'help.front': ['put a neighbor\'s child through school', '{n} brought that worn-out exam paper. Still third in class.'],
      home: ['once stood behind a curtain', 'Someone has left a piece of candy on the steps downstairs.'],
      'home.dinner': ['asked a child home for dinner', '{n} lined up the shoes neatly and stood in the doorway a long time.'],
      'home.point': ['once stood behind a curtain', 'A young person sat on the steps all afternoon. It was the very same step.'],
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
