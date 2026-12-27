#!/usr/bin/env python3
"""岔路的画面验收：真实点击走完一世，截分岔画面、“另一个你”、墓志页、人生树，再从岔口重活一次。
   python3 share/tools/shot-fork.py [游戏=1in1.4b] [语言=zh] [主题=dark]      需要 playwright 和 Chrome（环境变量 CHROME）"""
import os, sys, pathlib
from playwright.sync_api import sync_playwright
root = pathlib.Path(__file__).resolve().parents[2]
game, lang, theme = (sys.argv[1:] + ['1in1.4b', 'zh', 'dark'][len(sys.argv) - 1:])[:3]
out = root / game / 'docs/validation'; out.mkdir(parents=True, exist_ok=True)
with sync_playwright() as p:
    b = p.chromium.launch(executable_path=os.environ.get('CHROME', '/usr/bin/google-chrome'), args=['--allow-file-access-from-files'])
    for name, w, h in (('pc', 1360, 900), ('phone', 390, 844)):
        mirror = '.mirror-bar' if name == 'phone' else '.mirror-card'; c = b.new_context(viewport={'width': w, 'height': h}); pg = c.new_page(); errs = []
        pg.on('pageerror', lambda e: errs.append(str(e)))
        pg.add_init_script("localStorage.setItem('vibe.lang','%s');localStorage.setItem('%s.theme','%s');" % (lang, game, theme))
        shot = lambda k, full=False: pg.screenshot(path=str(out / f'fork-{k}-{name}-{lang}-{theme}.png'), full_page=full)
        pg.goto((root / game / 'index.html').as_uri(), wait_until='load')
        cut = []
        def live(till, stop=None):
            for _ in range(400):
                if pg.query_selector('#wd-0'): return True
                if pg.query_selector('.split'):
                    if not cut: cut.append(1); pg.wait_for_timeout(1200); shot('split')
                    pg.keyboard.press('x'); assert not pg.query_selector('.split'), '分岔画面跳不过去'; continue
                if pg.query_selector('.decide'):
                    if stop and pg.query_selector(mirror) and pg.evaluate('JY.G.age') >= stop: return False
                    n = len(pg.query_selector_all('.decide .choice')); pg.click(f'#ch-{min(1, n - 1)}'); continue
                if pg.query_selector('#c-next:not([disabled])'): pg.click('#c-next')
                pg.wait_for_timeout(15)
            raise SystemExit('没有走完')
        pg.click('#h-random'); pg.click('#w-begin'); pg.click('#c-pause') if pg.query_selector('#c-pause') else None
        live('', 34 if game == '1in1.4b' else 20); shot('life'); pg.click('#d-peek'); pg.locator(mirror).scroll_into_view_if_needed(); shot('mirror')
        pg.click('#d-open'); live('')
        pg.click('#wd-0'); pg.click('#rv-close') if pg.query_selector('#rv-close') else None
        pg.wait_for_timeout(1900); shot('end', True)
        pg.locator('.fork').nth(2).click(); pg.wait_for_timeout(200)
        assert pg.query_selector('.decide .tag.was'), '没有标出上一次的选择'
        shot('again'); live(''); pg.click('#wd-0'); pg.click('#rv-close') if pg.query_selector('#rv-close') else None
        pg.wait_for_timeout(1900); shot('tree', True)
        over = pg.evaluate('document.documentElement.scrollWidth - innerWidth')
        assert len(pg.query_selector_all('.bye-card')) == 1 and len(pg.query_selector_all('.fork-card')) == 1, '卡片重复'
        print(name, '横向溢出', over, '报错', errs[:3]); assert not errs and over <= 0
        c.close()
    b.close()
