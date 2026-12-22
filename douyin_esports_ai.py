"""Figma AI-cover component, rendered once and shared by desktop/mobile."""
from html import escape

ASSETS = '/assets/esports-ai/'
TITLE = '大仙杯赏金挑战赛'
PROMPT = '以「大仙杯赏金挑战赛」为大标题，搭配醒目的金属字体。蓝紫色电竞舞台，中央放置奖杯，两侧留白。'
COVERS = [('蓝焰银翼','fd106da519a72928.png'),('紫环金焰','1f319b92064e9eef.png'),('冰晶王冠','2f77e03fe2489a88.png')]


def art(index=0):
    name,file = COVERS[index]
    return f'<div class="ecw-ai-art ecw-ai-art-{index}" role="img" aria-label="{TITLE} · {name}" data-ai-cover="{index}"><img src="{ASSETS}{file}" alt="" decoding="async"><div class="ecw-ai-art-shade"></div><div class="ecw-ai-art-title"><span>{TITLE}</span></div><p class="ecw-ai-art-game">王者荣耀</p><span class="ecw-ai-art-line ecw-ai-art-line-left"></span><span class="ecw-ai-art-line ecw-ai-art-line-right"></span>'+''.join(f'<i class="ecw-ai-art-slice" style="--slice-x:{x}%;--slice-a:{a}"></i>' for x,a in [(40.24,1),(39.17,.74),(38.1,.48),(58.9,1),(59.97,.74),(61.04,.48)])+'</div>'


def component():
    choices = ''.join(f'<button type="button" class="ecw-ai-choice" role="radio" aria-checked="{str(i==0).lower()}" data-ai-choice="{i}" aria-label="{name}">{art(i)}<span>{name}</span></button>' for i,(name,_) in enumerate(COVERS))
    styles = ''.join(f'<button type="button" class="ecw-ai-style" role="radio" aria-checked="{str(i==0).lower()}" data-ai-style="{i}">{label}</button>' for i,label in enumerate(['赛博竞技','热血对决','简约质感']))
    return f'''<section class="ecw-ai-panel" role="dialog" aria-modal="false" aria-label="获取 AI 头图，本地交互演示" data-ai-state="form" hidden>
<img class="ecw-ai-glow" src="{ASSETS}f53efc400b1c295b.svg" alt="" aria-hidden="true">
<header class="ecw-ai-titlebar"><strong>获取 AI 头图</strong><button type="button" class="ecw-ai-close" data-ai-close aria-label="关闭 AI 头图弹窗"><img src="{ASSETS}5325a9c8259ac589.svg" alt=""></button></header>
<div class="ecw-ai-main"><div class="ecw-ai-heading"><img src="{ASSETS}a6d3e49ca3f827cd.svg" alt=""><h3 data-ai-heading>为你的比赛绘制专属头图</h3></div>
<form class="ecw-ai-form" data-ai-form>
<div class="ecw-ai-field"><div class="ecw-ai-field-label"><label for="es-ai-prompt">画面描述</label><button type="button" data-ai-example>快速填入示例</button></div><div class="ecw-ai-prompt-wrap"><textarea id="es-ai-prompt" maxlength="200" rows="2" placeholder="描述你想要的比赛画面" data-ai-prompt></textarea><span data-ai-count aria-hidden="true">0/200</span></div></div>
<fieldset class="ecw-ai-field"><legend>画面风格</legend><div class="ecw-ai-styles" role="radiogroup" aria-label="画面风格">{styles}</div></fieldset>
<div class="ecw-ai-field"><label for="es-ai-reference">参考图片</label><div class="ecw-ai-upload"><label class="ecw-ai-upload-button" for="es-ai-reference"><img src="{ASSETS}37d037456e5f771f.svg" alt="">上传图片</label><input id="es-ai-reference" type="file" accept="image/jpeg,image/png,image/webp" data-ai-reference><img class="ecw-ai-reference-preview" alt="所选参考图片，仅本地预览" data-ai-reference-preview hidden><p data-ai-reference-label>JPG / PNG / WEBP，静态图不超过 10MB</p></div></div>
</form>
<div class="ecw-ai-generating" data-ai-generating hidden><div class="ecw-ai-canvas-wrap"><canvas data-ai-particles role="img" aria-label="比赛标题粒子生成动画"></canvas></div><div class="ecw-ai-progress-label"><span data-ai-phase>比赛信息已提交，正在生成头图…</span><span data-ai-progress-text aria-hidden="true">0%</span></div><div class="ecw-ai-progress" role="progressbar" aria-label="演示生成进度" aria-valuemin="0" aria-valuemax="100" aria-valuenow="0"><i data-ai-progress></i></div></div>
<div class="ecw-ai-results" data-ai-results hidden><div class="ecw-ai-preview" data-ai-preview>{art()}<img class="ecw-ai-result-band" src="{ASSETS}f33f453ecd5f15ca.svg" alt="" aria-hidden="true"></div><div class="ecw-ai-choices" role="radiogroup" aria-label="选择生成的头图">{choices}</div></div>
<p class="ecw-ai-status" data-ai-status role="status" aria-live="polite"></p></div>
<footer class="ecw-ai-footer"><span data-ai-quota>今日还可生成 5 次</span><div class="ecw-ai-actions"><button type="button" data-ai-back>取消</button><button type="button" class="ecw-ai-primary" data-ai-submit>生成 3 张</button></div></footer></section>'''


def stage(visual):
    fallback=''.join(art(i) for i in range(3))
    cursor='<svg viewBox="0 0 23 27" aria-hidden="true"><path d="M2 2L20 15L12 16L16 24L12 26L8 17L2 22Z" fill="white" stroke="#292833" stroke-linejoin="round" stroke-width="1.5"/></svg>'
    return '<div class="ecw-ai-stage" data-ecw-ai data-ai-prompt-example="'+escape(PROMPT,quote=True)+'"><div class="ecw-ai-surface">'+visual+'<div class="ecw-ai-layer">'+component()+'</div><span class="ecw-ai-cursor" aria-hidden="true">'+cursor+'</span></div><div class="ecw-ai-controls"><p>本地交互演示 · 不调用真实 AI 服务</p><button type="button" data-ai-experience>体验 AI 头图生成</button><button type="button" data-ai-replay>重播完整演示</button><span data-ai-applied-status role="status" aria-live="polite"></span></div><noscript><details><summary>查看三张 AI 头图原稿</summary><p>开启 JavaScript 可体验生成与应用。</p><div class="ecw-ai-fallback">'+fallback+'</div></details></noscript></div>'
