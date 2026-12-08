"""Genera las versiones web de las fotos del carrusel.

Las fotos originales (images/carrusel/*.jpg) son verticales y pesan varios MB.
El carrusel muestra tarjetas apaisadas de hasta 280x160 px, así que aquí se
recorta cada foto a esa proporción (centrando en la pareja) y se reduce a
640x366 px, suficiente para pantallas de alta densidad.

Uso:  python scripts/build_carousel.py
"""
from pathlib import Path

from PIL import Image, ImageOps

ROOT = Path(__file__).resolve().parent.parent
SRC = ROOT / "images" / "carrusel"
OUT = SRC / "web"
SIZE = (640, 366)

# Centro vertical del recorte (0 = arriba, 1 = abajo) para cada foto, elegido
# a ojo para que no se corten las caras. Las fotos no listadas usan 0.5.
FOCUS_Y = {
    "1000113222": 0.42,
    "1000117430": 0.36,
    "1000117431": 0.38,
    "1000117432": 0.66,
    "1000117433": 0.56,
    "1000117434": 0.55,
    "1000117435": 0.45,
    "1000117436": 0.66,
    "1000117437": 0.42,
    "1000117438": 0.44,
    "1000117439": 0.58,
    "1000117440": 0.42,
    "1000117441": 0.68,
    "1000117442": 0.58,
    "1000117443": 0.60,
}


def main() -> None:
    OUT.mkdir(exist_ok=True)
    for index, path in enumerate(sorted(SRC.glob("*.jpg")), start=1):
        image = ImageOps.exif_transpose(Image.open(path)).convert("RGB")
        focus = (0.5, FOCUS_Y.get(path.stem, 0.5))
        slide = ImageOps.fit(image, SIZE, Image.LANCZOS, centering=focus)
        target = OUT / f"carrusel-{index:02d}.jpg"
        slide.save(target, quality=80, optimize=True, progressive=True)
        print(f"{path.name} -> {target.name} ({target.stat().st_size // 1024} KB)")


if __name__ == "__main__":
    main()
