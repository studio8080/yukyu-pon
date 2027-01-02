"""解説記事の代表の表を、検索結果と共有で使う画像（JPEG）にする。

使い方:  python tools/make-article-images.py
    出力: public/og/<記事名>.jpg（1200×675）。記事の表を直したら作り直す。
必要なもの: Chrome と Pillow（pip install pillow）。
"""
import os, re, shutil, subprocess, sys, tempfile
from concurrent.futures import ThreadPoolExecutor
from pathlib import Path
from PIL import Image

ROOT = Path(__file__).resolve().parent.parent
PUBLIC = ROOT / "public"
# 記事名: 画像にする表（記事の中で上から何番目か。0 から数える）
TABLES = {"annual-5days": 1, "attendance-80": 1, "expiry-carryover": 0, "ledger": 2, "part-time": 2, "uniform-grant": 1}
CHROME = next((c for c in (os.environ.get("CHROME"), shutil.which("chrome"), shutil.which("google-chrome"),
    r"C:\Program Files\Google\Chrome\Application\chrome.exe", "/Applications/Google Chrome.app/Contents/MacOS/Google Chrome") if c and Path(c).exists()), None)
STYLE = """<style>html,body{margin:0;background:#10a36c!important}
#stage{position:relative;width:1200px;height:675px;overflow:hidden;background:#10a36c;font-family:"Zen Maru Gothic","BIZ UDPGothic","Yu Gothic UI",sans-serif;color:#12352a}
#card{position:absolute;left:50%;top:50%;transform-origin:0 0;background:#fff;border-radius:22px;padding:26px 30px;box-shadow:0 16px 40px #04402855;box-sizing:border-box}
#card table{border-collapse:collapse;margin:0;width:100%;font-size:22px;line-height:1.55;display:table}
#card table{word-break:keep-all}#card caption{display:none}#card th,#card td{border:0;border-bottom:2px solid #d7ebe2;padding:12px 16px;text-align:left;vertical-align:middle;background:none;color:inherit}
#card tr:last-child>*{border-bottom:0}#card th{font-weight:700;color:#0b6b47;background:#eefaf4}</style>"""
FIT = """<script>(function(){var c=document.getElementById('card'),t=c.querySelector('table'),best=0,w=0;
if(t.rows[0].cells.length>6)[].forEach.call(t.rows[0].cells,function(e){e.style.wordBreak='normal';e.style.minWidth='3.2em'});
for(var x=640;x<=1500;x+=20){c.style.width=x+'px';var s=Math.min(1110/c.offsetWidth,595/c.offsetHeight);if(t.offsetWidth<=c.clientWidth-60&&s>best){best=s;w=x}}
c.style.width=w+'px';c.style.transform='scale('+best+') translate(-50%,-50%)'})()</script>"""


def make(name, index):
    text = (PUBLIC / "articles" / f"{name}.html").read_text(encoding="utf-8")
    table = re.findall(r"<table.*?</table>", text, re.S)[index]
    page = f'<!doctype html><html lang="ja"><meta charset="utf-8">{STYLE}<div id="stage"><div id="card">{table}</div></div>{FIT}</html>'
    with tempfile.TemporaryDirectory(ignore_cleanup_errors=True) as tmp:
        src, out = Path(tmp, "table.html"), Path(tmp, "table.png")
        src.write_text(page, encoding="utf-8")
        subprocess.run([CHROME, "--headless=new", "--disable-gpu", "--hide-scrollbars", "--force-device-scale-factor=1", f"--user-data-dir={Path(tmp, 'profile')}",
            "--window-size=1200,675", f"--screenshot={out}", src.as_uri()], check=True, capture_output=True, timeout=60)
        with Image.open(out) as shot:
            target = PUBLIC / "og" / f"{name}.jpg"
            target.parent.mkdir(exist_ok=True)
            shot.convert("RGB").save(target, "JPEG", quality=88, optimize=True, progressive=True)


if not CHROME:
    sys.exit("Chrome が見つかりません。環境変数 CHROME に場所を入れてください。")
with ThreadPoolExecutor(3) as pool:
    list(pool.map(make, TABLES, TABLES.values()))
print(f"{len(TABLES)} 枚を public/og/ に書き出しました。")
