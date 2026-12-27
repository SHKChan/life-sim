/* 共用：首页大图的播放器。每个游戏在自己的 data/hero.js 里登记一张会动的像素画，首页和大厅的卡片都用它。
 * JY.addHero(游戏 id, { draw(画布, 秒数, { w, h }), live(秒数) 可选：大图下面一行会变的字 })
 * JY.playHero(画布, 游戏 id, { w, h }, 放字的元素)：每秒 10 帧，画布离开页面就停；系统要求减少动态效果时只画一张。 */
(function () {
  'use strict';
  const JY = (window.JY = window.JY || {});
  JY.HEROES = JY.HEROES || {};
  JY.addHero = (id, o) => { JY.HEROES[id] = o; };
  JY.calm = () => { try { return matchMedia('(prefers-reduced-motion: reduce)').matches; } catch (e) { return false; } };
  const opened = Date.now(); // 换页面、重画都从打开那一刻算起
  let clock = 0;
  JY.playHero = (cv, id, o, line) => {
    const H = JY.HEROES[id]; if (!H || !cv) return;
    const t0 = performance.now(), base = clock; let last = -1, said = '';
    const frame = (t) => {
      H.draw(cv, t, o || {});
      if (line && H.live) { const s = H.live((Date.now() - opened) / 1000); if (s !== said) { said = s; line.textContent = s; } }
    };
    const tick = (now) => {
      if (!cv.isConnected) return;
      const t = base + (now - t0) / 1000, k = Math.floor(t * 10);
      if (k !== last && !document.hidden) { last = k; clock = Math.max(clock, t); frame(t); }
      requestAnimationFrame(tick);
    };
    frame(base + 2);
    if (!JY.calm()) requestAnimationFrame(tick);
  };
  // 画画用的小工具：整数格子、颜色渐变、可复现的随机数
  JY.heroKit = (cv, W, H) => {
    if (cv.width !== W) cv.width = W; if (cv.height !== H) cv.height = H;
    const c = cv.getContext('2d'); c.imageSmoothingEnabled = false;
    const p = (x, y, w, h, col) => { c.fillStyle = col; c.fillRect(Math.round(x), Math.round(y), Math.round(w), Math.round(h)); };
    const mix = (a, b, t) => { const v = (h, s) => (parseInt(h.slice(1), 16) >> s) & 255, m = (s) => Math.round(v(a, s) * (1 - t) + v(b, s) * t); return 'rgb(' + m(16) + ',' + m(8) + ',' + m(0) + ')'; };
    const sky = (top, bot, g) => { for (let y = 0; y < g; y++) p(0, y, W, 1, mix(top, bot, y / g)); };
    const rnd = (n) => { let s = (n * 9301 + 49297) % 233280; return () => { s = (s * 9301 + 49297) % 233280; return s / 233280; }; };
    return { c, p, mix, sky, rnd };
  };
})();
