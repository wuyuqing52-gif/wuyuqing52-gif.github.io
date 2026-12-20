"""Add runtime configuration and privacy-aware analytics to the redbook root only."""
from pathlib import Path
import argparse
import hashlib
import re

SOURCE = Path(__file__).resolve().parent
ADMIN_URL = 'https://redbook-admin.yuki3316950442.chatgpt.site'

def integrate_redbook_runtime(output, assets=None):
    output = Path(output)
    assets = Path(assets) if assets else SOURCE / 'runtime'
    script = (assets / 'redbook-runtime.js').read_bytes()
    (output / 'redbook-runtime.js').write_bytes(script)
    (output / 'privacy.html').write_bytes((assets / 'privacy.html').read_bytes())
    (output / 'admin').mkdir(exist_ok=True)
    (output / 'admin/index.html').write_bytes((assets / 'admin.html').read_bytes())
    if (assets / 'github-admin').is_dir():
        import shutil
        shutil.copytree(assets / 'github-admin', output / 'admin', dirs_exist_ok=True)
    if (assets / 'github-admin-source').is_dir():
        import shutil
        shutil.copytree(assets / 'github-admin-source', output / 'admin-source', dirs_exist_ok=True)
    version = hashlib.sha256(script).hexdigest()[:12]
    guard = '<style data-redbook-share-guard>[data-redbook-hidden]{display:none!important}html.redbook-share-pending .projects,html.redbook-share-pending .header-shortcuts a[href^="/work/"]{visibility:hidden!important}</style><script data-redbook-share-guard>if(new URLSearchParams(location.search).has("view"))document.documentElement.classList.add("redbook-share-pending");</script>'
    tag = guard + f'<script data-redbook-runtime src="/redbook-runtime.js?v={version}" defer></script>'
    privacy = '<p data-redbook-privacy style="margin:12px 0 0;text-align:center;font-size:12px"><a href="/privacy.html">访问统计与隐私</a></p>'
    pages = [output / 'index.html', output / 'resume.html', *sorted((output / 'work').glob('*.html'))]
    for page in pages:
        if not page.is_file():
            continue
        content = page.read_text(encoding='utf-8')
        content = re.sub(r'<script\b[^>]*data-redbook-runtime[^>]*>.*?</script>', '', content, flags=re.S)
        content = re.sub(r'<(script|style)\b[^>]*data-redbook-share-guard[^>]*>.*?</\1>', '', content, flags=re.S)
        content = content.replace('</head>', tag + '</head>', 1)
        if '</footer>' in content and 'data-redbook-privacy' not in content:
            content = content.replace('</footer>', privacy + '</footer>', 1)
        page.write_text(content, encoding='utf-8')
    return pages

if __name__ == '__main__':
    parser = argparse.ArgumentParser()
    parser.add_argument('--dist', required=True)
    parser.add_argument('--assets')
    arguments = parser.parse_args()
    integrate_redbook_runtime(arguments.dist, arguments.assets)
