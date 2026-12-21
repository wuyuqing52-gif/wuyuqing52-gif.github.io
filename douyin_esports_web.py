"""First continuous-reading batch: official artboards 02–06, untouched originals kept."""
from pathlib import Path
from html import escape
from hashlib import sha256
import json
import re
from worldbook_growth_web import Layers

SOURCE = Path(__file__).resolve().parent
# Crop empty page furniture, never the original content or card copy.
BOUNDS = [(170, 1080), (270, 945), (205, 1083), (240, 925), (210, 820)]
HEADINGS = {1: '从发起赛事到确认赛果，三方的参与流程', 4: '丰富赛制，小白也能办赛'}
REMOVED = {'1466:62961', '1467:67384', '1522:156781'}


def body(slide, selected=None):
    source = slide['html']
    def render(node):
        name = node.attrs.get('data-name', '')
        node_id = node.attrs.get('data-node-id', '')
        if name.startswith(('页眉 /', '页脚 /')) or node_id in REMOVED or node.text.startswith('››› 游戏赛事 /'):
            return ''
        if selected is not None and (node_id in selected or node.attrs.get('data-figma-slot') in selected):
            return source[node.start:node.end]
        if selected is not None and not node.children:
            return ''
        if not node.children:
            return source[node.start:node.end]
        pieces = []
        position = node.start + len(node.opening)
        for child in node.children:
            if selected is None:
                pieces.append(source[position:child.start])
            pieces.append(render(child))
            position = child.end
        if not any(pieces):
            return ''
        if selected is None:
            pieces.append(source[position:node.end - len('</'+node.tag+'>')])
        opening = node.opening
        if name == '视觉素材与模板' or node is root:
            # Background belongs to the article; retain source wrappers and all geometry.
            opening = opening[:-1] + ' data-ecw-clear>'
        return opening + ''.join(pieces) + '</'+node.tag+'>'
    root = Layers(source).roots[0]
    return render(root)


def find(slide, node_id):
    source = slide['html']
    def visit(node):
        for child in node.children:
            found = visit(child)
            if found:
                return found
        if node.attrs.get('data-node-id') == node_id and node.tag in ('p','div') and node.text:
            return node
    node = visit(Layers(source).roots[0])
    assert node is not None, node_id
    return node


def words(slide, node_id):
    return escape(find(slide, node_id).text)


def region(slide, ids, bounds, label, extra=''):
    x,y,w,h = bounds
    source = body(slide, set(ids))
    return f'<div class="ecw-region {extra}" style="--ecw-x:{x};--ecw-y:{y};--ecw-width:{w};--ecw-height:{h};aspect-ratio:{w}/{h}" aria-label="{escape(label)}"><div class="ec-canvas ecw-region-canvas">{source}</div></div>'


def mobile(slide, index):
    if index == 0:
        past = words(slide,'1435:36400')
        # Keep the original emphasis spans in the long explanatory paragraph.
        node = find(slide, '1435:36401')
        rich = ''.join(slide['html'][c.start+len(c.opening):c.end-len('</'+c.tag+'>')] for c in node.children)
        copy = '<div class="ecw-mobile-copy ecw-hero-copy"><span class="ecw-pill">抖音自建赛</span><h2>人人都能参与的<br><span>专业游戏赛事</span></h2><p>'+past+'</p><div>'+rich+'</div></div>'
        image = re.search(r'<img\b[^>]+>', slide['html'])[0]
        art = f'<div class="ecw-mobile-hero-art">{image}</div>'
        return copy + art
    if index == 1:
        return '<p class="ecw-pan-hint">横向滑动查看完整流程</p><div class="ecw-pan" tabindex="0" aria-label="赛事流程图，可横向滚动">'+region(slide, flow_ids(slide), (96,270,1728,675), '完整三方赛事流程', 'ecw-flow-region')+'</div>'
    if index == 2:
        strip = '<div class="ecw-mobile-goals"><span>低门槛高自由度</span><b>设计目标</b><span>激发用户参与度</span></div>'
        cards = []
        for card_id, title, subtitle in [('1476:63941','发起、报名、排赛程','比赛前'),('1476:63944','观众评分','比赛中'),('1476:63947','配置比赛结果','比赛后')]:
            card = find(slide,card_id)
            description = next(c.text for c in card.children if c.text and c.text != subtitle)
            def all_nodes(n):
                yield n
                for c in n.children:
                    yield from all_nodes(c)
            icon = next(n for n in all_nodes(card) if n.attrs.get('data-name','').startswith('赛事阶段 /'))
            back = re.search(r'<img\b[^>]*src="([^"]+)"',slide['html'][card.start:card.end])[1]
            cards.append(f'<section class="ecw-mobile-goal"><img class="ecw-goal-back" src="{back}" alt="" aria-hidden="true">{region(slide,[icon.attrs["data-node-id"]],(90 if subtitle=="比赛前" else 657 if subtitle=="比赛中" else 1224,377,606,230),subtitle+"图标","ecw-goal-icon-region")}<p>{subtitle}</p><h3>{title}</h3><p>{escape(description)}</p></section>')
        return strip + '<div class="ecw-mobile-goal-list">'+''.join(cards)+'</div>'
    if index == 3:
        copy = '<div class="ecw-mobile-copy"><span class="ecw-pill">01 比赛前</span><h2>平台搭好办赛工具<br><span>主播自定义怎么玩</span></h2><p>'+words(slide,'1441:41435')+'</p></div>'
        return copy + region(slide, ['1449:72883'], (798,250,1055,665), '原稿直播伴侣办赛工具')
    copy = '<div class="ecw-mobile-copy"><h3>'+words(slide,'1467:67398')+'</h3><p>'+words(slide,'1467:67399')+'</p><h3>'+words(slide,'1467:67400')+'</h3><p>'+words(slide,'1467:67401')+'</p></div>'
    return copy + region(slide, ['1467:67402','1467:70324'], (795,220,980,590), '赛制预览与比赛头图原位放大')


def flow_ids(slide):
    result = []
    def walk(n):
        ident = n.attrs.get('data-node-id')
        if ident and not n.attrs.get('data-name','').startswith(('页眉','页脚','视觉素材')):
            result.append(ident)
        for child in n.children:
            walk(child)
    walk(Layers(slide['html']).roots[0])
    return result


def content(original):
    from douyin_esports_case import CHAPTERS
    slides = json.loads((SOURCE/'douyin-esports-slides.json').read_text())
    sections = []
    for anchor,title,first,last in CHAPTERS:
        units = []
        for index in range(first,last+1):
            slide = slides[index]
            number = slide['name'].split(' / ')[0]
            if index >= len(BOUNDS):
                old = re.search(r'<figure\b[^>]*id="es-page-'+number+r'".*?</figure>\s*<div class="ec-page-tools".*?</div></div>',original,re.S)
                assert old, number
                units.append(old[0])
                continue
            start,end = BOUNDS[index]
            heading = f'<header class="ecw-heading"><h2>{HEADINGS[index]}</h2></header>' if index in HEADINGS else ''
            hotspots = ''
            if index == 1:
                hotspots = '<div class="ecw-flow-focus" aria-label="查看各阶段">'+''.join(f'<button type="button" style="--ecw-column:{i}" aria-label="{t}" data-ecw-flow="{i}"></button>' for i,t in enumerate(['发起赛事','报名参赛','安排赛程','直播对局','公布赛果']))+'</div>'
            units.append(f'<section class="ecw-unit ecw-unit-{index}" aria-label="{escape(slide["name"].split(" / ")[-1])}">{heading}'
                f'<figure class="ec-figure ecw-figure" id="es-page-{number}" data-ecw-start="{start}" style="--ecw-start:{start};--ecw-ratio:1920/{end-start}" aria-label="{escape(slide["name"])}" data-figma-id="{slide["id"]}">'
                f'<div class="ec-canvas">{body(slide)}</div>{hotspots}<div class="ecw-mobile">{mobile(slide,index)}</div>'
                f'<template data-ecw-original><div class="ec-canvas">{slide["html"]}</div></template></figure>'
                f'<div class="ec-page-tools ecw-tools" data-ec-page="es-page-{number}"><div><button type="button" data-ec-zoom>放大原稿</button></div></div></section>')
        sections.append(f'<section class="ec-chapter" id="{anchor}" data-case-chapter aria-label="{title}">{"".join(units)}</section>')
    nav = ''.join(f'<a href="#{anchor}">{label}</a>' for anchor,label,_,_ in CHAPTERS)
    return '<main class="ecw-web" id="main"><div class="ecw-atmosphere" aria-hidden="true"></div><header class="ecw-wrap ecw-mast"><h1 class="ecw-sr">抖音游戏赛事能力建设</h1><a href="/#project-douyin-esports">← 返回精选作品</a><a href="/work/douyin-esports-slides.html">查看原版案例 ↗</a></header>' \
        f'<nav class="ecw-nav" aria-label="案例章节"><div class="ecw-wrap">{nav}</div></nav><article class="ecw-wrap ec-article">{"".join(sections)}</article></main>'


def apply_douyin_esports_web(output):
    output = Path(output)
    path = output/'work/douyin-esports.html'
    page = path.read_text()
    if 'class="ecw-web"' in page:
        page = (output/'work/douyin-esports-slides.html').read_text().replace('<meta name="robots" content="noindex">','')
    version = sha256((output/'douyin-esports.js').read_bytes()).hexdigest()[:12]
    page = re.sub(r'(/douyin-esports\.js)(?:\?[^"<>]*)?',r'\1?v='+version,page)
    (output/'work/douyin-esports-slides.html').write_text(page.replace('</head>','<meta name="robots" content="noindex"></head>'))
    result = re.sub(r'<main\b.*?</main>',lambda _:content(page),page,count=1,flags=re.S)
    result = result.replace('esports-case','esports-case esports-web-case',1)
    assets = ''
    for name in ['douyin-esports-web.css','douyin-esports-web.js']:
        data = (SOURCE/name).read_bytes()
        (output/name).write_bytes(data)
        url = '/'+name+'?v='+sha256(data).hexdigest()[:12]
        assets += f'<link rel="stylesheet" href="{url}">' if name.endswith('.css') else f'<script src="{url}" defer></script>'
    path.write_text(result.replace('</head>',assets+'</head>'))


if __name__ == '__main__':
    apply_douyin_esports_web(SOURCE/'dist')
