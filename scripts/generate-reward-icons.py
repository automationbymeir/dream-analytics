#!/usr/bin/env python3
"""
Generates 6 bespoke 3D translucent silk-glass icons (public/img/rewards/<slug>.webp)
matching the exact material, palette, and sculptural ribbon aesthetic of public/img/logo-crescent.png
and the 72 Symbol Atlas icons. Never logs or prints API keys.
"""
import os
import sys
from concurrent.futures import ThreadPoolExecutor, as_completed

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import importlib.util

spec = importlib.util.spec_from_file_location(
    "gen_sym",
    os.path.join(os.path.dirname(os.path.abspath(__file__)), "generate-symbol-icons.py"),
)
gen_sym = importlib.util.module_from_spec(spec)
spec.loader.exec_module(gen_sym)

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
REWARDS_DIR = os.path.join(ROOT, "public", "img", "rewards")
gen_sym.OUT_DIR = REWARDS_DIR

REWARD_MOTIFS = {
    "lucid-spark": (
        "a radiant sculptural four-pointed diamond star-prism with two tiny delicate companion star-petals floating beside it, "
        "formed from overlapping translucent blown silk-glass ribbons"
    ),
    "streak-flame": (
        "a graceful sculptural rising dream-flame with three smooth layered upward-curving ribbon tongues cradling a tiny luminous pearl inside, "
        "formed from translucent blown silk-glass"
    ),
    "streak-freeze": (
        "a sleek minimalist heraldic crest shield enclosing a serene crystalline frost-star and crescent curve inside, "
        "sculpted from layered translucent blown silk-glass"
    ),
    "bonus-reading": (
        "an open minimalist dream journal book with two gracefully curving pages and a luminous faceted crystal prism hovering above the center, "
        "sculpted from translucent blown silk-glass"
    ),
    "gestalt-dialogue": (
        "two overlapping rounded speech-bubble ribbons conversing face-to-face in harmonious symmetry, "
        "sculpted from smooth layered translucent blown silk-glass"
    ),
    "morning-alarm": (
        "a serene minimalist bedside chime bell crowned by a tiny crescent ring with two gentle morning sound-wave arcs beside it, "
        "sculpted from translucent blown silk-glass"
    ),
}


def main():
    os.makedirs(REWARDS_DIR, exist_ok=True)
    api_key = gen_sym.load_api_key()
    ref_b64 = gen_sym.prepare_reference_b64()

    print(f"Generating {len(REWARD_MOTIFS)} silk-glass reward icons into {REWARDS_DIR}...")
    failures = []
    with ThreadPoolExecutor(max_workers=6) as pool:
        futs = {
            pool.submit(gen_sym.generate_one, slug, motif, api_key, ref_b64, True): slug
            for slug, motif in REWARD_MOTIFS.items()
        }
        for fut in as_completed(futs):
            slug, status = fut.result()
            print(f"  [{slug}] -> {status}")
            if not status.startswith("ok"):
                failures.append((slug, status))

    if failures:
        sys.exit(1)
    print("All 6 reward icons generated cleanly!")


if __name__ == "__main__":
    main()
