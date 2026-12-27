#!/usr/bin/env node
/* 岔路检查：node jianghuyimeng/tools/check-fork.js [每人几世=12]
 * 名号的独特度；推演不留痕迹；两个江湖确有不同；回到岔口后状态、江湖、“前世所改”都正确；重活后能接着投下一世 */
'use strict';
const fs = require('fs'), path = require('path'), vm = require('vm'), assert = require('assert');
const dir = path.join(__dirname, '..'), html = fs.readFileSync(path.join(dir, 'index.html'), 'utf8');
const scripts = [...html.matchAll(/<script src="([^"]+)"/g)].map((m) => m[1]).filter((s) => !/(ui|pixel|hero|sharecard|qrcode)\.js$/.test(s) && !/^(https?:|\/)/.test(s));
const store = { 'vibe.lang': 'zh' };
const ctx = { console, Math, JSON, Date, localStorage: { getItem: (k) => (k in store ? store[k] : null), setItem: (k, v) => { store[k] = v; }, removeItem: (k) => { delete store[k]; } } };
ctx.window = ctx; vm.createContext(ctx);
for (const s of scripts) vm.runInContext(fs.readFileSync(path.join(dir, s), 'utf8'), ctx, { filename: s });
const JY = ctx.JY, E = JY.engine, B = JY.branch, N = Number(process.argv[2]) || 12;
const rnd = (a) => a[Math.floor(Math.random() * a.length)];
const play = (r) => { let g = 0; while (r.type !== 'death' && g++ < 900) { if (r.type === 'node') { const o = E.choices(r.node); E.choose(rnd(o).i); r = E.flush(); } else r = E.nextYear(); } assert(r.type === 'death'); };
const add = (o, k) => { o[k] = (o[k] || 0) + 1; };
const titles = {}, ends = {}; let n = 0, mir = 0, apart = 0, people = 0, rew = 0, dreams = 0, size = 0, ms = 0, sample = [];
for (let i = 0; i < N; i++) for (const c of JY.CHARS.filter((x) => x.arc)) {
  E.reset(); E.startLife(c.id, i % 2 ? { fromAge: 10 } : undefined); play(E.nextYear());
  const { W, L } = E.get(), before = JSON.stringify([W, L]), t0 = Date.now();
  B.mirror(); ms = Math.max(ms, Date.now() - t0);
  assert.strictEqual(JSON.stringify([E.get().W, E.get().L]), before, '推演改动了江湖');
  dreams += L.log.filter((e) => e.k === 'mirror').length;
  const life = E.finish('好'); n++;
  assert(life.tale && life.bye.length && !/[{}]|undefined/.test(JSON.stringify([life.tale, life.bye, life.apart || 0]).replace(/[{}](?=["\],:]|$)|(?<=[\[,:]|^)\{/g, '')), c.name + ' 结局文字不完整');
  if (/与父母一同殉城|与黄蓉一同殉城|与郭靖一同殉城/.test(life.cause)) assert(!life.bye.some((b) => /郭靖|黄蓉/.test(b.t)), '同年去世的人来送葬了');
  add(titles, life.tale.t); add(ends, life.id + (life.end ? life.end.id : ''));
  if (life.mirror) { mir++; if (life.apart && (life.apart.people.length || life.apart.only.length || life.apart.mine.length)) apart++; people += life.apart ? life.apart.people.length : 0; }
  if (i === 0) sample.push(life);
  size = Math.max(size, (store['jianghuyimeng.forks.v1'] || '').length);
  const list = B.forks(life);
  if (list.length && i % 2) {
    const f = rnd(list); assert(B.rewind(f.id));
    const p = E.peek(); assert(p.type === 'node' && p.node.id === f.id, c.name + ' 回到的不是那个岔口 ' + f.id);
    assert(!E.get().W.played.includes(c.id) && !E.get().W.dead[c.id], '重活时自己还算死着');
    const o = E.choices(p.node).filter((x) => x.i !== B.before(p.node)); E.choose(rnd(o).i); play(E.flush());
    assert(!E.get().L.log.some((e) => e.pre), c.name + '：第一次轮回就出现“前世所改”');
    const again = E.finish('再来'); rew++;
    assert(again.tale.t !== life.tale.t, '两支人生重名');
    const next = E.available();
    if (next.length) { E.startLife(rnd(next).id); assert(B.forks(again).length === 0, '投了下一世还能回去'); }
  }
}
console.log(n + ' 世：图鉴结局 ' + Object.keys(ends).length + ' 种；独有名号 ' + Object.keys(titles).length + ' 种，最多的一种 ' + Math.max(...Object.values(titles)) + ' 次');
console.log('另一个江湖 ' + mir + ' 条，和自己的江湖有差别的 ' + apart + '，平均 ' + (people / mir).toFixed(1) + ' 人命运不同；平均 ' + (dreams / n).toFixed(1) + ' 次梦；推演最慢 ' + ms + ' 毫秒；岔口存档最大 ' + Math.round(size / 1024) + ' KB；重活 ' + rew + ' 次');
if (process.argv[3]) sample.forEach((l) => console.log('\n## ' + l.tale.t + ' — ' + l.tale.d + '\n  ' + l.bye.map((b) => b.t).join('\n  ') + '\n  > 另一个：' + (l.mirror ? l.mirror.end + ' ' + l.mirror.to + '｜' + l.mirror.o : '') + '\n  ' + JSON.stringify(l.apart)));
console.log('没有发现问题。');
