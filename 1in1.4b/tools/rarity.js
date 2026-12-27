#!/usr/bin/env node
/* 生成 data/rarity.js：稀有度和成就的统计表（data/legacy.js 用）
 *   node 1in1.4b/tools/rarity.js [次数=3000]
 * 无界面跑很多次人生（选法同界面的“自动”：七成照大多数人选），统计：
 *   f    每一项结果（出身、家庭、学历、职业、婚姻、孩子、城市等级、寿命段）各自占几成
 *   q    “这一生有多少见”的分数（各项比例取对数相加）分成 200 份的分位点，用来算“比百分之几的人生少见”
 *   ach  每个成就有百分之几的人生能解锁
 * 剧情、经济、成就规则改了以后重跑一次。
 */
'use strict';
const fs = require('fs');
const path = require('path');
const vm = require('vm');
const dir = path.join(__dirname, '..');
const html = fs.readFileSync(path.join(dir, 'index.html'), 'utf8');
const scripts = [...html.matchAll(/<script src="([^"]+)"/g)].map((m) => m[1])
  .filter((s) => !/(ui|pixel|hero|sharecard|qrcode|rarity)\.js$/.test(s) && !/^(https?:|\/)/.test(s) && !/scenes\.js$/.test(s));
const store = {};
const ctx = { console, Math, JSON, Date, localStorage: { getItem: (k) => store[k] || null, setItem: (k, v) => { store[k] = v; }, removeItem: (k) => { delete store[k]; } } };
ctx.window = ctx;
vm.createContext(ctx);
for (const s of scripts) vm.runInContext(fs.readFileSync(path.join(dir, s), 'utf8'), ctx, { filename: s });
const JY = ctx.JY, E = JY.engine;
// 统计不测试浏览器持久化；避免每年序列化整份生平。图鉴的独立存储仍照常。
E.save = () => {};
const N = Number(process.argv[2]) || 3000;
const lives = [];
for (let i = 0; i < N; i++) {
  // reset 会丢掉 W.gen，先清理上一世的人，避免数千局的人物堆在同一个数据池。
  const old = E.get().W;
  (old && old.gen || []).forEach((d) => { const c = JY.byId[d.id]; if (c) { JY.CHARS.splice(JY.CHARS.indexOf(c), 1); delete JY.byId[d.id]; } });
  E.reset();
  E.startRandom();
  if (JY.CHARS.length > 100) throw new Error('人物池没有清理干净');
  let r = E.peek();
  if (r.type === 'idle') r = E.nextYear();
  let guard = 0;
  while (guard++ < 400) {
    if (r.type === 'death') break;
    if (r.type === 'node') {
      const opts = E.choices(r.node);
      const canon = opts.filter((o) => o.ch.canon);
      const p = canon.length && Math.random() < 0.7 ? canon[0] : opts[Math.floor(Math.random() * opts.length)];
      E.choose(p.i);
      r = E.flush();
      continue;
    }
    r = E.nextYear();
  }
  lives.push(E.finish('x'));
}
const f = {};
lives.forEach((l) => { const k = JY.lifeKeys(l.snap); Object.keys(k).forEach((d) => { (f[d] = f[d] || {})[k[d]] = (f[d][k[d]] || 0) + 1; }); });
Object.keys(f).forEach((d) => Object.keys(f[d]).forEach((v) => { f[d][v] = Math.round(f[d][v] / N * 10000) / 10000; }));
const score = (s) => { const k = JY.lifeKeys(s); let lp = 0; Object.keys(k).forEach((d) => { lp += Math.log10(Math.max(f[d][k[d]] || 0.002, 0.002)); }); return -lp; };
const sc = lives.map((l) => score(l.snap)).sort((a, b) => a - b);
const q = [];
for (let i = 0; i < 200; i++) q.push(Math.round(sc[Math.floor(i / 200 * sc.length)] * 1000) / 1000);
const ach = {};
JY.ACH.forEach((a) => { ach[a.id] = Math.round(lives.filter((l) => l.ach.includes(a.id)).length / N * 1000) / 10; });
// 每种出身的净资产分位点（5%–95%，19 个）：墓志页写“家底超过了百分之几同样出身的人”
const nq = {};
Object.keys(f.fam || {}).forEach((k) => { const a = lives.filter((l) => (l.snap.family || 'worker') === k).map((l) => l.snap.net).sort((x, y) => x - y); if (a.length >= 20) { nq[k] = []; for (let i = 1; i <= 19; i++) nq[k].push(a[Math.floor(i / 20 * a.length)]); } });
// 每种结局占百分之几（data/fate.js）
const end = {};
(JY.FATE ? JY.FATE.ENDS : []).forEach((e) => { end[e.k] = Math.round(lives.filter((l) => l.end && l.end.k === e.k).length / N * 1000) / 10; });
const out = '/* 由 tools/rarity.js 生成（' + N + ' 次人生），不要手改。规则改了以后重跑：node 1in1.4b/tools/rarity.js */\n'
  + 'window.JY.RARITY = ' + JSON.stringify({ n: N, f, q, ach, nq, end }) + ';\n';
fs.writeFileSync(path.join(dir, 'data', 'rarity.js'), out);
console.log('写好 data/rarity.js（' + N + ' 次）。成就解锁比例：');
JY.ACH.forEach((a) => console.log('  ' + a.t + ' ' + ach[a.id] + '%'));
const med = sc[sc.length >> 1];
console.log('一生稀有度中位数：大约 ' + Math.round(Math.pow(10, med)) + ' 人里一个；最少见的 1%：' + Math.round(Math.pow(10, sc[Math.floor(sc.length * 0.99)])));
