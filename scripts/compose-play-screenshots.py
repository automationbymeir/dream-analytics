#!/usr/bin/env python3
"""
Composes 5 Google Play Phone Screenshots (1080x1920, 9:16) and
3 Google Play Tablet Screenshots (1600x2560, 10:16) in Lucid Dawn aesthetic
around authentic captured mobile (412x915) and tablet (1024x1366) DreamCoach screens.
"""
import os
from PIL import Image, ImageDraw, ImageFont, ImageFilter

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
LOGO_PATH = os.path.join(ROOT, "public", "img", "logo-crescent.png")
STORE_DIR = os.path.join(ROOT, "play-store-assets")
SANDBOX_SHOTS = "/Users/meir.horwitz/.gemini/antigravity/brain/da62f852-acc7-4535-ba3f-1e5a3aa303de/browser_sandbox/screenshots"


def load_font(candidates, size):
    for p in candidates:
        if os.path.exists(p):
            try:
                return ImageFont.truetype(p, size)
            except Exception:
                pass
    return ImageFont.load_default()


def make_bg(w, h):
    img = Image.new("RGB", (w, h), (246, 248, 252))
    draw = ImageDraw.Draw(img)
    for y in range(h):
        t = y / max(h - 1, 1)
        r = int(242 + 12 * (1 - t))
        g = int(246 + 8 * (1 - t))
        b = int(252 + 3 * (1 - t))
        draw.line([(0, y), (w, y)], fill=(r, g, b))
    aura = Image.new("RGBA", (w, h), (0, 0, 0, 0))
    ad = ImageDraw.Draw(aura)
    ad.ellipse([int(w * 0.35), -int(h * 0.08), int(w * 1.05), int(h * 0.32)], fill=(138, 160, 246, 32))
    ad.ellipse([-int(w * 0.10), int(h * 0.05), int(w * 0.55), int(h * 0.38)], fill=(242, 174, 152, 26))
    aura = aura.filter(ImageFilter.GaussianBlur(radius=64))
    return Image.alpha_composite(img.convert("RGBA"), aura)


def compose_poster(out_path, canvas_w, canvas_h, kicker, line1, line2, raw_shot_path, logo_rgba, is_tablet=False):
    canvas = make_bg(canvas_w, canvas_h)
    draw = ImageDraw.Draw(canvas)

    bold_fonts = ["/System/Library/Fonts/Supplemental/Arial Bold.ttf", "/System/Library/Fonts/HelveticaNeue.ttc"]
    serif_fonts = ["/System/Library/Fonts/Supplemental/Georgia.ttf", "/System/Library/Fonts/Times.ttc"]

    scale = canvas_w / 1080.0
    f_kicker = load_font(bold_fonts, int(22 * scale))
    f_head = load_font(serif_fonts, int(58 * scale))

    # Top centered silk-glass crescent + kicker
    logo_sz = int(56 * scale)
    em = logo_rgba.resize((logo_sz, logo_sz), Image.Resampling.LANCZOS)
    canvas.paste(em, ((canvas_w - logo_sz) // 2, int(64 * scale)), em)

    kw = draw.textlength(kicker, font=f_kicker)
    draw.text(((canvas_w - kw) / 2, int(138 * scale)), kicker, font=f_kicker, fill=(46, 70, 110))

    w1 = draw.textlength(line1, font=f_head)
    draw.text(((canvas_w - w1) / 2, int(178 * scale)), line1, font=f_head, fill=(17, 20, 32))

    w2 = draw.textlength(line2, font=f_head)
    draw.text(((canvas_w - w2) / 2, int(248 * scale)), line2, font=f_head, fill=(46, 70, 110))

    # Device bezel frame holding real screenshot
    shot = Image.open(raw_shot_path).convert("RGBA")
    top_y = int(350 * scale)
    avail_w = int(canvas_w * (0.86 if is_tablet else 0.80))
    avail_h = canvas_h - top_y - int(58 * scale)

    s_ratio = shot.width / shot.height
    draw_w = avail_w
    draw_h = int(draw_w / s_ratio)
    if draw_h > avail_h:
        draw_h = avail_h
        draw_w = int(draw_h * s_ratio)

    shot_rs = shot.resize((draw_w, draw_h), Image.Resampling.LANCZOS)
    frame_x = (canvas_w - draw_w) // 2
    frame_y = top_y + (avail_h - draw_h) // 2
    rad = int(42 * scale)

    # Soft drop shadow
    sh_layer = Image.new("RGBA", (canvas_w, canvas_h), (0, 0, 0, 0))
    sd = ImageDraw.Draw(sh_layer)
    sd.rounded_rectangle(
        [frame_x - 6, frame_y + 12, frame_x + draw_w + 6, frame_y + draw_h + 18],
        radius=rad + 6,
        fill=(17, 20, 32, 42),
    )
    sh_layer = sh_layer.filter(ImageFilter.GaussianBlur(radius=24))
    canvas = Image.alpha_composite(canvas, sh_layer)

    # Device bezel outer border
    bd = ImageDraw.Draw(canvas)
    bezel_pad = int(12 * scale)
    bd.rounded_rectangle(
        [frame_x - bezel_pad, frame_y - bezel_pad, frame_x + draw_w + bezel_pad, frame_y + draw_h + bezel_pad],
        radius=rad + bezel_pad,
        fill=(255, 255, 255, 255),
        outline=(17, 20, 32, 34),
        width=2,
    )

    mask = Image.new("L", (draw_w, draw_h), 0)
    ImageDraw.Draw(mask).rounded_rectangle([0, 0, draw_w - 1, draw_h - 1], radius=rad, fill=255)
    canvas.paste(shot_rs, (frame_x, frame_y), mask)

    canvas.convert("RGB").save(out_path, "PNG", optimize=True)


def main():
    os.makedirs(STORE_DIR, exist_ok=True)
    logo = Image.open(LOGO_PATH).convert("RGBA")

    phone_specs = [
        ("phone-1-morning-journal.png", "MORNING DREAM JOURNAL", "Capture Dreams Before", "They Fade at Dawn", "step_2_shot_1_mobile_1_home.png"),
        ("phone-2-depth-psychology.png", "JUNG · FREUD · GESTALT", "Instant Psychological", "Archetype & Reflection", "step_9_shot_1_mobile_2_teaser.png"),
        ("phone-3-story-cards.png", "100% PRIVATE SHARING", "Shareable 9:16 Dream", "Insight Story Cards", "step_11_shot_1_mobile_3_story_card.png"),
        ("phone-4-symbol-atlas.png", "42 CLINICAL SYMBOL GUIDES", "Explore the Depth", "Dream Symbol Atlas", "step_13_shot_1_mobile_4_atlas_en.png"),
        ("phone-5-bilingual-hebrew.png", "ENGLISH & HEBREW (RTL)", "Full Bilingual Experience", "in Natural Hebrew & English", "step_15_shot_1_mobile_5_atlas_he.png"),
    ]

    for fname, kicker, l1, l2, raw_name in phone_specs:
        compose_poster(
            os.path.join(STORE_DIR, fname),
            1080, 1920, kicker, l1, l2,
            os.path.join(SANDBOX_SHOTS, raw_name),
            logo, is_tablet=False
        )

    tablet_specs = [
        ("tablet-1-morning-studio.png", "DREAMCOACH FOR TABLET", "A Calm Morning Space", "for Depth Psychology", "step_17_shot_1_tablet_1_home.png"),
        ("tablet-2-symbol-atlas.png", "42 CLINICAL GUIDES", "The Complete Dream", "Symbol Encyclopedia", "step_19_shot_1_tablet_2_atlas.png"),
        ("tablet-3-three-lenses.png", "JUNG · FREUD · GESTALT", "Three Clinical Lenses", "on Every Dream Motif", "step_21_shot_1_tablet_3_guide.png"),
    ]

    for fname, kicker, l1, l2, raw_name in tablet_specs:
        compose_poster(
            os.path.join(STORE_DIR, fname),
            1600, 2560, kicker, l1, l2,
            os.path.join(SANDBOX_SHOTS, raw_name),
            logo, is_tablet=True
        )

    print("Composed 5 Phone (1080x1920) and 3 Tablet (1600x2560) Play Store screenshots.")


if __name__ == "__main__":
    main()
