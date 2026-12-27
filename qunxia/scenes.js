/* 群侠 · 破庙：开篇、最后一夜、开始页用的动画像素场景
 * QX.drawTemple(canvas, 秒数, { w, h, mode: 'night' | 'dawn', torch: 0–1 火把走到哪儿, kids 是不是孩子, both 他在不在, robe [你, 他] })
 * QX.playTemple(canvas, 取参数的函数)：按 10 帧画，画布离开页面就停；系统要求减少动态效果时只画一张。
 * 地点表里的 scene: 'pomiao' 走 JY.addScenes（静态，平时用不到）。 */
(function () {
  'use strict';
  const JY = (window.JY = window.JY || {}), QX = (window.QX = window.QX || {}); // 大厅只载这一个文件
  const mix = (a, b, t) => { const p = (h, s) => (parseInt(h.slice(1), 16) >> s) & 255; const m = (s) => Math.round(p(a, s) * (1 - t) + p(b, s) * t); return 'rgb(' + m(16) + ',' + m(8) + ',' + m(0) + ')'; };
  function rnd(n) { let s = (n * 9301 + 49297) % 233280; return () => { s = (s * 9301 + 49297) % 233280; return s / 233280; }; }

  function person(p, x, y, robe, kid, hair, face) { // 8 点像素的小人；kid 矮一截。face：1 朝右 -1 朝左
    const h = kid ? 9 : 14, top = y - h;
    p(x, top + 4, 5, h - 6, robe); p(x - 1, top + 5, 1, h - 9, robe); p(x + 5, top + 5, 1, h - 9, robe);
    p(x, y - 2, 2, 2, '#2a2420'); p(x + 3, y - 2, 2, 2, '#2a2420');
    p(x + 1, top, 4, 4, '#e2b98e'); p(x + 1, top - 1, 4, 2, '#241a14'); p(face > 0 ? x : x + 4, top, 1, 3, '#241a14');
    if (hair) p(face > 0 ? x - 1 : x + 5, top + 1, 1, 4, '#241a14'); else p(x + 2, top - 3, 2, 2, '#241a14');
    p(face > 0 ? x + 4 : x + 1, top + 2, 1, 1, '#2a2020');
  }

  QX.drawTemple = (cv, t, o) => {
    o = o || {};
    const W = o.w || 240, H = o.h || 96, c = cv.getContext('2d');
    if (cv.width !== W) cv.width = W; if (cv.height !== H) cv.height = H;
    c.imageSmoothingEnabled = false;
    const p = (x, y, w, h, col) => { c.fillStyle = col; c.fillRect(Math.round(x), Math.round(y), Math.round(w), Math.round(h)); };
    const dawn = o.mode === 'dawn', G = H - 16, bx = W - 118; // bx：庙的左墙
    // 天
    for (let y = 0; y < G; y++) p(0, y, W, 1, dawn ? mix('#7f93b4', '#f0c9a6', y / G) : mix('#0b1020', '#27324f', y / G));
    let r = rnd(7);
    if (!dawn) for (let i = 0; i < 22; i++) { const x = r() * W, y = r() * H * 0.35; if ((i + Math.floor(t * 2)) % 9) p(x, y, 1, 1, '#8b98bd'); }
    // 远山，顶上有雪
    const hill = (base, amp, col, snow, f, ph) => { for (let x = 0; x < W; x++) { const y = base - Math.abs(Math.sin(x * f + ph)) * amp - Math.sin(x * f * 2.7 + ph) * amp * 0.25; p(x, y, 1, G - y, col); p(x, y, 1, 2 + (x % 3), snow); } };
    hill(G - 14, 26, dawn ? '#7c86a0' : '#1b2338', dawn ? '#eef2f8' : '#55627f', 0.022, 1.2);
    hill(G - 4, 20, dawn ? '#69748c' : '#141a2b', dawn ? '#ffffff' : '#6d7a99', 0.035, 0.3);
    // 山路和坡：从左下绕到庙门
    const road = (k) => { const x = 4 + k * (bx - 16), y = G + 9 - k * 9 - Math.sin(k * Math.PI * 2.5) * 5; return [x, y]; };
    p(0, G, W, H - G, dawn ? '#e9eef6' : '#3b4763'); p(0, G, W, 1, dawn ? '#ffffff' : '#7a88aa');
    for (let k = 0; k <= 1; k += 0.012) { const [x, y] = road(k); p(x, y, 4, 1, dawn ? '#c9d2e2' : '#2c3650'); }
    // 两串脚印（天亮）
    if (dawn) for (let k = 0; k < 14; k++) { p(bx - 8 - k * 7, G + 5 + (k % 2), 2, 1, '#aab6cc'); p(bx - 4 - k * 5, G + 9 + (k % 2) + k * 0.2, 2, 1, '#aab6cc'); }
    // 松树
    for (const [x, s] of [[20, 1], [58, 0.8], [bx - 22, 1.1]]) for (let i = 0; i < 4; i++) { const w = (14 - i * 3) * s; p(x - w / 2, G - 4 - i * 5 * s, w, 5 * s, dawn ? '#31493f' : '#131f22'); p(x - w / 2, G - 4 - i * 5 * s, w, 1, dawn ? '#ffffff' : '#7886a5'); }
    // 庙：剖开看得见里头
    const f = dawn ? 0.55 : 1, fl = 0.86 + 0.14 * Math.sin(t * 9) * Math.sin(t * 5.3 + 1), wall = dawn ? '#6d5f55' : '#2a211f';
    p(bx, G - 44, 108, 44, wall);
    const fx = bx + 46;
    if (o.fire !== false) for (let i = 9; i > 0; i--) { c.fillStyle = 'rgba(255,' + (120 + i * 6) + ',60,' + (0.055 * f * fl).toFixed(3) + ')'; const q = i * 6.5 * fl; c.fillRect(Math.max(bx + 3, fx - q), Math.max(G - 42, G - q * 0.8), Math.min(q * 2, 102), Math.min(q * 0.8, 42)); }
    for (const x of [bx, bx + 34, bx + 70, bx + 104]) p(x, G - 44, 4, 44, dawn ? '#7e3f33' : '#4a2620');
    // 屋顶，破了一个窟窿，积着雪
    for (let i = 0; i < 12; i++) { const y = G - 45 - i, x0 = bx - 10 + i * 3, w = 128 - i * 6; p(x0, y, w, 1, dawn ? '#3c4552' : '#151b28'); p(x0, y, 4, 1, dawn ? '#fff' : '#7482a3'); p(x0 + w - 4, y, 4, 1, dawn ? '#fff' : '#7482a3'); }
    p(bx + 22, G - 57, 64, 2, dawn ? '#ffffff' : '#8a98b8'); p(bx - 12, G - 45, 132, 2, dawn ? '#4b5462' : '#1c2434'); p(bx - 14, G - 47, 6, 2, dawn ? '#4b5462' : '#1c2434'); p(bx + 116, G - 47, 6, 2, dawn ? '#4b5462' : '#1c2434');
    p(bx + 58, G - 56, 9, 12, dawn ? '#b9b4bd' : '#1a2238');
    // 神像：断了一条胳膊，背后是黑窟窿
    const sx = bx + 80; p(sx - 3, G - 8, 24, 8, dawn ? '#5a4a3e' : '#3a2d24'); p(sx + 15, G - 26, 6, 18, '#0a0808'); p(sx + 3, G - 28, 11, 20, dawn ? '#9a8252' : '#6d5a38'); p(sx + 5, G - 35, 7, 7, dawn ? '#b0965e' : '#806a42'); p(sx + 6, G - 32, 1, 1, '#221a12'); p(sx + 10, G - 32, 1, 1, '#221a12'); p(sx, G - 24, 3, 10, dawn ? '#9a8252' : '#6d5a38');
    if (o.arm) p(sx + 14, G - 24, 3, 10, dawn ? '#9a8252' : '#6d5a38');
    // 火堆
    if (o.fire !== false) { p(fx - 5, G - 2, 12, 2, '#3a2418'); if (!dawn) { const j = Math.floor(t * 10) % 3; p(fx - 3, G - 6 - j, 8, 5 + j, '#e8622e'); p(fx - 1, G - 9 - ((j + 1) % 3), 4, 6, '#ffb347'); p(fx, G - 5, 2, 3, '#fff0b0'); } else p(fx - 1, G - 4, 3, 2, '#e8622e'); }
    // 人
    const robe = o.robe || ['#6a6f7a', '#8a6a5a'], hair = o.hair || [0, 1];
    if (o.kids !== null) {
      if (o.out) { person(p, bx - 20, G + 6, robe[0], o.kids, hair[0], -1); if (o.both !== false) person(p, bx + 6, G + 1, robe[1], o.kids, hair[1], -1); }
      else { person(p, fx - 17, G, robe[0], o.kids, hair[0], 1); if (o.both !== false) person(p, fx + 12, G, robe[1], o.kids, hair[1], -1); }
      if (o.bag) { p(fx - 9, G - 4, 5, 4, '#3a62a8'); p(fx - 7, G - 5, 1, 1, '#5f8ad0'); }
    }
    // 山下的火把，一点一点往上来
    if (o.torch != null && !dawn) for (let i = 0; i < 6; i++) { const k = Math.max(0, Math.min(0.94, o.torch - i * 0.07)); if (k <= 0) continue; const [x, y] = road(k), w = Math.sin(t * 8 + i * 2); c.fillStyle = 'rgba(255,150,70,.18)'; c.fillRect(x - 4, y - 14, 10, 10); p(x, y - 6, 2, 6, '#0c0f18'); p(x, y - 11 + (w > 0 ? 0 : 1), 2, 3, '#ff9a4a'); p(x, y - 9, 1, 1, '#ffe9a8'); }
    // 雪
    r = rnd(23);
    const n = dawn ? 14 : 90;
    for (let i = 0; i < n; i++) { const sp = 7 + r() * 13, x0 = r() * W, y0 = r() * H, d = r() * 6; const y = (y0 + t * sp) % H, x = (x0 + Math.sin(t * 0.7 + d) * 5 - t * 3 % W + W * 4) % W; const inside = x > bx + 2 && x < bx + 106 && y > G - 44 && y < G && !(x > bx + 57 && x < bx + 68); if (!inside) p(x, y, r() < 0.25 ? 2 : 1, 1, dawn ? '#ffffff' : '#c7d2ea'); }
  };

  const calm = () => { try { return matchMedia('(prefers-reduced-motion: reduce)').matches; } catch (e) { return false; } };
  let run = 0;
  QX.playTemple = (cv, get) => {
    const id = ++run, t0 = performance.now(); let last = -1;
    const base = QX._templeT || 0;
    const tick = (now) => {
      if (id !== run || !cv.isConnected) return;
      const t = base + (now - t0) / 1000;
      if (Math.floor(t * 10) !== last) { last = Math.floor(t * 10); QX._templeT = t; QX.drawTemple(cv, t, get(t)); }
      requestAnimationFrame(tick);
    };
    QX.drawTemple(cv, base, get(base));
    if (!calm()) requestAnimationFrame(tick);
  };
  if (JY.addHero) JY.addHero('qunxia', { draw: (cv, t, o) => QX.drawTemple(cv, t, Object.assign({ mode: 'night', kids: true, bag: true, torch: 0.3 + 0.2 * Math.sin(t * 0.15) }, o)) });
  if (JY.addScenes) JY.addScenes({
    pomiao: (c, r) => { JY.pxKit.peaks(c, r, '#3a4258', '#dfe6ec', 4, 26); JY.pxKit.ground(c, '#8a94a8', 'snow'); JY.pxKit.hall(c, 120, 60, '#4a2620', '#1c2434', 1); },
  });
})();
