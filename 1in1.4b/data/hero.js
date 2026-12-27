/* 十四亿分之一 · 首页大图：夜里的居民楼，每隔几秒有一扇窗亮起来，那是又一个孩子出生了。
 * 出生的速度按首页说的“今年约九百万”折算：9,000,000 ÷ 365 ÷ 86400 ≈ 每 3.5 秒一个。 */
(function () {
  'use strict';
  const JY = window.JY, RATE = 9e6 / 365 / 86400;
  JY.addHero('1in1.4b', {
    live: (s) => { const T = JY.GAME && JY.GAME.heroCount, n = Math.floor(s * RATE); return T && n > 0 ? T.replace('{n}', n) : ''; },
    draw: (cv, t, o) => {
      const W = o.w || 340, H = o.h || 128, { c, p, sky, rnd } = JY.heroKit(cv, W, H), G = H - 14;
      sky('#0b1126', '#3a3557', G);
      let r = rnd(5);
      for (let i = 0; i < 40; i++) { const x = r() * W, y = r() * H * 0.45; if ((i + Math.floor(t * 1.5)) % 11) p(x, y, 1, 1, '#8a95bd'); }
      p(W * 0.6, 12, 9, 9, '#f3e7b0'); p(W * 0.6 + 1, 11, 7, 11, '#f3e7b0'); p(W * 0.6 - 1, 13, 11, 7, '#f3e7b0'); p(W * 0.6 + 3, 14, 3, 3, '#dccb8c');
      // 远处一排楼
      r = rnd(31); for (let x = -4; x < W;) { const w = 12 + r() * 16, h = 24 + r() * 34; p(x, G - h, w, h, '#1a1f3a'); for (let k = 0; k < h / 5; k++) if (r() < 0.45) p(x + 2 + r() * (w - 5), G - h + 3 + k * 5, 2, 1, '#8a7a4e'); x += w + 1; }
      // 近处的居民楼：一格一扇窗
      const wins = []; r = rnd(77);
      const tower = (x, w, h, col) => {
        p(x, G - h, w, h, col); p(x, G - h, w, 1, '#4a5070'); p(x + w - 2, G - h, 2, h, 'rgba(0,0,0,.25)');
        for (let y = G - h + 5; y < G - 8; y += 8) for (let u = x + 4; u < x + w - 6; u += 8) { wins.push([u, y]); const on = r() < 0.34 || (r() < 0.12 && Math.floor(t / 7 + r() * 9) % 2); p(u, y, 5, 4, on ? (r() < 0.5 ? '#f2c766' : '#e0a24e') : '#10142a'); p(u, y + 4, 5, 1, '#3b4160'); if (on && r() < 0.3) p(u + 1, y + 1, 1, 3, '#7a4a30'); }
        p(x + w * 0.4, G - 7, 6, 7, '#0c0f20');
      };
      const left = W > 260 ? W * 0.45 : 0, span = W - left;
      tower(left + span * 0.02, 44, 62, '#2b3050'); tower(left + span * 0.02 + 48, 36, 82, '#262b49'); 
      const hx = left + span * 0.02 + 88; // 医院
      p(hx, G - 50, 52, 50, '#cfd5e2'); p(hx, G - 50, 52, 2, '#eef1f8'); p(hx + 20, G - 62, 12, 12, '#eef1f8'); p(hx + 25, G - 60, 2, 8, '#d0473a'); p(hx + 22, G - 57, 8, 2, '#d0473a');
      const hw = []; for (let y = G - 44; y < G - 12; y += 9) for (let u = hx + 5; u < hx + 46; u += 9) { hw.push([u, y]); p(u, y, 6, 5, '#6f7d9c'); }
      p(hx + 20, G - 10, 12, 10, '#f2c766'); p(hx + 25, G - 10, 1, 10, '#a77d3a');
      tower(hx + 56, 40, 70, '#2b3050'); if (hx + 100 < W) tower(hx + 100, 46, 54, '#262b49');
      // 每 3.5 秒，医院亮起一扇窗：先是一小团粉色的光
      const beat = t * RATE, k = Math.floor(beat), f = beat - k;
      for (let j = 0; j < 7; j++) { const [u, y] = hw[(k - j + 7000) * 7 % hw.length]; p(u, y, 6, 5, j === 0 ? (f < 0.35 ? '#ffd2dc' : '#ffb7c5') : '#f6d58a'); if (j === 0 && f < 0.5) { c.fillStyle = 'rgba(255,170,190,' + (0.35 * (1 - f * 2)).toFixed(2) + ')'; const q = 4 + f * 14; c.fillRect(u + 3 - q, y + 2 - q, q * 2, q * 2); } }
      // 地面、路灯、一辆回家的电动车
      p(0, G, W, H - G, '#171b30'); p(0, G, W, 1, '#4a5070'); for (let x = 6; x < W; x += 16) p(x, G + 8, 7, 1, '#5a5f7c');
      for (let x = 18; x < W; x += 58) { p(x, G - 16, 1, 16, '#5a5f7c'); p(x - 2, G - 17, 5, 1, '#5a5f7c'); p(x - 2, G - 16, 2, 1, '#ffe9a8'); c.fillStyle = 'rgba(255,220,140,.07)'; for (let q = 0; q < 14; q++) c.fillRect(x - 2 - q * 0.5, G - 15 + q, 3 + q, 1); }
      const bx = (t * 16) % (W + 60) - 30, by = G + 6;
      p(bx, by - 3, 9, 2, '#c8566a'); p(bx, by - 1, 2, 2, '#0c0f20'); p(bx + 7, by - 1, 2, 2, '#0c0f20'); p(bx + 3, by - 8, 3, 5, '#3f6fa8'); p(bx + 3, by - 11, 3, 3, '#e9c49a'); p(bx + 3, by - 12, 3, 1, '#e0b84e'); p(bx + 9, by - 4, 3, 1, '#ffe9a8');
    },
  });
})();
