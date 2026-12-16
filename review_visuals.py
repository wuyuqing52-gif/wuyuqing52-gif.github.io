# -*- coding: utf-8 -*-
from html import escape as e
from pathlib import Path
import re

def icon(name):
 paths={'web':'<rect x="3" y="4" width="18" height="16" rx="3"/><path d="M3 9h18M7 6.5h.01M10 6.5h.01"/>','spark':'<path d="m12 3 2.5 6.5L21 12l-6.5 2.5L12 21l-2.5-6.5L3 12l6.5-2.5L12 3Z"/>','phone':'<rect x="6" y="2" width="12" height="20" rx="3"/><path d="M10 5h4m-3 14h2"/>','branch':'<circle cx="6" cy="5" r="2"/><circle cx="18" cy="5" r="2"/><circle cx="6" cy="19" r="2"/><path d="M6 7v10m0-4h5a7 7 0 0 0 7-6"/>','layers':'<path d="m12 3 10 6-10 6L2 9l10-6Zm-9 11 9 5 9-5M3 18l9 5 9-5"/>','check':'<path d="m5 12 4 4L19 6"/>'}
 return '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">'+paths[name]+'</svg>'

def node(title,body,num=None,highlight=False):
 return '<li class="rv-node'+(' rv-node-accent' if highlight else '')+'">'+(f'<span class="rv-node-num">{num:02}</span>' if num else '')+'<h4>'+e(title)+'</h4><p>'+e(body)+'</p></li>'

def flow(items,highlight=-1):
 return '<ol class="rv-flow" style="--flow-count:'+str(len(items))+'">'+''.join(node(t,b,i+1,i==highlight) for i,(t,b) in enumerate(items))+'</ol>'

def figure(key,title,body,caption):
 return '<figure class="review-visual rv-'+key+'" id="visual-'+key+'"><header class="rv-heading"><span>PROCESS / '+key.upper()+'</span><h3>'+e(title)+'</h3></header>'+body+'<figcaption>'+e(caption)+'</figcaption></figure>'

def thumb(kind):
 if kind=='form':return '<div class="rv-thumb thumb-form"><i></i><i></i><b></b></div>'
 if kind=='art':return '<div class="rv-thumb thumb-art"><span>✳</span><i></i></div>'
 return '<div class="rv-thumb thumb-board"><i></i><i></i><i></i><i></i></div>'

def evolution():
    stages = [
        ('走查网站', 'AI 批量比图'),
        ('检查规则', '区分误报与缺陷'),
        ('多端同步', '打通手机和 Figma'),
        ('走查 Skill', '自动截图和填表'),
        ('代码交付', '在分支里修复 UI'),
    ]
    path = ''.join(
        f'<li><a href="#workflow-{index:02}">'
        f'<span>{index:02}</span><strong>{e(title)}</strong><small>{e(detail)}</small>'
        '</a></li>'
        for index, (title, detail) in enumerate(stages, 1)
    )
    return (
        '<figure class="wf-evolution">'
        '<figcaption><small>PROCESS / EVOLUTION</small>从发现界面差异到提交修复代码</figcaption>'
        f'<ol class="wf-path" aria-label="工作流的五次迭代">{path}</ol>'
        '</figure>'
    )


def web_flow():
    # Use the same example as the interactive demo throughout the sequence.
    design = '<img src="/demos/review-assistant/design.png" width="280" height="230" alt="">'
    actual = '<img src="/demos/review-assistant/development.png" width="900" height="788" alt="">'
    paste = f"""
        <div class="wf-selection"><span>游戏弹窗</span>{design}<i></i><i></i><i></i><i></i></div>
        <div class="wf-paste"><kbd>⌘</kbd><kbd>V</kbd></div>"""
    compare = f"""
        <div class="wf-pair wf-sheet">
          <div><b>对比组 1</b><span>对比组 2</span><span>＋ 添加对比组</span></div>
          <div><span>设计稿{design}</span><span>开发截图{actual}</span></div>
        </div>"""
    report = f"""
        <div class="wf-proof">{actual}<i></i><i></i><i></i></div>
        <div class="wf-issues wf-sheet">
          <strong>差异清单</strong>
          <div><b>1</b>按钮排列变化<small>高优先级</small></div>
          <div><b>2</b>按钮颜色变化<small>中优先级</small></div>
          <div><b>3</b>图标素材变化<small>待确认</small></div>
        </div>"""
    export = f"""
        <div class="wf-sheet wf-excel">
          <strong>弹窗走查记录<span>.xlsx</span></strong>
          <div><span>序号</span><span>问题描述</span><span>标注图</span></div>
          <div><span>01</span><span>恢复双按钮并排布局</span><span>{actual}</span></div>
          <div><span>02</span><span>移除主按钮红色填充</span><span>{actual}</span></div>
        </div>"""
    steps = [
        ('上传设计稿', '从 Figma 复制后直接粘贴（⌘ / Ctrl + V），也可以拖入图片或选择文件。', paste),
        ('上传开发截图', '把真机截图和设计稿配成一组。添加多个对比组，就能一次走查多个界面。', compare),
        ('复核 AI 标注', '左侧圈出差异，右侧按编号列出描述和优先级。我逐项确认哪些需要修复。', report),
        ('导出 Excel 表格', '将确认的问题描述和标注图放在同一行，导出后交给研发跟进。', export),
    ]
    panels = ''.join(
        f'<li><div class="wf-art" aria-hidden="true">{art}</div>'
        f'<h4><span>{i:02}</span>{title}</h4><p>{text}</p></li>'
        for i, (title, text, art) in enumerate(steps, 1)
    )
    return f'<ol class="wf-story" aria-label="网页端走查流程示意">{panels}</ol>'


def pe():
    rules = [
        ('区分内容与样式', '昵称、头像等动态内容变化不报缺陷，容器和字体样式照常检查。'),
        ('测量内外间距', '用脚本测量模块之间及模块内部的间距，比单靠 AI 目测更精确。'),
        ('排除调试信息', '识别并过滤测试环境的调试信息，避免将它们误报为界面问题。'),
        ('保留截图上下文', '截图保留问题 UI 和周边上下文，配对展示当前效果与预期设计。'),
    ]
    items = ''.join(f'<li><h4>{e(title)}</h4><p>{e(body)}</p></li>' for title, body in rules)
    excerpt = Path(__file__).with_name('review-pe-excerpt.md').read_text(encoding='utf-8').splitlines()

    def highlight(line):
        return ''.join(
            f'<span class="rv-pe-token">{e(part)}</span>' if index % 2 else e(part)
            for index, part in enumerate(re.split(r'(`[^`]+`)', line))
        )

    code = '\n'.join(
        f'<span class="rv-pe-line"><span class="rv-pe-line-num" aria-hidden="true">{index:02}</span>'
        f'<span class="rv-pe-line-text">{highlight(line)}</span></span>'
        for index, line in enumerate(excerpt, 1)
    )
    return (
        '<figure class="review-visual rv-pe" id="visual-pe">'
        '<div class="rv-pe-copy"><header class="rv-heading"><span>CHECKLIST</span>'
        '<h3>四条检查规则</h3></header>'
        f'<ul class="rv-pe-rules">{items}</ul></div>'
        '<div class="rv-pe-snippet"><div class="rv-pe-snippet-bar"><span id="pe-excerpt-label">提示词原文节选</span>'
        '<span aria-hidden="true">MARKDOWN</span></div>'
        f'<pre tabindex="0" aria-labelledby="pe-excerpt-label"><code>{code}</code></pre></div>'
        '</figure>'
    )

def report():
 body='''<div class="rv-browser"><div class="rv-window-bar"><span><i></i><i></i><i></i></span><strong>走查报告</strong><span class="rv-small-pill">示例</span></div><div class="rv-report-layout"><div class="rv-annotated"><div class="rv-annotation-label">标注后的开发截图</div><div class="rv-example-dialog"><span class="rv-product-symbol">✳</span><span class="rv-example-close">×</span><h4>打开游戏，继续体验</h4><p>示例弹窗 / 组件还原走查</p><div class="rv-marked-area" data-visual-mark="layout"><span class="rv-marker">1</span><span class="rv-example-button">打开游戏</span></div><div class="rv-marked-area rv-marked-secondary" data-visual-mark="content"><span class="rv-marker">2</span><span>活动示例素材</span></div><small>暂时退出</small></div></div><div class="rv-issues"><div class="rv-issues-heading"><strong>问题清单</strong><span>标注与描述对应</span></div><div class="rv-issue-filters" role="group" aria-label="查看示例问题"><button type="button" data-issue-filter="all" aria-pressed="true">全部</button><button type="button" data-issue-filter="layout" aria-pressed="false">还原问题</button><button type="button" data-issue-filter="content" aria-pressed="false">疑似差异</button></div><article class="rv-issue" data-visual-issue="layout"><span class="rv-issue-index">1</span><div><b>按钮布局与设计稿存在差异</b><p>对应标注区域，设计师复核后确认。</p><small class="rv-status-confirmed">还原问题 · 待处理</small></div></article><article class="rv-issue" data-visual-issue="content"><span class="rv-issue-index rv-index-muted">2</span><div><b>示例素材与文案不同</b><p>可能属于动态内容，需人工判断。</p><small>疑似差异 · 待复核</small></div></article><div class="rv-export-label">↓ 问题清单 + 标注图 / Excel</div></div></div></div>'''
 return figure('report','让标注截图与问题清单对应起来',body,'界面示意 · 切换问题分类，查看标注与清单的对应关系')

def cross_device():
    return """
    <figure class="wf-sync">
      <div class="wf-route">
        <div class="wf-source">
          <div class="wf-phone" aria-hidden="true"><strong>上传截图</strong>
            <img loading="lazy" src="/demos/review-assistant/development.png" alt="">
            <span>批量上传</span>
          </div>
          <div class="wf-source-copy"><small>iOS / Android</small>
            <strong>移动端 App</strong><p>相册多选或分享上传</p>
          </div>
        </div>
        <div class="wf-transfer"><span><strong>同一账号</strong><em>同步截图</em></span></div>
        <div class="wf-destinations">
          <div><strong>网页端</strong><p><bdi>批量对比多组界面，</bdi><bdi>导出走查报告。</bdi></p></div>
          <div><strong>Figma 插件</strong><p><bdi>同步手机截图，</bdi><bdi>直接导入选中的画板</bdi><bdi>进行对比。</bdi></p></div>
        </div>
      </div>
      <figcaption>为了让截图在多端同步，我也开始接触<bdi>后端开发、</bdi><bdi>数据库、</bdi><bdi>性能优化</bdi>和 <bdi>API 接入。</bdi></figcaption>
    </figure>"""


def devices():
 phone='<div class="rv-phone"><div class="rv-phone-top"><span>9:41</span><i></i><span>▰</span></div><div class="rv-upload-header"><small>SHARE / UPLOAD</small><h4>上传截图</h4><p>共 3 张图片</p></div><div class="rv-phone-grid">'+''.join('<div>'+thumb(k)+'<span>✓</span></div>' for k in ['form','art','board'])+'</div><div class="rv-upload-bottom"><small>准备就绪，点击上传</small><div><span>取消</span><b>上传全部（3）</b></div></div></div>'
 plugin='<div class="rv-plugin"><div class="rv-window-bar"><strong>⌘ AI工作流</strong><span>×</span></div><div class="rv-plugin-tabs"><span>多组对比</span><b>手机截图</b><span>配置</span></div><div class="rv-plugin-toolbar"><span>手机上传的截图</span><span>↻ 刷新</span></div><div class="rv-import-all">↓ 全部导入 Figma（3 张）</div><div class="rv-plugin-list">'+''.join('<div>'+thumb(k)+f'<span><b>截图 {i+1:02}</b><small>→ 对比组 {i+1}</small></span></div>' for i,k in enumerate(['form','art','board']))+'</div></div>'
 body='<div class="rv-device-pair"><div><span class="rv-device-kicker">01 / 手机 · 批量采集</span>'+phone+'<p class="rv-device-note">从相册选择截图，通过 App 分享上传。</p></div><div><span class="rv-device-kicker">02 / Figma · 同步与导入</span>'+plugin+'<p class="rv-device-note">同步手机截图，批量导入画板并继续走查。</p></div></div>'
 return figure('devices','把截图准备衔接到设计工具里',body,'界面示意 · 以批量上传和截图同步，串联手机与设计工具')

def skill():
 body=flow([('提供两张图','设计图 + 开发图'),('AI 执行走查','识别问题，截取对应区域'),('填入飞书表','问题描述 + 标注截图')],1)+'''<div class="rv-skill-record"><div class="rv-skill-status">'''+icon('check')+'''<div><b>问题记录已整理</b><span>识别 → 截图 → 填表</span></div><small>输出示意</small></div><div class="rv-record-row rv-record-head"><span>问题</span><span>截图</span><span>状态</span></div><div class="rv-record-row"><span>组件容器样式与设计稿不一致</span><span class="rv-mini-crop"><i></i><i></i></span><b>确认问题</b></div><div class="rv-record-row"><span>属性标签颜色需要调整</span><span class="rv-mini-crop"><i></i><i></i></span><b>确认问题</b></div><div class="rv-record-row"><span>动态内容与示例素材存在差异</span><span class="rv-mini-crop"><i></i><i></i></span><small>待复核</small></div></div>'''
 return figure('skill','输入两张图，把问题记录交给 AI',body,'输出示意 · 问题描述、截图和复核状态统一记录')

def repository():
    stages = [
        ('接入仓库', ('配置环境，', '下载项目代码')),
        ('建立分支', ('隔离修改，', '避免影响主线')),
        ('读取设计稿', ('用 D2C ', '生成前端代码')),
        ('修复 UI', ('预览并调整', '布局样式')),
        ('提交代码', ('交由研发', '验证和评审')),
    ]
    steps = ''.join(
        f'<li><span>{index:02}</span><strong>{e(title)}</strong>'
        f'<small><bdi>{e(first)}</bdi><bdi>{e(second)}</bdi></small></li>'
        for index, (title, (first, second)) in enumerate(stages, 1)
    )
    return (
        '<figure class="wf-delivery" id="web-delivery">'
        '<div class="wf-rails" aria-hidden="true">'
        '<span>主分支</span><span>UI 修复分支</span>'
        '</div>'
        '<ol class="wf-repo" aria-label="从主分支建立独立分支，修复 UI 后提交研发评审">'
        f'{steps}</ol></figure>'
    )


VISUALS={'evolution':evolution,'web-flow':web_flow,'pe':pe,'report':report,'sync':cross_device,'devices':devices,'skill':skill,'repository':repository}
def render_visual(name):return VISUALS[name]()
