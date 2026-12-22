"""Check reproducible builds and preserve the source artboards and live demos."""
from pathlib import Path
from html import unescape
import json
import re
import shutil
import subprocess
import sys
import tempfile

source = Path(__file__).resolve().parents[1]
main = lambda page: re.search(r'<main\b.*?</main>',page,re.S)[0]
figure = lambda page,number: re.search(r'<figure\b[^>]*id="es-page-'+number+r'".*?</figure>',page,re.S)[0]
with tempfile.TemporaryDirectory(prefix='esports-web-build-') as temporary:
    root = Path(temporary)/'site'
    shutil.copytree(source,root,ignore=shutil.ignore_patterns('.git','__pycache__','outputs'))
    previous = None
    originals = (root/'douyin-esports-slides.json').read_bytes()
    original_main = main((root/'dist/work/douyin-esports-slides.html').read_text())
    art = (root/'dist/douyin-esports-art.css').read_bytes()
    for _ in range(2):
        subprocess.run([sys.executable,'-B','build.py'],cwd=root,check=True)
        page = (root/'dist/work/douyin-esports.html').read_text()
        original = (root/'dist/work/douyin-esports-slides.html').read_text()
        assert page.count('class="ecw-unit ecw-unit-') == 24
        assert page.count('template data-ecw-original') == 24
        assert page.count('class="ec-figure ') == 24 and page.count('class="ec-figure"') == 0
        assert page.count('class="ecw-state"') == 7
        assert page.count('class="ecw-rating-path"') == 2
        assert page.count('class="ecw-live-step"') == 5
        assert page.count('class="ecw-reply-step"') == 4
        assert page.count('class="ecw-revision-state"') == 2
        assert page.count('class="ecw-history-step"') == 3
        assert page.count('class="ecw-scale-content"') == 1
        assert page.count('class="ecw-impact-count"') == 2
        assert page.count('class="ecw-scale-metric is-card"') == 0
        assert page.count('class="ecw-scale-metric is-open"') == 3
        assert 'class="ecw-scale-subtitle"' not in page
        assert 'data-ecw-demo-home="duel"' in page and 'data-ecw-demo-home="group"' in page
        assert page.count('class="ecw-band ecw-band-discussion"') == 1
        assert page.count('class="ecw-band ecw-band-impact"') == 1
        assert page.count('data-ecw-marquee>') == 1
        assert unescape(page).count("opacity='0.4'") == 2, 'Desktop/mobile purple fill must both be 40%; originals stay unchanged'
        assert len(re.findall(r'data-ecw-step="\d"',page)) == 5
        assert page.count('class="ecw-story"') == 1
        assert page.count('class="ecw-story-visual"') == 1
        assert page.count('class="ecw-story-rail"') == 1
        assert '<h1>抖音游戏赛事能力建设</h1>' in page
        assert '<h3>我的判断</h3>' in page
        assert page.count('/douyin-esports-orbit.js?') == 1
        assert page.count('data-ecw-ai data-ai-prompt-example=') == 1
        assert page.count('class="ecw-ai-panel"') == 1
        assert page.count('class="ecw-create-window"') == 1
        assert 'class="ecw-ai-controls"' not in page
        assert 'data-ai-experience' not in page and 'data-ai-replay' not in page and 'data-ai-applied-status' not in page
        assert 'class="ecw-story-callout"' not in page and 'class="ecw-story-focus"' not in page
        assert page.count('data-ai-choice="') == 3
        assert page.count('/douyin-esports-ai.css?') == 1
        assert page.count('/douyin-esports-ai.js?') == 1
        assert page.count('/esports-title-particles.js?') == 1
        assert '本地交互演示 · 不调用真实 AI 服务' in page
        assert page.count('data-redbook-runtime') and original.count('data-redbook-runtime')
        assert 'class="ecw-web"' not in original
        assert '<meta name="robots" content="noindex">' in original
        assert page.count('/douyin-esports-web.js?') == 1
        assert 'data-ec-zoom' not in page
        assert (root/'douyin-esports-slides.json').read_bytes() == originals
        assert (root/'dist/douyin-esports-art.css').read_bytes() == art
        assert main(original) == original_main, 'Full original presentation must stay byte-for-byte'
        for slide in json.loads(originals):
            assert '<template data-ecw-original><div class="ec-canvas">'+slide['html']+'</div></template>' in page,slide['name']
        for asset in re.findall(r'(?:src|href)="(/[^"?#]+)',page):
            if asset != '/':
                assert (root/'dist'/asset.lstrip('/')).exists(),asset
        if previous:
            assert page == previous,'Repeated build changed adaptation'
        previous = page
    subprocess.run([sys.executable,'-B','douyin_esports_web.py'],cwd=root,check=True)
    assert (root/'dist/work/douyin-esports.html').read_text() == previous
print('PASS: full build twice, idempotent adaptation, all 24 units (02–25), chapter edge bands, original result demos, original main byte-for-byte, all source artboards/assets and runtime preserved.')
