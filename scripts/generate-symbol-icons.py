#!/usr/bin/env python3
"""
Generates 42 bespoke 3D translucent silk-glass icons (public/img/symbols/<slug>.webp)
matching the exact material, palette, and sculptural ribbon aesthetic of public/img/logo-crescent.png.
Never logs or prints API keys.
"""
import base64
import io
import json
import os
import sys
import time
import urllib.request
import urllib.error
from collections import deque
from concurrent.futures import ThreadPoolExecutor, as_completed
import numpy as np
from PIL import Image

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
ENV_PATH = os.path.join(ROOT, "functions", ".env")
REF_LOGO_PATH = os.path.join(ROOT, "public", "img", "logo-crescent.png")
OUT_DIR = os.path.join(ROOT, "public", "img", "symbols")

# 42 bespoke sculptural glass motif descriptions tailored to each dream symbol
SYMBOL_MOTIFS = {
    "teeth-falling-out": "a minimalist sculptural molar crown floating gently above a delicate curved open palm, formed from overlapping translucent silk-glass petals",
    "snake": "an unmistakable vertical S-shaped serpent with a sleek sculpted serpent head at the top and a graceful tapering tail below, formed from smooth layered translucent silk-glass ribbons (do not draw a circle or crescent)",
    "falling": "a graceful drifting feather floating downward above two soft wave ripples, sculpted from translucent layered silk-glass",
    "flying": "a symmetrical pair of soaring open wings sweeping upward in a weightless V-arc, sculpted from translucent layered silk-glass petals",
    "being-chased": "a sleek forward-sprinting winged foot / dynamic forward-leaping silhouette trailing three sweeping motion ribbons in translucent silk-glass",
    "dreaming-about-an-ex": "two minimalist human profile silhouettes facing opposite ways yet linked by a single translucent silk-glass heart-ribbon",
    "ocean-and-tidal-waves": "a sculptural curling ocean wave crest formed from layered translucent silk-glass ribbons",
    "hidden-rooms-in-house": "a minimalist arched doorway standing half-open with warm glowing light emerging from within, sculpted from translucent silk-glass",
    "deceased-loved-one": "a peaceful soaring dove holding a delicate olive-leaf ribbon, sculpted from translucent layered silk-glass",
    "unprepared-for-exam": "an open minimalist book with two gracefully curving pages and a floating quill nib above it, sculpted from translucent silk-glass",
    "pregnancy-and-birth": "a tender lotus blossom opening its translucent silk-glass petals around a glowing inner pearl sphere",
    "partner-cheating": "two interlocked wedding rings gently separating with a prism spark between them, sculpted from translucent silk-glass",
    "failing-brakes-out-of-control-car": "a minimalist steering wheel tilting dynamically with sweeping motion trails, sculpted from translucent silk-glass",
    "clear-vs-murky-water": "a pure crystalline water droplet falling into two concentric circular water ripples, sculpted from translucent silk-glass",
    "dog": "a recognizable minimalist seated dog silhouette in profile with perked ears, sculpted from smooth flowing translucent silk-glass",
    "cat": "a recognizable minimalist seated cat silhouette with pointed ears and a graceful curled tail wrapped beside its paws, sculpted from translucent silk-glass",
    "naked-in-public": "a graceful flowing silk-glass kimono / toga drape floating open in mid-air like sheer blown glass",
    "missing-flight-or-train": "a sleek minimalist airplane silhouette ascending diagonally past a small clock ring, sculpted from translucent silk-glass",
    "paralysis-or-losing-voice": "a minimalist singing bell / megaphone horn with three soft sound-wave arcs floating out, sculpted from translucent silk-glass",
    "fire-and-burning-house": "a sculpturalcampfire / three-tongued vertical flame dancing upward, sculpted from overlapping translucent silk-glass",
    "spiders-and-insects": "a delicate jewel-like symmetrical spiderweb hexagon with a tiny glass dewdrop at its center, spun from translucent silk-glass",
    "baby-or-lost-child": "two gentle cupped hands cradling a small glowing star-orb, sculpted from smooth translucent silk-glass",
    "elevator-falling-or-rising": "a sleek vertical glass elevator cab with tiny up-and-down chevron arrows beside it, sculpted from translucent silk-glass",
    "broken-glass-or-mirror": "an ornate oval hand-mirror frame with three clean crystalline prism facets inside the glass, sculpted from translucent silk-glass",
    "birds-and-owls": "a recognizable minimalist perched owl with large calm round eyes and folded wings, sculpted from translucent silk-glass",
    "stranger-or-shadow-figure": "a mysterious minimalist cloaked figure silhouette standing in a glowing archway, sculpted from translucent silk-glass",
    "hair-loss-or-cutting": "a pair of elegant minimalist open scissors beside a flowing silk-glass curl ribbon, sculpted from translucent silk-glass",
    "storm-and-lightning": "a soft sculpted cloud puff with a clean geometric lightning bolt emerging beneath it, sculpted from translucent silk-glass",
    "dark-forest-or-night-path": "two stylized tall pine / cypress trees framing a winding footpath ribbon between them, sculpted from translucent silk-glass",
    "money-gold-or-lost-wallet": "a faceted diamond gem floating above two stacked round coins, sculpted from translucent silk-glass",
    "drowning-or-underwater": "three luminous air bubbles rising upward through gentle horizontal water-wave ribbons, sculpted from translucent silk-glass",
    "lost-phone-or-broken-screen": "a minimalist upright smartphone frame with signal wave arcs drifting from its upper corner, sculpted from translucent silk-glass",
    "late-for-important-event": "an elegant minimalist hourglass with glowing sand-light flowing between upper and lower bulbs, sculpted from translucent silk-glass",
    "childhood-home": "a charming minimalist pitched-roof house with an arched doorway in the center, sculpted from translucent silk-glass",
    "death-and-ending": "a graceful monarch butterfly with open symmetrical wings rising upward, sculpted from translucent layered silk-glass",
    "stairs-and-bridges": "a four-step ascending architectural spiral staircase rising smoothly upward, sculpted from translucent silk-glass",
    "doors-and-keys": "an iconic minimalist vintage skeleton key standing upright, sculpted from flowing translucent silk-glass",
    "clothes-and-shoes": "a single graceful minimalist shoe / winged sneaker in side profile, sculpted from smooth translucent silk-glass",
    "hospital-or-healing": "a smooth medical cross emblem intertwined with a living leaf sprout, sculpted from translucent silk-glass",
    "wedding-or-commitment": "two intertwined infinity wedding bands crowned by a tiny glowing heart-gem, sculpted from translucent silk-glass",
    "losing-way-or-maze": "a minimalist four-point compass star inside a delicate circular ring, sculpted from translucent silk-glass",
    "earthquake-or-collapsing-ground": "a minimalist classical column /mountain peak splitting cleanly with a glowing light seam down the middle, sculpted from translucent silk-glass"
}


def load_api_key():
    key = os.environ.get("GEMINI_API_KEY", "").strip()
    if key:
        return key
    if os.path.exists(ENV_PATH):
        with open(ENV_PATH, "r", encoding="utf-8") as f:
            for line in f:
                line = line.strip()
                if line.startswith("GEMINI_API_KEY="):
                    val = line.split("=", 1)[1].strip().strip('"').strip("'")
                    if val:
                        return val
    raise RuntimeError("GEMINI_API_KEY not found in environment or functions/.env")


def prepare_reference_b64():
    # Composite transparent logo-crescent.png onto pure white so Gemini sees clean white background
    im = Image.open(REF_LOGO_PATH).convert("RGBA")
    white = Image.new("RGBA", im.size, (255, 255, 255, 255))
    comp = Image.alpha_composite(white, im).convert("RGB")
    buf = io.BytesIO()
    comp.save(buf, format="PNG")
    return base64.b64encode(buf.getvalue()).decode("ascii")


def clean_white_bg_to_transparent(raw_bytes, size=192):
    im = Image.open(io.BytesIO(raw_bytes)).convert("RGBA")
    arr = np.array(im, dtype=np.float32)
    h, w, _ = arr.shape

    # Compute whiteness / distance from pure white (255, 255, 255)
    rgb = arr[:, :, :3]
    dist_from_white = np.sqrt(np.sum((255.0 - rgb) ** 2, axis=2))
    max_channel_diff = np.max(rgb, axis=2) - np.min(rgb, axis=2)

    # Flood-fill from all 4 borders through near-white neutral pixels so interior white highlights stay intact!
    bg_candidate = (dist_from_white < 26.0) & (max_channel_diff < 18.0)
    visited = np.zeros((h, w), dtype=bool)
    q = deque()

    for x in range(w):
        if bg_candidate[0, x]:
            visited[0, x] = True
            q.append((0, x))
        if bg_candidate[h - 1, x]:
            visited[h - 1, x] = True
            q.append((h - 1, x))
    for y in range(h):
        if bg_candidate[y, 0] and not visited[y, 0]:
            visited[y, 0] = True
            q.append((y, 0))
        if bg_candidate[y, w - 1] and not visited[y, w - 1]:
            visited[y, w - 1] = True
            q.append((y, w - 1))

    while q:
        cy, cx = q.popleft()
        for ny, nx in ((cy - 1, cx), (cy + 1, cx), (cy, cx - 1), (cy, cx + 1)):
            if 0 <= ny < h and 0 <= nx < w and not visited[ny, nx] and bg_candidate[ny, nx]:
                visited[ny, nx] = True
                q.append((ny, nx))

    alpha = np.full((h, w), 255.0, dtype=np.float32)
    alpha[visited] = 0.0

    # Soft anti-aliased feather along the boundary adjacent to visited background
    dilated = visited.copy()
    for _ in range(2):
        padded = np.pad(dilated, 1, mode="constant", constant_values=False)
        dilated = (
            dilated
            | padded[:-2, 1:-1]
            | padded[2:, 1:-1]
            | padded[1:-1, :-2]
            | padded[1:-1, 2:]
        )
    edge_band = dilated & (~visited) & (dist_from_white < 42.0)
    alpha[edge_band] = np.clip((dist_from_white[edge_band] - 8.0) / 34.0 * 255.0, 0.0, 255.0)

    out_arr = np.dstack([rgb, alpha]).astype(np.uint8)
    out_im = Image.fromarray(out_arr, mode="RGBA")

    # Auto-crop non-transparent bounding box and center cleanly in size x size with 10% padding
    bbox = out_im.getbbox()
    if bbox:
        cropped = out_im.crop(bbox)
    else:
        cropped = out_im

    target_inner = int(size * 0.84)
    cw, ch = cropped.size
    scale = min(target_inner / max(cw, 1), target_inner / max(ch, 1))
    nw, nh = max(1, int(round(cw * scale))), max(1, int(round(ch * scale)))
    resized = cropped.resize((nw, nh), Image.Resampling.LANCZOS)

    canvas = Image.new("RGBA", (size, size), (0, 0, 0, 0))
    canvas.paste(resized, ((size - nw) // 2, (size - nh) // 2), resized)
    return canvas


def generate_one(slug, motif, api_key, ref_b64, force=False):
    out_path = os.path.join(OUT_DIR, f"{slug}.webp")
    if not force and os.path.exists(out_path) and os.path.getsize(out_path) > 800:
        return slug, "skipped_exists"

    prompt = (
        "Look closely at this reference logo image. Create a single standalone minimalist 3D icon representing: "
        f"{motif}. "
        "CRITICAL STYLE RULES: Use the EXACT same translucent blown silk-glass ribbon material, soft frosted refraction, "
        "and exact color gradient palette as the reference logo (periwinkle-indigo #6371F2, warm sunrise peach-coral #F2A891, "
        "and delicate morning aqua-turquoise #65C7E8). "
        "Center the single icon cleanly on a pure solid flat white (#FFFFFF) background with generous empty white margin all around. "
        "No square app-icon box, no background card, no floor shadow, no text, no letters, no numbers."
    )

    url = f"https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash-image:generateContent?key={api_key}"
    body = json.dumps({
        "contents": [{
            "parts": [
                {"inlineData": {"mimeType": "image/png", "data": ref_b64}},
                {"text": prompt}
            ]
        }],
        "generationConfig": {"responseModalities": ["IMAGE"]}
    }).encode("utf-8")

    for attempt in range(3):
        try:
            req = urllib.request.Request(url, data=body, headers={"Content-Type": "application/json"}, method="POST")
            with urllib.request.urlopen(req, timeout=55) as resp:
                data = json.loads(resp.read().decode("utf-8"))
            parts = data.get("candidates", [{}])[0].get("content", {}).get("parts", [])
            img_b64 = None
            for p in parts:
                if "inlineData" in p and p["inlineData"].get("data"):
                    img_b64 = p["inlineData"]["data"]
                    break
            if not img_b64:
                raise RuntimeError("No image inlineData returned")
            raw_bytes = base64.b64decode(img_b64)
            icon_im = clean_white_bg_to_transparent(raw_bytes, size=192)
            icon_im.save(out_path, format="WEBP", quality=90, method=6)
            return slug, f"ok ({os.path.getsize(out_path)} bytes)"
        except Exception as e:
            if attempt == 2:
                return slug, f"ERR: {type(e).__name__}: {str(e)[:120]}"
            time.sleep(1.8 * (attempt + 1))


def main():
    os.makedirs(OUT_DIR, exist_ok=True)
    api_key = load_api_key()
    ref_b64 = prepare_reference_b64()

    only_slugs = None
    force = "--force" in sys.argv
    for arg in sys.argv[1:]:
        if arg.startswith("--only="):
            only_slugs = [s.strip() for s in arg.split("=", 1)[1].split(",") if s.strip()]

    targets = {k: v for k, v in SYMBOL_MOTIFS.items() if (only_slugs is None or k in only_slugs)}
    print(f"Generating {len(targets)} silk-glass symbol icons into {OUT_DIR}...")

    ok_count = 0
    failures = []
    with ThreadPoolExecutor(max_workers=6) as pool:
        futs = {pool.submit(generate_one, slug, motif, api_key, ref_b64, force): slug for slug, motif in targets.items()}
        for fut in as_completed(futs):
            slug, status = fut.result()
            print(f"  [{slug}] -> {status}")
            if status.startswith("ok") or status == "skipped_exists":
                ok_count += 1
            else:
                failures.append((slug, status))

    print(f"Finished: {ok_count}/{len(targets)} succeeded.")
    if failures:
        sys.exit(1)


if __name__ == "__main__":
    main()
