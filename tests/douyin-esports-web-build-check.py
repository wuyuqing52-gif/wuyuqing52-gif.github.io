"""Check reproducible builds and preserve the source artboards and live demos."""
from pathlib import Path
from html import unescape
import json
import ctypes
import os
import re
import shutil
import subprocess
import sys
import tempfile

source = Path(__file__).resolve().parents[1]
sys.path.insert(0, str(source))
from edition3_gallery import ESPORTS_TAGS, selected_projects

assert ESPORTS_TAGS == ('C端设计', '复杂流程')
assert selected_projects(json.loads((source/'content.json').read_text()))['douyin-esports']['tags'] == list(ESPORTS_TAGS)
tags_html = ''.join('<li>'+tag+'</li>' for tag in ESPORTS_TAGS)
main = lambda page: re.search(r'<main\b.*?</main>',page,re.S)[0]
figure = lambda page,number: re.search(r'<figure\b[^>]*id="es-page-'+number+r'".*?</figure>',page,re.S)[0]
with tempfile.TemporaryDirectory(prefix='esports-web-build-') as temporary:
    root = Path(temporary)/'site'
    def copy_for_test(src,dst):
        # APFS copy-on-write avoids duplicating the 720MB fixture on a full disk.
        if sys.platform=='darwin':
            clone=ctypes.CDLL('/usr/lib/libSystem.B.dylib',use_errno=True).clonefile
            clone.argtypes=(ctypes.c_char_p,ctypes.c_char_p,ctypes.c_int)
            clone.restype=ctypes.c_int
            if clone(os.fsencode(src),os.fsencode(dst),0)==0:
                shutil.copystat(src,dst)
                return dst
        return shutil.copy2(src,dst)
    shutil.copytree(source,root,ignore=shutil.ignore_patterns('.git','__pycache__','outputs','output'),copy_function=copy_for_test)
    previous = None
    originals = (root/'douyin-esports-slides.json').read_bytes()
    original_main = main((root/'dist/work/douyin-esports-slides.html').read_text())
    art = (root/'dist/douyin-esports-art.css').read_bytes()
    for _ in range(2):
        subprocess.run([sys.executable,'-B','build.py'],cwd=root,check=True)
        page = (root/'dist/work/douyin-esports.html').read_text()
        original = (root/'dist/work/douyin-esports-slides.html').read_text()
        homepage = (root/'dist/index.html').read_text()
        assert '<p>CASE STUDY / '+' · '.join(ESPORTS_TAGS)+'</p>' in page
        assert '<ul class="case-tags" aria-label="项目关键词">'+tags_html+'</ul>' in original
        assert '<ul class="project-tags" id="tags-douyin-esports" aria-label="项目关键词">'+tags_html+'</ul>' in homepage
        esports_card = re.search(r'<article class="project" id="project-douyin-esports">.*?</article>',homepage,re.S)[0]
        assert '<div class="folder-tab">'+ESPORTS_TAGS[0]+'</div>' in esports_card
        assert page.count('class="ecw-unit ecw-unit-') == 24
        assert page.count('template data-ecw-original') == 0
        assert (root/'dist/assets/douyin-esports/original-artboards.json').read_bytes() == originals
        assert page.count('loading="lazy"') > 1000
        assert len(page.encode()) < 6_500_000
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
        assert 'data-ai-experience' not in page and 'data-ai-applied-status' not in page
        assert page.count('data-ai-replay') == 1
        assert '重播 AI 生图演示' in page
        css=(root/'dist/douyin-esports-ai.css').read_text()
        assert '#e53256' not in css and '/assets/esports-ai/b37f9a57e5347a2b.png' not in css
        assert 'class="ecw-story-callout"' not in page and 'class="ecw-story-focus"' not in page
        assert page.count('data-ai-choice="') == 3
        assert page.count('data-ai-output') == 1
        assert page.count('data-ai-particles') == 1
        assert 'ecw-ai-result-band' not in page
        for cover in ['cover-blue-lossless.webp','cover-purple-lossless.webp','cover-ice-lossless.webp']:
            assert '/assets/esports-ai/'+cover in page
        assert page.count('/douyin-esports-ai.css?') == 1
        assert page.count('<script src="/douyin-esports-ai.js?') == 1
        assert page.count('<script src="/esports-cover-animation.js?') == 0
        assert page.count('<script src="/esports-loading.js?') == 1
        assert page.count('<script src="/douyin-esports-web-runtime.js?') == 1
        module_map = json.loads(re.search(r'<script type="application/json" id="ecw-module-map">(.*?)</script>',page)[1])
        assert set(module_map) == {'scene','motion','originals'}
        for url in module_map.values():
            assert (root/'dist'/url.split('?')[0].lstrip('/')).is_file()
        assert '/esports-title-particles.js?' not in page
        assert '<link rel="preload" as="image" href="/assets/esports-ai/' not in page
        assert page.count('<link rel="preload" as="script" href="/esports-') == 0
        assert page.count('<link rel="preload" as="script" href="/douyin-esports-ai.js?') == 0
        assert (root/'dist/esports-cover-animation.js').read_bytes() == (root/'esports-cover-animation.js').read_bytes()
        assert (root/'dist/assets/esports-ai/generation-grid-lossless.webp').read_bytes().startswith(b'RIFF')
        assert b'<svg' in (root/'dist/assets/esports-ai/generation-streak.svg').read_bytes()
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
            assert '<div class="ec-canvas">'+slide['html']+'</div>' in original,slide['name']
        for asset in re.findall(r'(?:src|href)="(/[^"?#]+)',page):
            if asset != '/':
                assert (root/'dist'/asset.lstrip('/')).exists(),asset
        if previous:
            assert page == previous,'Repeated build changed adaptation'
        previous = page
    subprocess.run([sys.executable,'-B','douyin_esports_web.py'],cwd=root,check=True)
    assert (root/'dist/work/douyin-esports.html').read_text() == previous
print('PASS: full build twice, idempotent adaptation, all 24 units (02–25), chapter edge bands, original result demos, original main byte-for-byte, all source artboards/assets and runtime preserved.')
