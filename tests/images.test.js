import test from "node:test";
import assert from "node:assert/strict";
import { existsSync, readdirSync, readFileSync, statSync } from "fs";
import { join } from "path";

const IMAGES_DIR = "./images";
const CAROUSEL_DIR = "./images/carrusel/web";
const EXPECTED_IMAGES = [
  "Laurel_print.png",
  "finca_exterior.jpg",
  "finca.png",
  "church.png",
  "iglesia-torrelaguna.png",
  "location.png",
  "entrada_finca.jpeg",
  "mesas_finca.jpg",
  "wedding-venue.jpg",
];

test("carpeta images existe", () => {
  assert.ok(existsSync(IMAGES_DIR), "La carpeta images debe existir");
});

test("todas las imágenes esperadas existen", () => {
  const files = readdirSync(IMAGES_DIR);
  EXPECTED_IMAGES.forEach((img) => {
    assert.ok(
      files.includes(img),
      `La imagen ${img} debe existir en la carpeta images/`
    );
  });
});

test("el carrusel usa fotos web que existen y son ligeras", () => {
  const html = readFileSync("index.html", "utf-8");
  const slides = [...new Set([...html.matchAll(/\.\/images\/carrusel\/web\/([\w-]+\.jpg)/g)].map((m) => m[1]))];
  assert.ok(slides.length > 0, "el carrusel debe usar fotos de images/carrusel/web/");
  slides.forEach((slide) => {
    const filePath = join(CAROUSEL_DIR, slide);
    assert.ok(existsSync(filePath), `${slide} debe existir`);
    // Los originales pesan varios MB: al carrusel solo deben llegar las versiones reducidas.
    assert.ok(statSync(filePath).size < 200 * 1024, `${slide} debe pesar menos de 200 KB`);
  });
});

test("las imágenes .png son válidas (tamaño > 100 bytes)", () => {
  const pngImages = EXPECTED_IMAGES.filter((img) => img.endsWith(".png"));
  pngImages.forEach((img) => {
    const filePath = join(IMAGES_DIR, img);
    const stats = statSync(filePath);
    assert.ok(
      stats.size > 100,
      `${img} debe tener un tamaño válido (> 100 bytes), tiene ${stats.size} bytes`
    );
  });
});
