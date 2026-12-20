"""Check the full build in a disposable copy, leaving unrelated published files alone."""
from pathlib import Path
import re
import shutil
import subprocess
import sys
import tempfile

source = Path(__file__).resolve().parents[1]
with tempfile.TemporaryDirectory(prefix='worldbook-web-build-') as temporary:
    root = Path(temporary)/'site'
    shutil.copytree(source,root,ignore=shutil.ignore_patterns('.git','__pycache__','outputs'))
    previous = None
    for _ in range(2):
        subprocess.run([sys.executable,'-B','build.py'],cwd=root,check=True)
        dist = root/'dist'
        page = (dist/'work/worldbook-growth.html').read_text()
        original = (dist/'work/worldbook-growth-slides.html').read_text()
        assert page.count('class="wbg-unit wbg-unit-') == 28
        assert page.count('template data-wbg-original') == 28
        assert 'id="wb-page-20"' not in page
        assert 'id="wb-page-21"' in page
        assert '<meta name="robots" content="noindex">' in original
        assert 'class="wbg-web"' not in original
        assert 'data-redbook-runtime' in page and 'data-redbook-runtime' in original
        assert page.count('/worldbook-growth-web.js?') == 1
        assert page.count('class="wbg-band wbg-band-') == 5
        for asset in re.findall(r'(?:src|href)="(/[^"?#]+)',page):
            if asset != '/':
                assert (dist/asset.lstrip('/')).exists(),asset
        if previous is not None:
            assert previous == page,'Repeated build changed the case'
        previous = page
    subprocess.run([sys.executable,'-B','worldbook_growth_web.py'],cwd=root,check=True)
    assert (dist/'work/worldbook-growth.html').read_text() == previous
print('Worldbook: full build twice, direct regeneration, original backup, runtime and local assets passed.')
