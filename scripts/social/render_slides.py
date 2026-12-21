"""Render the 5 text slides from a JSON config.

usage: python3 render_slides.py <config.json> <outdir>                    4:5 stills (1080x1350)
       python3 render_slides.py <config.json> <outdir> --reel             9:16 animated frames (1080x1920)
       python3 render_slides.py <config.json> <outdir> --reel --overlay   same, transparent PNGs for video backgrounds

config: {brand, handle, accent, swipe?, fps?, slides: [{kicker, big, small, cta?, disclaimer?, secs?}]}
swipe: show a "swipe →" hint (for carousels; off for reels, which auto-advance)

Stills are written as slide-N.jpg. In --reel mode each slide is animated (accent
bar draws in, headline lands by ~0.35s, body and CTA follow, then a slow push-in)
and written as frames/slide-N/0001.jpg... for `secs` seconds at `fps` (default 30).
With --overlay the page is transparent apart from a dark scrim, and frames are
PNGs (0001.png...) meant to sit on top of a background video.
"""
import html
import json
import pathlib
import sys

from playwright.sync_api import sync_playwright

cfg = json.load(open(sys.argv[1]))
out = pathlib.Path(sys.argv[2])
out.mkdir(parents=True, exist_ok=True)
REEL = '--reel' in sys.argv[3:]
OVERLAY = REEL and '--overlay' in sys.argv[3:]
W, H = (1080, 1920) if REEL else (1080, 1350)
FPS = cfg.get('fps', 30)

FONTS = ('<link rel="stylesheet" href="https://fonts.googleapis.com/css2?'
         'family=Inter:wght@400;600&family=Outfit:wght@700;800&display=block">')

CSS = """
*{margin:0;box-sizing:border-box}
body{width:WPX;height:HPX;overflow:hidden;background:#0b0b0b;color:#f4f4f2;
  font-family:'Inter','Inter Display',sans-serif;padding:96px 88px;display:flex;flex-direction:column}
.top{display:flex;justify-content:space-between;font-size:26px;letter-spacing:.18em;font-weight:600;color:#8a8a86}
.top .k{color:ACC}
.mid{flex:1;display:flex;flex-direction:column;justify-content:center;min-height:0}
.bar{width:96px;height:8px;background:ACC;border-radius:4px;margin-bottom:56px;flex:none}
.big{font-family:'Outfit','Inter Display','Inter',sans-serif;font-size:100px;line-height:1.04;
  font-weight:800;letter-spacing:-.02em;white-space:pre-line}
.small{font-size:42px;line-height:1.45;color:#c9c9c4;margin-top:48px}
.cta{margin-top:56px;display:inline-block;background:ACC;color:#0b0b0b;font-weight:600;font-size:36px;
  padding:22px 34px;border-radius:14px;align-self:flex-start}
.foot{display:flex;justify-content:space-between;align-items:flex-end;gap:40px;font-size:26px;color:#8a8a86;flex:none}
.disc{font-size:23px;color:#77776f;line-height:1.4}
.swipe{color:ACC;font-weight:600;white-space:nowrap}
"""

# 9:16 layout: keep text out of the zones Instagram/TikTok cover with their UI
# (top ~200px, bottom ~380px), and animate it in.
REEL_CSS = """
body{padding:210px 88px 400px}
.big{font-size:112px}
.small{font-size:46px}
.mid{transform-origin:50% 45%;animation:push var(--dur) linear both}
.bar{animation:draw .35s cubic-bezier(.2,.8,.2,1) both}
.big{animation:rise .35s cubic-bezier(.2,.8,.2,1) .05s both}
.small{animation:rise .45s cubic-bezier(.2,.8,.2,1) .45s both}
.cta{animation:rise .45s cubic-bezier(.2,.8,.2,1) .8s both}
.foot{animation:fade .5s ease .9s both}
@keyframes draw{from{width:0}to{width:96px}}
@keyframes rise{from{opacity:0;transform:translateY(36px)}to{opacity:1;transform:none}}
@keyframes fade{from{opacity:0}to{opacity:1}}
@keyframes push{from{transform:scale(1)}to{transform:scale(1.035)}}
.still *{animation:none!important}
"""

# Text over video: transparent page with a scrim, darkest where the text sits,
# so it stays readable on any clip.
OVERLAY_CSS = """
html,body{background:transparent}
body{background:linear-gradient(180deg,rgba(11,11,11,.58) 0%,rgba(11,11,11,.15) 32%,
  rgba(11,11,11,.72) 62%,rgba(11,11,11,.9) 100%)}
.big,.small,.top,.foot{text-shadow:0 2px 18px rgba(0,0,0,.6)}
.top,.foot,.disc{color:#e4e4df}
.small{color:#f0f0ec}
.mid{justify-content:flex-end;padding-bottom:40px}
"""

STYLE = (CSS + (REEL_CSS if REEL else '') + (OVERLAY_CSS if OVERLAY else '')).replace('ACC', cfg['accent']) \
    .replace('WPX', f'{W}px').replace('HPX', f'{H}px')

# Shrink the headline, then the body, until the slide fits. In reel mode it runs
# with animations switched off (the `still` class), i.e. the final layout.
FIT = """([H, B, S]) => {
  const fits = () => document.body.scrollHeight <= H &&
    document.querySelector('.mid').scrollHeight <= document.querySelector('.mid').clientHeight + 1;
  const big = document.querySelector('.big'), small = document.querySelector('.small');
  let b = B, s = S;
  while (!fits() && b > 64) { b -= 4; big.style.fontSize = b + 'px'; }
  while (!fits() && s > 32) { s -= 2; small.style.fontSize = s + 'px'; }
  return fits();
}"""

# Pause every animation and move them all to time t (ms), so frames are deterministic.
SEEK = """(t) => { for (const a of document.getAnimations()) { a.pause(); a.currentTime = t; } }"""


def doc(s, i, n):
    e = lambda k: html.escape(s.get(k, '') or '')
    foot_left = (f'<div class="disc">{e("disclaimer")}</div>' if s.get('disclaimer')
                 else f'<div>{html.escape(cfg["handle"])}</div>')
    swipe = '<div class="swipe">swipe →</div>' if cfg.get('swipe') and i < n else ''
    cta = f'<div class="cta">{e("cta")}</div>' if s.get('cta') else ''
    dur = f' style="--dur:{s.get("secs", 4)}s"' if REEL else ''
    return f"""<html><head>{FONTS}<style>{STYLE}</style></head><body{dur}>
<div class="top"><div>{html.escape(cfg['brand'])}</div><div class="k">{e('kicker')}</div></div>
<div class="mid"><div class="bar"></div><div class="big">{e('big')}</div><div class="small">{e('small')}</div>{cta}</div>
<div class="foot">{foot_left}{swipe}</div></body></html>"""


with sync_playwright() as p:
    browser = p.chromium.launch()
    page = browser.new_page(viewport={'width': W, 'height': H})
    n = len(cfg['slides'])
    frames = 0
    for i, s in enumerate(cfg['slides'], 1):
        try:
            page.set_content(doc(s, i, n), wait_until='networkidle', timeout=15000)
        except Exception:
            page.set_content(doc(s, i, n))  # offline: fall back to local fonts
        page.evaluate('document.fonts.ready.then(() => true)')
        if REEL:
            page.evaluate("document.documentElement.classList.add('still')")
        if not page.evaluate(FIT, [H, 112 if REEL else 100, 46 if REEL else 42]):
            print(f'  ⚠ slide {i}: text still overflows after shrinking', file=sys.stderr)
        if REEL:
            page.evaluate("document.documentElement.classList.remove('still')")
        if not REEL:
            page.screenshot(path=str(out / f'slide-{i}.jpg'), type='jpeg', quality=92)
            continue
        d = out / 'frames' / f'slide-{i}'
        d.mkdir(parents=True, exist_ok=True)
        count = round(s.get('secs', 4) * FPS)
        for f in range(count):
            page.evaluate(SEEK, f * 1000 / FPS)
            if OVERLAY:
                page.screenshot(path=str(d / f'{f + 1:04d}.png'), omit_background=True)
            else:
                page.screenshot(path=str(d / f'{f + 1:04d}.jpg'), type='jpeg', quality=90)
        frames += count
    browser.close()
print(f'  ✓ rendered {n} slides' + (f' ({frames} reel frames)' if REEL else ''))
