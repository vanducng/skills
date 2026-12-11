"""A real map card: OpenStreetMap geography (water, main roads, metro, the district line, the city) around a checked
pin, with the place's full location. Used by `vlog.py card`; `verify` reads the manifest it writes beside the PNG.

The card JSON:
  {"name": "Lehua Night Market", "name_zh": "樂華夜市", "lat": 25.0071, "lon": 121.5127,
   "district": "Yonghe District", "city": "New Taipei", "time": "20:49", "from": "Taipei Main Station",
   "radius_km": 2.5, "sea": "east" (on a coast: the side the sea is on),
   "minor_roads": true (a town centre: tertiary streets too, so the grid around the pin shows), "font": "style/fonts/BeVietnamPro-Bold.ttf", "font_cjk": "/System/Library/Fonts/PingFang.ttc"}
"""
from __future__ import annotations

import json
import math
import os
import ssl
import time
import urllib.parse
import urllib.request
from pathlib import Path

W, H = 1920, 1080
UA = "travel-vlog-mapcard/1.0 (+https://github.com/vanducng/skills)"
OVERPASS = [u for u in os.environ.get("TRAVEL_VLOG_OVERPASS", "").split() if u] or [
    "https://maps.mail.ru/osm/tools/overpass/api/interpreter", "https://overpass.private.coffee/api/interpreter",
    "https://overpass.kumi.systems/api/interpreter", "https://overpass-api.de/api/interpreter"]
LAYER_PAUSE_S = 2  # a burst of layer queries is what got one host banned from overpass-api.de
NOMINATIM = os.environ.get("TRAVEL_VLOG_NOMINATIM", "https://nominatim.openstreetmap.org")
ATTRIBUTION = "Map data © OpenStreetMap contributors (ODbL)"
PAPER, LAND_EDGE = (246, 241, 231), (226, 219, 205)
GREEN = (216, 225, 211)
SHORE = (120, 160, 182)  # a thin shoreline on a filled sea
POND = tuple(round(0.4 * w + 0.6 * p) for w, p in zip((170, 205, 222), (246, 241, 231)))  # 40% water on Paper
SMALL_WATER_KM2 = 0.05  # Jade #2F7D6D at about 14% on Paper
WATER, ROAD, ROAD_MAJOR, METRO, BORDER, INK, PIN = ((170, 205, 222), (255, 255, 255), (250, 214, 150), (47, 125, 109),
                                                   (150, 120, 160), (28, 27, 26), (232, 85, 61))
MIN_FEATURES = 20  # water, road, metro and boundary ways drawn: under this the card is labels on a blank page
PIN_TOLERANCE_M = 1000


def bbox_of(lat: float, lon: float, radius_km: float) -> tuple[float, float, float, float]:
    """A box of the card's 16:9 shape around the pin: radius_km is half the height."""
    dlat = radius_km / 111.32
    dlon = radius_km * W / H / (111.32 * math.cos(math.radians(lat)))
    return lat - dlat, lon - dlon, lat + dlat, lon + dlon


LAYERS = {
    "water": ['way["natural"="water"]', 'relation["natural"="water"]', 'way["waterway"~"^(river|canal)$"]',
              'way["natural"="coastline"]'],
    "roads": ['way["highway"~"^(motorway|trunk|primary|secondary)$"]'],
    "minor_roads": ['way["highway"="tertiary"]'],
    "rail": ['way["railway"~"^(subway|light_rail|rail)$"]'],
    "borders": ['relation["boundary"="administrative"]["admin_level"~"^(5|7)$"]'],
    "places": ['node["place"~"^(city|town|suburb|island)$"]'],
    "green": ['way["leisure"="park"]', 'way["landuse"="forest"]', 'way["natural"="wood"]',
              'relation["leisure"="park"]', 'relation["landuse"="forest"]', 'relation["natural"="wood"]'],
}


def query(b: tuple[float, float, float, float], layer: str) -> str:
    s, w, n, e = b
    box = f"({s:.5f},{w:.5f},{n:.5f},{e:.5f})"
    return f'[out:json][timeout:90];({"".join(q + box + ";" for q in LAYERS[layer])});out geom;'


def tls() -> ssl.SSLContext:
    """certifi's bundle when present: a uv-built python has no system CAs, and the mail.ru mirror fails without one."""
    try:
        import certifi
        return ssl.create_default_context(cafile=certifi.where())
    except ImportError:
        return ssl.create_default_context()


def http(url: str, data: bytes | None = None, timeout: int = 90) -> bytes:
    req = urllib.request.Request(url, data=data, headers={"User-Agent": UA})
    with urllib.request.urlopen(req, timeout=timeout, context=tls()) as r:
        return r.read()


def fetch_osm(b, cache: Path, minor_roads: bool = False) -> dict:
    """Overpass, one small query per layer (a busy mirror times out on one big one), each tried on every mirror;
    cached beside the card with the layers it holds, so a re-render is offline and a new layer fetches only itself."""
    d = json.loads(cache.read_text()) if cache.is_file() else {"elements": []}
    have = set(d.get("layers") or ([k for k in LAYERS if k not in ("green", "minor_roads")] if d["elements"] else []))
    for layer in LAYERS:
        if layer in have or (layer == "minor_roads" and not minor_roads):
            continue
        errors = []
        for url in OVERPASS:
            try:
                d["elements"] += json.loads(http(url, urllib.parse.urlencode({"data": query(b, layer)}).encode()))["elements"]
                have.add(layer)
                break
            except Exception as ex:
                errors.append(f"{url}: {ex}")
        else:
            raise RuntimeError(f"no Overpass mirror answered the {layer} layer: " + "; ".join(errors))
        d["layers"] = sorted(have)
        cache.write_text(json.dumps(d))
        time.sleep(LAYER_PAUSE_S)
    return d


def check_pin(card: dict) -> dict:
    """Search the place by name near the pin and measure the gap: a pin over 1 km from its own name is wrong."""
    q = ", ".join(x for x in (card.get("name"), card.get("district"), card.get("city")) if x)
    out = {"query": q, "distance_m": None, "found": None}
    try:
        res = json.loads(http(f"{NOMINATIM}/search?" + urllib.parse.urlencode({"q": q, "format": "json", "limit": 5})))
        time.sleep(1)  # Nominatim's usage policy: one request a second
        if not res:  # the full line can miss a place its bare name finds
            res = json.loads(http(f"{NOMINATIM}/search?" + urllib.parse.urlencode(
                {"q": card["name"], "format": "json", "limit": 5})))
            time.sleep(1)
        if not res and card.get("name_zh"):
            res = json.loads(http(f"{NOMINATIM}/search?" + urllib.parse.urlencode(
                {"q": card["name_zh"], "format": "json", "limit": 5})))
        if res:
            best = min(res, key=lambda r: haversine(card["lat"], card["lon"], float(r["lat"]), float(r["lon"])))
            out.update(distance_m=round(haversine(card["lat"], card["lon"], float(best["lat"]), float(best["lon"]))),
                       found=best.get("display_name"))
    except Exception as ex:
        out["error"] = str(ex)
    return out


def haversine(a_lat, a_lon, b_lat, b_lon) -> float:
    p1, p2 = math.radians(a_lat), math.radians(b_lat)
    dp, dl = p2 - p1, math.radians(b_lon - a_lon)
    h = math.sin(dp / 2) ** 2 + math.cos(p1) * math.cos(p2) * math.sin(dl / 2) ** 2
    return 2 * 6371000 * math.asin(math.sqrt(h))


def projector(b):
    s, w, n, e = b

    def y_of(lat):
        return math.log(math.tan(math.pi / 4 + math.radians(lat) / 2))
    top, bot = y_of(n), y_of(s)

    def proj(lat, lon):
        return (lon - w) / (e - w) * W, (top - y_of(lat)) / (top - bot) * H
    return proj


def runs(geometry: list) -> list[list[tuple[float, float]]]:
    """Split a geometry at Overpass's null points (a way leaving the query box) so no gap is drawn as a chord."""
    out, cur = [], []
    for g in geometry:
        if g:
            cur.append((g["lat"], g["lon"]))
        elif cur:
            out.append(cur)
            cur = []
    return out + ([cur] if cur else [])


def ways(osm: dict):
    """(tags, [points]) for every drawable line or ring, relations split into their member ways and at null points."""
    for el in osm.get("elements", []):
        tags = el.get("tags", {})
        parts = [el.get("geometry") or []] if el["type"] == "way" else \
            [m.get("geometry") or [] for m in el.get("members", [])] if el["type"] == "relation" else []
        for geometry in parts:
            for run in runs(geometry):
                yield tags, run


def line_style(kind: str, radius_km: float, filled_sea: bool) -> tuple[tuple[int, int, int], int]:
    """(colour, width) for coast and river strokes: a thin shoreline on a filled sea, rivers thinner at wide radii."""
    if kind == "coast":
        return (SHORE, 2) if filled_sea else (WATER, 28)
    return WATER, max(4, round(14 * 2.5 / radius_km))


def kind_of(tags: dict) -> str | None:
    if tags.get("tunnel") in ("yes", "building_passage") or str(tags.get("layer", "0")).startswith("-"):
        return None  # a tunnel runs inside the hill: drawn, it would cross the mountain it goes under
    if tags.get("leisure") == "park" or tags.get("landuse") == "forest" or tags.get("natural") == "wood":
        return "green"
    if tags.get("natural") == "water" or tags.get("waterway") in ("riverbank",):
        return "water_area"
    if tags.get("waterway") == "river":
        return "river"
    if tags.get("waterway") in ("canal", "drain", "ditch"):
        return "canal"
    if tags.get("natural") == "coastline":
        return "coast"
    if tags.get("railway") in ("subway", "light_rail"):
        return "metro"
    if tags.get("railway") == "rail":
        return "rail"
    if tags.get("highway") in ("motorway", "trunk"):
        return "road_major"
    if tags.get("highway") in ("primary", "secondary"):
        return "road"
    if tags.get("highway") == "tertiary":
        return "road_minor"
    if tags.get("boundary") == "administrative":
        return "border"
    return None


def fonts(card: dict):
    from PIL import ImageFont
    latin = next((p for p in (card.get("font"), "/System/Library/Fonts/Supplemental/Arial Bold.ttf", "/Library/Fonts/Arial Bold.ttf",
                              "/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf") if p and Path(p).exists()), None)
    cjk = next((p for p in (card.get("font_cjk"), "/System/Library/Fonts/PingFang.ttc", "/System/Library/Fonts/STHeiti Medium.ttc",
                            "/usr/share/fonts/opentype/noto/NotoSansCJK-Bold.ttc") if p and Path(p).exists()), latin)

    def f(path, size):
        return ImageFont.truetype(path, size) if path else ImageFont.load_default()
    return lambda size: f(latin, size), lambda size: f(cjk, size)


def draw(card: dict, osm: dict, out: Path) -> dict:
    from PIL import Image, ImageDraw
    b = bbox_of(card["lat"], card["lon"], float(card.get("radius_km", 2.5)))
    proj = projector(b)
    im = Image.new("RGB", (W, H), PAPER)
    d = ImageDraw.Draw(im)
    counts: dict[str, int] = {}
    order = ["green", "coast", "water_area", "border", "canal", "river", "road_minor", "road", "road_major", "rail", "metro"]
    px_per_km = H / (2 * float(card.get("radius_km", 2.5)))
    sea = card.get("sea")  # "east", "west", "north" or "south": the side of the coastline the sea is on
    coast = [proj(lat, lon) for t, pts in ways(osm) if t.get("natural") == "coastline" for lat, lon in pts]
    if sea and len(coast) > 2:
        if sea in ("east", "west"):
            chain = sorted(coast, key=lambda p: p[1])
            edge = W + 50 if sea == "east" else -50
            poly = [(chain[0][0], -50)] + chain + [(chain[-1][0], H + 50), (edge, H + 50), (edge, -50)]
        else:
            chain = sorted(coast, key=lambda p: p[0])
            edge = -50 if sea == "north" else H + 50
            poly = [(-50, chain[0][1])] + chain + [(W + 50, chain[-1][1]), (W + 50, edge), (-50, edge)]
        d.polygon(poly, fill=WATER)
    filled_sea = bool(sea and len(coast) > 2)
    items = sorted(((kind_of(t), t, pts) for t, pts in ways(osm)), key=lambda x: order.index(x[0]) if x[0] in order else 99)
    for kind, tags, pts in items:
        if not kind or len(pts) < 2:
            continue
        xy = [proj(lat, lon) for lat, lon in pts]
        counts[kind] = counts.get(kind, 0) + 1
        if kind == "green":
            if pts[0] == pts[-1] and len(pts) > 3:
                d.polygon(xy, fill=GREEN)
            continue
        if kind == "water_area" and pts[0] == pts[-1] and len(pts) > 3:
            area_px = abs(sum(x0 * y1 - x1 * y0 for (x0, y0), (x1, y1) in zip(xy, xy[1:]))) / 2
            small = tags.get("water") in ("pond", "basin") or area_px / px_per_km ** 2 < SMALL_WATER_KM2
            d.polygon(xy, fill=POND if small else WATER)  # fish ponds and basins stay quiet beside the sea
        elif kind == "coast":
            fill, width = line_style(kind, float(card.get("radius_km", 2.5)), filled_sea)
            d.line(xy, fill=fill, width=width, joint="curve")
        elif kind == "canal":  # irrigation grids stay quiet so the river reads
            d.line(xy, fill=POND, width=6, joint="curve")
        elif kind in ("water_area", "river"):
            width = line_style("river", float(card.get("radius_km", 2.5)), filled_sea)[1] if kind == "river" else 6
            d.line(xy, fill=WATER, width=width, joint="curve")
        elif kind == "border":
            for i in range(0, len(xy) - 1, 2):
                d.line(xy[i:i + 2], fill=BORDER, width=3)
        elif kind == "road_major":
            d.line(xy, fill=ROAD_MAJOR, width=9, joint="curve")
        elif kind == "road":
            d.line(xy, fill=ROAD, width=6, joint="curve")
        elif kind == "road_minor":
            d.line(xy, fill=ROAD, width=4, joint="curve")
        elif kind == "metro":
            d.line(xy, fill=METRO, width=6, joint="curve")
        elif kind == "rail":
            d.line(xy, fill=(120, 120, 120), width=3)
    latin, cjk = fonts(card)
    labels = []
    for el in osm.get("elements", []):
        t = el.get("tags", {})
        if el["type"] == "node" and t.get("place") in ("city", "town", "island") and t.get("name"):
            label = t.get("name:en") or t["name"]
            if label.strip().lower() in ("township", "district", "village", "city", "town"):
                continue  # a name cut to its generic word says nothing
            labels.append((proj(el["lat"], el["lon"]), label.upper() if t["place"] == "city" else label,
                           40 if t["place"] == "city" else 30))
    rivers: dict[str, list] = {}
    for tags, pts in ways(osm):  # the main river only: the named river with the most drawn length in the box
        if tags.get("waterway") == "river" and "stream" not in tags.get("name:en", "stream").lower():
            rivers.setdefault(tags["name:en"], []).extend(proj(*p) for p in pts)
    inside = {n: [p for p in pts if 200 < p[0] < W - 200 and 100 < p[1] < H - 300] for n, pts in rivers.items()}
    main = max(inside, key=lambda n: len(inside[n]), default=None)
    if main and inside[main]:
        px, py = proj(card["lat"], card["lon"])
        near = sorted(inside[main], key=lambda p: (p[0] - px) ** 2 + (p[1] - py) ** 2)
        labels.append((next((p for p in near if (p[0] - px) ** 2 + (p[1] - py) ** 2 > 150 ** 2), near[0]), main, 26))
    for lb in card.get("labels") or []:  # a reference the data lacks in the box: the city, a river's own name
        labels.append((proj(lb["lat"], lb["lon"]), lb["text"], int(lb.get("size", 34))))
    lines = [(card["name"], latin(64), INK), (card.get("name_zh", ""), cjk(52), INK),
             (", ".join(x for x in (card.get("district"), card.get("city")) if x), latin(36), (70, 66, 60)),
             (" · ".join(x for x in ((f"from {card['from']}" if card.get("from") else ""), card.get("time", "")) if x),
              latin(36), (70, 66, 60))]
    lines = [ln for ln in lines if ln[0]]
    pad, gap = 36, 14
    heights = [d.textbbox((0, 0), t, font=f)[3] for t, f, _ in lines]
    width = max(d.textbbox((0, 0), t, font=f)[2] for t, f, _ in lines)
    x0, y1 = 64, H - 64
    y0 = y1 - sum(heights) - gap * (len(lines) - 1) - 2 * pad
    panel_box = (x0 - 16, y0 - 16, x0 + width + 2 * pad + 16, y1 + 16)
    attribution = d.textbbox((W - 24, H - 110), ATTRIBUTION, font=latin(22), anchor="rd")
    placed = [panel_box, attribution]  # a label touching the panel or the credit is dropped, never clipped
    for (x, y), label, size in labels:
        box = d.textbbox((x, y), label, font=latin(size), anchor="mm")
        if not (0 < box[0] and box[2] < W and 0 < box[1] and box[3] < H):
            continue
        ppx, ppy = proj(card["lat"], card["lon"])
        if box[0] - 40 < ppx < box[2] + 40 and box[1] - 40 < ppy < box[3] + 40:
            continue  # never under the pin
        if any(box[0] < b[2] + 12 and b[0] < box[2] + 12 and box[1] < b[3] + 8 and b[1] < box[3] + 8 for b in placed):
            continue  # a label that collides with another is dropped
        placed.append(box)
        d.text((x, y), label, font=latin(size), fill=(110, 104, 96), anchor="mm", stroke_width=4, stroke_fill=PAPER)
        counts["place"] = counts.get("place", 0) + 1
    px, py = proj(card["lat"], card["lon"])
    d.ellipse([px - 34, py - 34, px + 34, py + 34], fill=(255, 255, 255))
    d.ellipse([px - 24, py - 24, px + 24, py + 24], fill=PIN)
    d.ellipse([px - 8, py - 8, px + 8, py + 8], fill=(255, 255, 255))
    panel = Image.new("RGBA", (W, H), (0, 0, 0, 0))
    ImageDraw.Draw(panel).rounded_rectangle([x0, y0, x0 + width + 2 * pad, y1], radius=24, fill=(*PAPER, 255),
                                            outline=(*LAND_EDGE, 255), width=3)
    im = Image.alpha_composite(im.convert("RGBA"), panel).convert("RGB")
    d = ImageDraw.Draw(im)
    y = y0 + pad
    for (text, f, col), hgt in zip(lines, heights):
        d.text((x0 + pad, y), text, font=f, fill=col)
        y += hgt + gap
    d.text((W - 24, H - 110), ATTRIBUTION, font=latin(22), fill=(90, 86, 80), anchor="rd", stroke_width=4,
           stroke_fill=PAPER)  # above YouTube's watermark
    out.parent.mkdir(parents=True, exist_ok=True)
    im.save(out)
    return counts


def make_card(card: dict, out: Path, check: bool = True) -> dict:
    b = bbox_of(card["lat"], card["lon"], float(card.get("radius_km", 2.5)))
    osm = fetch_osm(b, out.with_suffix(".osm.json"), bool(card.get("minor_roads")))
    counts = draw(card, osm, out)
    pin = card.get("pin_check") or (check_pin(card) if check else {"skipped": True})
    manifest = {"card": card, "png": out.name, "bbox": [round(x, 5) for x in b], "features": counts,
                "geography": sum(v for k, v in counts.items() if k not in ("place", "green")), "pin_check": pin,
                "attribution": ATTRIBUTION}
    out.with_suffix(".card.json").write_text(json.dumps(manifest, ensure_ascii=False, indent=1))
    return manifest


def card_manifest_problems(i: int, png: Path) -> list[str]:
    """verify's map check for a still: real geography drawn, a checked pin, the full location on the card."""
    m = png.with_suffix(".card.json")
    if not m.is_file():
        return [f"shot {i}: map card {png.name} has no map manifest: draw it with `vlog.py card` (real geography, "
                "a checked pin), not labels on a blank page"]
    d = json.loads(m.read_text())
    probs = []
    if int(d.get("geography", 0)) < MIN_FEATURES:
        probs.append(f"shot {i}: map card {png.name} has labels but no drawn geography ({d.get('geography', 0)} ways)")
    c, pin = d.get("card", {}), d.get("pin_check") or {}
    missing = [k for k in ("name", "name_zh", "district", "city", "time") if not c.get(k)]
    if missing:
        probs.append(f"shot {i}: map card {png.name} lacks {', '.join(missing)}")
    dist = pin.get("distance_m")
    if not pin.get("checked_by") and (dist is None or dist > PIN_TOLERANCE_M):
        probs.append(f"shot {i}: map card {png.name}: the pin is not checked (search gap {dist} m); check it against "
                     "a map and record pin_check.checked_by")
    return probs
