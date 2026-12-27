/* 群侠 · 回目、名号、名单上的下落、最后的结局
 * QX.addHui({ '事件id:第几个选项': 七字回目 | [成了, 没成, 分量] })：分量默认 2，信物和生死 3，小事 1。文字可以是函数，可以用 {n} 等填字。
 *   只给真正改变这一局的选择写，不给日常小事写。两句拼成一回。
 * QX.addEpithets([{ w 罕见程度, t 前半截, if: (g, u, S) => 真假 }])：取 w 最大的一条，后面接 SG.TX.core（你算个什么人）。
 *   w 按试玩统计的罕见程度排（playtest 会打印名号分布），改了条件要重排。
 * QX.addRelicHints({ 信物: (g) => ({ t, loc, now 此刻去有没有用, hard 折算成多少天的难度 }) })。 */
(function () {
  'use strict';
  const QX = window.QX, SG = QX.saga;

  /* ---------- 回目 ---------- */
  QX.addHui({
    'pro_1:0': ['雪夜孤童怀秘卷', '', 3], 'pro_1:1': ['蓝布包袱托小友', '', 3], 'pro_1:2': ['一炬焚书惊破庙', '', 3],
    'pro_2:0': ['二十三鞭护故人', '', 3], 'pro_2:1': ['神像背后听鞭声', '', 3], 'pro_2:2': ['后坡同滚一身雪', '后坡同滚一身雪', 3],
    'pro_3:0': ['分路朝阳各自行', '', 3], 'pro_3:1': ['分路朝阳各自行', '', 3], 'pro_3:2': ['独向空山踏雪行', '', 3],
    'gu_a1:0': '三张信纸半个饼', 'gu_a1:1': ['逞强只报太平书', '', 1], 'gu_a1:2': '来书压在包袱底',
    'gu_a2:0': '茫茫人海认旧容', 'gu_a2:1': '冷眼看他学狠心', 'gu_a2:2': '一席闲话解危局',
    'gu_a3:0': '灯下同参十四件', 'gu_a3:1': ['半骗半哄收故物', '疑心一起旧情凉'], 'gu_a3:2': '击掌为盟赌一生',
    'gu_a4:0': ['一语劝君离旧门', '', 3], 'gu_a4:1': ['留君虎穴守孤灯', '', 3], 'gu_a4:2': ['问我我亦不能言', '', 3],
    'gu_a5:0': ['吹灯守户退追兵', '血雨门前失故人', 3], 'gu_a5:1': ['孤灯引敌二十里', '中箭漂河半夜寒', 3], 'gu_a5:2': ['隔门一语断平生', '', 3], 'gu_a5:3': ['三百两银卖故人', '', 3],
    'gu_a5:4': ['故人刀下各留情', '夜半失却囊中物', 3], 'gu_a5:5': ['半个冷饼唤魂归', '旧饼难温铁石心', 3], 'gu_a5:6': '割爱一件还旧账',
    'gu_ask:0': '推心相赠不论价', 'gu_ask:1': '不取分毫只访君', 'gu_swap:0': ['二百白银换秘卷', '', 1], 'gu_duel:0': ['老拳停在鼻尖前', '', 1],

    'sl_cangjing:0': ['夜探少林盗贝叶', '藏经阁下陷重围', 3], 'sl_cangjing:1': ['一纵飞檐取易筋', '藏经阁下陷重围', 3], 'sl_cangjing_caught:0': ['打出山门带血归', '', 3], 'sl_cangjing_caught:1': '阶前跪受佛门规',
    'sl_yuanzhen_hand:0': ['一指认出混元手', ''], 'sl_kongwen_thanks:0': ['方丈亲赠易筋经', '', 3], 'sl_kongwen_thanks:1': '有功不受转身行',
    'sl_tushi:0': ['屠狮会上指元凶', '', 3], 'sl_tushi:1': ['英雄会里做闲人', '', 1], 'sl_tushi_gb:0': ['当众拆穿假帮主', ''], 'sl_tushi_hongshi:0': ['受命执掌打狗棒', '', 3],
    'sl_tushi_dao:0': ['台上力夺屠龙刀', '九阴爪下败当场', 3], 'sl_tushi_dao:1': '宝刀在前不伸手', 'sl_tushi_end:0': '地牢门外别狮王',
    'wd_yu_heiyu:0': ['黑玉膏起沉疴客', '', 3], 'wd_zsf_gift:0': ['双手敬承太极经', '', 3], 'wd_zsf_gift:1': '真武殿前学圆转',
    'wd_siege:0': ['真武殿前拒铁骑', '真武殿前洒血归'], 'wd_siege:1': '趁乱潜行入后殿', 'wd_siege:2': ['山门石后看风云', '', 1], 'wd_siege_steal:0': ['乱中怀走太极经', '', 3], 'wd_siege_steal:1': '欲取还休放经书',
    'wd_siege_taiji:0': ['旁观一战悟圆拳', ''], 'hd_grave:0': '荒坟除草一炷香', 'hd_grave:1': ['开棺盗取医仙书', '', 3], 'hd_grave:2': ['月下开棺盗医经', '夜半挖坟遭刀背', 3], 'hd_hut:0': ['药柜藏言得医经', '', 3],
    'hd_zm_heiyu:0': ['一诺千里送灵膏', '', 3], 'hd_zm_heiyu:1': ['重金换得断续膏', '', 3],
    'em_join:0': '金顶焚香拜师门', 'em_join:1': ['金顶立誓不受欺', ''], 'em_rank3:0': '领师严命学杀心', 'em_rank3:1': '敢向师尊问是非', 'em_expel:1': ['下山不做峨嵋客', '', 3],
    'em_zhou_young:0': '溪边劝慰芷若心', 'em_zhou_sword:0': ['一夜旧事换双宝', '', 3], 'em_zhou_sword:1': ['峨嵋绝顶夺倚天', '', 3], 'em_miejue_after:1': '师太灯前吐秘辛',
    'dl_temple:0': ['拳打恶霸护天龙', ''], 'dl_temple:1': '倾囊赎得寺前田', 'dl_yiyang_gift:0': ['立誓救人受指谱', '', 3], 'dl_yiyang_gift:1': ['古寺亲传一阳指', '', 3], 'dl_steal:0': ['天龙寺里做经贼', '', 3],
    'la_haitu:0': '五十纹银买海图', 'la_haitu:1': '一月风涛换海图', 'la_zhoudian_bet:0': ['一坛烈酒交周颠', '', 1], 'la_zhoudian_bet:1': ['骂遍杨逍交周颠', '', 1], 'la_tianying:0': ['天鹰旗下杀一阵', '', 1], 'la_bosi_port:0': ['码头夜夺圣火令', '', 3],
    'ls_yinli:0': '孤岛赠药识殷离', 'ls_yinli:1': '海边无语伴殷离', 'ls_jinhua:1': ['月下一声紫衫龙', ''], 'ls_yijing:0': ['旧名唤得医书还', '', 3], 'ls_yijing:1': ['雪莲换取医仙书', '', 3], 'ls_yijing:2': ['金花雨里夺医经', '', 3],
    'ls_bosi:0': ['三使阵前留小昭', '三使阵前力不支', 3], 'ls_bosi:1': ['忍看孤帆载昭去', '', 3], 'ls_bosi:2': '袖手看人别故国', 'ls_night:0': ['月黑岛寒夺双宝', '月黑岛寒失双宝', 3], 'ls_night:1': '暗室亲眼见阴谋', 'ls_night:2': ['一觉睡过惊天变', '', 1],
    'bh_meet:0': '冰海孤舟访狮王', 'bh_meet:1': '一尾烤鱼交狮王', 'bh_meet:2': ['冰火岛上夺屠龙', '', 3], 'bh_blade:0': ['一语道破杀父仇', '', 3], 'ls_xiexun_meet:0': '灵蛇岛上谒狮王',
    'gm_join:0': '圣火坛前拜旗门', 'mj_rank3:0': ['死守粮道不退步', ''], 'gm_xiaozhao:0': '替她守口数石砖', 'gm_xiaozhao:1': '一言误了数砖人', 'gm_midao:0': ['秘道深处得挪移', '', 3], 'gm_midao:1': '羊皮留与泪中人', 'gm_midao:2': '先葬前人再取经', 'gm_midao2:0': ['石室掘出乾坤法', '', 3],
    'gm_sneak:0': ['撬开圣火盗心法', '圣火殿前露行藏', 3], 'gm_xuelian:0': ['雪线攀崖采雪莲', '', 1], 'gm_valley:0': ['白猿谷里得九阳', '', 3], 'gm_wuji:1': '九阳埋谷不相求', 'gm_wuji_qk:0': ['一诺借得乾坤法', '', 3],
    'gmd_battle:0': ['光明顶上护圣火', '光明顶上血染衣', 3], 'gmd_battle:1': ['随众攻山光明顶', '随众攻山败阵回'], 'gmd_battle:2': ['乱石堆中看群雄', '', 1], 'gmd_zhuang:0': ['倚天剑下救庄铮', '挺身未救锐金旗', 3], 'gmd_zhuang:1': ['眼看忠良丧剑光', '', 1],
    'dd_wangfu:0': '低头走进汝阳门', 'dd_wangfu:1': '王府门前拂袖行', 'dd_task:0': ['截杀信使献王府', ''], 'dd_task:1': '暗放信使报平安', 'dd_fanyao:0': ['一句圣火认范遥', ''], 'dd_fanyao:1': '密告哑仆换前程',
    'dd_heiyu_fan:0': ['引开阿三盗玉膏', '', 3], 'dd_heiyu_fan:1': ['灌倒阿三盗玉膏', '', 3], 'dd_heiyu_asan:0': ['三百纹银买玉膏', '', 3], 'dd_heiyu_asan:1': ['拳败金刚夺玉膏', '', 3],
    'dd_sword_night:0': ['夜入王府盗倚天', '王府失手遇玄冥', 3], 'dd_sword_night:1': ['马厩潜踪盗倚天', '王府失手遇玄冥', 3], 'dd_xuanming:0': ['独斗玄冥夺剑归', '', 3],
    'dd_wanan:0': ['火烧万安救群雄', '塔下受挫火连天', 3], 'dd_wanan:1': ['为虎守塔万安寺', ''], 'dd_wanan:2': ['隔街望断塔中灯', '', 1], 'dd_wanan_top:0': ['塔顶接住灭绝身', '塔高未及一步遥', 3], 'dd_wanan_top:1': ['直上浮屠救老尼', '塔高未及一步遥', 3], 'dd_wanan_top:2': '眼看师太坠浮屠',
    'dd_zhaomin_sword:0': ['郡主含笑赠倚天', '', 3], 'dd_zhaomin_sword:1': '名剑当前道不取', 'dd_shuku:0': ['揭瓦夜探四千卷', '书库失风战番僧', 3], 'dd_shuku:1': ['郡主一笑赐经书', '', 3], 'dd_shuku_caught:0': ['书库血战抢经出', '', 3],
    'zn_join:0': '终南山上学清规', 'zn_rank3:0': '三更悟得慢中功', 'zn_expel:1': ['脱却道袍下终南', '', 3], 'zn_fanseng:0': ['重阳宫前挡番僧', '重阳宫前血阻僧', 3], 'zn_fanseng:1': ['引狼入室先得经', '', 3], 'zn_fanseng:2': '眼看经箱下终南',
    'zn_gift:0': ['老道亲付先天卷', '', 3], 'zn_gift:1': '辞经留与守楼人', 'zn_gift2:0': ['老道亲付先天卷', '', 3], 'zn_steal:0': ['三更盗取先天功', '藏经楼上火把明', 3], 'zn_steal:1': ['屏息盗取先天功', '藏经楼上火把明', 3],
    'gb_join:0': '破庙磕头背麻袋', 'gb_expel:1': ['扯碎麻袋出丐帮', '', 3], 'xy_guojing:1': ['老丐灯前说郭靖', '', 1], 'xy_cyl:0': '酒后应了陈友谅', 'xy_overhear:0': '破庙墙后听阴谋', 'xy_overhear:1': '夜告红石真凶事',
    'xy_expose:0': ['一掌逼出假降龙', '', 3], 'xy_hongshi:0': ['红石含泪授竹棒', '', 3], 'xy_cyl_task:0': ['黑吃黑来碧玉棒', '', 3], 'xy_cyl_task:1': ['助纣偷出打狗棒', ''], 'xy_dagou_steal:0': ['空空妙手取竹棒', '', 3],
    'any_swords:0': ['剑断刀开见真经', '', 3], 'any_swords:1': '不忍神兵互斫伤', 'cp_yinli_face:0': ['七日除毒现真容', ''], 'cp_yinli_face:1': '金盒随水弃前仇', 'cp_yinli_face:2': '指染千蛛学毒功',
    'cp_yinli_aniu:0': '送她去寻旧时人', 'cp_yinli_aniu:1': '一句留住殷家女', 'cp_wei_cold:0': '一夜九阳化寒冰', 'cp_wei_cold:1': '割腕一碗结蝠王', 'cp_wei_cold:2': '擒来活血饲蝠王', 'cp_xz_mother:1': ['孤岛母女抱头哭', ''], 'cp_xz_mother:0': '替她守住娘亲事',
    'cp_cyc_grave:0': ['坟前同拜胡先生', '', 1], 'cp_cyc_army:0': '送将从军到濠州', 'cp_zm_heart:0': '劝得郡主随心去', 'cp_zm_heart:1': '劝住郡主守家门',
    'th_study:0': ['桃花岛上拾残谱', ''], 'th_grave:0': ['花冢除草拜前人', '', 1], 'jq_pool:0': ['深潭搏鳄拔君子', ''], 'jq_pool:1': ['石壁悬身取君子', ''], 'gm2_ceiling:0': ['石棺盖下学伏魔', ''], 'gm2_ceiling:1': '石棺盖下取捷径', 'gm2_ceiling:2': '合棺不看九阴文', 'gm2_sword:0': ['古墓空墙学素心', ''],
    'tk_yu5:0': '了却武当廿年恨',

    'fin_1:0': ['一句迟来话当年', '', 3], 'fin_1:1': ['灯前问君值不值', '', 3], 'fin_1:2': ['四手同烤一炉红', '', 3], 'fin_1:3': ['空对残火话平生', '', 3], 'fin_1:4': ['推门迎雪见故人', '', 3],
    'fin_2:0': ['并肩打下一山雪', '重滚当年旧水沟', 3], 'fin_2:1': ['回头他在两步外', '神像背后冲出人', 3], 'fin_2:2': ['灯灭庙空人不见', '一箭钉在旧梁间', 3], 'fin_2:3': ['独守孤庙到天明', '', 3],
    'fin_foe:0': ['雪掩故人来时路', '', 3], 'fin_foe:1': ['半个冷饼退千军', '饼尽杯空刃出鞘', 3], 'fin_foe2:0': ['收得七分收不住', '', 3], 'fin_foe2:1': ['三刀不还泪成冰', '', 3],
  });

  /* ---------- 名单上的下落 ---------- */
  const at = (t, loc, now, hard) => ({ t, loc, now: now !== false, hard: hard || 0 });
  const wantDe = (g, n) => (g.base('品德') >= n ? 0 : 60);
  QX.addRelicHints({
    yitian: (g) => { const h = g.holder('yitian'); return h === 'miejue' ? at('在峨嵋灭绝师太腰间，此刻谁也拿不走。134 年秋后，留心大都。', 'emei', false) : h === 'zhaomin' ? at('在大都王府后院。夜里去。', 'dadu', true, 30) : at('在周芷若手里，峨嵋金顶。', 'emei', true, 60); },
    tulong: (g) => { const h = g.holder('tulong'); return h === 'xiexun' ? at(g.has('haitu') ? '在冰火岛金毛狮王手里。海图你有了，去临安坐船。' : '在极北的冰火岛上。先去临安码头，找老船夫问海图。', g.has('haitu') ? 'binghuo' : 'lintan', true, 40) : at('在周芷若手里。136 年五月，少林屠狮会上见。', 'shaolin', g.after(136, 3), 60); },
    jiuyang: (g) => (g.f('jiuyangLeft') ? at('张无忌把它埋回了山谷，你答应过不去找。', '', false) : g.after(134, 6) ? at('埋在昆仑山一个没人去过的山谷里。在光明顶一带多转转。', 'guangming', true, 20) : at('下落不明。等一个从昆仑山里走出来的年轻人。', '', false)),
    qiankun: (g) => (g.holder('qiankun') === 'zhangwuji' ? at('在张无忌怀里。跟他有交情，才开得了口。', QX.where('zhangwuji') || 'guangming', !!QX.where('zhangwuji'), 50) : at('在光明顶的秘道里。山上有个戴铁链的小丫头，常在数石砖。', 'guangming', true, 10)),
    shenghuo: (g) => (g.after(135, 6) ? at('波斯三使的铁牌。135 年夏天，灵蛇岛。', 'lingshe', g.before(135, 7, 15), 40) : at('在三个波斯人手里。他们会从海上来，留心临安码头和灵蛇岛。', 'lintan', g.after(135, 3), 30)),
    wumu: (g) => (g.has('yitian') && g.has('tulong') ? at('刀和剑都在你手里。让它们碰一下。', g.loc, true) : at('说书人讲，倚天剑和屠龙刀里头藏着东西。', '', false)),
    jiuyin: (g) => (g.has('yitian') && g.has('tulong') ? at('刀和剑都在你手里。让它们碰一下。', g.loc, true) : at('说书人讲，倚天剑和屠龙刀里头藏着东西。', '', false)),
    heiyu: (g) => (g.holder('heiyu') === 'zhaomin' ? at('落到了赵敏手里，她在蝴蝶谷。', QX.where('zhaomin') || 'hudie', !!QX.where('zhaomin'), 20) : at('大都王府里，金刚门阿三随身带着一只盒子。', 'dadu', true, 40)),
    dagou: (g) => (g.holder('dagou') === 'shihongshi' ? at('史红石收着它，在襄阳。', 'xiangyang', true, 50) : at('在襄阳丐帮分舵。可那个帮主，不大对劲。', 'xiangyang', g.after(133, 1), 20)),
    yijin: (g) => at('在少林藏经阁最高一层。光明正大地借，或者半夜去。', 'shaolin', true, 50 + wantDe(g, 20)),
    taiji: (g) => (g.after(135, 2) ? at('张三丰写下的拳经，在武当山。他只给信得过的人。', 'wudang', true, 40 + wantDe(g, 55)) : at('还没有写出来。135 年二月，武当山上会有一场大难。', 'wudang', false)),
    yijing: (g) => (g.holder('yijing') === 'jinhua' ? at('被一个拄拐杖的婆婆挖走了，她住在灵蛇岛。', 'lingshe', true, 40) : at('胡青牛死了，书还在蝴蝶谷。坟前的草，很久没人拔了。', 'hudie', true, g.before(133, 4) ? 0 : 10)),
    yiyang: (g) => (g.holder('yiyang') === 'wangfu' ? at('被收进了大都王府的书库。', 'dadu', true, 40) : at('在大理天龙寺。寺里的田正被恶霸惦记。', 'dali', true, 10)),
    xiantian: (g) => (g.holder('xiantian') === 'wangfu' ? at('被番僧抢进了大都王府的书库。', 'dadu', true, 40) : at('在重阳宫藏经楼上，一个老道守着。', 'zhongnan', true, 20)),
  });

  /* ---------- 名号 ---------- */
  const F = (...k) => (g) => k.every((x) => g.f(x));
  QX.addEpithets([
    { w: 96, t: '亲手埋了故人的', if: F('killedHim') }, { w: 95, t: '三刀不还手的', if: F('noFightBack') }, { w: 94, t: '半个冷饼退千军的', if: F('breadPeace') }, { w: 93, t: '三百两卖故人的', if: F('soldHim') },
    { w: 92, t: '一个人还欠着一条命的', if: F('guDiedForMe') }, { w: 91, t: '把浪子喊回头的', if: F('turnedHim') }, { w: 90, t: '把什么都留在雪里的', if: F('gaveAll') },
    { w: 88, t: '集齐十四件的', if: (g) => g.relics() >= 14 }, { w: 86, t: '在塔顶伸过手的', if: F('miejueLives') }, { w: 85, t: '留住小昭的', if: F('xiaozhaoStays') }, { w: 84, t: '让俞三侠站起来的', if: F('yuCured') },
    { w: 83, t: '当众喊出成昆的', if: F('chengkunExposed') }, { w: 82, t: '治好蝠王寒毒的', if: F('weiCured') }, { w: 81, t: '替狮王找到仇人的', if: F('xiexunTold') }, { w: 80, t: '给殷离洗净脸的', if: F('yinliFace') },
    { w: 79, t: '替庄铮挡过剑的', if: F('savedZhuang') }, { w: 78, t: '让龙王母女相认的', if: F('xzReunion') }, { w: 77, t: '隔着门说过那句话的', if: F('shutDoor') }, { w: 76, t: '提灯引开追兵的', if: F('ledAway') },
    { w: 75, t: '敢问灭绝是非的', if: F('emeiDoubt') }, { w: 74, t: '劝郡主跟着心走的', if: F('zmFollowHeart') }, { w: 73, t: '劝郡主留在王府的', if: F('zmStayWang') }, { w: 72, t: '跟蝠王换过血的', if: (g) => g.f('weiOwe') || g.f('weiBlood') },
    { w: 71, t: '守过一夜门的', if: F('hidHim') }, { w: 70, t: '看着小昭上船的', if: F('xiaozhaoGone', 'xiaozhaoTrust') }, { w: 69, t: '把羊皮留给小昭的', if: F('xiaozhaoOwe') }, { w: 68, t: '送常遇春从军的', if: F('joinedZhu') },
    { w: 67, t: '暗放信使的', if: F('fakeLoyal') }, { w: 66, t: '认出苦头陀的', if: F('knowFanyao') }, { w: 65, t: '出卖苦头陀的', if: F('fanyaoTold') }, { w: 64, t: '九阳不取的', if: F('jiuyangLeft') },
    { w: 63, t: '先葬前人再取经的', if: F('buriedYang') }, { w: 62, t: '去过桃花岛的', if: F('knowTaohua') }, { w: 61, t: '走过情花谷的', if: F('knowJueqing') }, { w: 60, t: '进过活死人墓的', if: F('knowGumu') },
    { w: 59, t: '跟狮王烤过鱼的', if: F('xiexunTrust') }, { w: 58, t: '拆穿假帮主的', if: F('fakeBangzhu') }, { w: 57, t: '月下喊出紫衫龙王的', if: F('jinhuaKnown', 'knowXiaozhaoMother') }, { w: 56, t: '挡过番僧的', if: F('znDefended') },
    { w: 55, t: '守过武当殿门的', if: F('zhuangWudang') }, { w: 54, t: '挖过医仙坟的', if: F('dugGrave') }, { w: 53, t: '偷空两座藏经楼的', if: F('robbedShaolin', 'robbedQuanzhen') }, { w: 52, t: '替陈友谅偷过棒的', if: F('cylOwe') },
    { w: 51, t: '与故人赌过一生的', if: F('raceHim') }, { w: 50, t: '留故人在虎穴的', if: F('guStay') }, { w: 49, t: '劝故人出师门的', if: F('guLeft') }, { w: 48, t: '夜盗易筋经的', if: F('robbedShaolin') }, { w: 47, t: '夜盗先天功的', if: F('robbedQuanzhen') },
    { w: 46, t: '护过天龙寺的', if: F('tianlongHelped') }, { w: 45, t: '护过圣火的', if: F('helpedMing') }, { w: 44, t: '进过汝阳王府的', if: F('servedWang') }, { w: 43, t: '给医仙拔过草的', if: F('graveTended') },
    { w: 30, t: '挨过二十三鞭的', if: F('hideGu') }, { w: 29, t: '躲在神像背后的', if: F('hideMe') }, { w: 28, t: '滚过一身雪的', if: F('hideBoth') },
  ]);
  const best = (S) => Object.keys(S.arts).filter((a) => QX.ARTS[a].pow).sort((a, b) => S.arts[b].lv * QX.ARTS[b].pow - S.arts[a].lv * QX.ARTS[a].pow)[0];
  const NOUN = { taizu: '拳师', lianhua: '叫化', xianglong: '降龙客', jieshou: '快手', luohan: '武僧', taiji_quan: '拳师', hanbing: '寒掌客', qishang: '伤心客', jiuyin_zhua: '白爪', dafumo: '伏魔客', xuanming: '寒掌客', yiyang: '指客', qianzhu: '毒手', yingzhao: '鹰爪', quanzhen_jian: '道士', emei_jian: '剑客', taiji_jian: '剑客', shenghuo_wu: '怪客', dagou_fa: '帮主', luoying: '落英客', yunv: '素剑客' };
  QX.addSagaText({
    plain: '没留下名字的',
    core: (g) => {
      const S = g.S, a = best(S), de = S.st.品德, fame = QX.rankIdx();
      const who = S.sect ? { quanzhen: '小道士', gaibang: '叫化', emei: '峨嵋剑客', mingjiao: '明教中人' }[S.sect] : S.way && S.way !== 'wangfu' ? { quanzhen: '还俗道士', gaibang: '丢了麻袋的叫化', emei: '峨嵋弃徒', mingjiao: '离山教众' }[S.way] : (a && S.arts[a].lv >= 5 && NOUN[a]) || (de >= 50 ? '游侠' : '浪人');
      const big = { 小道士: '真人', 叫化: '丐侠', 峨嵋剑客: '峨嵋名剑', 明教中人: '明教豪杰', 游侠: '大侠', 浪人: '狂人' };
      return (de < 25 && !/弃徒|离山|还俗/.test(who) ? '冷面' : '') + (fame >= 3 && big[who] ? big[who] : who);
    },
    pad: '几年风雪一灯明', deadTitle: '半路书',
    deadHui: ['英雄未到除夕夜', (g) => (g.S.gu && !g.S.gu.dead && !g.S.gu.gone ? '破庙空留一个人' : '破庙无人雪自深')],
    finHui: {
      huan: ['物归原主身一轻', (g) => tieHui(g)], shao: ['一炬成灰十四件', (g) => tieHui(g)], quan: ['倾囊付与旧时人', (g) => tieHui(g)], dai: ['尽携重宝下荒山', (g) => tieHui(g)],
      jun: ['淮上夜渡送兵书', (g) => tieHui(g)], mai: ['神像座下埋江湖', (g) => tieHui(g)], kong: ['两手空空下山来', (g) => tieHui(g)], miao: ['扫尽庙中多年雪', (g) => tieHui(g)],
    },
    ties: { same: '同归', almost: '目送', again: '再约', apart: '分路', dead: '独坐', gone: '空等', foe: '陌路', byme: '血饼', friend: '旧识', close: '过命' },
    /* 那些东西的去处：t 书名用的称号，res 选完那一刻，at 到路口时的一句，d 结局正文 */
    fin: {
      huan: { t: '还书人', res: '{n}看着你把它们一件一件重新包好，忽然说：“那我陪你走头三家。”', at: '你背上的包袱沉甸甸的，要走很远的路。',
        d: (g) => '你用了三年，把 ' + g.relics() + ' 件东西一件一件送了回去。' + (g.has('yitian') ? '倚天剑放在峨嵋山门口的石阶上，你敲了敲钟就走。' : '') + (g.has('yijing') ? '医经供在蝴蝶谷的坟前，第二年，谷里来了一个学医的孩子。' : '') + (g.has('yijin') ? '少林的知客僧接过贝叶，念了一声佛，什么也没问。' : '') + (g.f('robbedShaolin') || g.f('robbedQuanzhen') || g.f('dugGrave') ? '有几家是你当年偷过的，你跪在门口，等人家开口。' : '') + '送完最后一件，你的包袱里只剩一身换洗衣裳。' },
      shao: { t: '焚书客', res: '火苗蹿起来，跟那年一样高。{n}没有拦你。“烧了干净。”{ta}学着当年那个人的口气说。', at: '身后的庙里还冒着烟。',
        d: (g) => g.relics() + ' 件东西在火里烧了整整一个上午。' + (g.has('tulong') || g.has('yitian') ? '刀剑烧不化，你把它们扔进了后山的深潭。' : '') + '江湖上找了它们二十年，后来慢慢没有人找了。练武的人又从马步扎起，一招一式，都是自己想出来的。' },
      quan: { t: '成人之美', res: '{n}愣住了。“都给我？”{ta}低头看了很久，“那你呢？”', at: '你两手空空，走得很轻快。',
        d: (g, u) => '你把 ' + g.relics() + ' 件东西都给了' + QX.state().gu.nick + '。后来江湖上提起集齐它们的人，说的都是另一个名字。你在茶馆里听见，要了一壶好茶，没有纠正。' },
      dai: { t: '江湖主人', res: '{n}看着你把东西一件件收起来，没有帮忙，也没有说话。', at: '你走在前面，包袱压得肩膀生疼。',
        d: (g) => (g.st('品德') >= 50 ? '你在山中起了一座楼，把 ' + g.relics() + ' 件东西放在顶层，谁来都可以看，谁也不许带走。各派每年派人来抄书，抄着抄着，说话的声音都小了。有人叫你盟主，你从来不应。' : '你带着 ' + g.relics() + ' 件东西下了山。三年之内，没有人敢在你面前大声说话。又过了三年，也没有人在你面前说真话了。除夕夜你一个人坐在高处，四下里很冷。') },
      jun: { t: '送书过淮', res: '“给他们？”{n}想了想，点点头，“总比锁在哪一家的楼上强。”', at: '往东是淮河，对岸有人在操练。',
        d: (g) => '你把东西送过了淮河。' + (g.has('wumu') ? '武穆遗书摊在军帐里，围了一圈泥腿子出身的将军，识字的念给不识字的听。' : '') + (g.has('yijing') ? '军医照着医经配药，那年冬天少死了好几百人。' : '') + '几十年后天下换了主人，大都的王府改成了粮仓。没有人记得东西是谁送来的。' },
      mai: { t: '埋剑人', res: '两个人用手刨了一夜的冻土。最后一捧雪盖上去，{n}在上头踩了两个脚印。', at: '雪把庙前的脚印都盖住了。',
        d: (g) => '你把 ' + g.relics() + ' 件东西埋在了神像底下，又把神像扶正。后来有砍柴的说，那座庙夜里会有光。江湖上传了很多种说法，没有一种说对了地方。' },
      kong: { t: '空手人', res: '{n}踩灭了最后一点火星。“走吧。”{ta}说，“饿了。”', at: '你们俩身上，加起来也没有几文钱。',
        d: (g) => '你什么也没有带回来。村口的孩子问你江湖是什么样的，你想了很久，说起了一座庙，一场雪，半个冷饼。孩子们嫌不好听，都散了。' },
      miao: { t: '守庙人', res: '“你会和泥吗？”{n}挽起袖子，“我不会。”', at: '你提着半桶泥，站在庙门口。',
        d: (g) => '你留了下来，给神像补好了胳膊，把屋顶的窟窿也堵上了。往后每年下大雪，总有赶路的人看见山腰有灯。神像背后的窟窿，你特意凿大了，能藏得下两个孩子。' },
    },
    tail: (g) => '多年以后，临安的茶楼里有人说这部《{me}传》，一共{c}回。说到“{line}”那一节，' + ['底下有个人放下茶碗，出去了很久。', '满堂没有一个人咳嗽。', '后排有个老人笑了，说不对，那天的雪没有这么大。', '一个孩子问：后来呢？'][(g.S.day + (g.S.deeds || []).length) % 4],
  });
  function tieHui(g) {
    const t = (g.S.over && g.S.over.tie) || SG.bond();
    return { same: '东西两路并一程', almost: '路口目送故人行', again: '除夕之约年年在', apart: '各走东西不回头', dead: '旧饼犹温少一人', gone: '蓝布包袱解又缝', foe: '从此相逢是路人', byme: '半个残饼带血归', friend: '破庙灯残见旧情', close: '一生换得半个饼' }[t] || '破庙灯残见旧情';
  }

  /* ---------- 他后来 ---------- */
  QX.addSagaText({ fate: (g) => {
    const S = g.S, u = S.gu, o = S.over || {}, t = o.tie;
    if (o.kind === 'dead') {
      if (u.dead) return '那年除夕，破庙里没有一个人来。两个人都没能等到这一天。';
      if (u.gone || u.jailed || u.dark) return '那年除夕，{n}一个人去了破庙，站了半夜，没有进去。{ta}听说了你的事。没有人知道{ta}是什么神情。';
      return '那年除夕，{n}在破庙里等了一夜，手里攥着半个冷饼。天亮了，{ta}把饼掰成两半，一半放在神像前，一半自己吃了。';
    }
    const now = u.left ? '在临安码头边开了一间小客店，进门的人先给一碗热汤，不问来历'
      : u.high ? { quanzhen: '做了重阳宫守藏经楼的人，楼门从此不上锁', gaibang: '在襄阳做了二十年舵主，分舵里再没有人因为交不上份子挨棍', emei: '守了一辈子峨嵋山门，过路的伤者都能讨到一碗药', mingjiao: '扛着那面旧旗走到了应天府，封赏那天没有去', wangfu: '带着那本账册过了河，把断过手指的人一个一个找到，挨个赔了不是' }[u.path]
        : { quanzhen: '回了终南山，每天扫台阶，扫一级退一级', gaibang: '背着四只麻袋走了很多地方', emei: '在金顶练剑，云一直没有散', mingjiao: '跟着义军走了，再没换过那身红衣裳', wangfu: '守着四千多册书，一本一本往外送' }[u.path];
    if (t === 'byme') return '你把{n}埋在了庙后。碑上只刻了两个字的小名。往后每年除夕你都去，带半个冷饼，从来不多带。';
    if (u.dead) return '{n}埋在朝着破庙的那面坡上。清明有人看见坟前放着半个冷饼，另外半个，你坐在旁边吃了。';
    if (u.gone) return '你再也没有见过{n}。有人说在漠北见过{ta}，有人说在海上。每年除夕，破庙的门槛上都会多出半个冷饼。你守过一夜，还是没有看见人。';
    if (t === 'foe' || u.jailed) return '{n}带走了那些东西。听说{ta}后来在每个除夕都会醒着坐到天亮。再没有人敢问{ta}在等什么。';
    return '{n}' + now + '。' + { same: '你们结伴走了很多年，路上谁先走不动，另一个就停下来等。', almost: '那天你说一起走，{ta}摇了摇头，笑着朝你挥手。走出很远，你回头，{ta}还站在路口。', again: '每年除夕，破庙里都有两个人掰一个冷饼。后来两个人都老了，咬不动了，还是照样掰。', apart: '你们没有再见过。可每到下大雪，你总会掰一半饼，放在桌子对面。' }[t || 'apart'];
  } });

  /* ---------- 后来的他们：改命标记读得到的下文，结局最多列五条 ---------- */
  QX.addAfter({
    helpedMing: '光明顶上重新点起了圣火，山口的石碑上添了一行新来的名字，有一个是你的。', savedZhuang: '庄铮的锐金旗一路打到了大都城下。每回喝庆功酒，他都多摆一只碗。', miejueLives: '灭绝师太在后山又活了二十年。她没有再骂过人，只是常常擦一把空剑鞘。', xiaozhaoStays: '小昭把那条铁链挂在了窗上，风一吹就响。她说这样好，知道自己哪儿也不用去。',
    xiaozhaoGone: '波斯每隔几年有船来，船上总有一只小匣子，里头是一双绣鞋。没有写给谁。', yuCured: '武当山下的集上，常有个腿脚不大灵便的老人来买糖。他是走着来的。', chengkunExposed: '少林把那天的话刻在了达摩院的墙上，刻得很浅，要凑近了才看得见。', fakeBangzhu: '史红石做帮主的第一件事，是把份子钱免了。',
    weiCured: '韦一笑活到很老，怕热，夏天整日泡在河里。', weiBlood: '韦一笑后来还是没忍住。他死前托人给你带话，说不怪你。', yinliFace: '殷离开了一家胭脂铺，自己从来不用。', yinliSearch: '有人在昆仑山见过一个姑娘，拿着一张画像问路。画上是个咬人的小孩。', yinliStay: '殷离骂了你一辈子，一天也没有走。',
    xzReunion: '灵蛇岛的木屋后来没有人住了，屋里的两只茶碗，还摆在一起。', joinedZhu: '常遇春做了大将军，打仗从来冲在头一个。他死在四十岁那年的行军路上。', zmFollowHeart: '赵敏走的那天，把王府的牌子扔进了护城河。', zmStayWang: '大都城破那天，赵敏最后一个出的城门，没有回头。', servedWang: '王府的旧账里有你的名字，后来一把火烧了。你自己记得。',
    dugGrave: '蝴蝶谷的坟是常遇春填回去的。他到死都在找那个挖坟的人。', robbedShaolin: '少林藏经阁从此多了一个守夜的僧人，专守最高那扇后窗。', tianlongHelped: '天龙寺的田还在，每年新米下来，寺里都往北边寄一小袋。', zhuangWudang: '武当的弟子下山，路过你住的地方，都会进来喝口水，把水缸挑满。', fakeLoyal: '那个信使后来做了总兵。他到处找一个在王府当过差的人，没有找到。',
    fanyaoTold: '范遥没能活着走出王府。他毁了脸去做的事，再没有人替他说完。', cylOwe: '陈友谅做了皇帝，又丢了性命。他死的那天，你把他给的银子都沉了江。', guHelped: '', sharedList: '',
  });
  Object.keys(SG.AFTER).forEach((k) => { if (!SG.AFTER[k]) delete SG.AFTER[k]; });

  /* ---------- 改命标记的说明（老结局页和结局书页都会列） ---------- */
  QX.addFlags({
    bagMe: '那一夜，你把单子抱在了自己怀里', bagGu: '那一夜，你把单子交给了另一个孩子', bagBurn: '那一夜，你把单子扔进了火里', hideGu: '你替人挨过二十三鞭', hideMe: '你一个人躲进过神像背后', hideBoth: '你们一起滚下过后坡', wentAlone: '你谁也没跟，一个人走的',
    guHelped: '重逢那天，你帮了他一把', guHard: '重逢那天，你没有拦着他', sharedList: '你和他凑齐过那张单子', tookFromHim: '你从他手里收走过一件信物', raceHim: '你和他击掌赌过谁先集齐', guLeft: '他离开了师门', guStay: '他留在了里头', guDark: '他走上了另一条路',
    hidHim: '你吹灯守过一夜门', ledAway: '你提着灯笼替他引开过追兵', shutDoor: '你隔着门让他走', soldHim: '你把他卖了三百两', turnedHim: '半个冷饼把他喊回了头', gaveOne: '你割爱还过一笔旧账', guDiedForMe: '他替你死了', hisGift: '他把找到的东西给了你', beatHim: '你赢过他一场',
    killedHim: '你杀了他', breadPeace: '半个冷饼，他让人退下了山', noFightBack: '你挨了他三下，没有还手', gaveAll: '你把东西都留在了雪里', saidIt: '你说出了那句迟来的话',
  });
})();
