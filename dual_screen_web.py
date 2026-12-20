"""Continuous web adaptation of the original live-framework boards.

Run after the normal build so the original case, shell and assets remain intact.
"""
from pathlib import Path
import hashlib
import re
from PIL import Image, ImageDraw
from html import escape

SOURCE = Path(__file__).resolve().parent

# Only primary narrative titles; UI labels, card titles and numbers keep their hierarchy.
MAIN_TITLES = {
    2: {'1167:49567': 79.54}, 3: {'1167:49589': 38.4, '1167:49601': 38.4},
    4: {'1167:49615': 51.62}, 5: {'1166:49587': 62},
    6: {'1166:49588': 62}, 7: {'1166:49589': 62},
    8: {'1166:49590': 53.58}, 9: {'1174:63051': 50.4375},
    10: {'1168:49557': 50.46}, 13: {'1166:49592': 53.01},
    14: {'1166:49594': 52.78}, 15: {'1166:49595': 52.2},
    16: {'1168:49604': 50.46}, 17: {'1168:49622': 51.3764},
    18: {'1166:49596': 49.28}, 19: {'1166:49597': 49.84},
    20: {'1166:49598': 58.7552}, 21: {'1166:49599': 51.04},
    22: {'1166:49604': 66.96}, 27: {'1143:51435': 64},
    24: {'1186:49514': 72},
    28: {'1183:49631': 64}, 29: {'1143:51535': 48.64},
    30: {'1143:51539': 64},
}


def mark_main_titles(figure, index):
    for node, size in MAIN_TITLES.get(index, {}).items():
        figure, count = re.subn(
            rf'(<(?:p|svg|img)\b[^>]*data-node-id="{re.escape(node)}"[^>]*)(>)',
            rf'\1 data-ds-heading-font="{size}"' +
            (' data-ds-align-column' if index in (18, 19, 20) else '') +
            (' data-ds-center-title' if index in (8, 10, 14, 15, 16, 17, 21, 22, 27, 29) else '') + r'\2', figure, count=1)
        assert count == 1, f'Missing original heading: {node}'
    if index == 1:
        figure = figure.replace('class="live-history-native-title"',
                                'class="live-history-native-title" data-ds-heading-font="52.64" data-ds-center-title')
        figure = figure.replace('class="live-history-native-description"',
                                'class="live-history-native-description" data-ds-center-copy')
    for node in {10: ['1146:49066'], 11: ['1147:49016'], 12: ['1147:49026'],
                 14: ['1143:50175'], 15: ['1143:50274'], 22: ['1149:49031']}.get(index, []):
        figure = re.sub(rf'(<p\b[^>]*data-node-id="{node}"[^>]*)(>)',
                        r'\1 data-ds-center-copy\2', figure, count=1)
    for node, offset in {14: {'1143:50175': -10}, 16: {'1168:49604': -40},
                         21: {'1166:49599': -40}}.get(index, {}).items():
        figure = re.sub(rf'(<(?:p|img)\b[^>]*data-node-id="{node}"[^>]*)(>)',
                        rf'\1 data-ds-offset-y="{offset}"\2', figure, count=1)
    return figure


def strip_metadata_divs(source):
    starts = [match for match in re.finditer(r'<div\b[^>]*>', source)
              if re.search(r'data-name="(?:页眉|页脚)', match[0])
              or re.search(r'width:1920(?:px)?;height:(?:152|92)px;', match[0])]
    for match in reversed(starts):
        depth = 1
        for token in re.finditer(r'<div\b[^>]*>|</div>', source[match.end():]):
            depth += -1 if token[0] == '</div>' else 1
            if depth == 0:
                source = source[:match.start()] + source[match.end()+token.end():]
                break
    return source


def native_sections(root):
    """Preserve the exported design subtrees, only remove page-level scaffolding."""
    source = (SOURCE / 'dual-screen-case.html').read_text()
    glass = Image.open(root / 'assets/live-framework/video-glass-20261216/issues-glass-background.webp').convert('RGBA')
    folder = root / 'assets/live-framework/web-pilot'
    folder.mkdir(parents=True, exist_ok=True)
    for i, x in enumerate([318, 732, 1146], 1):
        crop = glass.crop((x, 272, x+460, 732))
        mask = Image.new('L', (460, 460), 0)
        ImageDraw.Draw(mask).ellipse((2, 2, 458, 458), fill=255)
        crop.putalpha(mask)
        crop.save(folder / f'issues-original-circle-{i}.webp', quality=92, method=4)
    figures = re.findall(r'<figure\b.*?</figure>', source, re.S)
    settings = [
        ('live-framework-origin', '过往探索', 150, 1160),
        ('ds-brief', '设计命题', 0, 1165),
        ('ds-landscape', '行业现状', 150, 980),
        ('live-framework-content', '双内容对比', 150, 995),
        ('live-framework-layout', '布局分析', 125, 980),
        ('ds-layout-small', '游戏 + 小摄像头', 125, 1020),
        ('ds-layout-large', '游戏 + 大摄像头', 125, 1045),
        ('ds-scenarios', '观看场景', 150, 1005),
        ('ds-issues', '问题总结', 145, 995),
        ('ds-exploration', '方案探索', 140, 1015),
        ('ds-mechanism-merged', '传统合并推流', 145, 995),
        ('ds-mechanism-split', '分区拼接与切割', 145, 995),
        ('ds-interviews', '主播反馈', 145, 1010),
        ('ds-pivot', '思路转换', 145, 1005),
        ('ds-interface', '双屏开播能力', 145, 1005),
        ('ds-metrics', '使用现状', 145, 1025),
        ('ds-survey', '主播调研', 145, 1030),
        ('ds-awareness', '认知与入口', 145, 1040),
        ('ds-usability', '编辑与操作', 145, 1040),
        ('ds-constraints', '摄像头与公屏', 145, 1060),
        ('ds-goals', '设计目标', 145, 1030),
        ('ds-strategy', '设计方向', 145, 1035),
        ('ds-editor', '开播与编辑演示', 145, 995),
        ('ds-assessment', '体验与成本', 145, 1035),
        ('ds-options', '补充方案', 145, 1040),
        ('ds-alignment', '四方对齐', 145, 1035),
        ('ds-solution', '落地方案', 145, 1030),
        ('ds-validation', '原型与访谈', 145, 1030),
        ('ds-feedback', '方案反馈', 145, 1025),
        ('ds-results', '上线成果', 145, 1030),
    ]
    sections = []
    for index, (anchor, title, start, end) in enumerate(settings, 1):
        figure = figures[index]
        figure = mark_main_titles(figure, index)
        figure = re.sub(r'<header\b.*?</header>|<footer\b.*?</footer>', '', figure, flags=re.S)
        figure = strip_metadata_divs(figure)
        if index == 30:
            figure = figure.replace('7k → 1.6w', '开播规模扩大').replace('1158w → 1430w', '观看规模增长')
        if index == 23:
            figure = re.sub(r' aria-hidden="(?:true|false)"', '', figure)
        figure = re.sub(r'<img\b[^>]*class="(?:live-native-background|live-history-native-background)"[^>]*>', lambda m:m[0] if any(x in m[0] for x in ['issues-glass-background','goals-glass-background']) else '', figure)
        figure = re.sub(r'<img\b[^>]*src="[^"]*/paint-(?:43c0ca14bd006ced|80d7077f60358396).svg"[^>]*>', '', figure, count=1)
        figure = re.sub(r'(<div\b[^>]*class="live-framework-stage"[^>]*>\s*)(<div\b[^>]*>)',lambda m:m[1]+(m[2].replace('class="','class="ds-native-root ',1) if 'class="' in m[2] else m[2][:-1]+' class="ds-native-root">'),figure,count=1)
        figure = re.sub(r'<div class="live-history-native-fade"[^>]*>.*?</div>', '', figure, flags=re.S)
        # Drop obsolete clipped-slide accessibility copy, never the content itself.
        figure = figure.replace('，可横向滚动查看', '').replace(' tabindex="0"', '')
        sections.append(
            f'<section class="ds-container ds-native-section ds-native-{index}" id="{anchor}" '
            f'aria-label="{title}" data-ds-section '
            f'style="--ds-start:{start};--ds-end:{end};--ds-ratio:1920 / {end-start}">'
            f'<p class="ds-section-label" aria-hidden="true"></p>{figure}</section>')
    content = '\n'.join(sections)
    def still_metadata(match):
        tag = match[0]
        src = re.search(r'src="([^"]+)"', tag)
        if not src or not src[1].endswith(('.webp', '.gif', '.png')):
            return tag
        path = root / src[1].lstrip('/')
        with Image.open(path) as media:
            if getattr(media, 'n_frames', 1) == 1:
                return tag
            key = hashlib.sha256(path.read_bytes()).hexdigest()[:8]
            poster = root / 'assets/live-framework/web-pilot' / f'{path.stem}-{key}-poster.webp'
            poster.parent.mkdir(parents=True, exist_ok=True)
            if not poster.exists():
                media.seek(0)
                media.convert('RGBA').save(poster, quality=84, method=4)
            url = '/' + poster.relative_to(root).as_posix()
            return tag[:-1] + f' data-motion-src="{src[1]}" data-still-src="{url}">'
    return re.sub(r'<img\b[^>]*>', still_metadata, content)


def overview(root):
    """Rebuild the flattened overview as original-shaped cards, not a new text table."""
    folder = root / 'assets/live-framework/web-pilot'
    folder.mkdir(parents=True, exist_ok=True)
    original = Image.open(root / 'assets/live-framework/overview-1143-49623-exact-20261215.webp')
    # Exact original illustrations; leave the original overview untouched.
    crops = [(113,583,480,768), (543,583,912,768), (973,583,1343,768), (1403,583,1773,768)]
    cards = [
        ('设计专项','Design Research',[('直播形态研究','深入体验、分析现有的不同垂类直播，及游戏直播体验'),('竞品研究','深度体验虎牙、斗鱼、微信直播、快手等竞品体验')]),
        ('协作方推动','Collaboration',[('游戏产品','提出解决根本问题的方案推动产设合作'),('主端产品','共同商讨约束下的最优方案'),('主端设计','共同维护规范统一，维护主播体验')]),
        ('用户研究','User Research',[('问卷访谈','通过收集分析用户方案数据挖掘深层问题'),('主播访谈','深度参与主播访谈，新方案前置获取主播反馈')]),
        ('数据分析','Data Analysis',[('分析现有数据','项目前期收集分析现有数据，挖掘体验问题'),('数据回收','项目后回收实验数据，验证项目真实收益')]),
    ]
    markup = []
    for index, ((title, english, paragraphs), box) in enumerate(zip(cards, crops)):
        asset = folder / f'overview-original-detail-{index+1}.webp'
        original.crop(box).save(asset, quality=94, method=4)
        text = ''.join(f'<div class="ds-overview-item"><h4>{escape(heading)}</h4><p>{escape(body)}</p></div>' for heading, body in paragraphs)
        markup.append(f'''<article class="ds-overview-card" style="--card-left:{80+index*430}px">
          <svg class="ds-overview-surface" viewBox="0 0 467 735" preserveAspectRatio="none" aria-hidden="true"><defs><linearGradient id="ov-fill-{index}" x1="0" y1="1" x2="1" y2="0"><stop offset=".52" stop-color="#080709"/><stop offset="1" stop-color="#7a3b58"/></linearGradient></defs><path d="M28 46 L429 2 Q466 -2 466 37 V706 Q466 734 438 734 H28 Q1 734 1 706 V78 Q1 50 28 46Z" fill="url(#ov-fill-{index})" stroke="#806e79" stroke-width="2.5"/></svg>
          <div class="ds-overview-card-content"><span class="ds-overview-index">{index+1:02d}.</span><h3>{title}</h3><p class="ds-overview-english">{english}</p><img class="ds-overview-detail" src="/assets/live-framework/web-pilot/{asset.name}" alt="{title}的原 PPT 配图" width="{box[2]-box[0]}" height="185" loading="lazy" decoding="async">{text}</div></article>''')
    return f'''<section class="ds-container ds-native-section ds-native-overview" id="ds-overview" aria-labelledby="ds-overview-title" data-ds-section><p class="ds-section-label" aria-hidden="true"></p><div class="ds-overview-canvas"><div class="ds-overview-stage"><h2 id="ds-overview-title">一次完整的产品体验设计探索专项</h2><p class="ds-overview-description">从直播形态研究到上线后的数据回收，围绕双屏开播完成四部分工作。</p><div class="ds-overview-cards">{''.join(markup)}</div></div></div></section>'''


def apply_dual_screen_web_preview(root):
    page_path = root / 'work/dual-screen.html'
    page = page_path.read_text()
    # Also makes a direct second invocation idempotent.
    if 'dual-screen-web-case' in page:
        page = (root / 'work/dual-screen-slides.html').read_text()
        page = page.replace('<meta name="robots" content="noindex">', '')
    # Runtime integration can target a nested PPT footer; keep the privacy link
    # in the site footer so replacing the original main does not remove it.
    privacy = re.search(r'<p\b[^>]*data-redbook-privacy[^>]*>.*?</p>', page, re.S)
    footer = re.search(r'<footer\b[^>]*class="site-footer"[^>]*>.*?</footer>', page, re.S)
    if privacy and footer and 'data-redbook-privacy' not in footer[0]:
        page = page.replace(privacy[0], '', 1)
        page = page.replace(footer[0], footer[0].replace('</footer>', privacy[0] + '</footer>'), 1)
    original = page.replace('</head>', '<meta name="robots" content="noindex"></head>')
    (root / 'work/dual-screen-slides.html').write_text(original)
    content = (SOURCE / 'dual-screen-web.html').read_text()
    content = content.replace('{{overview}}', overview(root)).replace('{{native-sections}}', native_sections(root))
    page = re.sub(r'<main\b.*?</main>', content, page, count=1, flags=re.S)
    page = page.replace('live-framework-case', 'live-framework-case dual-screen-web-case')
    # Original stage animations must not touch the new, responsive components.
    page = re.sub(r'<script src="/(?:live-framework|card-story)\.js[^"\n]*" defer></script>', '', page)
    links = ''
    for name in ('dual-screen-web.css', 'dual-screen-web.js'):
        data = (SOURCE / name).read_bytes()
        (root / name).write_bytes(data)
        version = hashlib.sha256(data).hexdigest()[:12]
        url = '/' + name + '?v=' + version
        links += (f'<link rel="stylesheet" href="{url}">' if name.endswith('.css')
                  else f'<script src="{url}" defer></script>')
    page = page.replace('</head>', links + '</head>')
    page = re.sub(r'<meta name="theme-color" content="[^"]*">',
                  '<meta name="theme-color" content="#08070b">', page)
    page_path.write_text(page)


if __name__ == '__main__':
    apply_dual_screen_web_preview(SOURCE / 'dist')
