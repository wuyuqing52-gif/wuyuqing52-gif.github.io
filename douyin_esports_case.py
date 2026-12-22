"""Render the 24 official esports artboards and five existing interactive demos."""
from pathlib import Path
from html import escape
from hashlib import sha256
import json,re
from edition3_gallery import ESPORTS_TAGS
ROOT=Path(__file__).resolve().parent
SLUG='douyin-esports'
TITLE='抖音游戏赛事能力建设'
CHAPTERS=(('es-background','项目背景',0,2),('es-preparation','赛前办赛',3,6),('es-audience','观众评分',7,11),('es-review','评分与讨论',12,18),('es-results','赛果与晋级',19,21),('es-impact','数据成果',22,23))
def version(dist,name):
 return '/'+name+'?v='+sha256((Path(dist)/name).read_bytes()).hexdigest()[:12]
def render_douyin_esports(origin,dist=None):
 from site_base import head
 dist=Path(dist) if dist else ROOT/'dist'
 slides=json.loads((ROOT/'douyin-esports-slides.json').read_text())
 assert len(slides)==24 and len({s['id'] for s in slides})==24
 styles=''.join('<link rel="stylesheet" href="'+version(dist,n)+'">' for n in ['douyin-esports.css','douyin-esports-fonts.css','douyin-esports-art.css','demos/esports/motion.css'])
 scripts=''.join('<script src="'+version(dist,n)+'" defer></script>' for n in ['demos/esports/motion.js','douyin-esports.js'])
 start=head(TITLE+' · Yuki Design','串联主播办赛、观众评分和赛果配置，呈现完整的抖音游戏赛事能力建设体验。','/work/'+SLUG+'.html')
 start=re.sub(r'https://yuki-edition-3\.yuki3316950442\.chatgpt\.site',origin,start)
 start=start.replace('</head>',styles+scripts+'</head>').replace('<body id="top">','<body id="top" class="edition-three e3-case esports-case">')
 nav=''.join(f'<li><a href="#{id}">{title}</a></li>' for id,title,a,b in CHAPTERS)
 tags=''.join('<li>'+escape(tag)+'</li>' for tag in ESPORTS_TAGS)
 content='<main class="wrap detail" id="main"><a class="back-link" href="/#project-douyin-esports">返回精选作品</a><div class="page-mast"><div class="case-heading"><p class="page-kicker">CASE STUDY</p><h1>抖音游戏赛事能力建设<span class="lime">.</span></h1></div><ul class="case-tags" aria-label="项目关键词">'+tags+'</ul></div><div class="case-reading ec-reading"><nav class="case-contents" aria-label="项目章节目录"><span class="eyebrow">项目介绍</span><ol>'+nav+'</ol></nav><article class="ec-article">'
 for id,title,a,b in CHAPTERS:
  content+=f'<section class="ec-chapter" id="{id}" data-case-chapter aria-label="{title}">'
  for index in range(a,b+1):
   s=slides[index];number=s['name'].split(' / ')[0]
   content+=f'<figure class="ec-figure" id="es-page-{number}" aria-label="{escape(s["name"])}" data-figma-id="{s["id"]}"><div class="ec-canvas">{s["html"]}</div></figure>'
   actions='<button type="button" data-ec-zoom>放大原稿</button>'
   kinds={'08':(('teams','组建战队'),('schedule','安排赛程')),'12':(('rating','评星写评'),),'22':(('duel','填写比分'),('group','勾选晋级'))}.get(number,())
   if kinds:
    actions+='<button type="button" data-ec-replay>重播动效</button>'
    actions+=''.join(f'<button type="button" data-ec-demo="{key}">{label}</button>' for key,label in kinds)
   content+=f'<div class="ec-page-tools" data-ec-page="es-page-{number}"><span>{number} / {escape(s["name"].split(" / ")[-1])}</span><div>{actions}</div></div>'
  content+='</section>'
 content+='</article></div></main>'
 viewer='<dialog class="ec-viewer" aria-label="项目原稿放大预览"><div class="ec-viewer-toolbar"><span data-ec-title></span><button type="button" data-ec-fit aria-pressed="false">原尺寸</button><button type="button" data-ec-close>关闭</button></div><div class="ec-viewer-stage"><div class="ec-viewer-page"></div></div><div class="ec-viewer-controls"><button type="button" data-ec-prev>上一页</button><span data-ec-number aria-live="polite"></span><button type="button" data-ec-next>下一页</button></div></dialog>'
 demo='<dialog class="ec-demo-viewer" aria-label="赛事交互演示"><div class="ec-viewer-toolbar"><span data-ec-demo-title></span><button type="button" data-ec-demo-replay>重播</button><button type="button" data-ec-demo-close>关闭</button></div><div class="ec-demo-scroll"><div class="ec-demo-stage"></div></div></dialog>'
 return start+content+viewer+demo+'</body></html>'
