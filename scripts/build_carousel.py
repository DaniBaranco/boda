"""Genera las versiones web de las fotos del carrusel.

Las fotos originales (images/carrusel/*.jpg) son verticales (3:4) y pesan
varios MB. El carrusel muestra tarjetas cuadradas de hasta ~320 px, así que
aquí se recorta cada foto a cuadrado (se conserva todo el ancho y el 75 % del
alto) y se reduce a 720x720 px, suficiente para pantallas de alta densidad.

Uso:  python scripts/build_carousel.py
"""
from pathlib import Path

from PIL import Image, ImageOps

ROOT = Path(__file__).resolve().parent.parent
SRC = ROOT / "images" / "carrusel"
OUT = SRC / "web"
SIZE = (720, 720)

# Qué parte del alto sobrante se descarta por arriba (0 = se conserva la parte
# superior de la foto, 1 = la inferior), elegido a ojo para cada foto.
# Las fotos no listadas usan 0.5 (recorte centrado).
FOCUS_Y = {
    "1000113222": 0.20,
    "1000117430": 0.30,
    "1000117431": 0.20,
    "1000117432": 0.30,
    "1000117433": 0.10,
    "1000117434": 0.50,
    "1000117435": 0.30,
    "1000117436": 0.35,
    "1000117437": 0.40,
    "1000117438": 0.60,
    "1000117439": 0.60,
    "1000117440": 0.40,
    "1000117441": 0.90,
    "1000117442": 0.80,
    "1000117443": 0.90,
}


def main() -> None:
    OUT.mkdir(exist_ok=True)
    for index, path in enumerate(sorted(SRC.glob("*.jpg")), start=1):
        image = ImageOps.exif_transpose(Image.open(path)).convert("RGB")
        focus = (0.5, FOCUS_Y.get(path.stem, 0.5))
        slide = ImageOps.fit(image, SIZE, Image.LANCZOS, centering=focus)
        target = OUT / f"carrusel-{index:02d}.jpg"
        slide.save(target, quality=78, optimize=True, progressive=True)
        print(f"{path.name} -> {target.name} ({target.stat().st_size // 1024} KB)")


if __name__ == "__main__":
    main()
