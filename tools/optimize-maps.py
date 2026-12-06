#!/usr/bin/env python3
# -*- coding: utf-8 -*-
"""把手绘底图 PNG 预裁切/缩放为 960x600 的 WebP，并生成共享映射 map-src.js。

背景：48 张 1344x756 PNG 合计约 70MB，游戏启动时会全部下载并解码，
页面会明显卡顿。预烘焙成 960x600 的 WebP 后单张约 100KB，
且运行时 drawImage 从「缩放绘制」变成 1:1 贴图，绘制也更快。

裁切方式与 scene-art.js 的 paint()/scene-foreground.js 的 coverRect() 完全一致：
按高度 cover 缩放后左右各裁掉约 67px，正好落在画布 960x600 上。
原 PNG 保留在工作台里作为可编辑源图，运行时只请求 WebP。
"""
import glob
import os
from PIL import Image

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
MAPS = os.path.join(ROOT, "assets", "maps")
OUT_JS = os.path.join(ROOT, "map-src.js")
CANVAS_W, CANVAS_H = 960, 600
QUALITY = 72


def cover(src_path, dst_path):
    im = Image.open(src_path).convert("RGB")
    iw, ih = im.size
    if not iw or not ih:
        raise ValueError("empty image: " + src_path)
    scale = max(CANVAS_W / iw, CANVAS_H / ih)
    sw = min(iw, CANVAS_W / scale)
    sh = min(ih, CANVAS_H / scale)
    left = (iw - sw) / 2
    top = (ih - sh) / 2
    box = (round(left), round(top), round(left + sw), round(top + sh))
    im = im.crop(box).resize((CANVAS_W, CANVAS_H), Image.LANCZOS)
    im.save(dst_path, "WEBP", quality=QUALITY, method=6)
    return os.path.getsize(src_path), os.path.getsize(dst_path)


def main():
    files = sorted(glob.glob(os.path.join(MAPS, "*.png")))
    pairs = []
    total_src = total_dst = 0
    for src in files:
        name = os.path.basename(src)
        dst = os.path.join(MAPS, name[:-4] + ".webp")
        a, b = cover(src, dst)
        total_src += a
        total_dst += b
        pairs.append(("assets/maps/" + name, "assets/maps/" + name[:-4] + ".webp"))
        print("%-46s %7.0f KB -> %6.0f KB" % (name, a / 1024, b / 1024))

    lines = [
        "/* Hogwarts Life · 底图 PNG -> WebP 映射（由 tools/optimize-maps.py 自动生成，请勿手改）",
        " * 原 1344x756 PNG 约 70MB，启动时全量下载会卡；这里统一映射到预烘焙的 960x600 WebP。",
        " * 配置/存档/工作台仍然保存 .png 路径，加载层做一次映射即可，旧存档无需迁移。",
        " * 用户新放进来、没有对应 WebP 的素材会原样返回，照旧按 PNG 加载。",
        " */",
        "(function () {",
        '  "use strict";',
        "  var MAP = {",
    ]
    for a, b in pairs:
        lines.append("    %s: %s," % (js_string(a), js_string(b)))
    lines += [
        "  };",
        "  window.HW_MAP_SRC = function (src) {",
        '    return (typeof src === "string" && MAP[src]) || src;',
        "  };",
        "  window.HW_MAP_WEBP = MAP;",
        "})();",
        "",
    ]
    with open(OUT_JS, "w", encoding="utf-8") as f:
        f.write("\n".join(lines))
    print("\n%d maps: %.1f MB -> %.1f MB (%.1f%%)" % (
        len(pairs), total_src / 1048576, total_dst / 1048576,
        100.0 * total_dst / total_src if total_src else 0))
    print("wrote", OUT_JS)


def js_string(s):
    return '"' + s.replace("\\", "\\\\").replace('"', '\\"') + '"'


if __name__ == "__main__":
    main()
