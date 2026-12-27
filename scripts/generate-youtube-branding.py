#!/usr/bin/env python3
"""
Generates official Lucid Dawn YouTube Channel Branding assets:
1. youtube-profile-avatar-800x800.png (800x800 RGB PNG, circular-crop safe)
2. youtube-channel-banner-2560x1440.png (2560x1440 RGB PNG, < 6MB, all focal elements inside 1546x423 safe zone)
3. youtube-video-watermark-150x150.png (150x150 transparent RGBA PNG)
"""
import os
from PIL import Image, ImageDraw, ImageFont, ImageFilter

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
LOGO_PATH = os.path.join(ROOT, "public", "img", "logo-crescent.png")
HORIZON_PATH = os.path.join(ROOT, "public", "img", "surreal-dawn-horizon.jpg")
OUT_DIR = os.path.join(ROOT, "youtube-branding-assets")
FONT_DIR = "/Users/meir.horwitz/.gemini/antigravity/brain/85ce63b5-486c-44d9-a1f7-c2a544c86030/scratch/yt-fonts"


def make_soft_dawn_bg(w, h):
    img = Image.new("RGB", (w, h), (246, 248, 252))
    draw = ImageDraw.Draw(img)
    for y in range(h):
        t = y / max(h - 1, 1)
        r = int(241 + 13 * (1 - t))
        g = int(245 + 9 * (1 - t))
        b = int(251 + 4 * (1 - t))
        draw.line([(0, y), (w, y)], fill=(r, g, b))
    aura = Image.new("RGBA", (w, h), (0, 0, 0, 0))
    ad = ImageDraw.Draw(aura)
    cx, cy = int(w * 0.66), int(h * 0.34)
    rad = int(min(w, h) * 0.52)
    ad.ellipse([cx - rad, cy - rad, cx + rad, cy + rad], fill=(138, 160, 246, 30))
    cx2, cy2 = int(w * 0.34), int(h * 0.66)
    ad.ellipse([cx2 - rad, cy2 - rad, cx2 + rad, cy2 + rad], fill=(242, 174, 152, 24))
    aura = aura.filter(ImageFilter.GaussianBlur(radius=max(18, min(w, h) // 10)))
    return Image.alpha_composite(img.convert("RGBA"), aura)


def load_font(path_list, size, weight=None):
    for p in path_list:
        if os.path.exists(p):
            try:
                f = ImageFont.truetype(p, size)
                if weight is not None and hasattr(f, "set_variation_by_axes"):
                    try:
                        f.set_variation_by_axes([weight])
                    except Exception:
                        pass
                return f
            except Exception:
                pass
    return ImageFont.load_default()


def generate_profile_avatar(logo_rgba):
    sz = 800
    bg = make_soft_dawn_bg(sz, sz)
    em_sz = 540  # 67.5% — generous margin inside YouTube circular avatar crop
    em = logo_rgba.resize((em_sz, em_sz), Image.Resampling.LANCZOS)
    bg.paste(em, ((sz - em_sz) // 2, (sz - em_sz) // 2), em)
    out_path = os.path.join(OUT_DIR, "youtube-profile-avatar-800x800.png")
    bg.convert("RGB").save(out_path, "PNG", optimize=True)
    return out_path


def generate_video_watermark(logo_rgba):
    sz = 150
    wm = Image.new("RGBA", (sz, sz), (0, 0, 0, 0))
    em_sz = 132
    em = logo_rgba.resize((em_sz, em_sz), Image.Resampling.LANCZOS)
    wm.paste(em, ((sz - em_sz) // 2, (sz - em_sz) // 2), em)
    out_path = os.path.join(OUT_DIR, "youtube-video-watermark-150x150.png")
    wm.save(out_path, "PNG", optimize=True)
    return out_path


def generate_channel_banner(logo_rgba):
    W, H = 2560, 1440
    # Safe zone across ALL devices (Mobile, Tablet, Desktop):
    # x: 507 .. 2053 (width 1546), y: 508 .. 931 (height 423), center y = 720
    canvas = make_soft_dawn_bg(W, H)

    if os.path.exists(HORIZON_PATH):
        hz = Image.open(HORIZON_PATH).convert("RGBA")
        # 1. Pure sky-and-ocean horizon wash (sampled from the clean left sky/sea columns x: 0..240,
        # so there is ZERO ghost/duplicate blurred doorway above or below on Smart TVs!)
        bg_w, bg_h = 1660, 860
        pure_sky_sea = hz.crop((0, 0, 240, hz.height)).resize((bg_w, bg_h), Image.Resampling.LANCZOS)
        hz_bg = pure_sky_sea.filter(ImageFilter.GaussianBlur(radius=24))
        bg_mask = Image.new("L", (bg_w, bg_h), 0)
        bpx = bg_mask.load()
        for y in range(bg_h):
            ay = 1.0
            if y < 220:
                ay = (y / 220) ** 1.4
            elif y > bg_h - 220:
                ay = ((bg_h - y) / 220) ** 1.4
            for x in range(bg_w):
                ax = 1.0
                if x < 460:
                    ax = (x / 460) ** 1.5
                elif x > bg_w - 160:
                    ax = ((bg_w - x) / 160) ** 1.3
                bpx[x, y] = int(155 * ax * ay)
        hz_bg.putalpha(bg_mask)
        canvas.paste(hz_bg, (900, (H - bg_h) // 2), hz_bg)

        # 2. Crisp focal stone doorway + glass orb scaled to fit 100% INSIDE the 423px vertical safe strip (y: 508..931)!
        # In 1344x756 source, doorway spans roughly y: 120..660 (71% of height).
        # At art_h = 510 (art_w = 907), 71% = 362px tall -> fits inside 423px safe strip with 30px top & bottom sky/water margin!
        art_w = 920
        art_h = int(hz.height * (art_w / hz.width))  # 517px tall
        hz_rs = hz.resize((art_w, art_h), Image.Resampling.LANCZOS)

        # Center doorway horizontally at x=1735 (well inside x<=2053 mobile safe edge) and vertically at y=720
        art_left = 1275
        art_top = (H - art_h) // 2  # 461..978, with doorway itself strictly inside 532..908!

        mask = Image.new("L", (art_w, art_h), 0)
        px = mask.load()
        fade_left = 230
        fade_right = 150
        fade_top = 68
        fade_bot = 68
        for y in range(art_h):
            ay = 1.0
            if y < fade_top:
                ay = (y / fade_top) ** 1.3
            elif y > art_h - fade_bot:
                ay = ((art_h - y) / fade_bot) ** 1.3
            for x in range(art_w):
                ax = 1.0
                if x < fade_left:
                    ax = (x / fade_left) ** 1.45
                elif x > art_w - fade_right:
                    ax = ((art_w - x) / fade_right) ** 1.35
                px[x, y] = int(255 * ax * ay)

        hz_rs.putalpha(mask)
        canvas.paste(hz_rs, (art_left, art_top), hz_rs)

    draw = ImageDraw.Draw(canvas)

    jakarta_var = os.path.join(FONT_DIR, "PlusJakartaSans-Variable.ttf")
    inst_reg = os.path.join(FONT_DIR, "InstrumentSerif-Regular.ttf")
    inst_ital = os.path.join(FONT_DIR, "InstrumentSerif-Italic.ttf")

    f_brand = load_font([jakarta_var, "/System/Library/Fonts/Supplemental/Arial Bold.ttf"], 36, weight=700)
    f_kicker = load_font([jakarta_var, "/System/Library/Fonts/Supplemental/Arial Bold.ttf"], 15, weight=700)
    f_head = load_font([inst_reg, "/System/Library/Fonts/Supplemental/Georgia.ttf"], 64)
    f_head_it = load_font([inst_ital, inst_reg], 64)
    f_sub = load_font([jakarta_var, "/System/Library/Fonts/Supplemental/Arial.ttf"], 21, weight=500)
    f_pill = load_font([jakarta_var, "/System/Library/Fonts/Supplemental/Arial Bold.ttf"], 16, weight=700)

    # All left typography positioned strictly inside x: 558..1380, y: 542..896
    # (Safe zone is x: 507..2053, y: 508..931 -> >= 34px safety cushion on every side!)
    x0 = 560

    # 1. Brand lockup (y: 544..592)
    em_sm = logo_rgba.resize((46, 46), Image.Resampling.LANCZOS)
    canvas.paste(em_sm, (x0, 544), em_sm)
    draw.text((x0 + 58, 547), "DreamCoach", font=f_brand, fill=(17, 20, 32))

    # 2. Kicker (y: 610)
    draw.text(
        (x0 + 2, 610),
        "MORNING DREAM JOURNAL  ·  JUNG, FREUD & GESTALT",
        font=f_kicker,
        fill=(46, 70, 110),
    )

    # 3. Editorial Headline (y: 636..770)
    draw.text((x0, 636), "Decipher the Quiet", font=f_head, fill=(17, 20, 32))
    draw.text((x0, 702), "Wisdom of Your Night.", font=f_head_it, fill=(46, 70, 110))

    # 4. Crisp Subcopy (y: 786)
    draw.text(
        (x0 + 2, 786),
        "Voice dream recall, depth psychology & 3D surreal dream art.",
        font=f_sub,
        fill=(70, 80, 102),
    )

    # 5. Dark Pill CTA (y: 836..884 -> bottom 884 is 47px inside 931 safe boundary!)
    pill_text = "dream-analytics.com   ·   Available on Google Play"
    pw = int(draw.textlength(pill_text, font=f_pill)) + 58
    pill_box = [x0, 836, x0 + pw, 882]
    draw.rounded_rectangle(pill_box, radius=23, fill=(17, 20, 32))

    # Small colorful Google Play triangle icon inside pill on left or subtle dot? Let's put crisp white text + blue-gold accent dot
    draw.ellipse([x0 + 20, 854, x0 + 30, 864], fill=(157, 192, 223))
    draw.text((x0 + 40, 848), pill_text, font=f_pill, fill=(255, 255, 255))

    out_path = os.path.join(OUT_DIR, "youtube-channel-banner-2560x1440.png")
    # Save optimized RGB PNG (or high-quality JPEG if > 5.8MB, check size)
    rgb = canvas.convert("RGB")
    rgb.save(out_path, "PNG", optimize=True)
    if os.path.getsize(out_path) > 5_800_000:
        jpg_path = os.path.join(OUT_DIR, "youtube-channel-banner-2560x1440.jpg")
        rgb.save(jpg_path, "JPEG", quality=95, subsampling=0)
        return jpg_path
    return out_path


if __name__ == "__main__":
    os.makedirs(OUT_DIR, exist_ok=True)
    logo = Image.open(LOGO_PATH).convert("RGBA")
    p1 = generate_profile_avatar(logo)
    p2 = generate_channel_banner(logo)
    p3 = generate_video_watermark(logo)
    for p in (p1, p2, p3):
        im = Image.open(p)
        print(f"{os.path.basename(p)}: {im.size} {im.mode} ({os.path.getsize(p)/1024:.1f} KB)")
