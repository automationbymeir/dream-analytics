#!/usr/bin/env python3
"""
Generates all Lucid Dawn Android native launcher icons, splash screens,
and Google Play Store graphics (512x512 High-Res Icon + 1024x500 Feature Graphic).
"""
import glob
import os
from PIL import Image, ImageDraw, ImageFont, ImageFilter

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
LOGO_PATH = os.path.join(ROOT, "public", "img", "logo-crescent.png")
HORIZON_PATH = os.path.join(ROOT, "public", "img", "surreal-dawn-horizon.jpg")
RES_DIR = os.path.join(ROOT, "android", "app", "src", "main", "res")
STORE_DIR = os.path.join(ROOT, "play-store-assets")

MIPMAP_SIZES = {
    "mipmap-ldpi": (36, 81),
    "mipmap-mdpi": (48, 108),
    "mipmap-hdpi": (72, 162),
    "mipmap-xhdpi": (96, 216),
    "mipmap-xxhdpi": (144, 324),
    "mipmap-xxxhdpi": (192, 432),
}


def make_soft_dawn_bg(w, h):
    img = Image.new("RGB", (w, h), (247, 249, 253))
    draw = ImageDraw.Draw(img)
    for y in range(h):
        t = y / max(h - 1, 1)
        r = int(244 + 11 * (1 - t))
        g = int(247 + 8 * (1 - t))
        b = int(252 + 3 * (1 - t))
        draw.line([(0, y), (w, y)], fill=(r, g, b))
    # Subtle soft dawn aura glow
    aura = Image.new("RGBA", (w, h), (0, 0, 0, 0))
    ad = ImageDraw.Draw(aura)
    cx, cy = int(w * 0.65), int(h * 0.32)
    rad = int(min(w, h) * 0.48)
    ad.ellipse([cx - rad, cy - rad, cx + rad, cy + rad], fill=(138, 160, 246, 28))
    cx2, cy2 = int(w * 0.35), int(h * 0.68)
    ad.ellipse([cx2 - rad, cy2 - rad, cx2 + rad, cy2 + rad], fill=(242, 174, 152, 24))
    aura = aura.filter(ImageFilter.GaussianBlur(radius=max(12, min(w, h) // 10)))
    out = img.convert("RGBA")
    out = Image.alpha_composite(out, aura)
    return out


def generate_android_res(logo_rgba):
    # 1. Mipmap icons (legacy square, round, adaptive foreground, adaptive background)
    for folder, (legacy_sz, fg_sz) in MIPMAP_SIZES.items():
        dpath = os.path.join(RES_DIR, folder)
        os.makedirs(dpath, exist_ok=True)

        # Adaptive background (opaque)
        bg = make_soft_dawn_bg(fg_sz, fg_sz).convert("RGB")
        bg_path = os.path.join(dpath, "ic_launcher_background.png")
        bg.save(bg_path, "PNG")

        # Adaptive foreground (transparent, safe-zone centered 54% of 108dp)
        fg = Image.new("RGBA", (fg_sz, fg_sz), (0, 0, 0, 0))
        emblem_sz = int(round(fg_sz * 0.54))
        em = logo_rgba.resize((emblem_sz, emblem_sz), Image.Resampling.LANCZOS)
        fg.paste(em, ((fg_sz - emblem_sz) // 2, (fg_sz - emblem_sz) // 2), em)
        fg.save(os.path.join(dpath, "ic_launcher_foreground.png"), "PNG")

        # Legacy ic_launcher (rounded rect on transparent)
        sq_bg = make_soft_dawn_bg(legacy_sz, legacy_sz)
        em_leg = logo_rgba.resize((int(legacy_sz * 0.68), int(legacy_sz * 0.68)), Image.Resampling.LANCZOS)
        sq_bg.paste(em_leg, ((legacy_sz - em_leg.width) // 2, (legacy_sz - em_leg.height) // 2), em_leg)
        mask_rr = Image.new("L", (legacy_sz, legacy_sz), 0)
        ImageDraw.Draw(mask_rr).rounded_rectangle([0, 0, legacy_sz - 1, legacy_sz - 1], radius=int(legacy_sz * 0.22), fill=255)
        ic_sq = Image.new("RGBA", (legacy_sz, legacy_sz), (0, 0, 0, 0))
        ic_sq.paste(sq_bg, (0, 0), mask_rr)
        ic_sq.save(os.path.join(dpath, "ic_launcher.png"), "PNG")

        # Legacy ic_launcher_round (circle)
        mask_c = Image.new("L", (legacy_sz, legacy_sz), 0)
        ImageDraw.Draw(mask_c).ellipse([0, 0, legacy_sz - 1, legacy_sz - 1], fill=255)
        ic_rd = Image.new("RGBA", (legacy_sz, legacy_sz), (0, 0, 0, 0))
        ic_rd.paste(sq_bg, (0, 0), mask_c)
        ic_rd.save(os.path.join(dpath, "ic_launcher_round.png"), "PNG")

    # 2. Replace all splash.png files across drawable* folders preserving exact dimensions
    splash_files = glob.glob(os.path.join(RES_DIR, "drawable*", "splash.png"))
    for sp in splash_files:
        try:
            with Image.open(sp) as old_sp:
                sw, sh = old_sp.size
        except Exception:
            sw, sh = 1080, 1920
        sp_im = make_soft_dawn_bg(sw, sh)
        logo_sz = max(72, int(min(sw, sh) * 0.20))
        em = logo_rgba.resize((logo_sz, logo_sz), Image.Resampling.LANCZOS)
        sp_im.paste(em, ((sw - logo_sz) // 2, (sh - logo_sz) // 2), em)
        sp_im.convert("RGB").save(sp, "PNG", optimize=True)
    print(f"Updated mipmap icons and {len(splash_files)} splash.png resources.")


def load_font(candidates, size):
    for p in candidates:
        if os.path.exists(p):
            try:
                return ImageFont.truetype(p, size)
            except Exception:
                pass
    return ImageFont.load_default()


def generate_play_store_assets(logo_rgba):
    os.makedirs(STORE_DIR, exist_ok=True)

    # 1. Google Play 512x512 High-Res Icon (Full bleed opaque RGB/RGBA 32-bit PNG, < 1MB)
    icon512 = make_soft_dawn_bg(512, 512)
    em = logo_rgba.resize((364, 364), Image.Resampling.LANCZOS)
    icon512.paste(em, ((512 - 364) // 2, (512 - 364) // 2), em)
    icon_out = os.path.join(STORE_DIR, "play-store-icon-512x512.png")
    icon512.convert("RGBA").save(icon_out, "PNG")

    # 2. Google Play 1024x500 Feature Graphic (PNG/JPEG, 24-bit RGB no alpha)
    W, H = 1024, 500
    feat = make_soft_dawn_bg(W, H)

    # Right half: Surreal Dawn Horizon doorway blended gracefully into Morning Alabaster on the left
    if os.path.exists(HORIZON_PATH):
        hz = Image.open(HORIZON_PATH).convert("RGBA")
        # Crop/scale to 600x500
        target_w = 590
        ratio = max(target_w / hz.width, H / hz.height)
        hz_rs = hz.resize((int(hz.width * ratio), int(hz.height * ratio)), Image.Resampling.LANCZOS)
        left_crop = (hz_rs.width - target_w) // 2
        top_crop = (hz_rs.height - H) // 2
        hz_crop = hz_rs.crop((left_crop, top_crop, left_crop + target_w, top_crop + H))

        # Horizontal alpha fade mask so left edge melts seamlessly into alabaster canvas
        fade = Image.new("L", (target_w, H), 255)
        fd = ImageDraw.Draw(fade)
        fade_width = 230
        for x in range(fade_width):
            alpha_val = int(255 * ((x / fade_width) ** 1.4))
            fd.line([(x, 0), (x, H)], fill=alpha_val)
        hz_crop.putalpha(fade)
        feat.paste(hz_crop, (W - target_w, 0), hz_crop)

    draw = ImageDraw.Draw(feat)
    bold_fonts = [
        "/System/Library/Fonts/Supplemental/Arial Bold.ttf",
        "/System/Library/Fonts/HelveticaNeue.ttc",
        "/Library/Fonts/Arial Bold.ttf",
    ]
    serif_fonts = [
        "/System/Library/Fonts/Supplemental/Georgia.ttf",
        "/System/Library/Fonts/Times.ttc",
    ]
    reg_fonts = [
        "/System/Library/Fonts/Supplemental/Arial.ttf",
        "/System/Library/Fonts/Helvetica.ttc",
    ]

    f_brand = load_font(bold_fonts, 32)
    f_kicker = load_font(bold_fonts, 14)
    f_head = load_font(serif_fonts, 46)
    f_sub = load_font(reg_fonts, 19)
    f_pill = load_font(bold_fonts, 14)

    # Brand lockup top-left
    em_sm = logo_rgba.resize((46, 46), Image.Resampling.LANCZOS)
    feat.paste(em_sm, (64, 68), em_sm)
    draw.text((122, 74), "DreamCoach", font=f_brand, fill=(17, 20, 32))

    # Kicker
    draw.text((66, 152), "MORNING DREAM JOURNAL & DEPTH PSYCHOLOGY", font=f_kicker, fill=(46, 70, 110))

    # Editorial Headline
    draw.text((64, 184), "Decipher the Quiet", font=f_head, fill=(17, 20, 32))
    draw.text((64, 238), "Wisdom of Your Night.", font=f_head, fill=(46, 70, 110))

    # Subcopy
    draw.text((66, 312), "Jungian, Freudian & Gestalt reflections,", font=f_sub, fill=(70, 80, 102))
    draw.text((66, 338), "surreal dream art, and 72 symbol guides.", font=f_sub, fill=(70, 80, 102))

    # Bottom clinical badge pill
    draw.rounded_rectangle([64, 392, 356, 434], radius=21, fill=(17, 20, 32))
    draw.text((88, 405), "ENGLISH & HEBREW  ·  ENCRYPTED", font=f_pill, fill=(255, 255, 255))

    feat_out = os.path.join(STORE_DIR, "play-store-feature-1024x500.png")
    feat.convert("RGB").save(feat_out, "PNG")
    print(f"Generated {icon_out} and {feat_out}.")


if __name__ == "__main__":
    logo = Image.open(LOGO_PATH).convert("RGBA")
    generate_android_res(logo)
    generate_play_store_assets(logo)
