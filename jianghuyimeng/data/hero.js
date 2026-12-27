/* 江湖一梦 · 首页大图：月亮底下，两座山头，两个人隔着江比剑。
 * 每六秒一个来回：各自起手，跃到江心，剑光一闪，落到对面的山头。 */
(function () {
  'use strict';
  const JY = window.JY;
  JY.addHero('jianghuyimeng', {
    draw: (cv, t, o) => {
      const W = o.w || 340, H = o.h || 128, { c, p, sky, rnd } = JY.heroKit(cv, W, H), G = H - 22;
      sky('#0c1326', '#40506e', G);
      let r = rnd(9);
      for (let i = 0; i < 34; i++) { const x = r() * W, y = r() * H * 0.4; if ((i + Math.floor(t)) % 13) p(x, y, 1, 1, '#93a0c4'); }
      const wide = W > 260, cx = wide ? W * 0.74 : W * 0.52, R = 22, my = 34;
      for (let y = -R; y <= R; y++) { const w = Math.sqrt(R * R - y * y); p(cx - w, my + y, w * 2, 1, '#f4ecc8'); }
      p(cx - 9, my - 7, 7, 4, '#e2d7a6'); p(cx + 4, my + 5, 8, 4, '#e2d7a6'); p(cx + 2, my - 14, 4, 2, '#e2d7a6');
      const cl = (y, sp, col) => { const x = ((t * sp) % (W + 90)) - 90; p(x, y, 70, 2, col); p(x + 12, y - 2, 38, 2, col); p(x + 20, y + 2, 34, 1, col); };
      cl(26, 3, 'rgba(120,136,170,.55)');
      // 远山
      const ridge = (b, a, f, ph, col) => { for (let x = 0; x < W; x++) { const y = b - Math.abs(Math.sin(x * f + ph)) * a - Math.abs(Math.sin(x * f * 2.3 + ph * 2)) * a * 0.3; p(x, y, 1, G - y, col); } };
      ridge(G - 6, 34, 0.016, 0.6, '#2c3a56'); ridge(G - 2, 22, 0.027, 2.1, '#1f2a42');
      // 江，月影
      p(0, G, W, H - G, '#1a2740'); for (let i = 0; i < 9; i++) { const w = 26 - i * 2 + Math.sin(t * 2 + i) * 5; p(cx - w / 2, G + 1 + i * 2, w, 1, 'rgba(244,236,200,' + (0.5 - i * 0.045).toFixed(2) + ')'); }
      r = rnd(3); for (let i = 0; i < 26; i++) p((r() * W + t * 4) % W, G + 2 + r() * 18, 5, 1, '#2b3d5e');
      // 两座山头
      const crag = (x, h, w) => { for (let y = 0; y < h; y++) { const k = y / h, ww = w * (0.42 + k * 0.6); p(x - ww / 2 + Math.sin(y * 0.9) * 1.5, G + 4 - h + y, ww, 1, k < 0.08 ? '#6d7d6a' : y % 7 < 2 ? '#161d2c' : '#111725'); } };
      const ax = cx - (wide ? 52 : 62), bx = cx + 58, ah = 50, bh = 42;
      crag(ax, ah, 40); crag(bx, bh, 44);
      const pine = (x, y, d) => { p(x, y - 14, 2, 14, '#2a2018'); p(x + (d > 0 ? 0 : -10), y - 15, 12, 2, '#24453a'); p(x + (d > 0 ? 3 : -13), y - 11, 11, 2, '#1e3a31'); p(x - 3, y - 18, 8, 3, '#2a5043'); };
      pine(ax - 9, G + 5 - ah, -1); pine(bx + 9, G + 5 - bh, 1);
      // 两个人
      const per = 6, k = Math.floor(t / per), s = (t % per) / per, sw = k % 2; // sw：这一回谁从左边起
      const top = { a: [ax + 5, G + 4 - ah], b: [bx - 6, G + 4 - bh] };
      const pos = (from, to, lift) => { if (s < 0.3) return [from[0], from[1], 0]; if (s > 0.62) return [to[0], to[1], 0]; const q = (s - 0.3) / 0.32; return [from[0] + (to[0] - from[0]) * q, from[1] + (to[1] - from[1]) * q - Math.sin(q * Math.PI) * lift, 1]; };
      const A = pos(sw ? top.b : top.a, sw ? top.a : top.b, 34), B = pos(sw ? top.a : top.b, sw ? top.b : top.a, 27);
      const man = ([x, y, air], robe, d, hair) => {
        p(x - 2, y - 9, 5, 7, robe); if (air) { p(x - d * 6, y - 8, 5, 3, robe); p(x - d * 9, y - 7, 3, 1, robe); } else { p(x - 2, y - 2, 2, 2, '#1a1410'); p(x + 1, y - 2, 2, 2, '#1a1410'); }
        p(x - 1, y - 13, 4, 4, '#e6bd92'); p(x - 1, y - 14, 4, 2, '#17110d'); if (hair) p(x - (d > 0 ? 2 : -3), y - 13, 1, 6, '#17110d'); else p(x, y - 16, 2, 2, '#17110d');
        const sx = x + (d > 0 ? 4 : -9), sy = y - 7 + (s < 0.3 ? 2 : 0); for (let i = 0; i < 7; i++) p(sx + i, sy - (d > 0 ? i : 6 - i) * 0.6, 1, 1, '#eaf2ff');
      };
      const d1 = (sw ? -1 : 1); man(A, '#e9e6da', s > 0.62 ? -d1 : d1, 1); man(B, '#a63f4c', s > 0.62 ? d1 : -d1, 0);
      // 江心交错的一剑
      if (s > 0.43 && s < 0.53) { const q = (s - 0.43) / 0.1, mx = (A[0] + B[0]) / 2, y = (A[1] + B[1]) / 2 - 7, L = 26 * Math.sin(q * Math.PI); for (let i = -L; i < L; i++) p(mx + i, y - i * 0.35, 1, 1, '#ffffff'); c.fillStyle = 'rgba(255,255,255,' + (0.16 * Math.sin(q * Math.PI)).toFixed(2) + ')'; c.fillRect(0, 0, W, H); for (let i = 0; i < 6; i++) p(mx + Math.cos(i * 1.05) * q * 16, y + Math.sin(i * 1.05) * q * 12, 1, 1, '#ffe9a8'); }
      // 一条船，一个打瞌睡的艄公；落花
      const ox = wide ? W * 0.3 + Math.sin(t * 0.2) * 10 : W * 0.2 + Math.sin(t * 0.2) * 5, oy = G + 12 + Math.sin(t * 1.3); p(ox, oy, 26, 3, '#3a2a1e'); p(ox + 2, oy + 3, 22, 1, '#241a12'); p(ox + 6, oy - 5, 11, 5, '#6b5436'); p(ox + 20, oy - 5, 3, 5, '#4a5a6a'); p(ox + 19, oy - 7, 5, 2, '#b39a5e');
      r = rnd(41); for (let i = 0; i < 24; i++) { const sp = 5 + r() * 8, x0 = r() * W, y0 = r() * H, q = r() * 6; p((x0 + t * (6 + sp) + Math.sin(t + q) * 6) % W, (y0 + t * sp) % H, r() < 0.4 ? 2 : 1, 1, '#e8a0b4'); }
    },
  });
})();
