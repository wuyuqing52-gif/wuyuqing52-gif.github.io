"""Build in a disposable copy; never rewrite unrelated pages in the working tree."""
from pathlib import Path
import re
import shutil
import subprocess
import sys
import tempfile

SOURCE = Path(__file__).resolve().parents[1]
with tempfile.TemporaryDirectory(prefix='dual-screen-build-') as scratch:
    root = Path(scratch) / 'site'
    shutil.copytree(SOURCE, root, ignore=shutil.ignore_patterns('.git', '__pycache__', 'outputs'))
    previous = None
    for run in range(2):
        subprocess.run([sys.executable, '-B', 'build.py'], cwd=root, check=True)
        output = root / 'dist'
        page = (output / 'work/dual-screen.html').read_text()
        original = (output / 'work/dual-screen-slides.html').read_text()
        assert page.count('id="main"') == 1
        assert 'dual-screen-web-case' in page
        assert 'id="live-slide-01"' in page
        assert 'id="live-slide-01"' in original
        assert '<meta name="robots" content="noindex">' in original
        assert 'data-redbook-runtime' in page
        for rendered in (page, original):
            site_footer = re.search(r'<footer class="site-footer">.*?</footer>', rendered, re.S)
            assert site_footer and 'data-redbook-privacy' in site_footer[0]
            assert rendered.count('data-redbook-privacy') == 1
        assert page.count('src="/dual-screen-web.js?') == 1
        assert '/live-framework.js?' not in page
        assert page.count('class="ds-atmosphere"') == 1
        assert 'data-node-id="1143:49775"' in page
        assert 'class="ds-overview-detail"' in page
        assert 'class="ds-type-mark"' not in page
        assert '不止一个画面' not in page
        # Figma data-node-id values intentionally repeat across editor states.
        ids = re.findall(r'(?<![\w-])id="([^"]+)"', page)
        assert len(ids) == len(set(ids)), 'Duplicate IDs'
        for asset in re.findall(r'(?:src|href)="(/[^"?#]+)', page):
            if asset != '/':
                assert (output / asset.lstrip('/')).exists(), asset
        if previous is not None:
            assert page == previous, 'Repeated source build must be stable'
        previous = page
    subprocess.run([sys.executable, '-B', 'dual_screen_web.py'], cwd=root, check=True)
    assert (root / 'dist/work/dual-screen.html').read_text() == previous
print('Source build twice + direct pilot regeneration: passed. Original case, runtime and assets preserved.')
