"""Small Pillow helpers used to keep CMS photos in a consistent shape."""

import io
import os

from django.core.files.base import ContentFile
from PIL import Image, ImageOps

# Placed Achievers cards use a 337:235 landscape head-and-shoulders photo.
ACHIEVER_SIZE = (674, 470)


def fit_image_bytes(fileobj, size=ACHIEVER_SIZE, top_bias=0.2, quality=88):
    """Return WebP bytes of the image cropped to `size` (cover fit).

    Photos that are taller than the target ratio are cropped with a bias
    towards the top (default 20% from the top) so faces are not cut off.
    """
    img = Image.open(fileobj)
    img = ImageOps.exif_transpose(img)
    if img.mode not in ("RGB", "RGBA"):
        img = img.convert("RGB")
    if img.mode == "RGBA":
        bg = Image.new("RGB", img.size, (255, 255, 255))
        bg.paste(img, mask=img.split()[3])
        img = bg

    tw, th = size
    target_ratio = tw / th
    w, h = img.size
    if w / h > target_ratio:  # too wide: crop sides, centred
        new_w = int(round(h * target_ratio))
        left = (w - new_w) // 2
        box = (left, 0, left + new_w, h)
    else:  # too tall: crop top/bottom, biased to the top
        new_h = int(round(w / target_ratio))
        top = int((h - new_h) * top_bias)
        box = (0, top, w, top + new_h)
    img = img.crop(box)
    if img.size[0] > tw:
        img = img.resize((tw, th), Image.LANCZOS)

    out = io.BytesIO()
    img.save(out, "WEBP", quality=quality)
    return out.getvalue()


def fit_field_file(field_file, size=ACHIEVER_SIZE):
    """Replace a newly uploaded ImageFieldFile with the fitted WebP version."""
    field_file.open("rb")
    try:
        data = fit_image_bytes(field_file, size=size)
    finally:
        field_file.close()
    stem = os.path.splitext(os.path.basename(field_file.name))[0] or "photo"
    field_file.save(f"{stem}.webp", ContentFile(data), save=False)


# ---------------------------------------------------------------------------
# General optimisation for every other CMS image (resize + WebP)
# ---------------------------------------------------------------------------

MAX_DIMENSION = 1600
_OPTIMIZABLE_FORMATS = {"JPEG", "PNG", "WEBP"}


def optimize_image_bytes(raw, max_dim=MAX_DIMENSION, quality=85):
    """Return optimised WebP bytes, or None if the file should stay as is.

    GIF / animated / unsupported formats are left untouched, and so is any
    image that is already small and would not shrink when re-encoded.
    """
    try:
        img = Image.open(io.BytesIO(raw))
        fmt = (img.format or "").upper()
        if fmt not in _OPTIMIZABLE_FORMATS or getattr(img, "is_animated", False):
            return None
        img = ImageOps.exif_transpose(img)
        has_alpha = img.mode in ("RGBA", "LA") or (
            img.mode == "P" and "transparency" in img.info
        )
        img = img.convert("RGBA" if has_alpha else "RGB")

        resized = max(img.size) > max_dim
        if resized:
            img.thumbnail((max_dim, max_dim), Image.LANCZOS)

        out = io.BytesIO()
        img.save(out, "WEBP", quality=quality)
        data = out.getvalue()
        if not resized and len(data) >= len(raw):
            return None
        return data
    except Exception:
        return None


def optimize_field_file(field_file, max_dim=MAX_DIMENSION):
    """Replace a newly uploaded ImageFieldFile with an optimised WebP copy."""
    field_file.open("rb")
    try:
        raw = field_file.read()
    finally:
        field_file.close()
    data = optimize_image_bytes(raw, max_dim=max_dim)
    if data is None:
        return
    stem = os.path.splitext(os.path.basename(field_file.name))[0] or "image"
    field_file.save(f"{stem}.webp", ContentFile(data), save=False)
