/* 群侠 · 开篇一夜、故人、最后一夜
 * 规则在 saga.js。文字用 W() 包：{n} 他的小名 {name} 全名 {ta} 他/她 {me} 你 {L} 此地 {R} 他手里的信物 {who} 当年带走他的人。
 * 故人和你一样，开局十二岁：只写同伴、对手、恩怨，不写男女之情。
 * 回数：pro_1–4 开篇；gu_a1 来信；gu_a2 重逢；gu_a3 单子；gu_a4 岔口；gu_a5 敲门；fin_* 除夕夜。 */
(function () {
  'use strict';
  const QX = window.QX, SG = QX.saga, W = SG.W;
  const U = () => QX.state().gu || {};
  const like = (g, n) => g.like('guren', n);
  const de = (n) => { const u = U(); u.de = Math.max(0, Math.min(100, u.de + n)); };
  const act = (id, i) => { U().acts[id] = i; QX.state().lastGu = QX.state().day; };
  const byPath = (o) => W((g, u) => { const x = o[u.path]; return typeof x === 'function' ? x(g, u) : x; });
  const withMe = () => QX.inParty('guren');

  /* ---------- 五条路 ---------- */
  QX.addPaths({
    quanzhen: { name: '全真教', home: 'zhongnan', robe: '#5b6a78', who: '背剑的老道', style: '兵器', moves: [['全真剑法', 1.15], ['三花聚顶掌', 1]],
      offer: '一个是背剑的老道，道袍上打着补丁。他看了看庙里，又看了看雪地上的脚印，什么也没问。', go: '跟老道走' },
    gaibang: { name: '丐帮', home: 'xiangyang', robe: '#6b5a3e', who: '背麻袋的老叫化', style: '拳掌', moves: [['莲花掌', 1.15], ['打狗棍', 1]],
      offer: '一个是背麻袋的老叫化，嘴里叼着草根，咧嘴一笑：“会饿肚子吗？会就行。”', go: '跟老叫化走' },
    emei: { name: '峨嵋派', home: 'emei', robe: '#7d8a92', who: '牵驴的灰衣女尼', style: '兵器', moves: [['峨嵋剑法', 1.2], ['金顶绵掌', 1]],
      offer: '一个是牵驴的灰衣女尼。她先替庙里那个人合上了眼睛，才转过头来看你们。', go: '跟女尼走' },
    mingjiao: { name: '明教', home: 'guangming', robe: '#a24a34', who: '赶骡车的黑脸汉子', style: '兵器', moves: [['烈火刀', 1.2], ['弯刀', 1]],
      offer: '一个是赶骡车的黑脸汉子，车上卷着一面旗。他说山里缺人搬石头，管饱。', go: '跟黑脸汉子走' },
    wangfu: { name: '汝阳王府', home: 'dadu', robe: '#4a5a86', who: '骑大马的锦袍人', style: '拳掌', moves: [['大手印', 1.15], ['擒拿手', 1.05]],
      offer: '一个骑着高头大马，穿锦袍，腰上挂着汝阳王府的牌子。他说府里缺个手脚麻利的，一年二十两。', go: '跟锦袍人走' },
  });

  /* ---------- 名字 ---------- */
  QX.addSagaText({
    names: {
      男: [['沈砚', '阿砚'], ['陆九', '小九'], ['顾小满', '小满'], ['韩石', '石头'], ['宋冬生', '冬生'], ['许长风', '长风'], ['叶迟', '阿迟'], ['江七', '小七']],
      女: [['苏蘅', '阿蘅'], ['柳霜', '阿霜'], ['叶青禾', '青禾'], ['江晚', '阿晚'], ['许棠', '阿棠'], ['韩雪', '小雪'], ['宋禾', '阿禾'], ['顾盼', '阿盼']],
    },
    grab: {
      yijing: '传闻：有个年轻人在蝴蝶谷守了一个月，把胡青牛的医经带走了。听形容，像是{name}。',
      xiantian: '传闻：先天功残篇换了主人。拿走它的人年纪很轻，听形容，像是{name}。',
      yiyang: '传闻：天龙寺的一阳指谱到了一个外乡年轻人手里。听形容，像是{name}。',
      jiuyang: '传闻：昆仑山里有人挖出了一个油布包。挖到它的人姓名，江湖上刚刚开始念：{name}。',
    },
    withHim: '在{n}手里。跟{ta}要，跟{ta}换，或者跟{ta}比一场。',
    lead: {
      soon: (l, d) => l + '要出大事，还有 ' + d + ' 天。', open: (l, d) => l + '的大事已经开场，还剩 ' + d + ' 天。',
      him: '很久没见{n}了。去看看{ta}变成了什么样。', home: '可以回破庙了。除夕夜，把这一局了结。', end: '走到这里，随时可以了结江湖。',
      learn: '你还没有一门能打人的功夫。书铺里有拳谱，山门里有师父。',
    },
  });

  /* ---------- 人 ---------- */
  QX.addEnemies({ guren: { name: '故人', hp: 100, atk: 14, def: 5, agi: 12, moves: [['太祖长拳', 1.1]], xp: 60, silver: [0, 0] } });
  QX.addPeople({
    guren: { name: '故人', sex: '男', look: { hair: 'topknot', robe: '#6a6f7a' }, aff0: 8,
      title: W((g, u) => (u.left ? '破庙里的故人' : (SG.PATHS[u.path] || { name: '' }).name + ' · 破庙里的故人')),
      at: (g) => {
        const u = U();
        if (!u.path || u.dead || u.gone || u.jailed || g.S.finale || g.day < 40) return null;
        if (u.left) return ['xiangyang', 'lintan', 'hudie', 'lintan'][Math.floor(g.day / 90) % 4];
        if (u.path === 'mingjiao' && g.after(134, 6)) return 'hudie';
        return SG.PATHS[u.path].home;
      },
      hello: W((g, u) => (u.hide === 'me' ? '{n}看见你，手里的活停了一下。左眼角那道疤，是那天夜里留的。“是你啊。”' : u.hide === 'gu' ? '{n}一眼就认出了你，跑过来，先绕到你背后看了看。“伤好了没有？”' : '{n}愣了半天，忽然伸手捏了捏你的耳朵。“冻疮还发不发？”')),
      talk: W((g, u) => (u.dark ? '{n}抬眼看你，嘴角动了动。“又来劝我？”' : u.left ? '{n}在客店门口晒太阳，见你来了，往旁边挪了挪，给你腾出半条板凳。' : { quanzhen: '{n}正在扫台阶，扫一级，退一级。', gaibang: '{n}蹲在墙根下，面前放着一只豁口的碗。', emei: '{n}在崖边练剑，收势的时候，剑尖上停着一片叶子。', mingjiao: '{n}坐在火堆边磨刀，火光把半张脸照得通红。', wangfu: '{n}夹着一本册子从廊下走过，看见你，脚步慢了下来。' }[u.path])),
      mood: { 敌: W('{n}看着你，像看着一个不认得的人。'), 生: W('{n}跟你说话客客气气。'), 熟: W('{n}见了你，话多了起来。'), 信: W('{n}把你当成世上唯一的亲人。') },
      likes: ['jinchuang', 'renshen'], thanks: { jinchuang: W('{n}把药收好：“你自己也留一份。”'), renshen: W('{n}掂了掂那根老参：“这得吃多少个冷饼才换得来。”') },
      chats: W((g, u) => ''),
      topics: [
        { id: 'night', k: '人物', q: '那天夜里', a: W((g, u) => (u.hide === 'me' ? '{n}摸了摸眼角的疤。“疼倒不疼。我就是想，要是洞里能藏下两个人就好了。”' : u.hide === 'gu' ? '“我在神像背后，听得见鞭子响。”{n}说，“我数了，二十三下。”' : '“我只记得雪灌进领子里，你拽着我，一直没撒手。”')) },
        { id: 'list', k: '传闻', tier: '熟', q: '单子上的东西', cond: (g) => !!g.S.list && g.S.list.length < 14, a: W((g, u) => (u.bag === 'gu' ? '{n}把单子从鞋底里抽出来，摊在你面前：“看吧，都在这里。”十四件东西的下落，你一件一件记在了心里。' : '你们把各自记得的凑在一起，又对上了几件。')), fx: (g) => SG.reveal(U().bag === 'gu' ? null : 4) },
        { id: 'who', k: '人物', q: '带走{ta}的那个人', a: byPath({ quanzhen: '“师父前年走了。走之前让我把他的剑埋了，说剑不值钱，别学人供着。”', gaibang: '“老叫化还活着，天天骂我讨饭不使劲。”', emei: '“师太很少说话。有一回我发烧，醒来看见她坐在门槛上，坐了一夜。”', mingjiao: '“他叫石大。守粮道的时候没回来。他那面旗，现在归我扛。”', wangfu: '“他升了官，再没问过我那天庙里的事。可我知道，他一直记着我的鞋印。”' }) },
      ],
      comp: { cond: (g) => { const u = U(); return !u.dark && (u.left || (g.after(133, 1) && g.atLeast('guren', '信'))); }, why: W((g, u) => (u.dark ? '“咱们走的不是一条道了。”' : '“我这边走不开。等哪天我不在这里了，再跟你走。”（等{ta}离开师门，或 133 年以后交情到信）')),
        joinText: W('{n}把包袱往肩上一甩：“走。早就该一起走了。”'), clash: [], leave: (g) => { const u = U(); return u.dark || u.gone || u.jailed ? U().nick + '走了。' : ''; },
        st: { hp: 170, atk: 24, def: 11, agi: 20, moves: [['太祖长拳', 1.1]] } } },
  });
  // 深谈要的是一组话，按他走的路给
  const CH = {
    quanzhen: ['{n}说重阳宫后山有一棵歪脖子松，{ta}难过的时候就去数松针，数到一千就不难过了。', '{n}给你背了一段经。背到一半忘了，两个人笑了半天。'],
    gaibang: ['{n}说讨饭也有讲究：要看人家的灶台，灶台干净的人家，心多半软。', '{n}教你听狗叫。哪种是吓人，哪种是真要咬。'],
    emei: ['{n}说师太让{ta}每天对着云海练一剑，练到云散为止。金顶的云从来没散过。', '{n}说山上的师姐都有心事，只有猴子没有。'],
    mingjiao: ['{n}小声唱了一段：“焚我残躯，熊熊圣火。”唱完说，头一回唱的时候{ta}哭了，不知道为什么。', '{n}说搬了三年石头，手上的茧能挡刀。你试了试，真挡得住小刀。'],
    wangfu: ['{n}说王府的书房里有四千多册书，都是从别人家里来的。{ta}偷偷在每本的末页写上原来的主人。', '{n}说{ta}见过郡主射箭，十箭九中。射偏的那一箭，她自己走过去拔了下来。'],
    left: ['{n}说离开那天走得太急，忘了带走一双鞋。那双鞋很合脚。', '两个人坐在一起，说到那半个冷饼。你说是{ta}掰得大，{ta}说是你。争了一晚上。'],
  };
  QX.PEOPLE.guren.chats = () => { const u = U(); return (CH[u.left ? 'left' : u.path] || CH.left).map(SG.fill); };

  /* ---------- 开篇一夜 ---------- */
  const ORG = {
    farmer: '襄阳城外的地被元人圈了去养马，你跟着逃荒的人一路往北。', fisher: '渔船被官府征了去，你从临安一路走到了中原。', beggar: '大都清街，叫化子都被赶出了城。你走了一个月，鞋早没了底。',
    herb: '你替药铺往北边送药，商队散了，只剩你一个。', orphan: '少林的粥棚过年歇了三天。你想着往前走走，兴许有人家肯给口热的。', woodcutter: '你爹上山没回来。你背着柴刀往东走，不知道要走到哪里。',
  };
  const heldLine = (g) => g.S.list.map((r) => QX.ITEMS[r].name).join('、');
  QX.addEvents([
    { id: 'pro_1', t: '除夕', text: W((g) => '江湖纪年 130 年，除夕，大雪。\n' + (ORG[g.S.origin] || '') + '\n你和{n}挤在一座破庙里避雪。{ta}跟你一般大，是半路上认得的。身上只剩半个冷饼，你掰一半，{ta}掰一半。\n庙门忽然撞开，滚进来一个浑身是血的人，怀里抱着一只蓝布包袱。山下亮起了火把，正往上来。\n“他们要的是这个。”他把包袱推到你们中间，“谁拿着它，谁就得会跑。”'),
      choices: [
        { t: '把包袱抱进自己怀里', fx: (g) => { U().bag = 'me'; g.set('bagMe'); }, res: W('包袱不重，里头像是一叠纸。{n}看了你一眼，把自己那半个饼也塞给了你。'), next: 'pro_2' },
        { t: W('推给{n}：“你腿快。”'), fx: (g) => { U().bag = 'gu'; g.set('bagGu'); like(g, 5); }, res: W('{n}把包袱系在胸口，打了个死结。{ta}的手在抖，嘴上却说：“那你可得跟紧我。”'), next: 'pro_2' },
        { t: '扔进火堆里，谁也别想要', fx: (g) => { U().bag = 'burn'; g.set('bagBurn'); }, res: '火苗猛地蹿高了一截。那人先是一愣，随即笑出了声，笑得直咳血：“好，好。烧了干净。”火舌卷上来之前，你看清了几行字。', next: 'pro_2' },
      ] },
    { id: 'pro_2', t: '神像背后', text: W('那人靠着柱子，不动了。\n火把到了山门。你听得见马喷鼻子的声音，还有鞭子在空中甩出的脆响。\n神像背后有一个窟窿，刚好藏得下一个孩子。只藏得下一个。\n{n}看着你，没说话。'),
      choices: [
        { t: W('把{n}推进去，自己留在外头'), fx: (g) => { U().hide = 'gu'; g.set('hideGu'); g.add('根骨', 2); g.add('品德', 5); g.injure(1); like(g, 25); }, res: W('你挨了二十三鞭，咬死了说只有你一个，来避雪的。领头的嫌晦气，踹翻火堆走了。{n}从窟窿里爬出来的时候，嘴唇咬出了血，一声也没哭。'), next: 'pro_3' },
        { t: '自己钻进去', fx: (g) => { U().hide = 'me'; g.set('hideMe'); g.add('轻功', 2); g.add('品德', -4); like(g, -14); de(-6); }, res: W('你缩在窟窿里，把耳朵捂得死死的，还是听得见。后来没有声音了。你爬出来，{n}坐在雪地里，左眼角豁开一道口子。“他们走了。”{ta}说。'), next: 'pro_3' },
        { t: W('拉起{n}，从后窗跳进雪里'), check: ['轻功', '易'], fx: (g) => { U().hide = 'both'; g.set('hideBoth'); g.add('轻功', 1); like(g, 12); }, res: W('两个人抱成一团从后坡滚下去，滚进一条冻住的水沟，趴在里头一动不动。火把在头顶上来来回回。你们谁也没松手，趴到天亮，耳朵都冻伤了。'),
          fail: { fx: (g) => { U().hide = 'both'; g.set('hideBoth'); g.injure(1); like(g, 12); }, res: W('你崴了脚，是{n}拖着你滚下后坡的。两个人趴在冻住的水沟里，火把在头顶上来来回回。趴到天亮，耳朵都冻伤了，你的脚肿得像个馒头。') }, next: 'pro_3' },
      ] },
    { id: 'pro_3', t: '天亮', text: W((g, u) => '雪停了。山下的人家放了一夜爆竹，这时候只剩零星几响。这是 131 年的头一天。\n官道上过来两拨人。' + SG.PATHS[u.offers[0]].offer + '另' + SG.PATHS[u.offers[1]].offer + '\n年景不好，他们都只肯带走一个。\n你走了一条，另一条就是{n}的。'),
      choices: [
        { t: W((g, u) => SG.PATHS[u.offers[0]].go + (QX.SECTS[u.offers[0]] ? '（' + SG.PATHS[u.offers[0]].name + '）' : '（去大都）')), fx: (g) => SG.part(g, U().offers[0]), res: W('你走出去几步，回头看。{n}站在庙门口，正看着你。然后{ta}转过身，朝{who}走了过去。'), next: 'pro_4' },
        { t: W((g, u) => SG.PATHS[u.offers[1]].go + (QX.SECTS[u.offers[1]] ? '（' + SG.PATHS[u.offers[1]].name + '）' : '（去大都）')), fx: (g) => SG.part(g, U().offers[1]), res: W('你走出去几步，回头看。{n}站在庙门口，正看着你。然后{ta}转过身，朝{who}走了过去。'), next: 'pro_4' },
        { t: W('让{n}先挑，自己谁也不跟'), fx: (g) => { SG.part(g, ''); g.set('wentAlone'); like(g, 8); g.add('品德', 2); }, res: W('{n}攥着你的袖子不肯放。你把{ta}的手指一根一根掰开。{ta}跟着{who}走了，走出很远还在回头。你往另一头走，路上只有你一个人的脚印。'), next: 'pro_4' },
      ] },
    { id: 'pro_4', t: W((g, u) => (u.bag === 'me' ? '包袱里' : u.bag === 'gu' ? '记住的三件' : '火里的几行字')),
      text: W((g, u) => (u.bag === 'me' ? '夜里没人的时候，你解开了包袱。里头是汝阳王府的一张单子：十四件东西，每件底下写着下落。最后一行是朱笔：'
        : u.bag === 'gu' ? '包袱跟着{n}走了。昨夜火光底下你只扫到一眼，是汝阳王府的一张单子，写着十四件东西的下落。你记住了三件：' + heldLine(g) + '。还有最后一行朱笔：'
          : '单子烧了，字还在你眼前。那是汝阳王府要的十四件东西，你记住了五件的下落：' + heldLine(g) + '。还有最后一行朱笔：')
        + '\n“八年之内收齐，除夕一把火烧净，叫天下再没有江湖。”\n你在心里给自己许了一个愿。'),
      choices: [
        { t: '“赶在王府前头找齐，一件一件还给人家。”', fx: (g) => { g.set('vowReturn'); g.add('品德', 3); SG.depart(g); }, res: W((g) => '你把这句话咽进肚子里，谁也没告诉。\n' + SG.TX.land(g)) },
        { t: '“找齐了，就没人再敢拿鞭子抽我。”', fx: (g) => { g.set('vowPower'); g.add('攻击', 2); SG.depart(g); }, res: W((g) => '你攥紧了拳头。拳头还很小。\n' + SG.TX.land(g)) },
        { t: W('“先练好本事，再去把{n}找回来。”'), fx: (g) => { g.set('vowFriend'); g.add('资质', 2); like(g, 6); SG.depart(g); }, res: W((g) => '你摸了摸怀里，那半个饼还在，已经冻得像块石头。\n' + SG.TX.land(g)) },
      ] },
  ]);
  QX.addSagaText({ land: (g) => {
    const w = g.S.way;
    if (w && QX.SECTS[w]) { const s = QX.SECTS[w].intro; return typeof s === 'function' ? s(g) : s; }
    if (w) return '你跟着马队进了大都。管事的给你一身旧号衣，让你睡在马房。墙那边就是番僧练掌的院子，你偷学了几下拳脚，攒了三十两工钱。干满半个月，你翻墙出来了。';
    return '你一个人走到了' + QX.LOCS[g.loc].short + '。那人咽气前教过你一个喘气的法子，你一路照着练。路口卖艺的老汉看你可怜，又教了你一趟太祖长拳。';
  } });

  /* ---------- 第一回：来信 ---------- */
  QX.addEvents([
    { id: 'gu_a1', t: '来信', text: W((g, u) => ({
      quanzhen: '一个小道童送来一封信，字歪歪扭扭，是{n}写的。{ta}说早课要背经，背不出来就去挑水，{ta}已经挑了四十天。信末尾画着半个饼。',
      gaibang: '一个小叫化塞给你一片树皮，上头用炭写着：“我有饭吃了，一天两顿，就是得自己去讨。{n}。”背面画着半个饼。',
      emei: '一个挑盐的替人捎来一封信。{n}说金顶很冷，师姐们都不爱笑，{ta}已经能一剑削断三根香。信末尾画着半个饼。',
      mingjiao: '过路的货郎递给你一张纸条。{n}说山上的人白天搬石头，晚上围着火唱歌，唱的都是穷人的事，{ta}学会了三首。背面画着半个饼。',
      wangfu: '驿卒送来一封信，纸很好。{n}说{ta}如今管着一间书房，每天往架子上搬书，都是从各门各派收来的。炭火很足，就是夜里睡不着。信末尾画着半个饼。',
    }[u.path] + (u.hide === 'gu' ? '{ta}问你背上的伤好了没有。' : u.hide === 'me' ? '{ta}没提那天夜里的事。' : '{ta}说耳朵上的冻疮又发了。'))),
      choices: [
        { t: '回信，好的坏的都写给{ta}', fx: (g) => { act('gu_a1', 0); like(g, 12); }, res: W('你写了三张纸，挨过的打、受过的气都写上了。末尾你画了另外半个饼。') },
        { t: '回信，只写好的', fx: (g) => { act('gu_a1', 1); like(g, 4); g.add('声望', 1); }, res: W('你说你已经打遍这一带没有对手。写完自己看了一遍，把“没有”改成了“少有”。') },
        { t: '不回了，各走各的路', fx: (g) => { act('gu_a1', 2); like(g, -10); de(-4); }, res: W('你把信折好，压在了包袱最底下。后来{ta}又来过一封，再后来就没有了。') },
      ] },

    /* ---------- 第二回：重逢 ---------- */
    { id: 'gu_a2', t: '重逢', text: byPath({
      quanzhen: '{L}路边的茶棚里有个小道士，背影眼熟。{n}长高了半个头。{ta}是下山来催香火租的，一户人家欠了三年，屋里只剩一口锅。{ta}把锅拎在手里，站在人家门口，进也不是，退也不是。',
      gaibang: '你在{L}的集上被人撞了一下，回头一看，钱袋在{n}手里。{ta}也认出了你，脸一下红到了脖子。{ta}说分舵里每月要交份子，交不上的要挨棍。',
      emei: '{L}城外的林子里，{n}提着剑，剑尖抵着一个受伤的明教教众。师父有令，见了魔教的人一个也不放过。那人怀里掉出一只小孩的虎头鞋。{n}的剑尖在抖。',
      mingjiao: '{L}的城墙上一夜之间多了一排揭帖，写着“三日不纳粮，元人自退”。官兵满街抓人。{n}从巷子里冲出来，满手浆糊，一头撞在你身上。',
      wangfu: '{L}来了一队王府的车，车上全是书箱。{n}在押车的人里，穿着新靴子。一个老和尚抱着车辕不撒手，说那是寺里传了两百年的东西。管事的叫{n}去把他拉开。',
    }),
      choices: [
        { t: byPath({ quanzhen: '把锅放回灶上，这笔租你来垫', gaibang: '把钱袋推回去：“拿去交。”', emei: '按住{ta}的手腕：“让他走。”', mingjiao: '把{ta}推进店里，自己往反方向跑', wangfu: '冲{n}摇了摇头' }),
          fx: (g) => { act('gu_a2', 0); like(g, 14); de(9); g.add('品德', 2); if (['quanzhen', 'gaibang'].includes(U().path)) g.add('银两', -Math.min(15, g.money())); g.set('guHelped'); },
          res: byPath({ quanzhen: '{n}把锅放回去，灰都擦干净了。出了门{ta}说：“这笔账我记着。”走了十几步又说，“欠你的，不欠观里的。”', gaibang: '{n}攥着钱袋，半天没动。那天以后，{ta}再没在集上伸过手。', emei: '那人一瘸一拐地跑了。{n}把剑插回鞘里，插了两次才插进去。“回去我就说，追丢了。”', mingjiao: '官兵追着你跑了三条街。你翻墙回来的时候，{n}坐在你床上，把你剩下的半锅粥喝光了。“算我请你。”{ta}说，“记账。”', wangfu: '{n}站着没动。管事的抽了{ta}一鞭。夜里，有人把一只书箱悄悄放回了寺门口，箱子上压着一只新靴子。' }) },
        { t: byPath({ quanzhen: '“规矩就是规矩。”', gaibang: '教{ta}怎么偷才不会被人发觉', emei: '转过身去，不看', mingjiao: '夺过{ta}手里的揭帖，丢进火盆', wangfu: '装作不认得，低头走开' }),
          fx: (g) => { act('gu_a2', 1); like(g, U().path === 'wangfu' || U().path === 'mingjiao' ? -10 : 5); de(-12); g.add('品德', -3); g.set('guHard'); },
          res: byPath({ quanzhen: '你陪{ta}把锅拎回了山。一路上锅盖叮叮当当地响。后来{n}收租，再也不进人家的屋，只在门外等。', gaibang: '{n}学得很快。不出半年，这一带的叫化子都管{ta}叫“三只手”。', emei: '你听见一声闷响。{n}擦剑擦了很久，那只鞋{ta}没有捡。', mingjiao: '“你会死的。”你说。{n}看着火，半天没说话。走的时候{ta}说：“你说话，越来越像他们了。”', wangfu: '{n}看见你了。{ta}低下头，去掰老和尚的手指，一根，一根。' }) },
        { t: byPath({ quanzhen: '“你自己看着办。”', gaibang: '揪着{ta}去见舵主，当面把规矩问清楚', emei: '捡起那只鞋，挂在{ta}的剑尖上', mingjiao: '“字写得不错，就是错了一个。”陪{ta}把剩下的贴完', wangfu: '替{ta}上去，好好把老和尚劝开' }),
          fx: (g) => { act('gu_a2', 2); like(g, 8); de(5); g.add('声望', 3); },
          res: byPath({ quanzhen: '{n}把锅放下，空着手回了山，在三清殿前跪了一夜。{ta}后来跟你说，那一夜其实不算冷。', gaibang: '舵主看了你们半天，把棍子撅了。{n}一路没吭声，走到街口忽然笑了起来，笑得蹲在地上。', emei: '{n}看了那只鞋很久，把剑收了。{ta}回山说，那个人自己死了。师太看了{ta}一眼，没有再问。', mingjiao: '你们贴到天亮，错的那个字一张一张改了过来。最后一张贴在了衙门的照壁上。', wangfu: '老和尚看着你，松了手。“你会遭报应的。”他说。这句话他是对着你说的，{n}替你记了很多年。' }) },
      ] },

    /* ---------- 第三回：单子 ---------- */
    { id: 'gu_a3', t: '单子', text: W((g, u) => (withMe() ? '夜里歇脚，{n}把门闩上了，' : '{n}到{L}来找你，把你拉进一间没人的屋子，')
      + (u.relics.length ? '从怀里掏出一样东西，是{R}。\n“单子上的，我先拿到一件。”{ta}的眼睛很亮。' : '坐下来先喝了三碗水。\n“单子上的东西，我找了两处，都扑了空。”{ta}说。')
      + (u.bag === 'me' ? '“你那张单子，让我再看一眼。”' : u.bag === 'gu' ? '“单子我早背熟了。王府的人也在找，比咱们快。”' : '“当年烧得太快，我记得几件，你也记得几件。凑一凑？”')),
      choices: [
        { t: W((g, u) => (u.bag === 'me' ? '把单子摊开，两个人一起对' : '把两个人知道的全凑到一起')), fx: (g) => { act('gu_a3', 0); like(g, 14); U().eager = 1; g.set('sharedList'); SG.reveal(U().bag === 'burn' ? 6 : null); }, res: W('你们头碰头对了一夜，哪一件在谁手里，哪一件还有多少日子，都用炭写在墙上，天亮前又擦掉了。{n}说：“分头去。谁先拿到都一样。”') },
        { t: W((g, u) => (u.relics.length ? '“{R}先放我这里，我替你收着。”' : '“找到了先交给我，我替你收着。”')), check: ['资质', '中'], fx: (g) => { act('gu_a3', 1); const r = U().relics[0]; if (r) SG.giveRelic(g, r); like(g, r ? -6 : 0); g.set('tookFromHim'); }, res: W('{n}看了你一会儿，点了点头。{ta}没问你为什么。这比问了还让你难受。'),
          fail: { fx: (g) => { act('gu_a3', 1); like(g, -14); de(-4); }, res: W('“替我收着？”{n}把衣襟掩上了，“那年你也是这么替自己收着那个洞的。”{ta}摔门走了。') } },
        { t: '“各找各的。谁先集齐，算谁的。”', fx: (g) => { act('gu_a3', 2); like(g, -5); U().rival = 1; g.add('攻击', 2); g.set('raceHim'); }, res: W('{n}先是一怔，然后笑了，伸出手来跟你击了一掌。“输了的，请赢了的吃一辈子饼。”这一掌打得很重，两个人的手都红了。') },
      ] },

    /* ---------- 第四回：岔口。这是他一生最大的一个决定，他来问你 ---------- */
    { id: 'gu_a4', t: '岔口', text: byPath({
      emei: '六大派的人从西域回来，路上全被抓走了。{n}那天正好留在山下买米。{ta}坐在你对面，剑横在膝上。“剩下的师姐说要报仇，先杀几个落单的明教中人祭剑。”{ta}抬起头，“我去不去？”',
      mingjiao: '光明顶烧了三天。{n}脸上多了一道新伤，{ta}有几个兄弟没能下山。如今六大派的人落了难，教里有人说正好补上一刀，教主说不许。{ta}问你：“我听谁的？”',
      quanzhen: '王府派人上了终南山，要重阳宫递降表，掌教点了头。{n}连夜下山来找你，道袍上全是露水。“他们都说，留得青山在。”{ta}问你，“那我守了这么些年，守的是什么？”',
      gaibang: '{n}面前的一碗面放凉了，一口没动。{ta}说现在这个帮主是假的，真的那个早就死了。陈友谅让{ta}管住嘴，许了{ta}一个舵主。“我只要装作不知道，这辈子就不用再挨饿了。”{ta}问你，“换了你呢？”',
      wangfu: (g) => (g.before(135, 4) ? '{n}被派去万安寺守塔。塔里关着六大派的人，不肯把武功写出来的，一天断一根手指，{ta}管记账。“昨天那个人，伸手之前还跟我道了一声劳驾。”{ta}问你，“我该怎么办？”' : '万安寺的塔烧了，账册还在{n}手里：谁断过几根手指，都是{ta}一笔一笔记的。管事的叫{ta}照着账册，再把那些人找回来。{ta}问你：“我该怎么办？”'),
    }),
      choices: [
        { t: '“走吧，离开那里。”', fx: (g) => { act('gu_a4', 0); const u = U(); u.left = 1; de(10); like(g, 10); g.set('guLeft'); SG.sync(); },
          res: byPath({ emei: '{n}把剑收回鞘里。{ta}没有回金顶，也没有去杀人。“我先去看看，那些人关在哪里。”', mingjiao: '{n}把烧黑的腰牌埋在了路边。{ta}说等天下太平了，再回来挖。', quanzhen: '{n}脱下道袍叠好，朝终南山磕了三个头。起来的时候，{ta}只带走了那把剑。', gaibang: '{n}把麻袋从背上一只一只解下来，数了数，放在你桌上。“四只。够厚道了。”', wangfu: '{n}把号衣脱在了井边。第二天，王府里少了一个管账的，也少了一本册子。' }) },
        { t: '“留下来。里头总得有个你这样的人。”', fx: (g) => { act('gu_a4', 1); const u = U(); u.high = 1; like(g, 6); if (u.de < 48) { u.dark = 1; g.set('guDark'); } else g.set('guStay'); },
          res: W((g, u) => (u.dark ? '{n}点了点头，站起来走了。你总觉得{ta}没听懂你的意思。后来再听人提起{ta}，都是压低了嗓子说的。' : { emei: '{n}回了金顶。后来江湖上传，峨嵋守山的是个年轻人，拦在山门口，一个落单的人也没让师姐们杀。', mingjiao: '{n}回去了。那年冬天，{ta}那一旗守着教主的令，给六大派的伤兵送过药。', quanzhen: '{n}回了山。递降表那天，{ta}在三清殿扫了一整天的地。后来藏经楼的钥匙，交到了{ta}手里。', gaibang: '{n}回去做了舵主。该发的粮{ta}一粒没少发，该说的话，{ta}在等一个能说的日子。', wangfu: '{n}回去了。账册上有几个人，{ta}写了“已死”。夜里从后门抬出去，天亮前又都活了。' }[u.path])) },
        { t: '“这个我替你想不了。”', fx: (g) => { act('gu_a4', 2); const u = U(); if (u.de >= 58) { u.left = 1; g.set('guLeft'); SG.sync(); } else if (u.de < 44) { u.dark = 1; g.set('guDark'); } else { u.high = 1; g.set('guStay'); } },
          res: W((g, u) => '{n}盯着灯看了很久。' + (u.left ? '“其实我来的路上就想好了。”{ta}笑了笑，“我就是想听你说一句。”第二天{ta}离开了那里。' : u.dark ? '“是啊，你什么时候替我想过。”{ta}把面推开，走了。后来再听人提起{ta}，都是压低了嗓子说的。' : '“那我先回去。”{ta}说，“想好了再来找你。”{ta}一直没有来，听说后来在里头说话有了分量。')) },
      ] },

    /* ---------- 第五回：敲门 ---------- */
    { id: 'gu_a5', t: '敲门', text: W((g, u) => (u.dark ? '半夜，{n}带着人敲开了你的门。{ta}穿得很体面，左手一直按在兵器上。\n“单子上的东西，我奉命来收。”{ta}说，“看在那半个饼的份上，我自己来，没让别人来。”'
      : (withMe() ? '半夜，{n}从外头踉跄着回来，' : '半夜有人敲门。{n}靠在门框上，') + '一只手按着肋下，血从指缝里往外流。\n“单子的事漏了。他们说，就剩我一个活口。”远处有火把，正往这边来。\n{ta}看着你，跟那年在破庙里看着你一样。')),
      choices: [
        { t: W((g, u) => (u.dark ? '“那就先问过我的拳头。”' : '“进来。”吹了灯，抄起兵器守在门后')), cond: () => !U().dark, fight: { foes: ['wfwushi', 'wfwushi', 'wfwushi'], solo: true, easy: false, noFlee: true,
          win: { fx: (g) => { act('gu_a5', 0); like(g, 30); g.add('声望', 5); g.set('hidHim'); }, res: W('最后一支火把灭在了门槛外头。你回到屋里，{n}已经把自己的伤口缝好了，缝得歪歪扭扭。“洞里到底还是藏得下两个人。”{ta}说。') },
          lose: { fx: (g) => { act('gu_a5', 0); U().dead = 1; g.set('guDiedForMe'); U().relics.slice().forEach((r) => SG.giveRelic(g, r)); }, res: W('你倒下去的时候，看见{n}从屋里走了出来，挡在你前面。{ta}站得很直。\n天亮以后，你把{ta}埋在了朝着破庙的那面坡上。{ta}身上的东西，都留给了你。') } } },
        { t: W('把{ta}塞进地窖，自己提着灯笼往反方向跑'), cond: () => !U().dark, check: ['轻功', '难'], fx: (g) => { act('gu_a5', 1); like(g, 30); g.set('ledAway'); g.add('声望', 3); }, res: W('你提着灯笼跑了二十里，把他们全引进了一片烂泥地。天亮回来，地窖里的{n}一夜没合眼。“我数了。”{ta}说，“一共四百九十七下心跳我没听见你的脚步声。”'),
          fail: { fx: (g) => { act('gu_a5', 1); like(g, 30); g.injure(2); g.hurt(60); g.set('ledAway'); }, res: W('你跑出十里就中了箭，滚进河里，抱着一截木头漂了半夜。三天后你爬回来，{n}还在地窖里，一步也没敢动，怀里抱着你的外衣。') } },
        { t: '隔着门说：“你走吧。”', cond: () => !U().dark, fx: (g) => { act('gu_a5', 2); U().gone = 1; g.set('shutDoor'); g.add('品德', -5); g.dismiss('guren', SG.fill('{n}走了。')); }, res: W('门外静了一会儿。{ta}说：“好。”\n天亮你开门，门槛上有一滩血，还有半个冷饼。脚印往北去了。') },
        { t: W('去巷口告诉那些人，{ta}在这里'), cond: (g) => !U().dark && g.st('品德') < 40, fx: (g) => { act('gu_a5', 3); U().jailed = 1; g.set('soldHim'); g.add('银两', 300); g.add('品德', -15); like(g, -90); g.dismiss('guren', SG.fill('{n}被带走了。')); }, res: W('他们给了你三百两。{n}被架着从你面前过去，一眼也没有看你。') },
        { t: '“那就先问过我。”', cond: () => !!U().dark, fight: { foes: ['guren'], solo: true, easy: false,
          win: { fx: (g) => { act('gu_a5', 4); U().relics.slice().forEach((r) => SG.giveRelic(g, r)); like(g, 6); g.add('声望', 6); }, res: W('{n}的兵器脱了手。你没有往下刺。{ta}坐在地上喘了半天，把怀里的东西掏出来扔给你：“下回我不会一个人来了。”') },
          lose: { fx: (g) => { act('gu_a5', 4); const l = g.S.relics.slice(-1)[0]; if (l) { g.loseRelic(l, 'guren'); U().relics.push(l); } }, res: W('你躺在地上，{n}蹲下来，从你包袱里挑走了一样。“我只拿一件。”{ta}说，“当年的饼，也是一人一半。”') } } },
        { t: '“你还记得那半个冷饼吗？”', cond: () => !!U().dark, check: ['资质', '难', 10], fx: (g) => { act('gu_a5', 5); const u = U(); u.dark = 0; u.left = 1; like(g, 45); de(20); g.set('turnedHim'); g.unset('guDark'); SG.sync(); }, res: W('{n}的手在兵器上停了很久。{ta}回头对手下的人说：“屋里没人，走。”\n过了三天，{ta}一个人回来了，身上没有那身体面的衣裳。'),
          fail: { fx: (g) => { act('gu_a5', 5); like(g, -6); g.hurt(40); }, res: W('“记得。”{n}说，“你那半个，比我的大。”{ta}砸了你一屋子的东西，什么也没搜着，走了。') } },
        { t: '交出一件，了断这笔账', cond: (g) => !!U().dark && g.S.relics.length > 0, fx: (g) => { act('gu_a5', 6); const l = g.S.relics.slice(-1)[0]; g.loseRelic(l, 'guren'); U().relics.push(l); like(g, 12); g.set('gaveOne'); }, res: W('{n}接过去，掂了掂。“我以为你会跟我打。”{ta}在门口站了一会儿，“下回见面，可能就不好说话了。”') },
      ] },
  ]);

  /* ---------- 平时找他 ---------- */
  const hasR = () => U().relics && U().relics.length > 0;
  QX.addEvents([
    { id: 'gu_ask', who: 'guren', act: W('跟{ta}要{R}'), cond: hasR, minAff: '信', once: false, t: W('{R}'),
      text: W('{n}把{R}拿出来，放在你们中间。“我拿它也没什么用。就是想着，手里有一样你要的东西，你总会来找我。”'),
      choices: [
        { t: '收下', fx: (g) => { SG.giveRelic(g, U().relics[0]); g.set('hisGift'); }, res: W('{n}看你包好，忽然说：“往后没东西了，也得来。”') },
        { t: '你留着。我来，也不为这个', fx: (g) => { like(g, 10); g.add('品德', 3); }, res: W('{n}低头把它包起来，包了很久。') },
      ] },
    { id: 'gu_swap', who: 'guren', act: W('拿银子跟{ta}换{R}'), cond: hasR, minAff: '熟', once: false, t: W('{R}'),
      text: W('“换？”{n}伸出两根手指，“二百两。我那边也有一屋子人等着吃饭。”'),
      choices: [
        { t: '给', cost: { 银两: 200 }, fx: (g) => { SG.giveRelic(g, U().relics[0]); de(3); }, res: W('银子{n}当天就花出去了，换成了十几车粮。{ta}冲你摆摆手，灰头土脸的，挺高兴。') },
        { t: '太贵了', res: W('“嫌贵就凭本事来拿。”{n}笑着说。') },
      ] },
    { id: 'gu_duel', who: 'guren', act: W((g, u) => (u.relics && u.relics.length ? '跟{ta}比一场，赢了{R}归你' : '跟{ta}比一场')), cond: (g) => { const d = g.S.guDuel; return g.day > 300 && (!d || g.day - d >= 60); }, once: false, t: '比武',
      text: W('{n}把外衣脱了扔在一边。“点到为止。”{ta}说，“你可别让着我。”'),
      choices: [
        { t: '来', fight: { foes: ['guren'], solo: true, easy: false,
          win: { fx: (g) => { g.S.guDuel = g.day; const r = U().relics[0]; if (r) SG.giveRelic(g, r); like(g, 3); g.add('声望', 3); g.set('beatHim'); }, res: W('你的拳头停在{n}鼻尖前一寸。{ta}眨了眨眼：“服了。”') },
          lose: { fx: (g) => { g.S.guDuel = g.day; like(g, 6); }, res: W('你躺在地上看天。{n}的脸探过来，挡住了太阳：“还来不来？”') } } },
        { t: '算了，改天', res: W('{n}又把外衣披上了：“你怕了。”') },
      ] },
  ]);

  /* ---------- 最后一夜 ---------- */
  const st0 = () => SG.bond();
  const here = () => ['friend', 'close'].includes(st0());
  const alone = () => ['dead', 'gone'].includes(st0());
  const foe = () => st0() === 'foe';
  const vow = (g) => (g.f('vowReturn') ? '你想起自己许过的愿：找齐了，一件一件还给人家。' : g.f('vowPower') ? '你想起自己许过的愿：再没人敢拿鞭子抽你。如今确实没有人敢了。' : g.f('vowFriend') ? '你想起自己许过的愿：把{n}找回来。' : '');
  const count = (g) => g.relics();
  QX.addEvents([
    { id: 'fin_1', t: '除夕', text: W((g, u) => '{y} 年，除夕，大雪。\n破庙还在，神像少了一条胳膊。你生了一堆火。单子上的十四件东西，' + (count(g) >= 14 ? '一件不少，全摆在火边。' : count(g) ? '你找到了 ' + count(g) + ' 件，都摆在火边。' : '你一件也没有。') + vow(g) + '\n'
      + { close: '庙门响了一声。{n}抖着身上的雪走进来，从怀里掏出半个冷饼，掰成两半。“你的大。”{ta}说。', friend: '{n}比你先到，坐在当年坐过的地方。“我以为你不来了。”', foe: '门外有脚步声，很多人的。{n}站在最前面，举着火把。{ta}脸上的神情你认得：当年追上山来的那些人，就是这样看着庙门的。',
        dead: '你在{n}当年坐过的地方，放了半个冷饼。火一跳一跳，墙上的影子像是有两个。', gone: '你等到半夜，没有人来。开门看时，门槛上不知什么时候多了一只蓝布包袱，打着死结，是{n}的系法。' }[st0()]),
      choices: [
        { t: W((g, u) => (u.hide === 'me' ? '“那年的窟窿，应该让你进去的。”' : u.hide === 'gu' ? '“那二十三鞭，早就不疼了。”' : '“那年在水沟里，我其实怕得要命。”')), cond: here, fx: (g) => { like(g, 20); g.set('saidIt'); }, res: W((g, u) => (u.hide === 'me' ? '{n}往火里添了一根柴。过了很久{ta}说：“我等你这句话，等得都快忘了。”' : u.hide === 'gu' ? '“我疼。”{n}说，“每年除夕都疼一回。”' : '“我知道。”{n}说，“你的牙一直在响，我都听见了。”')), next: 'fin_2' },
        { t: W('问{ta}：“这些年，值吗？”'), cond: here, fx: (g) => like(g, 6), res: W((g, u) => (u.left ? '{n}想了想：“离开的那天，值。”' : u.high ? '{n}看着火：“有几个人因为我在那里，活下来了。值。”' : '“不知道。”{n}说，“饼倒是一直没少吃。”')), next: 'fin_2' },
        { t: '什么也不说，把火拨旺一点', cond: here, res: W('火星子往上飞。{n}伸出手来烤，你也伸出手去。四只手上全是疤和茧。'), next: 'fin_2' },
        { t: W('跟{ta}说说话，当{ta}还在'), cond: alone, fx: (g) => { g.set('talkedToFire'); U().relics.slice().forEach((r) => SG.giveRelic(g, r)); }, res: W((g, u) => (u.dead ? '你从那年的雪说起，说到嗓子哑了。饼搁在那儿，没有人动。' : '包袱里是{n}这些年找到的东西，还有一张字条，就四个字：“我不怪你。”你跟火说了半夜的话。')), next: 'fin_2' },
        { t: W('推门出去，迎着火把站住'), cond: foe, res: W('雪很大，你们隔着十来步，谁也看不清谁的脸。“东西放下。”{n}说，“你可以走。”'), next: 'fin_foe' },
      ] },
    { id: 'fin_2', t: '火把', text: W((g, u) => '山下亮起了火把。\n王府早就散了，剩下的这一队人，还记着单子上那行朱笔：除夕，一把火烧净。\n' + (here() ? '{n}看了看神像背后。那个窟窿还在，还是只藏得下一个人。' : '你看了看神像背后。那个窟窿还在。你早就钻不进去了。')),
      choices: [
        { t: W('“一起冲出去。”'), cond: here, fight: { foes: ['fanseng', 'wfwushi', 'wfwushi'], with: () => ['guren'], easy: false, noFlee: true,
          win: { fx: (g) => { like(g, 10); g.set('finTogether'); g.add('声望', 10); }, res: W('你们背靠着背，从庙门打到山门。最后一支火把插在雪里，嗤的一声灭了。{n}喘着气笑：“早知道这么好打，那年就该冲出去。”'), next: 'fin_3' },
          lose: { fx: (g) => { like(g, 10); g.set('finRolled'); }, res: W('你们抱成一团从后坡滚了下去，滚进当年那条水沟。火把在头顶上来来回回。两个人趴在沟里，忽然都笑了。天快亮的时候，那些人走了。'), next: 'fin_3' } } },
        { t: W((g, u) => (u.hide === 'me' ? '“这回换你藏。”把{n}推到神像背后' : '“老规矩，你藏好。”把{n}推到神像背后')), cond: here, fight: { foes: ['fanseng', 'wfwushi'], solo: true, easy: false, noFlee: true,
          win: { fx: (g) => { like(g, 25); g.set('finGuarded'); g.add('声望', 12); }, res: W('你一个人站在庙门口，把他们一个一个打了回去。回头看，{n}根本没藏，提着兵器站在你身后两步远的地方，站了一夜。'), next: 'fin_3' },
          lose: { fx: (g) => { U().dead = 1; g.set('guDiedForMe'); }, res: W('你倒在门槛上。神像背后有人冲了出来。\n那队人最后还是退了。{n}靠着你坐下，说有点困，让你天亮了叫{ta}。\n天亮了，你叫了很多声。'), next: 'fin_3' } } },
        { t: '踢散火堆，躲进黑里', check: ['轻功', '难'], fx: (g) => { g.set('finHid'); }, res: W((g) => '庙里一下子黑了。那些人举着火把转了一圈，只看见一尊断了胳膊的神像。' + (here() ? '领头的走了以后，你听见{n}在房梁上憋着笑。' : '你趴在房梁上，跟神像一样一动不动。')), fail: { fx: (g) => { g.set('finHid'); g.hurt(60); }, res: W('一支箭擦着你的肩膀钉进了梁柱。你咬着牙没出声。血一滴一滴落在神像头上，那些人始终没有抬头。') }, next: 'fin_3' },
        { t: '一个人守住庙门', cond: alone, fight: { foes: ['fanseng', 'wfwushi'], solo: true, easy: false, noFlee: true, win: { fx: (g) => { g.set('finGuarded'); g.add('声望', 12); }, res: W('你从庙门打到山门，又从山门走回来。火还没灭，那半个冷饼上落了一层薄灰。'), next: 'fin_3' },
          lose: { mode: 'death', res: W('你倒在门槛上，脸朝着庙里。火光里好像有个孩子从神像背后爬出来，朝你伸出了手。') } } },
      ] },
    { id: 'fin_foe', t: '故人', text: W((g, u) => (u.jailed ? '“你把我卖了三百两。”{n}说，“我后来知道了价钱，还觉得挺贵。”' : '“这些年我一直想，要是那天早上我走了你那条路，会是什么样。”{n}把火把插在雪里，“现在不想了。”') + '\n{ta}身后的人往前走了一步，被{ta}抬手拦住了。'),
      choices: [
        { t: '“今晚只能有一个人下山。”', fight: { foes: [{ id: 'guren', k: 1.25 }], solo: true, easy: false, noFlee: true,
          win: { fx: (g) => { const u = U(); u.dead = 1; u.byMe = 1; u.relics.slice().forEach((r) => SG.giveRelic(g, r)); g.set('killedHim'); }, res: W('{n}倒下的时候，雪一下子就把{ta}的脚印盖住了。{ta}带来的人散了。你在{ta}怀里找到了那些东西，还有半个冷饼。'), next: 'fin_3' },
          lose: { mode: 'death', res: W('你倒在雪地里。{n}蹲下来，把你的眼睛合上，又把半个冷饼放在你手里。这一局，是{ta}先集齐了。') } } },
        { t: W('把半个冷饼掰开，递一半过去'), check: ['资质', '难'], fx: (g) => { const u = U(); u.dark = 0; u.jailed = 0; g.S.aff.guren = 0; like(g, 45); g.set('breadPeace'); u.relics.slice().forEach((r) => SG.giveRelic(g, r)); }, res: W('{n}看着那半个饼，看了很久。雪落在上头，{ta}伸手拂掉了。\n“都回去。”{ta}对身后的人说。火把一支一支下了山。{ta}咬了一口，说：“还是这么硬。”'), next: 'fin_3',
          fail: { res: W('{n}接过去，咬了一口，嚼了很久，咽下去。“吃完了。”{ta}拔出兵器，“来吧。”'), next: 'fin_foe2' } },
        { t: '把东西留下，一个人走下山', fx: (g) => { const u = U(); g.S.relics.slice().forEach((r) => { g.loseRelic(r, 'guren'); u.relics.push(r); }); g.set('gaveAll'); SG.end(g, 'kong', 'foe'); }, res: '' },
      ] },
    { id: 'fin_foe2', t: '故人', text: W('雪越下越大。{n}先出的手。'),
      choices: [
        { t: '拔刀', fight: { foes: ['guren'], solo: true, easy: false, noFlee: true,
          win: { fx: (g) => { const u = U(); u.dead = 1; u.byMe = 1; u.relics.slice().forEach((r) => SG.giveRelic(g, r)); g.set('killedHim'); }, res: W('最后那一下，你收了七分力，还是没收住。{n}靠在庙门上，慢慢坐了下去，嘴角还沾着饼渣。'), next: 'fin_3' },
          lose: { mode: 'death', res: W('你倒在雪地里。{n}蹲下来，把你的眼睛合上，又把半个冷饼放在你手里。这一局，是{ta}先集齐了。') } } },
        { t: '不还手', fx: (g) => { const u = U(); g.hurt(200); u.dark = 0; u.jailed = 0; g.S.aff.guren = 0; like(g, 20); g.set('noFightBack'); }, res: W('你挨了三下，一步没退。第四下{n}没有打下来。{ta}把兵器往雪里一插，转过身去，肩膀抖得厉害。'), next: 'fin_3' },
      ] },
    { id: 'fin_3', t: '天亮', text: W((g, u) => '天快亮了，雪停了。\n' + (count(g) ? count(g) + ' 件东西在火边排成一排' + (u.relics.length && here() ? '，{n}也把{ta}找到的放了上来' : '') + '。' + (count(g) >= 14 ? '十四件，齐了。{yrs}年前那行朱笔要烧的，就是这些。' : '王府没有收齐，你也没有。') + '\n火还旺着。' : '你手里什么也没有。火快灭了。{yrs}年，你走遍了天下，两手空空地回到了这里。')),
      fx: (g) => { const u = U(); if (here() && u.relics.length) u.relics.slice().forEach((r) => { u.lent = (u.lent || 0) + 1; SG.giveRelic(g, r); }); },
      choices: [
        { t: '一件一件，还给原来的主人', cond: (g) => count(g) > 0 && g.st('品德') >= 50, fx: (g) => fin(g, 'huan') },
        { t: '投进火里。王府没烧成的，你来烧', cond: (g) => count(g) > 0, fx: (g) => fin(g, 'shao') },
        { t: W('都交给{n}'), cond: (g) => count(g) > 0 && here(), fx: (g) => fin(g, 'quan') },
        { t: '全带走。从今往后，江湖听你的', cond: (g) => count(g) > 0, fx: (g) => fin(g, 'dai') },
        { t: '送过淮河，交给起兵的人', cond: (g) => count(g) > 0 && jun(g), fx: (g) => fin(g, 'jun') },
        { t: '埋在神像底下，谁也别再找', cond: (g) => count(g) > 0 && !jun(g), fx: (g) => fin(g, 'mai') },
        { t: '踩灭了火，回家', cond: (g) => count(g) === 0, fx: (g) => fin(g, 'kong') },
        { t: '在庙里住下来，把神像的胳膊补好', cond: (g) => count(g) === 0, fx: (g) => fin(g, 'miao') },
      ].map((c) => Object.assign({ res: W((g) => (g.S.over ? '' : SG.TX.fin[g.S.finKey].res)) }, c)) },
    { id: 'fin_4', t: '路口', text: W((g) => '下山的路口，往东往西各有一条。\n' + SG.TX.fin[g.S.finKey].at + '\n{n}停下来，看着你。跟{yrs}年前那个早上一样。'),
      choices: [
        { t: '“这回，一起走。”', fx: (g) => SG.end(g, g.S.finKey, g.atLeast('guren', '熟') ? 'same' : 'almost'), res: '' },
        { t: '“每年除夕，还在这里。”', fx: (g) => SG.end(g, g.S.finKey, 'again'), res: '' },
        { t: '各挑一条，谁也不回头', fx: (g) => SG.end(g, g.S.finKey, 'apart'), res: '' },
      ] },
  ]);
  const jun = (g) => g.f('joinedZhu') || g.f('helpedMing') || g.sect === 'mingjiao';
  // 选好了那些东西的去处：他还在，就到路口分手；不在，就此了结
  function fin(g, key) {
    g.S.finKey = key;
    if (here()) g.S.queue.unshift('fin_4'); // 结果先看完，再到路口
    else SG.end(g, key, U().byMe ? 'byme' : '');
  }
  // 有的回合按他的光景分成两套选项，写在一起才看得清楚；同时看得见的不超过 5 个（试玩会查）
  ['gu_a5', 'fin_1', 'fin_3'].forEach((id) => { QX.EVENTS[id].many = true; });
  // 没包 W 的文字里有 {n} 之类的，统一补上
  const wrap = (o) => { for (const k of ['t', 'text', 'res', 'act']) if (typeof o[k] === 'string' && o[k].includes('{')) o[k] = W(o[k]); for (const k of ['fail', 'great', 'fight', 'win', 'lose']) if (o[k] && typeof o[k] === 'object') wrap(o[k]); (o.choices || []).forEach(wrap); };
  Object.keys(QX.EVENTS).filter((id) => /^(pro|gu|fin)_/.test(id)).forEach((id) => wrap(QX.EVENTS[id]));
  QX.PEOPLE.guren.topics.forEach((T) => ['q', 'a'].forEach((k) => { if (typeof T[k] === 'string') T[k] = W(T[k]); }));
})();
