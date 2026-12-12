#!/usr/bin/env python3
"""Reusable 3x3 Vault-Tec / Pip-Boy portrait sprite sheet -> 256x300 BGRA DDS slicer."""
from __future__ import annotations

import argparse
import collections
import json
import math
import os
import struct
import subprocess
import tempfile
import zlib
from pathlib import Path
from typing import Any, Callable

W, H, CX, EYE_Y, COLLAR_Y = 256, 300, 128, 128, 194
DEFAULT_OUT = Path("mod/in_game/gfx/interface/fo_portraits")
ImgData = tuple[int, int, int, bytes]


def _decode_png(data: bytes) -> ImgData:
    if data[:8] != b"\x89PNG\r\n\x1a\n": raise ValueError("Invalid PNG header")
    pos, w, h, depth, ctype, idat = 8, 0, 0, 0, 0, bytearray()
    while pos + 8 <= len(data):
        length, tag = struct.unpack(">I", data[pos : pos + 4])[0], data[pos + 4 : pos + 8]
        chunk = data[pos + 8 : pos + 8 + length]
        if tag == b"IHDR":
            w, h, depth, ctype, _, _, interlace = struct.unpack(">IIBBBBB", chunk)
            if depth != 8 or ctype not in (2, 6) or interlace != 0: raise ValueError(f"Unsupported PNG {w}x{h}")
        elif tag == b"IDAT": idat.extend(chunk)
        elif tag == b"IEND": break
        pos += 12 + length
    ch, raw = (4 if ctype == 6 else 3), zlib.decompress(bytes(idat))
    rb, prev, out = w * ch, bytearray(w * ch), bytearray(w * h * ch)
    for y in range(h):
        rs = y * (rb + 1)
        ft, row = raw[rs], bytearray(raw[rs + 1 : rs + 1 + rb])
        if ft == 1:
            for i in range(ch, rb): row[i] = (row[i] + row[i - ch]) & 0xFF
        elif ft == 2:
            for i in range(rb): row[i] = (row[i] + prev[i]) & 0xFF
        elif ft == 3:
            for i in range(rb): row[i] = (row[i] + (((row[i - ch] if i >= ch else 0) + prev[i]) >> 1)) & 0xFF
        elif ft == 4:
            for i in range(rb):
                a, b, c = (row[i - ch] if i >= ch else 0), prev[i], (prev[i - ch] if i >= ch else 0)
                p = a + b - c
                pa, pb, pc = abs(p - a), abs(p - b), abs(p - c)
                row[i] = (row[i] + (a if (pa <= pb and pa <= pc) else (b if pb <= pc else c))) & 0xFF
        elif ft != 0: raise ValueError(f"Unsupported PNG filter {ft}")
        out[y * rb : (y + 1) * rb], prev = row, row
    return w, h, ch, bytes(out)


def load_image(path: Path) -> ImgData:
    try:
        from PIL import Image  # type: ignore
        with Image.open(path) as im:
            rgba = im.convert("RGBA")
            return rgba.width, rgba.height, 4, rgba.tobytes()
    except ImportError:
        if path.suffix.lower() == ".png":
            return _decode_png(path.read_bytes())
        fd, tmp = tempfile.mkstemp(suffix=".png")
        os.close(fd)
        try:
            subprocess.run(["sips", "-s", "format", "png", str(path), "--out", tmp], check=True, stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL)
            return _decode_png(Path(tmp).read_bytes())
        finally:
            if os.path.exists(tmp): os.unlink(tmp)


def write_dds_bgra(path: Path, rgba: bytearray) -> None:
    path.parent.mkdir(parents=True, exist_ok=True)
    hdr = bytearray(128)
    hdr[0:4] = b"DDS "
    struct.pack_into("<IIIIIII", hdr, 4, 124, 0x0002100F, H, W, W * 4, 0, 1)
    struct.pack_into("<IIIIIIII", hdr, 76, 32, 0x41, 0, 32, 0x00FF0000, 0x0000FF00, 0x000000FF, 0xFF000000)
    struct.pack_into("<I", hdr, 108, 0x1000)
    bgra = bytearray(W * H * 4)
    bgra[0::4], bgra[1::4], bgra[2::4], bgra[3::4] = rgba[2::4], rgba[1::4], rgba[0::4], rgba[3::4]
    path.write_bytes(bytes(hdr) + bytes(bgra))


def key_cell(img: ImgData, box: tuple[int, int, int, int], keep: Callable[[int, int], bool] | None = None, seal: Callable[[int, int], bool] | None = None):
    w_img, _, ch, px = img
    x0, y0, x1, y1 = box
    cw, ch_cell, ox, oy = (x1 - x0 + 5), (y1 - y0 + 5), x0 - 2, y0 - 2
    is_dark = bytearray(cw * ch_cell)
    for y in range(ch_cell):
        sy = oy + y
        for x in range(cw):
            sx = ox + x
            if not (x0 <= sx <= x1 and y0 <= sy <= y1 and (keep is None or keep(sx, sy))):
                is_dark[y * cw + x] = 1
            else:
                i = (sy * w_img + sx) * ch
                if px[i] < 42 and px[i + 1] < 42 and px[i + 2] < 42:
                    is_dark[y * cw + x] = 2 if (seal and seal(sx, sy)) else 1
    ext, q = bytearray(cw * ch_cell), collections.deque()
    seeds = [idx for x in range(cw) for idx in (x, (ch_cell - 1) * cw + x)] + [idx for y in range(ch_cell) for idx in (y * cw, y * cw + cw - 1)]
    for idx in seeds:
        if not ext[idx] and is_dark[idx] == 1: ext[idx] = 1; q.append(idx)
    while q:
        cur = q.popleft()
        cx, cy = cur % cw, cur // cw
        for nxt in (cur - 1 if cx > 0 else -1, cur + 1 if cx + 1 < cw else -1, cur - cw if cy > 0 else -1, cur + cw if cy + 1 < ch_cell else -1):
            if nxt >= 0 and not ext[nxt] and is_dark[nxt] == 1: ext[nxt] = 1; q.append(nxt)
    rgba = bytearray(cw * ch_cell * 4)
    for y in range(ch_cell):
        for x in range(cw):
            idx, sx, sy = y * cw + x, ox + x, oy + y
            if ext[idx] or not (x0 <= sx <= x1 and y0 <= sy <= y1) or (keep and not keep(sx, sy)): continue
            d = idx * 4
            if is_dark[idx]:
                rgba[d + 3] = 255
            else:
                i = (sy * w_img + sx) * ch
                edge = (x > 0 and ext[idx - 1]) or (x + 1 < cw and ext[idx + 1]) or (y > 0 and ext[idx - cw]) or (y + 1 < ch_cell and ext[idx + cw])
                rgba[d], rgba[d + 1], rgba[d + 2] = px[i], px[i + 1], px[i + 2]
                rgba[d + 3] = max(0, min(255, round((px[i + 1] - 18) * 6))) if edge else 255
    return cw, ch_cell, ox, oy, rgba


def place_canvas(cell, src_x: float, src_y: float, dst_x: float, dst_y: float, scale: float, mask: Callable[[float, float], bool] | None = None) -> bytearray:
    cw, ch, ox, oy, src = cell
    out = bytearray(W * H * 4)
    dx0, dx1 = max(0, int(math.floor(dst_x + (ox - src_x) * scale))), min(W - 1, int(math.ceil(dst_x + (ox + cw - 2 - src_x) * scale)))
    dy0, dy1 = max(0, int(math.floor(dst_y + (oy - src_y) * scale))), min(H - 1, int(math.ceil(dst_y + (oy + ch - 2 - src_y) * scale)))
    for dy in range(dy0, dy1 + 1):
        sy = src_y + (dy - dst_y) / scale
        y0 = int(math.floor(sy - oy))
        if y0 < 0 or y0 + 1 >= ch: continue
        ty = (sy - oy) - y0
        for dx in range(dx0, dx1 + 1):
            sx = src_x + (dx - dst_x) / scale
            x0 = int(math.floor(sx - ox))
            if x0 < 0 or x0 + 1 >= cw or (mask and not mask(sx, sy)): continue
            tx = (sx - ox) - x0
            i00, i10, i01, i11 = (y0 * cw + x0) * 4, (y0 * cw + x0 + 1) * 4, ((y0 + 1) * cw + x0) * 4, ((y0 + 1) * cw + x0 + 1) * 4
            wts = ((1 - tx) * (1 - ty), tx * (1 - ty), (1 - tx) * ty, tx * ty)
            aa = sum((src[i + 3] / 255.0) * wt for i, wt in zip((i00, i10, i01, i11), wts))
            if aa < 0.03: continue
            di = (dy * W + dx) * 4
            for c_i in range(3):
                val = sum(src[i + c_i] * (src[i + 3] / 255.0) * wt for i, wt in zip((i00, i10, i01, i11), wts))
                out[di + c_i] = min(255, round(val / aa))
            out[di + 3] = min(255, round(aa * 255))
    return out


def blackout_lenses(buf: bytearray) -> None:
    seen = bytearray(W * H)
    for sx0, sy0 in ((106, 130), (150, 130)):
        q: collections.deque[int] = collections.deque([sy0 * W + sx0])
        seen[sy0 * W + sx0] = 1
        while q:
            cur = q.popleft()
            p = cur * 4
            if buf[p + 3] < 120 or buf[p + 1] < 110: continue
            buf[p], buf[p + 1], buf[p + 2], buf[p + 3] = 0, 0, 0, 255
            for nxt in (cur - 1, cur + 1, cur - W, cur + W):
                nx, ny = nxt % W, nxt // W
                if 80 <= nx <= 176 and 112 <= ny <= 148 and not seen[nxt]:
                    seen[nxt] = 1
                    q.append(nxt)


def find_bbox(img: ImgData, box: tuple[int, int, int, int], pred: Callable[[int, int], bool] | None = None) -> tuple[int, int, int, int]:
    w_img, h_img, ch, px = img
    min_x, max_x, min_y, max_y = w_img, -1, h_img, -1
    for y in range(max(0, box[1]), min(h_img, box[3] + 1)):
        for x in range(max(0, box[0]), min(w_img, box[2] + 1)):
            if px[(y * w_img + x) * ch + 1] > 45 and (pred is None or pred(x, y)):
                min_x, max_x, min_y, max_y = min(min_x, x), max(max_x, x), min(min_y, y), max(max_y, y)
    return min_x, min_y, max_x, max_y


def process_entry(img: ImgData, cell_num: int, entry: dict[str, Any], out_root: Path, dry_run: bool) -> None:
    w_img, h_img, ch, px = img
    r, c = divmod(cell_num - 1, 3)
    gx0, gy0, gx1, gy1 = round(c * w_img / 3), round(r * h_img / 3), round((c + 1) * w_img / 3) - 1, round((r + 1) * h_img / 3) - 1
    if "sub_crop" in entry:
        rx0, ry0, rx1, ry1 = entry["sub_crop"]
        cgw, cgh = gx1 - gx0 + 1, gy1 - gy0 + 1
        gx0, gy0, gx1, gy1 = gx0 + round(rx0 * cgw), gy0 + round(ry0 * cgh), gx0 + round(rx1 * cgw), gy0 + round(ry1 * cgh)
    cmin_x, cmin_y, cmax_x, cmax_y = find_bbox(img, (gx0, gy0, gx1, gy1))
    if cmax_x < cmin_x: raise ValueError(f"Cell {cell_num} empty")
    keep: Callable[[int, int], bool] | None = None
    if "clip_band" in entry:
        cb, cbw, cbh = entry["clip_band"], cmax_x - cmin_x + 1, cmax_y - cmin_y + 1
        bx0, bx1, bys = cmin_x + cb["x_min"] * cbw, cmin_x + cb["x_max"] * cbw, cmin_y + cb["y_split"] * cbh
        keep = (lambda sx, sy: sx < bx0 or sx > bx1 or sy <= bys) if cb["mode"] == "above" else (lambda sx, sy: bx0 <= sx <= bx1 and sy > bys)
    min_x, min_y, max_x, max_y = find_bbox(img, (cmin_x, cmin_y, cmax_x, cmax_y), keep)
    bw, bh, cx, anchor = max_x - min_x + 1, max_y - min_y + 1, (min_x + max_x) / 2.0, entry["anchor"]
    scale = float(entry.get("scale", 0.62 * (1024.0 / w_img)))
    if anchor != "clothes": scale = min(scale, (W - 16) / bw, (H - 24) / bh)
    seal = (lambda sx, sy: sy >= min_y + 0.12 * bh and abs(sx - cx) <= 0.21 * bw) if (anchor == "clothes" and entry.get("flush_bottom", True)) else None
    keyed = key_cell(img, (min_x, min_y, max_x, max_y), keep=keep, seal=seal)
    cat, fname, yoff = entry["category"], entry["filename"], float(entry.get("y_offset", 0.0))

    def emit(name: str, src_y: float, dst_y: float, mask: Callable[[float, float], bool] | None = None) -> None:
        out_path = out_root / cat / f"{name}.dds"
        if dry_run:
            print(f"[dry-run] cell {cell_num} -> {out_path} (scale={scale:.3f})")
            return
        canvas = place_canvas(keyed, cx, src_y, CX, dst_y, scale, mask=mask)
        if entry.get("blackout_lenses"): blackout_lenses(canvas)
        write_dds_bgra(out_path, canvas)
        print(f"[slice] cell {cell_num} -> {out_path} (opaque={sum(1 for a in canvas[3::4] if a > 10)})")

    if anchor == "head":
        ey = [y for y in range(min_y + int(bh * 0.34), min_y + int(bh * 0.50) + 1) for x in range(min_x + int(bw * 0.24), max_x - int(bw * 0.24) + 1) if abs(x - cx) >= 14 and px[(y * w_img + x) * ch + 1] < 35]
        eye_y = (sum(ey) / len(ey)) if ey else (min_y + 0.41 * bh)
        chin = (lambda sx, sy: sy <= min_y + 0.80 * bh or (((sx - cx) / (0.208 * bw)) ** 2 + ((sy - (min_y + 0.76 * bh)) / (0.106 * bh)) ** 2) <= 1.0) if entry.get("trim_neck", True) else None
        emit(fname, eye_y, EYE_Y + yoff, mask=chin)
    elif anchor == "clothes":
        emit(fname, min_y + 0.10 * bh, COLLAR_Y + yoff)
    elif anchor == "hair" and entry.get("split_hair"):
        ys = min_y + 0.44 * bh
        emit(f"{fname}_front", min_y, 48.0 + yoff, mask=lambda _sx, sy: sy <= ys + 3)
        emit(f"{fname}_back", min_y, 48.0 + yoff, mask=lambda _sx, sy: sy >= ys - 3)
    elif anchor == "hair":
        emit(fname, min_y, 48.0 + yoff)
    elif anchor == "headgear":
        emit(fname, (min_y + max_y) / 2.0 if entry.get("eye_centered") else min_y, (EYE_Y if entry.get("eye_centered") else 22.0) + yoff)
    else:
        emit(fname, (min_y + max_y) / 2.0, (160.0 if anchor == "facial" else EYE_Y) + yoff)


def main() -> None:
    ap = argparse.ArgumentParser(description="Slice a 3x3 Vault-Tec portrait sheet into 256x300 BGRA DDS layers.")
    ap.add_argument("--sheet", required=True, type=Path, help="Input 3x3 sprite sheet PNG/JPG")
    ap.add_argument("--manifest", required=True, type=Path, help="JSON manifest mapping cells 1..9")
    ap.add_argument("--out-root", type=Path, default=DEFAULT_OUT, help="Destination root (default mod/.../fo_portraits)")
    ap.add_argument("--dry-run", action="store_true", help="Validate manifest without writing DDS files")
    args = ap.parse_args()
    img = load_image(args.sheet)
    cells = json.loads(args.manifest.read_text(encoding="utf-8")).get("cells", {})
    for key in sorted(cells.keys(), key=int):
        for item in (cells[key] if isinstance(cells[key], list) else [cells[key]]):
            process_entry(img, int(key), item, args.out_root, args.dry_run)


if __name__ == "__main__":
    main()
