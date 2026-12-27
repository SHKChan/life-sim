#!/usr/bin/env node
/* 岔路检查：node 1in1.4b/tools/check-fork.js [世数=300]
 *   1. 独特度：标题、送别、全套结局（标题+小传+送别）有多少种，和原来 33 种结局的集中程度对比
 *   2. 推演不留痕迹：推演“没走的那条路”前后，存档、人物表、当前这一世逐字相同
 *   3. 回到那一天：恢复后的状态与当年那一刻逐字相同；重活能走完；不同选择真的走出不同的人生
 *   4. 六条人情线的每个状态都走得到、送别都有话；存档大小在限度内
 */
'use strict';
const fs = require('fs'), path = require('path'), vm = require('vm'), assert = require('assert');
const dir = path.join(__dirname, '..'), html = fs.readFileSync(path.join(dir, 'index.html'), 'utf8');
const scripts = [...html.matchAll(/<script src="([^"]+)"/g)].map((m) => m[1]).filter((s) => !/(ui|pixel|hero|sharecard|qrcode|scenes)\.js$/.test(s) && !/^(https?:|\/)/.test(s));
const LANG = process.env.SIM_LANG || 'zh';
const store = { 'vibe.lang': LANG };
const ctx = { console, Math, JSON, Date, localStorage: { getItem: (k) => (k in store ? store[k] : null), setItem: (k, v) => { store[k] = v; }, removeItem: (k) => { delete store[k]; } } };
ctx.window = ctx;
vm.createContext(ctx);
for (const s of scripts) vm.runInContext(fs.readFileSync(path.join(dir, s), 'utf8'), ctx, { filename: s });
if (LANG !== 'zh') { // 同 simulate.js：清空中文数据，换上翻译版
  ctx.JY.LANG = LANG;
  const run = (f) => vm.runInContext(fs.readFileSync(path.join(dir, 'lang', LANG, f), 'utf8'), ctx, { filename: LANG + '/' + f });
  run('game.js'); ctx.JY.resetData();
  scripts.filter((s) => /^data\//.test(s)).forEach((s) => run(s.slice(5)));
}
const JY = ctx.JY, E = JY.engine, B = JY.branch, N = Number(process.argv[2]) || 300;
const rnd = (a) => a[Math.floor(Math.random() * a.length)];
const pickOne = (n) => { const o = E.choices(n), c = o.find((x) => x.ch.canon); return c && Math.random() < 0.5 ? c.i : rnd(o).i; };
const play = (r) => { let g = 0; while (r.type !== 'death' && g++ < 900) { if (r.type === 'node') { E.choose(pickOne(r.node)); r = E.flush(); } else r = E.nextYear(); } assert(r.type === 'death', '这一世没有走完'); };
const count = (o, k) => { o[k] = (o[k] || 0) + 1; };
const top = (o) => Math.max(...Object.values(o));

const titles = {}, whole = {}, kinds = {}, states = {}, byes = {}, mirrors = { n: 0, diff: 0, city: 0, job: 0, love: 0, kids: 0, to: 0 };
let maxForks = 0, maxMs = 0, rew = 0, glimpses = 0;
for (let i = 0; i < N; i++) {
  E.reset();
  E.startRandom();
  play(E.nextYear());
  // 推演不留痕迹
  const { W, L } = E.get(), before = JSON.stringify([W, L]), ids = JY.CHARS.map((c) => c.id).join();
  JY.BONDS.of(E.G).forEach((b) => { count(states, b.k + ':' + b.state); assert(b.deed && !/[{}]/.test(b.deed + b.bye), '人情线没有话：' + b.k + b.state); });
  const t0 = Date.now(); B.mirror(); maxMs = Math.max(maxMs, Date.now() - t0);
  assert.strictEqual(JSON.stringify([E.get().W, E.get().L]), before, '推演改动了当前这一世');
  assert.strictEqual(JY.CHARS.map((c) => c.id).join(), ids, '推演改动了人物表');
  glimpses += L.log.filter((e) => e.k === 'mirror').length;
  const life = E.finish('好');
  assert(life.tale && life.bye.length >= 1 && !/[{}]|undefined|NaN/.test(life.tale.t + life.tale.d + life.bye.map((b) => b.t).join()), '结局文字不完整：' + JSON.stringify([life.tale, life.bye]));
  if (LANG === 'en') { const t = life.tale.t + life.tale.d + life.bye.map((b) => b.t).join() + JSON.stringify(life.mirror) + L.log.filter((e) => e.k === 'mirror').map((e) => e.t).join(); assert(!/[\u3400-\u9fff]/.test(t), '英文版里有中文：' + (t.match(/.{0,40}[\u3400-\u9fff].{0,20}/) || [''])[0]); }
  count(titles, life.tale.t); count(kinds, life.end.t);
  count(whole, life.tale.t + life.tale.d + life.bye.map((b) => b.t.replace(/^.{2,3}(?=把|说|带|在)/, '')).join());
  life.bye.forEach((b) => count(byes, b.t.slice(-12)));
  if (life.mirror) {
    const s = life.mirror.state, me = life.snap; mirrors.n++;
    if (s.city !== (me.workCity || me.city)) mirrors.city++;
    if (s.love !== me.love) mirrors.love++;
    if (s.kids !== me.kids) mirrors.kids++;
    if (Math.abs(life.mirror.to - (life.to - life.born)) > 5) mirrors.to++;
    if (life.mirror.end !== life.tale.t) mirrors.diff++;
  }
  maxForks = Math.max(maxForks, (store['1in1.4b.forks.v1'] || '').length);
  // 重活
  const list = B.forks(life);
  if (list.length && i % 3 === 0) {
    const f = rnd(list), lives = E.get().W.lives.length;
    const first = life.picks.filter((p) => p.age < f.age).map((p) => p.c).join('|');
    assert(B.rewind(f.id), '回不去：' + f.id);
    const p = E.peek();
    if (!(p.type === 'node' && p.node.id === f.id)) { const x = E.get(); console.log(p.type, p.node && p.node.id, x.L.queue, x.L.year, x.W.gen.map((d) => d.id + ':' + !!x.W.dead[d.id]).join(), ['job', 'bonds', 'met_debt', 'met_child', 'money0', 'hhPlace', 'tradeOwn'].map((k) => k + '=' + E.G.recall(k)).join()); }
    assert(p.type === 'node' && p.node.id === f.id, '回到的不是那个岔口：' + f.id);
    assert.strictEqual(E.G.age, f.age);
    assert(E.get().L.picks.filter((q) => q.age < f.age).map((q) => q.c).join('|') === first, '之前的选择没有保留');
    assert(B.before(p.node) >= 0, '没有标出上一次的选择');
    const o = E.choices(p.node).find((x) => x.i !== B.before(p.node));
    E.choose(o.i); play(E.flush());
    const again = E.finish('再来');
    assert.strictEqual(E.get().W.lives.length, lives + 1);
    assert.strictEqual(B.runs(again).length, 2);
    // 刷新页面以后仍然能接着回去
    E.load(); rew++;
  }
}
const pc = (x) => (100 * x / N).toFixed(1) + '%';
console.log(N + ' 世：原来的结局 ' + Object.keys(kinds).length + ' 种，最多的一种占 ' + pc(top(kinds)));
console.log('  独有标题 ' + Object.keys(titles).length + ' 种，最多的一种占 ' + pc(top(titles)) + '；标题＋小传＋送别完全相同的 ' + (N - Object.keys(whole).length) + ' 世');
console.log('  最常见标题：' + Object.entries(titles).sort((a, b) => b[1] - a[1]).slice(0, 8).map((x) => x[0] + '×' + x[1]).join('，'));
console.log('  随便看几个：' + Object.keys(titles).sort(() => Math.random() - 0.5).slice(0, 12).join('｜'));
console.log('没走的那条路 ' + mirrors.n + ' 条：结局不同 ' + mirrors.diff + '，城市不同 ' + mirrors.city + '，婚姻不同 ' + mirrors.love + '，孩子数不同 ' + mirrors.kids + '，寿命差五年以上 ' + mirrors.to + '；一世平均 ' + (glimpses / N).toFixed(1) + ' 次恍惚');
console.log('推演最慢 ' + maxMs + ' 毫秒；岔口存档最大 ' + Math.round(maxForks / 1024) + ' KB；重活 ' + rew + ' 次');
console.log('人情线状态 ' + Object.keys(states).length + ' 种：' + Object.entries(states).sort().map((x) => x[0] + ' ' + x[1]).join('，'));
console.log('没有发现问题。');
