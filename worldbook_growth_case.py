"""Render all 29 published Figma presentation pages using original layer geometry."""
from pathlib import Path
from html import escape
from hashlib import sha256
import json
ROOT=Path(__file__).resolve().parent
SLUG='worldbook-growth'
TITLE='世界书增长专项'
CHAPTERS=(('wb-background','项目背景',0,8),('wb-entry','创作者入驻',9,11),('wb-filing','填写与签约',12,16),('wb-publication','进度与发布',17,22),('wb-operation','持续经营',23,27),('wb-summary','专项总结',28,28))

def asset_url(dist,name):
 return '/'+name+'?v='+sha256((Path(dist)/name).read_bytes()).hexdigest()[:12]

def render_worldbook_growth(origin,dist=None):
 from site_base import head
 dist=Path(dist) if dist else ROOT/'dist'
 slides=json.loads((ROOT/'worldbook-growth-slides.json').read_text())
 assert len(slides)==29 and len({x['id'] for x in slides})==29
 styles='<link rel="stylesheet" href="'+asset_url(dist,'worldbook-growth.css')+'"><link rel="stylesheet" href="'+asset_url(dist,'worldbook-growth-art.css')+'"><script src="'+asset_url(dist,'worldbook-growth.js')+'" defer></script>'
 start=head(TITLE+' · Yuki Design','从连续内容备案切入，吸引创作者入驻。再通过经营工作台，引导原创与共创投稿。','/work/'+SLUG+'.html')
 import re
 start=re.sub(r'https://yuki-edition-3\.yuki3316950442\.chatgpt\.site',origin,start)
 start=start.replace('</head>',styles+'</head>').replace('<body id="top">','<body id="top" class="edition-three e3-case worldbook-case">')
 start=start.replace('content="#101210"','content="#f8f9fb"')
 nav=''.join(f'<li><a href="#{id}">{title}</a></li>' for id,title,a,b in CHAPTERS)
 content='<main class="wrap detail" id="main"><a class="back-link" href="/#project-worldbook-growth">返回精选作品</a><div class="page-mast"><div class="case-heading"><p class="page-kicker">CASE STUDY</p><h1>世界书增长专项<span class="lime">.</span></h1></div><ul class="case-tags" aria-label="项目关键词"><li>B端平台</li></ul></div><div class="case-reading wb-reading"><nav class="case-contents" aria-label="项目章节目录"><span class="eyebrow">项目介绍 / CONTENTS</span><ol>'+nav+'</ol></nav><article class="wb-article">'
 for id,title,a,b in CHAPTERS:
  content+=f'<section class="wb-chapter" id="{id}" data-case-chapter aria-label="{title}">'
  for index in range(a,b+1):
   slide=slides[index]
   if slide.get('hidden')=='true':continue
   content+=f'<figure class="wb-figure" id="wb-page-{index:02}" aria-label="{escape(slide["name"])}" data-figma-id="{slide["id"]}"><div class="wb-canvas">{slide["html"]}</div><div class="wb-figure-tools"><button type="button" data-wb-zoom aria-label="放大原稿第 {index:02} 页">放大</button></div></figure>'
  content+='</section>'
 content+='</article></div></main>'
 viewer='<dialog class="wb-viewer" aria-label="项目原稿放大预览"><div class="wb-viewer-toolbar"><button type="button" data-wb-fit aria-pressed="false">原尺寸</button><button type="button" data-wb-close>关闭</button></div><div class="wb-viewer-stage"><div class="wb-viewer-page"></div></div><div class="wb-viewer-controls"><button type="button" data-wb-prev>上一页</button><span data-wb-page aria-live="polite"></span><button type="button" data-wb-next>下一页</button></div></dialog>'
 return start+content+viewer+'</body></html>'
