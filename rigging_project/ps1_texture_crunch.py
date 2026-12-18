"""
Convert raw 1994 photographic portraits and cloth/hair photos into crunchy,
PS1/PS2-era 128x128 (and 64x64 limb) textures with 15-bit RGB555 Bayer dithering
and warm skin edge-bleeding so 3D head UVs show zero white background seams.
"""
from pathlib import Path
import shutil
import numpy as np
from PIL import Image

BRAIN_DIR = Path("/Users/a1/.gemini/antigravity/brain/5bed7b03-a8a4-4672-b342-395d18c76354")
RAW_TEX_DIR = Path("/Users/a1/Desktop/horror-game/assets/raw/npcs/textures")
OUT_TEX_DIR = Path("/Users/a1/Desktop/horror-game/public/assets/textures/npcs")

SOURCES = {
    "raw_face_oliver": "raw_face_oliver_1797533464967.jpg",
    "raw_face_thomas": "raw_face_thomas_1797533479860.jpg",
    "raw_face_caleb": "raw_face_caleb_1797533491997.jpg",
    "raw_face_maya": "raw_face_maya_1797533502754.jpg",
    "raw_face_evelyn": "raw_face_evelyn_1797533463026.jpg",
    "raw_face_hannah": "raw_face_hannah_1797533481048.jpg",
    "raw_face_vance": "raw_face_vance_1797533493631.jpg",
    "raw_hair_strands": "raw_hair_strands_1797533463203.jpg",
    "raw_blazer_front": "raw_blazer_front_1797533501735.jpg",
    "raw_cloth_weave": "raw_cloth_weave_1797533483477.jpg",
}

BAYER_4X4 = np.array(
    [
        [0, 8, 2, 10],
        [12, 4, 14, 6],
        [3, 11, 1, 9],
        [15, 7, 13, 5],
    ],
    dtype=np.float32,
) / 16.0 - 0.5


def ps1_quantize_rgb555(arr: np.ndarray) -> np.ndarray:
    """Apply subtle 1994 cool-desaturated grading + 4x4 Bayer RGB555 crunch."""
    f = arr.astype(np.float32) / 255.0
    # Slight 1994 institutional cool-desaturation without losing skin warmth
    luma = (0.299 * f[:, :, 0] + 0.587 * f[:, :, 1] + 0.114 * f[:, :, 2])[:, :, None]
    f = f * 0.88 + luma * 0.12
    f[:, :, 2] *= 1.03  # subtle cool shadow bias
    f = np.clip((f - 0.5) * 1.07 + 0.5, 0.0, 1.0)

    h, w, _ = f.shape
    bayer = np.tile(BAYER_4X4, ((h + 3) // 4, (w + 3) // 4))[:h, :w, None]
    # 5-bit per channel = 31 steps
    q = np.clip(np.round(f * 31.0 + bayer * 0.85), 0.0, 31.0) / 31.0
    return np.clip(np.round(q * 255.0), 0, 255).astype(np.uint8)


def crunch_face(src_png: Path, out_png: Path, size: int = 128) -> np.ndarray:
    img = Image.open(src_png).convert("RGB")
    w, h = img.size
    # Tightly crop inside cheeks (16%..84%) and forehead-to-chin (5%..94%) so wall background is excluded
    crop = img.crop((int(w * 0.16), int(h * 0.05), int(w * 0.84), int(h * 0.94)))
    small = crop.resize((size, size), Image.Resampling.BILINEAR)
    arr = np.array(small, dtype=np.float32)

    # Edge-clamp any residual bright neutral background pixel in outer 20% using the nearest inner row pixel
    yy, xx = np.mgrid[0:size, 0:size]
    nx = (xx - size * 0.5) / (size * 0.48)
    ny = (yy - size * 0.46) / (size * 0.54)
    r = np.sqrt(nx * nx + ny * ny)
    luma = arr.mean(axis=2)
    chroma = arr.max(axis=2) - arr.min(axis=2)
    bg_mask = (r > 0.78) & (luma > 165) & (chroma < 26)
    center_x = size // 2
    for row in range(size):
        # Scan left from center to edge, clamping last valid non-bg pixel
        last = arr[row, center_x].copy()
        for col in range(center_x, -1, -1):
            if bg_mask[row, col]:
                arr[row, col] = last
            else:
                last = arr[row, col]
        last = arr[row, center_x].copy()
        for col in range(center_x, size):
            if bg_mask[row, col]:
                arr[row, col] = last
            else:
                last = arr[row, col]

    quantized = ps1_quantize_rgb555(arr)
    Image.fromarray(quantized, mode="RGB").save(out_png)
    return quantized


def crunch_surface(src_png: Path, out_png: Path, size: int = 128, crop_box=None) -> np.ndarray:
    img = Image.open(src_png).convert("RGB")
    if crop_box is not None:
        w, h = img.size
        img = img.crop((int(w * crop_box[0]), int(h * crop_box[1]), int(w * crop_box[2]), int(h * crop_box[3])))
    small = img.resize((size, size), Image.Resampling.BILINEAR)
    quantized = ps1_quantize_rgb555(np.array(small, dtype=np.float32))
    Image.fromarray(quantized, mode="RGB").save(out_png)
    return quantized


def make_limb_skin(face_arr: np.ndarray, out_png: Path, size: int = 32) -> None:
    # Clean, smooth neutral-warm skin texture tinted per character at runtime (no noisy arm blotches)
    base = np.full((size, size, 3), [224.0, 200.0, 186.0], dtype=np.float32)
    yy, xx = np.mgrid[0:size, 0:size]
    subtle = np.sin(yy * 0.35) * 2.5 + np.cos(xx * 0.45) * 1.5
    arr = np.clip(base + subtle[:, :, None], 0, 255)
    quantized = ps1_quantize_rgb555(arr)
    Image.fromarray(quantized, mode="RGB").save(out_png)


def main() -> None:
    RAW_TEX_DIR.mkdir(parents=True, exist_ok=True)
    OUT_TEX_DIR.mkdir(parents=True, exist_ok=True)

    # Convert artifact JPGs to raw PNG archive
    for stem, src_name in SOURCES.items():
        src = BRAIN_DIR / src_name
        if not src.exists():
            raise FileNotFoundError(f"Missing generated texture: {src}")
        Image.open(src).convert("RGB").save(RAW_TEX_DIR / f"{stem}.png")

    # Crunch 7 face portraits to 128x128 RGB555 PS1/PS2 textures
    oliver_arr = None
    for name in ("oliver", "thomas", "caleb", "maya", "evelyn", "hannah", "vance"):
        arr = crunch_face(RAW_TEX_DIR / f"raw_face_{name}.png", OUT_TEX_DIR / f"face_{name}.png", 128)
        if name == "oliver":
            oliver_arr = arr

    # Crunch hair, blazer torso front, cloth weave, and limb skin
    crunch_surface(RAW_TEX_DIR / "raw_hair_strands.png", OUT_TEX_DIR / "hair_strands.png", 128)
    crunch_surface(RAW_TEX_DIR / "raw_blazer_front.png", OUT_TEX_DIR / "blazer_front.png", 128)
    crunch_surface(RAW_TEX_DIR / "raw_cloth_weave.png", OUT_TEX_DIR / "cloth_weave.png", 128)
    make_limb_skin(oliver_arr, OUT_TEX_DIR / "skin_limbs.png", 64)
    print(f"Crunched PS1 textures written to {OUT_TEX_DIR}")


if __name__ == "__main__":
    main()
