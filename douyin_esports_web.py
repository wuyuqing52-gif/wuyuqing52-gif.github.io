"""Continuous-reading adaptation of all 24 official artboards (02–25)."""
from pathlib import Path
from html import escape
from hashlib import sha256
import json
import re
from worldbook_growth_web import Layers
from edition3_gallery import ESPORTS_TAGS

SOURCE = Path(__file__).resolve().parent
# Crop empty page furniture, never the original content or card copy.
BOUNDS = [(170, 1080), (270, 945), (205, 1083), (240, 925), (210, 820), (85,1015), (280,955), (120,1080), (340,940), (300,940), (270,955), (195,910), (110,990), (310,990), (110,1015), (115,1010), (250,1005), (80,1005), (250,990), (240,990), (260,990), (175,990), (125,985), (285,935)]
HEADINGS = {1: '从发起赛事到确认赛果，三方的参与流程', 4: '丰富赛制，小白也能办赛', 5:'报名路径', 6:'报名审核、组队与排期', 8:'局间观众流失与新进观众的看播需求', 9:'以虎扑为代表的竞品玩梗热评氛围浓厚', 10:'按优先级明确视觉重心，强化评星点击感', 11:'评分卡状态枚举', 12:'直播间里的两个评分入口', 13:'在直播间，观众边看比赛边给选手打分', 14:'边看比赛，边写评论', 15:'从选手得分看到观众分歧', 16:'从一条选手评价，看到完整的讨论', 17:'改分后，旧评论保留原星级', 18:'从赛程进入，查看之前每一局的评分', 20:'赛程页统一配置比赛分数', 21:'比分和晋级名单分开确认', 22:'单局单选手评分人数', 23:'主播自建赛的观看规模'}
REMOVED = {'1466:62961', '1467:67384', '1522:156781', '1466:63002','1466:63016','1456:117401','1456:117411','1426:34471','1450:68041','1467:60893','1450:71538','1450:77350','1465:58304','1465:62522','1451:65421','1467:63327','1450:82552','1463:117467','1466:63284','1466:68502','1451:77620'}
SUBTITLES = {8:'1426:34471',9:'1450:68041',13:'1450:77350'}
RATING_STATES = [
    ('1450:68474',['1450:68475','1450:68549'],94,252),
    ('1450:68623',['1450:68624','1450:68698'],536,252),
    ('1450:68772',['1450:68773','1450:68847'],978,252),
    ('1450:68921',['1450:68922','1450:69100'],1420,252),
    ('1450:69278',['1450:69279','1450:69353'],94,609),
    ('1450:69427',['1450:69428','1450:69606'],536,609),
    ('1450:69784',['1450:69785','1450:69963'],978,609),
]
RATING_PATHS = [
    ('1467:60907','1467:60908',['1467:60911','1467:62118'],(735,125,541,797)),
    ('1467:60909','1467:60910',['1467:61588','1467:62795'],(1368,201,497,758)),
]
LIVE_STEPS = [
    ('1450:72242','1450:71565',98,260,563),
    ('1450:73037','1450:72243',452,260,563),
    ('1450:74438','1450:73038',806,260,563),
    ('1450:76328','1450:74439',1160,260,563),
    ('1450:77349','1450:76329',1520,207,585),
]
REPLY_STEPS = [
    ('1451:66355','1451:65446',147.5,219,618),
    ('1451:69012','1451:68604',550.5,213,664),
    ('1451:68603','1451:67445',939,289,626),
    ('1451:67444','1451:66356',1388.5,289,626),
]
HISTORY_STEPS = [
    ('1450:83108','1450:82578',126,620,'1450:84861'),
    ('1450:84463','1450:83109',710,620,'1450:84862'),
    ('1450:84854','1450:84464',1294,613,'1450:84863'),
]
SCALE_METRICS = [
    (['1451:77640','1451:77641','1451:77642','1451:77643','1451:77644'],124,308,'日均看播 UV 118 万'),
    (['1451:77645','1451:77646','1451:77647','1451:77648','1451:77649'],696,308,'进行中的赛事 351 场'),
    (['1451:77650','1451:77651','1451:77652','1451:77653','1451:77654'],1268,308,'新增赛事 16 场'),
    (['1451:77655','1451:77656','1451:77657','1451:77658'],124,685,'单日看播 UV 329.5 万'),
    (['1451:77659','1451:77660','1451:77661','1451:77662'],696,685,'全赛期看播规模 672.4 万'),
    (['1451:77663','1451:77664','1451:77665','1451:77666'],1268,685,'主播日均在线人数较赛前 +132.4%'),
]


def body(slide, selected=None):
    source = slide['html']
    root = Layers(source).roots[0]
    def opening(node):
        text = node.opening
        if node.attrs.get('data-node-id') == '1456:117429':
            # Fade only the original purple fill, not the copy, avatar or border.
            # No opaque page-background composite underneath this transparent card.
            style = node.attrs['style'].replace("opacity='1'", "opacity='0.4'")
            text = re.sub(r' style="[^"]*"',lambda _: ' style="'+escape(style,quote=True)+'"',text)
        return text
    def render(node):
        name = node.attrs.get('data-name') or ''
        node_id = node.attrs.get('data-node-id', '')
        if node_id == '1467:70324':
            return ''
        if node_id == '1466:68514' and (selected is None or node_id in selected):
            unit = find(slide, '1466:68515')
            # Preserve both original text nodes/paints, but let actual font
            # metrics determine the unit position rather than fixed PPT x.
            return '<div class="ecw-impact-count">'+source[node.start:node.end]+source[unit.start:unit.end]+'</div>'
        if node_id == '1466:68515' and (selected is None or '1466:68514' in selected):
            return ''
        if name.startswith(('页眉 /', '页脚 /')) or node_id in REMOVED or (node.text or '').startswith('››› 游戏赛事 /'):
            return ''
        if selected is not None and (node_id in selected or node.attrs.get('data-figma-slot') in selected):
            return opening(node) + source[node.start+len(node.opening):node.end]
        if selected is not None and not node.children:
            return ''
        if not node.children:
            if node.attrs.get('data-esports'):
                kind = node.attrs['data-esports']
                asset = 'card0' if kind == 'rating' else kind+'0'
                return node.opening + f'<img class="ecw-demo-poster" src="/demos/esports/assets/{asset}.png" alt="{escape(kind)}演示初始界面" style="width:100%;height:auto"></div>'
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
        start_tag = opening(node)
        if name == '视觉素材与模板' or node is root:
            # Background belongs to the article; retain source wrappers and all geometry.
            start_tag = start_tag[:-1] + ' data-ecw-clear>'
        return start_tag + ''.join(pieces) + '</'+node.tag+'>'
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
    if index == 4:
        copy = '<div class="ecw-mobile-copy"><h3>'+words(slide,'1467:67398')+'</h3><p>'+words(slide,'1467:67399')+'</p><h3>'+words(slide,'1467:67400')+'</h3><p>'+words(slide,'1467:67401')+'</p></div>'
        return copy + region(slide, ['1467:67402'], (795,220,980,590), '赛制预览')
    if index == 5:
        first = region(slide,['1449:78793','1449:79587','1449:79588','1449:79590'],(120,230,570,680),'从直播间点击赛事入口')
        detail = region(slide,['1449:79206'],(670,85,325,930),'完整赛事详情与报名入口')
        copy = '<div class="ecw-mobile-copy">'+''.join('<h3>'+words(slide,head)+'</h3><p>'+words(slide,desc)+'</p>' for head,desc in [('1449:79591','1449:79592'),('1449:79593','1449:79594'),('1449:79595','1449:79596')])+'</div>'
        return '<div class="ecw-mobile-registration">'+first+detail+copy+'</div>'
    if index == 6:
        cards = []
        for head,desc,kind in [('1450:63958','1450:63959','audit'),('1450:63961','1450:63962','teams'),('1450:63964','1450:63965','schedule')]:
            art = region(slide,['1450:63966'],(96,487,547,460),'原稿报名审核界面') if kind == 'audit' else f'<div class="ecw-mobile-demo" data-ecw-demo-home="{kind}"><img src="/demos/esports/assets/{kind}0.png" alt="{words(slide,head)}初始界面"></div>'
            cards.append('<section class="ecw-mobile-config"><h3>'+words(slide,head)+'</h3><p>'+words(slide,desc)+'</p><div class="ecw-pan" tabindex="0" aria-label="'+words(slide,head)+'，可横向查看">'+art+'</div></section>')
        return '<div class="ecw-mobile-configs">'+''.join(cards)+'</div>'
    if index == 7:
        copy = '<div class="ecw-mobile-copy"><span class="ecw-pill">02 比赛中</span><h2>如何让整场比赛<br><span>高潮迭起</span></h2><p>'+words(slide,'1449:79632')+'</p></div>'
        return copy + region(slide,['1516:59697'],(850,115,1070,965),'原稿手持直播间与悬浮评分卡','ecw-audience-art')
    if index == 8:
        chart = '<p class="ecw-pan-hint">横向滑动查看趋势图</p><div class="ecw-pan" tabindex="0" aria-label="局间观众趋势，可横向查看">'+region(slide,['1426:34472'],(90,355,1740,425),'原稿在线人数趋势','ecw-trend-region')+'</div>'
        foot = '<div class="ecw-mobile-copy">'+''.join('<h3>'+words(slide,head)+'</h3><p>'+words(slide,desc)+'</p>' for head,desc in [('1426:34474','1426:34475'),('1426:34476','1426:34477')])+'</div>'
        return chart+foot
    if index == 9:
        pairs = []
        for title,ids,x in [('虎牙',['1450:68020','1450:68023'],90),('虎扑',['1450:68025','1450:68028'],530),('腾讯体育',['1450:68030','1450:68033'],965),('懂球帝',['1450:68035','1450:68038'],1405)]:
            pairs.append('<section class="ecw-benchmark-case"><h3>'+title+'</h3>'+region(slide,ids,(x,378,395,415),title+'两种评分页面')+'</section>')
        conclusion = '<div class="ecw-benchmark-conclusion"><h3>我的判断</h3><p>'+words(slide,'1456:117404')+'</p></div>'
        return '<div class="ecw-benchmark-cases">'+''.join(pairs)+'</div>'+conclusion
    if index == 11:
        return '<div class="ecw-state-carousel" data-ecw-marquee><div class="ecw-state-controls"><button type="button" data-ecw-marquee-pause aria-pressed="false">暂停滚动</button></div><div class="ecw-state-list" tabindex="0" aria-label="七组评分卡状态，横向滚动查看"><div class="ecw-state-track">'+''.join(
            '<section class="ecw-state"><h3>'+words(slide,label)+'</h3>'+region(slide,ids,(x,y,387,282),words(slide,label)+'，原稿深浅两种评分卡')+'</section>'
            for label,ids,x,y in RATING_STATES)+'</div></div></div>'
    if index == 12:
        return '<div class="ecw-rating-paths">'+''.join(
            '<section class="ecw-rating-path"><div class="ecw-mobile-copy"><h3>'+words(slide,head)+'</h3><p>'+words(slide,desc)+'</p></div>'+region(slide,ids,bounds,words(slide,head)+'，原界面与入口局部放大')+'</section>'
            for head,desc,ids,bounds in RATING_PATHS)+'</div>'
    if index == 13:
        return '<div class="ecw-live-steps">'+''.join(
            '<section class="ecw-live-step"><h3>'+words(slide,label)+'</h3>'+region(slide,[screen],(x,382,w,h),words(slide,label)+'原稿界面','ecw-live-step-art')+'</section>'
            for label,screen,x,w,h in LIVE_STEPS)+'</div>'
    if index == 14:
        copy = '<div class="ecw-mobile-copy">'+''.join('<h3>'+words(slide,head)+'</h3><p>'+words(slide,desc)+'</p>' for head,desc in [('1465:58316','1465:58317'),('1465:58318','1465:58319')])+'</div>'
        return copy+region(slide,['1465:58320','1465:59720'],(805,119,735,871),'比赛可见的半屏写评，原稿手机与改分输入放大','ecw-half-rating-art')
    if index == 15:
        copy = '<div class="ecw-mobile-copy">'+''.join('<h3>'+words(slide,head)+'</h3><p>'+words(slide,desc)+'</p>' for head,desc in [('1465:62536','1465:62537'),('1465:62538','1465:62539'),('1465:62540','1465:62541')])+'</div>'
        return copy+'<div class="ecw-detail-pair">'+region(slide,['1465:62542','1465:65451'],(739,126,537,787),'原稿均分与各星级分布')+region(slide,['1465:64431','1465:67340','1465:68360'],(1390,196,478,788),'原稿评论排序、低分筛选与赛事小窗')+'</div>'
    if index == 16:
        return '<div class="ecw-reply-steps">'+''.join('<section class="ecw-reply-step"><h3>'+words(slide,label)+'</h3>'+region(slide,[screen],(x,315,w,h),words(slide,label)+'原稿界面')+'</section>' for label,screen,x,w,h in REPLY_STEPS)+'</div>'
    if index == 17:
        copy = '<div class="ecw-mobile-copy">'+''.join('<h3>'+words(slide,head)+'</h3><p>'+words(slide,desc)+'</p>' for head,desc in [('1467:63342','1467:63343'),('1467:63344','1467:63345'),('1467:63346','1467:63347')])+'</div>'
        states = '<div class="ecw-revision-states">'+''.join('<section class="ecw-revision-state"><h3>'+words(slide,label)+'</h3>'+region(slide,[screen],(x,y,265,748),words(slide,label)+'原评分详情')+'</section>' for label,screen,x,y in [('1467:65388','1467:63348',937,144),('1467:67381','1467:65389',1377,233)])+'</div>'
        return copy+states+region(slide,['1485:59819'],(1243,434,554,187),'改分后原评论仍为四星的局部放大','ecw-revision-comment')
    if index == 18:
        return '<div class="ecw-history-steps">'+''.join('<section class="ecw-history-step"><h3>'+words(slide,label)+'</h3>'+region(slide,[screen],(x,324,286,h),words(slide,label)+'原稿界面')+'<p>'+words(slide,caption)+'</p></section>' for label,screen,x,h,caption in HISTORY_STEPS)+'</div>'
    if index == 19:
        copy = '<div class="ecw-mobile-copy"><span class="ecw-pill">03 比赛后</span><h2>主播办赛也有<br><span>专业赛果</span></h2><p>'+words(slide,'1456:117445')+'</p></div>'
        desktop = '<p class="ecw-pan-hint">横向滑动查看直播伴侣赛果配置</p><div class="ecw-pan" tabindex="0" aria-label="主播端赛果配置，可横向查看">'+region(slide,['1451:73118'],(897,270,918,634),'原稿主播端直播伴侣赛果配置','ecw-results-desktop')+'</div>'
        return copy+desktop+region(slide,['1451:77080'],(753,432,253,541),'原稿观众端按场次查看赛果','ecw-results-phone')
    if index == 20:
        return '<div class="ecw-mobile-configs">'+''.join('<section class="ecw-mobile-config"><h3>'+words(slide,head)+'</h3><p>'+words(slide,desc)+'</p><div class="ecw-pan" tabindex="0" aria-label="'+words(slide,head)+'，可横向查看"><div class="ecw-mobile-demo" data-ecw-demo-home="'+kind+'"><img src="/demos/esports/assets/'+kind+'0.png" alt="'+words(slide,head)+'原稿初始界面"></div></div></section>' for head,desc,kind in [('1451:77498','1451:77499','duel'),('1451:77503','1451:77504','group')])+'</div>'
    if index == 21:
        copy = '<div class="ecw-mobile-copy">'+''.join('<h3>'+words(slide,head)+'</h3><p>'+words(slide,desc)+'</p>' for head,desc in [('1466:63298','1466:63299'),('1466:63300','1466:63301'),('1466:63302','1466:63303')])+'</div>'
        main = '<p class="ecw-pan-hint">横向查看完整晋级配置</p><div class="ecw-pan" tabindex="0" aria-label="晋级配置原界面，可横向查看">'+region(slide,['1466:63304'],(891,188,877,738),'原稿比分与晋级名单的独立确认','ecw-advancement-main')+'</div>'
        detail = region(slide,['1466:65897'],(1252,468,625,318),'原稿晋级名单局部放大','ecw-advancement-detail')
        research = '<div class="ecw-advancement-research">'+region(slide,['1466:68490'],(708,584,441,337),'观众询问晋级名单的原聊天素材')+'<p>'+words(slide,'1466:68492')+'</p></div>'
        return copy+main+detail+research
    if index == 22:
        number = region(slide,['1466:68514','1466:68515'],(88,280,600,263),'单局单选手评分人数 20.4 万人','ecw-impact-primary')
        copy = '<div class="ecw-mobile-copy"><p>'+words(slide,'1466:68516')+'</p></div>'
        phone = region(slide,['1466:68525'],(1300,130,384,825),'原稿 VCT 选手评分页','ecw-impact-phone')
        detail = '<p class="ecw-pan-hint">横向查看选手评分细节</p><div class="ecw-pan" tabindex="0" aria-label="ZmjjKK 单局评分人数原稿，可横向查看">'+region(slide,['1466:68527','1466:68529'],(1048,398,752,277),'20.4万人评分的原稿局部放大','ecw-impact-detail')+'</div>'
        metrics = '<div class="ecw-impact-metrics">'+''.join(region(slide,[value,label],(x,752,240,157),words(slide,label)+' '+words(slide,value)) for value,label,x in [('1466:68517','1466:68518',90),('1466:68519','1466:68520',410),('1466:68522','1466:68523',720)])+'</div>'
        return number+copy+phone+detail+metrics
    if index == 23:
        # A single responsive group is rendered outside the scaled PPT canvas.
        return ''
    card = '<div class="ecw-rating-demo" data-ecw-demo-home="rating"><img src="/demos/esports/assets/card0.png" alt="选手评分卡原稿"></div>'
    photo = '<p class="ecw-pan-hint">横向滑动查看头像细节</p><div class="ecw-pan ecw-photo-pan" tabindex="0">'+region(slide,['1456:117429'],(90,740,840,215),'选手头像透明背景与渐变底')+'</div>'
    copy = '<div class="ecw-priorities">'+''.join('<section class="ecw-mobile-copy"><h3><span class="ecw-priority ecw-priority-'+level+'">'+level+'</span>'+words(slide,head)+'</h3><p>'+words(slide,desc)+'</p></section>' for level,head,desc in [('P0','1450:68140','1450:68141'),('P2','1450:68148','1450:68149'),('P1','1450:68144','1450:68145')])+'</div>'
    return card+photo+copy


def scale_metrics(slide):
    nodes = {}
    def visit(node):
        if node.attrs.get('data-node-id'):
            nodes[node.attrs['data-node-id']] = node
        for child in node.children:
            visit(child)
    for root in Layers(slide['html']).roots:
        visit(root)
    def reuse(node_id, kind):
        node = nodes[node_id]
        original = slide['html'][node.start:node.end]
        return original.replace('class="', 'class="ecw-scale-'+kind+' ', 1)
    cards = []
    for ids,x,y,label in SCALE_METRICS[3:]:
        title,value,unit = ids[1:]
        cards.append('<section class="ecw-scale-metric is-open" aria-label="'+escape(label)+'">'+reuse(title,'label')+'<div class="ecw-scale-value-line">'+reuse(value,'value')+reuse(unit,'unit')+'</div></section>')
    return '<div class="ecw-scale-content"><div class="ecw-scale-metrics">'+''.join(cards)+'</div></div>'


def story_copy(slide,index):
    if index == 3:
        return region(slide,['1456:117392','1441:41435'],(90,280,660,490),'平台搭好办赛工具，主播自定义怎么玩')
    return '<h2 class="ecw-story-title">丰富赛制，<br>小白也能办赛</h2>'+region(slide,['1467:67398','1467:67399','1467:67400','1467:67401'],(90,350,630,435),'专业赛制模式与AI头图')


def story_visual(slides):
    from douyin_esports_ai import stage
    device = region(slides[3],['1449:72883'],(798,250,1055,665),'固定直播伴侣笔记本')
    window = region(slides[3],['1449:72933'],(1076.390625,326.875,497.827148,613.57296),'完整创建比赛弹窗','ecw-create-native')
    visual = '<div class="ecw-story-visual">'+device+'<div class="ecw-create-window" aria-label="创建比赛，原弹窗整体放大">'+window+'<button type="button" class="ecw-ai-native-open" data-ai-native-open aria-label="获取 AI 头图" aria-expanded="false"></button></div></div>'
    return '<div class="ecw-story-rail">'+stage(visual)+'</div>'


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
                units.append(re.sub(r'<button\b[^>]*data-ec-zoom[^>]*>.*?</button>', '', old[0], flags=re.S))
                continue
            start,end = BOUNDS[index]
            focus = ' tabindex="0"' if index == 0 else ''
            subtitle = '<p>'+words(slide,SUBTITLES[index])+'</p>' if index in SUBTITLES else ''
            heading = f'<header class="ecw-heading"><h2>{HEADINGS[index]}</h2>{subtitle}</header>' if index in HEADINGS else ''
            adapted = body(slide)
            if index == 9:
                adapted = adapted.replace('抖音的选择','我的判断')
            hotspots = ''
            desktop_copy = '<div class="ecw-story-native-copy">'+story_copy(slide,index)+'</div>' if index in (3,4) else ''
            scale_content = scale_metrics(slide) if index == 23 else ''
            tools = '<div class="ec-page-tools ecw-demo-tools" data-ec-page="es-page-08"><div><button type="button" data-ec-replay>重播动效</button><button type="button" data-ec-demo="teams">组建战队</button><button type="button" data-ec-demo="schedule">安排赛程</button></div></div>' if index == 6 else ''
            if index == 10:
                tools = '<div class="ec-page-tools ecw-demo-tools" data-ec-page="es-page-12"><div><button type="button" data-ec-replay>重播动效</button><button type="button" data-ec-demo="rating">评星写评</button></div></div>'
            if index == 20:
                tools = '<div class="ec-page-tools ecw-demo-tools" data-ec-page="es-page-22"><div><button type="button" data-ec-replay>重播动效</button><button type="button" data-ec-demo="duel">填写比分</button><button type="button" data-ec-demo="group">勾选晋级</button></div></div>'
            if index == 1:
                hotspots = '<div class="ecw-flow-focus" aria-label="查看各阶段">'+''.join(f'<button type="button" style="--ecw-column:{i}" aria-label="{t}" data-ecw-flow="{i}"></button>' for i,t in enumerate(['发起赛事','报名参赛','安排赛程','直播对局','公布赛果']))+'</div>'
            if index == 13:
                # All five native screens stay visible. Focus never changes their content.
                hotspots = '<div class="ecw-live-focus" aria-label="对照评分流程">'+''.join(
                    f'<button type="button" style="--ecw-step-x:{x};--ecw-step-w:{w};--ecw-step-h:{h+72}" aria-label="查看{words(slide,label)}步骤" aria-pressed="false" data-ecw-step="{i}"></button>'
                    for i,(label,screen,x,w,h) in enumerate(LIVE_STEPS))+'</div>'
            units.append(f'<section class="ecw-unit ecw-unit-{index}" aria-label="{escape(slide["name"].split(" / ")[-1])}">{desktop_copy}{heading}'
                f'<figure class="ec-figure ecw-figure" id="es-page-{number}"{focus} data-ecw-start="{start}" style="--ecw-start:{start};--ecw-ratio:1920/{end-start}" aria-label="{escape(slide["name"])}" data-figma-id="{slide["id"]}">'
                f'<div class="ec-canvas">{adapted}</div>{hotspots}{scale_content}<div class="ecw-mobile">{mobile(slide,index)}</div>'
                f'</figure>{tools}</section>')
        if first == 3:
            beat = '<div class="ecw-story-ai-beat">'+units[1]+'<div class="ecw-ai-scroll-space" aria-hidden="true"></div></div>'
            units = ['<div class="ecw-story" aria-label="办赛策略与比赛头图，滚动切换"><div class="ecw-story-beats">'+units[0]+beat+'</div>'+story_visual(slides)+'</div>']+units[2:]
        section = f'<section class="ec-chapter ecw-wrap" id="{anchor}" data-case-chapter aria-label="{title}">{"".join(units)}</section>'
        # One shared band at the actual shift from rating cards to in-room discussion.
        # It spans the whole chapter, not each original slide.
        if anchor in ('es-review','es-impact'):
            band = 'discussion' if anchor == 'es-review' else 'impact'
            section = '<div class="ecw-band ecw-band-'+band+'">'+section+'</div>'
        sections.append(section)
    def lazy_image(match):
        tag = re.sub(r'\sloading="[^"]*"', '', match[0])
        tag = re.sub(r'\sfetchpriority="[^"]*"', '', tag)
        return tag[:-1]+' loading="lazy" decoding="async">' if 'decoding=' not in tag else tag[:-1]+' loading="lazy">'
    sections = [re.sub(r'<img\b[^>]*>', lazy_image, section) for section in sections]
    # The first designed content unit is critical, not a lazy placeholder.
    sections[0] = re.sub(r'(<section class="ecw-unit ecw-unit-0".*?</section>)',lambda m:m[0].replace('loading="lazy"','loading="eager"'),sections[0],count=1,flags=re.S)
    nav = ''.join(f'<a href="#{anchor}">{label}</a>' for anchor,label,_,_ in CHAPTERS)
    return '<main class="ecw-web" id="main"><div class="ecw-atmosphere" aria-hidden="true"></div><header class="ecw-wrap ecw-mast"><div class="ecw-mast-links"><a href="/#project-douyin-esports">← 返回精选作品</a><a href="/work/douyin-esports-slides.html">查看原版案例 ↗</a></div><p>CASE STUDY / '+ ' · '.join(escape(tag) for tag in ESPORTS_TAGS) +'</p><h1>抖音游戏赛事能力建设</h1></header>' \
        f'<nav class="ecw-nav" aria-label="案例章节"><div class="ecw-wrap">{nav}</div></nav><article class="ec-article">{"".join(sections)}</article></main>'


def apply_douyin_esports_web(output):
    output = Path(output)
    path = output/'work/douyin-esports.html'
    page = path.read_text()
    if 'class="ecw-web"' in page:
        page = (output/'work/douyin-esports-slides.html').read_text().replace('<meta name="robots" content="noindex">','')
    for name in ['douyin-esports.js','demos/esports/motion.css','demos/esports/motion.js']:
        version = sha256((output/name).read_bytes()).hexdigest()[:12]
        page = re.sub(r'(/'+re.escape(name)+r')(?:\?[^"<>]*)?',r'\1?v='+version,page)
    (output/'work/douyin-esports-slides.html').write_text(page.replace('</head>','<meta name="robots" content="noindex"></head>'))
    result = re.sub(r'<main\b.*?</main>',lambda _:content(page),page,count=1,flags=re.S)
    result = result.replace('esports-case','esports-case esports-web-case',1)
    # Preserve all originals in one on-demand resource, not 24 duplicate DOM templates.
    original_data = (SOURCE/'douyin-esports-slides.json').read_bytes()
    original_path = output/'assets/douyin-esports/original-artboards.json'
    original_path.write_bytes(original_data)
    module_map = {name:'/'+file+'?v='+sha256((SOURCE/file).read_bytes() if name=='scene' else (output/file).read_bytes()).hexdigest()[:12] for name,file in [('scene','esports-cover-animation.js'),('motion','demos/esports/motion.js'),('originals','assets/douyin-esports/original-artboards.json')]}
    # These modules are discovered by the lightweight watcher near their content.
    result = re.sub(r'<script\b[^>]*src="/(?:demos/esports/motion|douyin-esports)\.js[^>]*></script>','',result)
    assets = '<script type="application/json" id="ecw-module-map">'+json.dumps(module_map,separators=(',',':'))+'</script>'
    for name in ['esports-loading.js','douyin-esports-web-runtime.js','douyin-esports-web.css','douyin-esports-web.js','douyin-esports-orbit.js','douyin-esports-ai.css','douyin-esports-ai.js']:
        data = (SOURCE/name).read_bytes()
        (output/name).write_bytes(data)
        url = '/'+name+'?v='+sha256(data).hexdigest()[:12]
        assets += f'<link rel="stylesheet" href="{url}">' if name.endswith('.css') else f'<script src="{url}" defer></script>'
    (output/'esports-cover-animation.js').write_bytes((SOURCE/'esports-cover-animation.js').read_bytes())
    path.write_text(result.replace('</head>',assets+'</head>'))


if __name__ == '__main__':
    apply_douyin_esports_web(SOURCE/'dist')
