/* 群侠 · 把一局画成一页书：结局的分享图（canvas，纯本地）
 * QX.bookImage(b, o)：b 是 S.over.book（或书架上的一本），o = { name, relics, url, site }。返回 canvas，宽 1080，高按回目多少定。 */
(function () {
  'use strict';
  const QX = window.QX;
  const SERIF = '"Noto Serif SC","Songti SC","STSong","SimSun",serif';
  function wrap(c, text, w) {
    const out = [];
    for (const para of String(text).split('\n')) { let line = ''; for (const ch of para) { if (c.measureText(line + ch).width > w && !'，。！？：；、”）'.includes(ch)) { out.push(line); line = ch; } else line += ch; } out.push(line); }
    return out;
  }
  QX.bookImage = (b, o) => {
    const W = 1080, cv = document.createElement('canvas'), c = cv.getContext('2d');
    c.font = '34px ' + SERIF;
    const words = wrap(c, b.text, W - 200), rows = b.ch.length;
    const H = 520 + 130 + rows * 62 + 70 + words.length * 54 + 130;
    cv.width = W; cv.height = H;
    // 纸
    c.fillStyle = '#f3ead6'; c.fillRect(0, 0, W, H);
    let s = 11; const r = () => { s = (s * 9301 + 49297) % 233280; return s / 233280; };
    for (let i = 0; i < 2600; i++) { c.fillStyle = 'rgba(120,90,50,' + (r() * 0.06).toFixed(3) + ')'; c.fillRect(r() * W, r() * H, 1 + r() * 3, 1 + r() * 2); }
    // 题图
    const art = document.createElement('canvas');
    QX.drawTemple(art, 3.4, Object.assign({ w: 270, h: 105, mode: 'night', kids: true, bag: true, torch: 0.55 }, b.art || {}));
    c.imageSmoothingEnabled = false; c.drawImage(art, 0, 0, W, 420);
    const g = c.createLinearGradient(0, 330, 0, 420); g.addColorStop(0, 'rgba(243,234,214,0)'); g.addColorStop(1, '#f3ead6'); c.fillStyle = g; c.fillRect(0, 330, W, 91);
    // 书名和名号
    c.textBaseline = 'alphabetic'; c.fillStyle = '#221a12'; c.textAlign = 'left';
    c.font = '900 92px ' + SERIF; c.fillText(b.t, 82, 516);
    c.font = '38px ' + SERIF; c.fillStyle = '#6a4a26'; c.fillText('人称「' + b.epi + '」', 100, 582);
    // 印章：结局。放不下就换成两行
    const seal = b.title.split(' · '); c.font = '700 34px ' + SERIF; const sw = Math.max(...seal.map((x) => c.measureText(x).width)) + 36;
    c.fillStyle = '#b3372a'; c.fillRect(W - 100 - sw, 440, sw, 44 * seal.length + 16); c.fillStyle = '#f7efe0'; c.textAlign = 'center'; seal.forEach((x, i) => c.fillText(x, W - 100 - sw / 2, 482 + i * 44));
    // 回目
    let y = 660; c.textAlign = 'left';
    c.strokeStyle = '#c9b48a'; c.lineWidth = 2; c.beginPath(); c.moveTo(100, y - 44); c.lineTo(W - 100, y - 44); c.stroke();
    b.ch.forEach((x) => { c.font = '28px ' + SERIF; c.fillStyle = '#9a7a48'; c.fillText(x.n, 100, y + 6); c.font = '36px ' + SERIF; c.fillStyle = '#2a2018'; c.fillText(x.a + '　' + x.b, 260, y + 6); y += 62; });
    c.beginPath(); c.moveTo(100, y - 14); c.lineTo(W - 100, y - 14); c.stroke(); y += 50;
    c.font = '34px ' + SERIF; c.fillStyle = '#3a2e22'; words.forEach((x) => { c.fillText(x, 100, y); y += 54; });
    // 落款
    y = H - 96; c.font = '30px ' + SERIF; c.fillStyle = '#6a4a26'; c.fillText('信物 ' + o.relics + '/14　·　《群侠》', 100, y);
    c.font = '26px ' + SERIF; c.fillStyle = '#8a6a42'; c.fillText('你的江湖，会写成哪一本？', 100, y + 42);
    c.textAlign = 'right'; c.fillText((o.url || '').replace(/^https?:\/\//, ''), W - 100, y + 42);
    return cv;
  };
})();
