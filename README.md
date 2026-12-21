# Yuki Design

吴雨晴的中文个人作品集。纯静态 HTML、CSS、JavaScript，GitHub Pages 托管。


发布使用 `python3 publish.py`。`redbook` 对应 `yuki52.com`，`website` 对应 `yuki52.com/website/`，旧 `edition-3` 入口跳转到极简版。

## 内容与维护

- `content.json`：个人介绍、字节经历及五个项目概览的文案。
- `build.py` / `site_base.py`：生成静态页面与公共结构。
- `dist/index.html`：首页、作品分类、历史作品、个人介绍、横向工作时间轴与联系。
- `dist/work/`：AI 游戏、AI 编辑器、连屏、游戏能力整合、游戏直播间框架探索，以及理财通历史项目。
- `dist/resume.html`：可打印、保存为 PDF 的简历，保持纵向履历便于打印。
- `dist/style.css`：响应式视觉、桌面横向时间轴、手机纵向时间轴与打印样式。
- `dist/script.js`：作品筛选、邮箱复制、简历打印。

修改文案后执行 `python3 build.py`。预览：`python3 -m http.server 4173 --directory dist --bind 127.0.0.1`。

## 内容边界

履历来自用户提供的简历截图。项目概览由用户指定的个人项目整理文档提取并改写；区分已完成的设计实践、规划中的素材及未经确认的结果，不直接公开内部业务指标或内链。封面为标注清楚的主题示意，未冒充真实项目截图。后续需要补充设计原稿、过程截图与演示素材。

旧项目占位 URL 仍保留，并提供前往新案例的入口。公开联系方式只展示邮箱。

卡牌可交互演示：`card-demo.html` 为项目页片段，`dist/demos/card-effects/` 保存独立样式、交互脚本与实际引用素材；原始 Demo 目录未修改。静态 PNG、GIF 与序列帧已转为 WebP，较大动画已按网页展示尺寸压缩。仅集换式卡牌项目页加载相关脚本和样式。

卡牌项目介绍对应 Figma `504:17324`，插图画布为 16:9。位图按 320、640、960、1600 像素宽度生成 WebP，通过 `srcset` 与懒加载选择展示尺寸，缩略图质量为 78，放大资源质量为 84，SVG 保留矢量。命题与世界观两处揭示交互适配新版画布，四套风格静态展示。新增风格推导的向下划入与双轨输入的向右划入，支持移出视口后重播及减少动态效果设置。连接线与分割线通过 SVG 外部引用保持矢量绘制。卡牌介绍暂时展示到挑战一，各项目详情页移除「继续浏览」入口。

入场动画、悬停切换和悬停提示等待整个画布完整显示，顶部导航遮挡与横向裁切均计入可见性判定。画布尺寸超出可视区域时静态展示，点击和点按交互保留；调整窗口后重新判定能否播放入场动画。

「AI生成游戏」插图的渐变背景模糊按 Figma 的起点、终点与模糊半径，用八层渐变遮罩和增量模糊近似实现。渐变覆盖区沿原方向由清晰过渡至模糊，前景标题独立绘制。

## Redbook 运营后台

入口为 https://yuki52.com/admin/ ，使用网站所有者的 ChatGPT 账号登录。项目显示配置保存在独立数据库，保存后刷新主站即可生效，已打开页面每 30 秒同步。隐藏影响首页卡片和快捷入口，原详情页链接保留。

数据概览统计浏览、项目点击、来源类别、设备类别以及估算日访客。仅 redbook 主站接入，website 和旧版入口不采集。统计不使用 Cookie，不保存完整 IP，按北京时间汇总，保留约 90 天，遵循 DNT/GPC 和隐私页的停用选择。

`runtime/` 存放前台脚本与隐私、后台跳转页。`redbook_runtime.py` 在构建结束后加入 root、resume 和 work 页面，不改动其他版本目录。后台源码位于工作区的 `sites/redbook-admin`。


## 世界书增长专项

新增项目使用 Figma 正式演示页 00–28，共 29 页。保留原画布比例、文字和素材，外层沿用项目标题、章节目录和页脚，并使用亮色背景。构建由 `worldbook_growth_case.py` 和 `worldbook-growth-slides.json` 生成。素材、专属样式和放大交互保存于 `dist/assets/worldbook-growth/`、`dist/worldbook-growth*.css` 和 `dist/worldbook-growth.js`。详细说明见 `worldbook-growth-notes.md`。

连续网页版由 `worldbook_growth_web.py` 在构建结束后生成，保留全部 28 个可见单元；原稿数据与隐藏状态保持。原版入口为 `/work/worldbook-growth-slides.html`，适配与验证见 [世界书连续网页适配](worldbook-growth-web-notes.md)。

## 抖音游戏赛事能力建设

新增 24 张原始画板和五个交互组件，项目路径为 `/work/douyin-esports.html`。构建入口为 `douyin_esports_case.py`，详细说明与验收记录见 `douyin-esports-notes.md`。赛事素材保留原始格式，不参与发布时的有损预览压缩。

## 双屏项目网页适配

`/work/dual-screen.html` 使用连续背景与原稿内容单元，覆盖项目概览和 30 个内容单元；保留环形自动轮播、滚动切换与吸附、原图表和画布演示动效。原版完整案例保存在 `/work/dual-screen-slides.html`。`build.py` 通过 `dual_screen_web.py` 生成页面；适配规则见 [PPT网页适配规范](PPT网页适配规范.md)，实现与验证见 [双屏适配说明](dual-screen-web-notes.md)。
