"""Compose the document's project artwork and shared image preview."""
from html import escape
from math import ceil


PROJECT_ORDER = ("dual-screen", "ai-game", "ai-review", "spring-gala", "game-link", "game-events", "momoyu-ugc", "worldbook-growth", "douyin-esports")
ESPORTS_TAGS = ("C端设计", "复杂流程")


def selected_projects(content):
    projects = {project["slug"]: project for project in content["projects"]}
    projects.update({
        "douyin-esports": {"slug":"douyin-esports","title":"抖音游戏赛事能力建设","headline":"从主播办赛到观众参与","tags":list(ESPORTS_TAGS),"summary":"串联主播办赛、观众评分和赛果配置，呈现完整的抖音游戏赛事能力建设体验。"},
        "worldbook-growth": {
            "slug": "worldbook-growth", "title": "世界书增长专项",
            "headline": "从创作者入驻到持续经营",
            "tags": ["B端平台"],
            "summary": "从连续内容备案切入，吸引创作者入驻。再通过经营工作台，引导原创与共创投稿。",
        },
        "spring-gala": {
            "slug": "spring-gala", "title": "抖音游戏新春会",
            "headline": "跨界参与强视觉运营活动设计",
            "tags": ["活动UI", "视觉设计"],
            "summary": "独立负责年度作者活动页设计，深度参与新春会主会场“抓马”打投榜单、许愿池等设计工作。",
        },
        "momoyu-ugc": {
            "slug": "momoyu-ugc", "title": "摸摸鱼 UGC 视频专项",
            "tags": ["用户研究", "数据分析", "体验增长"],
            "summary": "摸摸鱼 UGC 视频专项项目原稿、动画、视频与交互。",
        },
        "game-link": {
            "slug": "game-link", "title": "游戏连屏",
            "headline": "连接主播、另一位主播与观众",
            "summary": "连接主播、另一位主播与观众，打磨从发起、接受、配置到结束的完整玩法体验。",
        },
        "game-events": {
            "slug": "game-events", "title": "游戏赛事",
            "headline": "选手评分与自建赛",
            "tags": ["选手评分", "自建赛事", "参与体验"],
            "summary": "围绕选手评分与自建赛，呈现观众参与和主播配置的赛事体验。",
        },
    })
    return {slug: projects[slug] for slug in PROJECT_ORDER}


def image_preview():
    return '''<dialog class="art-lightbox" id="art-lightbox" aria-label="图片预览">
    <button class="art-close" type="button" data-close-artwork aria-label="关闭图片预览"><span class="art-close-icon" aria-hidden="true"></span></button>
    <div class="art-lightbox-scroll"><img alt=""></div></dialog>'''


def screen_link(project, asset):
    caption = f'{project["title"]} · {asset["label"] or "界面设计"}'
    shape = "desktop" if asset.get("display_bounds") else "image"
    style = ""
    if shape == "desktop":
        x, y, width, height = asset["display_bounds"]
        style = f' style="aspect-ratio:{width} / {height};--screen-width:{asset["width"] / width * 100:.6f}%;--screen-left:{-x / width * 100:.6f}%;--screen-top:{-y / height * 100:.6f}%"'
    return f'<a class="study-screen study-screen--{shape}"{style} href="{asset["src"]}" data-image-preview data-image-title="{escape(caption)}" aria-label="放大{escape(caption)}"><img src="{asset["src"]}" alt="{escape(caption)}" width="{asset["width"]}" height="{asset["height"]}" loading="lazy" decoding="async"></a>'


def study_surface(project, images, kind):
    screens = ''.join(screen_link(project, asset) for asset in images)
    tracks = ' '.join(f'minmax(0, {asset["width"] / asset["height"]:.6f}fr)' for asset in images)
    return f'<div class="event-study study--{kind}" style="--study-tracks:{tracks}">{screens}</div>'


def event_gallery(project, assets):
    groups = {}
    for asset in assets:
        if asset["project"] == "game-events":
            groups.setdefault(asset["label"], []).append(asset)
    sections = []
    for label, images in groups.items():
        kind = "score" if label == "选手评分" else "tournament"
        phones = []
        desktops = []
        for asset in images:
            shape = "desktop" if asset["width"] > asset["height"] else "phone"
            screen = screen_link(project, asset)
            (desktops if shape == "desktop" else phones).append(screen)
        desktop_stack = '<div class="study-desktops">' + ''.join(desktops) + '</div>' if desktops else ''
        sections.append(f'<section class="art-gallery-group"><h2>{escape(label)}</h2><div class="event-study event-study--{kind}">{desktop_stack}{"".join(phones)}</div></section>')
    return '<div class="art-gallery">' + ''.join(sections) + '</div>'


def figma_gallery(project, boards):
    compositions = []
    for board in boards:
        width, height = board["width"], board["height"]
        watermarks = ''.join(
            f'<span class="figma-watermark" aria-hidden="true" style="left:{mark["x"] / width * 100:.6f}%;top:{mark["y"] / height * 100:.6f}%">{escape(mark["text"])}</span>'
            for mark in board["watermarks"]
        )
        screens = []
        for index, screen in enumerate(board["screens"], 1):
            caption = f'{project["title"]} · {board["label"]} · 界面{index}'
            motion = "long" if screen.get("long") else "still"
            style = (
                f'left:{screen["x"] / width * 100:.6f}%;top:{screen["y"] / height * 100:.6f}%;'
                f'width:{screen["display_width"] / width * 100:.6f}%;'
                f'aspect-ratio:{screen["display_width"]}/{screen["display_height"]};'
                f'--figma-angle:{screen["angle"]}deg;'
                f'--figma-border:{screen.get("border", 36) / width * 100:.6f}cqw;'
                f'--figma-radius:{screen.get("radius", 120) / width * 100:.6f}cqw;'
                f'--figma-shadow:{screen.get("shadow_blur", 150) / width * 100:.6f}cqw;'
                f'--figma-shadow-alpha:{screen.get("shadow_alpha", .39)}'
            )
            src = escape(screen["src"], quote=True)
            screens.append(
                f'<a class="figma-screen figma-screen--{motion}" style="{style}" href="{src}" '
                f'data-image-preview data-image-title="{escape(caption)}" aria-label="放大{escape(caption)}">'
                f'<img src="{src}" alt="{escape(caption)}" width="{screen["width"]}" height="{screen["height"]}" loading="lazy" decoding="async"></a>'
            )
        compositions.append(
            f'<div class="figma-board" role="group" aria-label="{escape(board["label"])}" '
            f'style="aspect-ratio:{width}/{height};background:{board["background"]};--figma-watermark:{board["watermark_color"]}">'
            f'{watermarks}{"".join(screens)}</div>'
        )
    return '<div class="art-gallery figma-gallery">' + ''.join(compositions) + '</div>'


def project_gallery(project, assets, boards=()):
    project_boards = [board for board in boards if board["project"] == project["slug"]]
    if project_boards:
        return figma_gallery(project, project_boards)
    if project["slug"] == "game-events":
        return event_gallery(project, assets)
    groups = {}
    for asset in assets:
        if asset["project"] == project["slug"]:
            groups.setdefault(asset["label"] or "界面设计", []).append(asset)
    sections = []
    for label, images in groups.items():
        surfaces = []
        if project["slug"] == "dual-screen":
            desktops = ''.join(screen_link(project, asset) for asset in images if asset.get("display_bounds"))
            phones = ''.join(screen_link(project, asset) for asset in images if not asset.get("display_bounds"))
            surfaces.append(f'<div class="event-study study--dual"><div class="study-desktops">{desktops}</div>{phones}</div>')
        elif project["slug"] == "game-link":
            desktops = [asset for asset in images if asset.get("display_bounds")]
            phones = [asset for asset in images if not asset.get("display_bounds")]
            surfaces.append(study_surface(project, desktops, "desktop"))
            surfaces.extend(study_surface(project, phones[index:index + 2], "pair") for index in range(0, len(phones), 2))
        else:
            short_images = []
            for asset in images:
                if asset["parts"]:
                    # Keep each long page's consecutive sections together.
                    parts = [dict(part, label=label) for part in asset["parts"]]
                    row_size = ceil(len(parts) / ceil(len(parts) / 4))
                    surfaces.extend(study_surface(project, parts[index:index + row_size], "phones") for index in range(0, len(parts), row_size))
                else:
                    short_images.append(asset)
            if short_images:
                kind = "wide" if short_images[0]["width"] > short_images[0]["height"] else "pair"
                surfaces.append(study_surface(project, short_images, kind))
        sections.append(f'<section class="art-gallery-group"><h2>{escape(label)}</h2>{"".join(surfaces)}</section>')
    return f'<div class="art-gallery art-gallery--{project["slug"]}">' + ''.join(sections) + '</div>' if sections else ""
