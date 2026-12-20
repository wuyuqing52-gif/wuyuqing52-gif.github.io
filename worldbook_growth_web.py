"""Continuous reading edition; keep the original figures in an independent backup."""
from pathlib import Path
from html import escape
from html.parser import HTMLParser
from hashlib import sha256
import json
import re

SOURCE = Path(__file__).resolve().parent
INTRO_PAGES = {1, 2, 4, 6, 8, 10, 11, 12, 13, 14, 21, 22, 24, 25, 27, 28}
# Bounds of the designed content after its original page header is removed.
BOUNDS = [(130,1120),(295,1035),(345,945),(268,1016),(294,1038),(299,1042),
          (346,972),(204,1036),(350,960),(220,1057),(328,973),(302,1032),
          (322,987),(299,991),(323,1033),(229,1038),(208,1024),(259,934),
          (212,1032),(240,1026),(240,1032),(294,1047),(314,926),(268,1016),
          (317,1014),(328,936),(226,1031),(305,963),(376,1007)]


class Node:
    def __init__(self, start, tag, attributes, opening):
        self.start, self.tag, self.attrs, self.opening = start, tag, dict(attributes), opening
        self.end = start + len(opening)
        self.children, self.words = [], []

    @property
    def text(self):
        return re.sub(r'\s+', ' ', ''.join(self.words)).strip()


class Layers(HTMLParser):
    def __init__(self, source):
        super().__init__(convert_charrefs=True)
        self.source, self.stack, self.roots = source, [], []
        self.lines = [0]
        for m in re.finditer('\n', source):
            self.lines.append(m.end())
        self.feed(source)

    def position(self):
        line, column = self.getpos()
        return self.lines[line-1] + column

    def handle_starttag(self, tag, attributes):
        node = Node(self.position(), tag, attributes, self.get_starttag_text())
        (self.stack[-1].children if self.stack else self.roots).append(node)
        if tag not in {'img','br','hr','input','meta','link','source','wbr','area','embed','param','track'}:
            self.stack.append(node)

    def handle_startendtag(self, tag, attributes):
        node = Node(self.position(), tag, attributes, self.get_starttag_text())
        (self.stack[-1].children if self.stack else self.roots).append(node)

    def handle_data(self, text):
        for node in self.stack:
            node.words.append(text)

    def handle_endtag(self, tag):
        for i in range(len(self.stack)-1, -1, -1):
            if self.stack[i].tag == tag:
                self.stack[i].end = self.source.index('>', self.position())+1
                self.stack = self.stack[:i]
                break


def adapted_body(slide, index):
    source = slide['html']
    root = Layers(source).roots[0]
    children = root.children
    intro = ''
    mark = ''
    if index == 0:
        retained = [n for i,n in enumerate(children) if i not in (0,1,6)]
    else:
        assert len(children) >= 5 and children[3].text.isdigit() and children[4].text == '#', index
        image = re.search(r'<img\b[^>]*src="([^"]+)"', source[children[0].start:children[0].end])
        if image:
            mark = image[1]
        retained = children[5:]
        if index in INTRO_PAGES:
            intro = retained.pop(0).text
    return root.opening + ''.join(source[n.start:n.end] for n in retained) + '</div>', intro, mark


def content():
    from worldbook_growth_case import CHAPTERS
    slides = json.loads((SOURCE/'worldbook-growth-slides.json').read_text())
    chapters = []
    for anchor, label, first, last in CHAPTERS:
        units = []
        for index in range(first,last+1):
            slide = slides[index]
            if slide.get('hidden') == 'true':
                continue
            body, intro, mark = adapted_body(slide,index)
            title = slide['name'].split(' / ',1)[-1]
            start,end = BOUNDS[index]
            decoration = f'<img class="wbg-heading-mark" src="{mark}" alt="" aria-hidden="true">' if mark else ''
            heading = '' if index == 0 else f'<header class="wbg-unit-heading"><h2>{escape(title)}{decoration}</h2>' + (f'<p>{escape(intro)}</p>' if intro else '') + '</header>'
            units.append(f'<section class="wbg-unit wbg-unit-{index}" data-wbg-index="{index}" aria-label="{escape(title)}">{heading}'
                f'<figure class="wb-figure wbg-web-figure" id="wb-page-{index:02}" data-wbg-start="{start}" style="--wbg-start:{start};--wbg-ratio:1920 / {end-start}" aria-label="{escape(title)}" data-figma-id="{slide["id"]}">'
                f'<div class="wb-canvas">{body}</div><div class="wb-figure-tools"><button type="button" data-wb-zoom aria-label="查看{escape(title)}原稿">放大原稿</button></div>'
                f'<template data-wbg-original><div class="wb-canvas">{slide["html"]}</div></template></figure></section>')
        chapters.append(f'<section class="wbg-chapter" id="{anchor}" data-case-chapter aria-label="{label}">{"".join(units)}</section>')
    nav = ''.join(f'<a href="#{a}">{t}</a>' for a,t,_,_ in CHAPTERS)
    bands = [chapters[0], chapters[1]+chapters[2], chapters[3], chapters[4], chapters[5]]
    tone = ['intro','blue','white','blue','white']
    article = ''.join(f'<div class="wbg-band wbg-band-{t}"><div class="wbg-wrap">{s}</div></div>' for t,s in zip(tone,bands))
    return f'<main id="main" class="wbg-web"><div class="wbg-atmosphere" aria-hidden="true"></div>' \
        '<header class="wbg-wrap wbg-mast"><h1 class="wbg-sr">世界书增长专项</h1><a href="/#project-worldbook-growth">← 返回精选作品</a><a href="/work/worldbook-growth-slides.html">查看原版案例 ↗</a></header>' \
        f'<nav class="wbg-chapter-nav" aria-label="案例章节"><div class="wbg-wrap">{nav}</div></nav>{article}</main>'


def apply_worldbook_growth_web(output):
    output = Path(output)
    path = output/'work/worldbook-growth.html'
    page = path.read_text()
    if 'class="wbg-web"' in page:
        page = (output/'work/worldbook-growth-slides.html').read_text().replace('<meta name="robots" content="noindex">','')
    # The original script remains backward compatible with figures without web metadata.
    version = sha256((output/'worldbook-growth.js').read_bytes()).hexdigest()[:12]
    page = re.sub(r'(/worldbook-growth\.js)(?:\?[^"<>]*)?', r'\1?v='+version, page)
    (output/'work/worldbook-growth-slides.html').write_text(page.replace('</head>','<meta name="robots" content="noindex"></head>'))
    page = re.sub(r'<main\b.*?</main>', content(), page, count=1, flags=re.S)
    page = page.replace('worldbook-case','worldbook-case worldbook-web-case',1)
    assets = ''
    for name in ['worldbook-growth-web.css','worldbook-growth-web.js']:
        data = (SOURCE/name).read_bytes()
        (output/name).write_bytes(data)
        url = '/'+name+'?v='+sha256(data).hexdigest()[:12]
        assets += f'<link rel="stylesheet" href="{url}">' if name.endswith('.css') else f'<script src="{url}" defer></script>'
    path.write_text(page.replace('</head>',assets+'</head>'))


if __name__ == '__main__':
    apply_worldbook_growth_web(SOURCE/'dist')
