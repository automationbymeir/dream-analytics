#!/usr/bin/env python3
"""
Generates Lucid Dawn iOS native AppIcon (1024x1024 opaque 24-bit RGB PNG, no alpha),
Universal iOS Splash screens (2732x2732), and Apple App Store Connect Screenshots:
- iPhone 6.5" / 6.7" Display: 1284 x 2778 (5 screenshots)
- iPhone 6.9" Display: 1320 x 2868 (5 screenshots)
- iPad 13" Display: 2048 x 2732 (3 screenshots)
"""
import os
from PIL import Image, ImageDraw, ImageFont, ImageFilter

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
LOGO_PATH = os.path.join(ROOT, "public", "img", "logo-crescent.png")
XCASSETS_DIR = os.path.join(ROOT, "ios", "App", "App", "Assets.xcassets")
APP_STORE_DIR = os.path.join(ROOT, "app-store-assets")
SANDBOX_SHOTS = "/Users/meir.horwitz/.gemini/antigravity/brain/da62f852-acc7-4535-ba3f-1e5a3aa303de/browser_sandbox/screenshots"


def load_font(candidates, size):
    for p in candidates:
        if os.path.exists(p):
            try:
                return ImageFont.truetype(p, size)
            except Exception:
                pass
    return ImageFont.load_default()


def make_soft_dawn_bg(w, h):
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
    cx, cy = int(w * 0.65), int(h * 0.30)
    rad = int(min(w, h) * 0.48)
    ad.ellipse([cx - rad, cy - rad, cx + rad, cy + rad], fill=(138, 160, 246, 30))
    cx2, cy2 = int(w * 0.35), int(h * 0.68)
    ad.ellipse([cx2 - rad, cy2 - rad, cx2 + rad, cy2 + rad], fill=(242, 174, 152, 26))
    aura = aura.filter(ImageFilter.GaussianBlur(radius=max(16, min(w, h) // 10)))
    return Image.alpha_composite(img.convert("RGBA"), aura)


def generate_ios_xcassets(logo_rgba):
    # 1. iOS 1024x1024 App Store & Home Screen Icon (MUST be 24-bit RGB without alpha channel)
    icon_dir = os.path.join(XCASSETS_DIR, "AppIcon.appiconset")
    os.makedirs(icon_dir, exist_ok=True)
    icon = make_soft_dawn_bg(1024, 1024)
    em_sz = 724
    em = logo_rgba.resize((em_sz, em_sz), Image.Resampling.LANCZOS)
    icon.paste(em, ((1024 - em_sz) // 2, (1024 - em_sz) // 2), em)
    icon_rgb = icon.convert("RGB")
    icon_path = os.path.join(icon_dir, "AppIcon-512@2x.png")
    icon_rgb.save(icon_path, "PNG", optimize=True)

    # 2. Universal 2732x2732 Splash images (light & dark slots all rendered in serene Lucid Dawn)
    splash_dir = os.path.join(XCASSETS_DIR, "Splash.imageset")
    os.makedirs(splash_dir, exist_ok=True)
    sp = make_soft_dawn_bg(2732, 2732)
    sp_logo_sz = 420
    sp_em = logo_rgba.resize((sp_logo_sz, sp_logo_sz), Image.Resampling.LANCZOS)
    sp.paste(sp_em, ((2732 - sp_logo_sz) // 2, (2732 - sp_logo_sz) // 2), sp_em)
    sp_rgb = sp.convert("RGB")

    splash_names = [
        "Default@1x~universal~anyany.png",
        "Default@2x~universal~anyany.png",
        "Default@3x~universal~anyany.png",
        "Default@1x~universal~anyany-dark.png",
        "Default@2x~universal~anyany-dark.png",
        "Default@3x~universal~anyany-dark.png",
        "splash-2732x2732.png",
        "splash-2732x2732-1.png",
        "splash-2732x2732-2.png",
    ]
    for name in splash_names:
        sp_rgb.save(os.path.join(splash_dir, name), "PNG", optimize=True)
    print(f"Updated iOS 1024x1024 opaque RGB AppIcon and {len(splash_names)} Splash assets.")


def compose_apple_poster(out_path, canvas_w, canvas_h, kicker, line1, line2, raw_shot_path, logo_rgba, is_ipad=False):
    canvas = make_soft_dawn_bg(canvas_w, canvas_h)
    draw = ImageDraw.Draw(canvas)

    bold_fonts = ["/System/Library/Fonts/Supplemental/Arial Bold.ttf", "/System/Library/Fonts/HelveticaNeue.ttc"]
    serif_fonts = ["/System/Library/Fonts/Supplemental/Georgia.ttf", "/System/Library/Fonts/Times.ttc"]

    scale = (canvas_w / 1480.0) if is_ipad else (canvas_w / 1180.0)
    f_kicker = load_font(bold_fonts, int(23 * scale))
    f_head = load_font(serif_fonts, int(62 * scale))

    top_pad = int((84 if is_ipad else 118) * scale)
    logo_sz = int(62 * scale)
    em = logo_rgba.resize((logo_sz, logo_sz), Image.Resampling.LANCZOS)
    canvas.paste(em, ((canvas_w - logo_sz) // 2, top_pad), em)

    kw = draw.textlength(kicker, font=f_kicker)
    draw.text(((canvas_w - kw) / 2, top_pad + int(82 * scale)), kicker, font=f_kicker, fill=(46, 70, 110))

    w1 = draw.textlength(line1, font=f_head)
    draw.text(((canvas_w - w1) / 2, top_pad + int(126 * scale)), line1, font=f_head, fill=(17, 20, 32))

    w2 = draw.textlength(line2, font=f_head)
    draw.text(((canvas_w - w2) / 2, top_pad + int(200 * scale)), line2, font=f_head, fill=(46, 70, 110))

    shot = Image.open(raw_shot_path).convert("RGBA")
    top_y = top_pad + int(306 * scale)
    avail_w = int(canvas_w * (0.86 if is_ipad else 0.84))
    avail_h = canvas_h - top_y - int(76 * scale)

    s_ratio = shot.width / shot.height
    draw_w = avail_w
    draw_h = int(draw_w / s_ratio)
    if draw_h > avail_h:
        draw_h = avail_h
        draw_w = int(draw_h * s_ratio)

    shot_rs = shot.resize((draw_w, draw_h), Image.Resampling.LANCZOS)
    frame_x = (canvas_w - draw_w) // 2
    frame_y = top_y + (avail_h - draw_h) // 2
    rad = int((38 if is_ipad else 54) * scale)

    sh_layer = Image.new("RGBA", (canvas_w, canvas_h), (0, 0, 0, 0))
    sd = ImageDraw.Draw(sh_layer)
    sd.rounded_rectangle(
        [frame_x - 8, frame_y + 14, frame_x + draw_w + 8, frame_y + draw_h + 22],
        radius=rad + 8,
        fill=(17, 20, 32, 44),
    )
    sh_layer = sh_layer.filter(ImageFilter.GaussianBlur(radius=28))
    canvas = Image.alpha_composite(canvas, sh_layer)

    bd = ImageDraw.Draw(canvas)
    bezel_pad = int(14 * scale)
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


def generate_app_store_screenshots(logo_rgba):
    iphone_65_dir = os.path.join(APP_STORE_DIR, "1-iphone-6.5-inch-1284x2778")
    iphone_69_dir = os.path.join(APP_STORE_DIR, "2-iphone-6.9-inch-1320x2868")
    ipad_13_dir = os.path.join(APP_STORE_DIR, "3-ipad-13-inch-2048x2732")
    for d in (iphone_65_dir, iphone_69_dir, ipad_13_dir):
        os.makedirs(d, exist_ok=True)

    phone_specs = [
        ("01-morning-journal.png", "MORNING DREAM JOURNAL", "Capture Dreams Before", "They Fade at Dawn", "step_2_shot_1_mobile_1_home.png"),
        ("02-depth-psychology.png", "JUNG · FREUD · GESTALT", "Instant Psychological", "Archetype & Reflection", "step_9_shot_1_mobile_2_teaser.png"),
        ("03-story-cards.png", "100% PRIVATE SHARING", "Shareable 9:16 Dream", "Insight Story Cards", "step_11_shot_1_mobile_3_story_card.png"),
        ("04-symbol-atlas.png", "42 CLINICAL SYMBOL GUIDES", "Explore the Depth", "Dream Symbol Atlas", "step_13_shot_1_mobile_4_atlas_en.png"),
        ("05-bilingual-hebrew.png", "ENGLISH & HEBREW (RTL)", "Full Bilingual Experience", "in Natural Hebrew & English", "step_15_shot_1_mobile_5_atlas_he.png"),
    ]

    for fname, kicker, l1, l2, raw_name in phone_specs:
        raw_path = os.path.join(SANDBOX_SHOTS, raw_name)
        compose_apple_poster(os.path.join(iphone_65_dir, fname), 1284, 2778, kicker, l1, l2, raw_path, logo_rgba, is_ipad=False)
        compose_apple_poster(os.path.join(iphone_69_dir, fname), 1320, 2868, kicker, l1, l2, raw_path, logo_rgba, is_ipad=False)

    ipad_specs = [
        ("01-ipad-morning-studio.png", "DREAMCOACH FOR IPAD", "A Calm Morning Space", "for Depth Psychology", "step_17_shot_1_tablet_1_home.png"),
        ("02-ipad-symbol-atlas.png", "42 CLINICAL GUIDES", "The Complete Dream", "Symbol Encyclopedia", "step_19_shot_1_tablet_2_atlas.png"),
        ("03-ipad-three-lenses.png", "JUNG · FREUD · GESTALT", "Three Clinical Lenses", "on Every Dream Motif", "step_21_shot_1_tablet_3_guide.png"),
    ]

    for fname, kicker, l1, l2, raw_name in ipad_specs:
        raw_path = os.path.join(SANDBOX_SHOTS, raw_name)
        compose_apple_poster(os.path.join(ipad_13_dir, fname), 2048, 2732, kicker, l1, l2, raw_path, logo_rgba, is_ipad=True)

    print("Generated 5x iPhone 6.5\" (1284x2778), 5x iPhone 6.9\" (1320x2868), and 3x iPad 13\" (2048x2732) screenshots.")


if __name__ == "__main__":
    logo = Image.open(LOGO_PATH).convert("RGBA")
    generate_ios_xcassets(logo)
    generate_app_store_screenshots(logo)
