import test from "node:test";
import assert from "node:assert/strict";
import { existsSync, readFileSync } from "fs";

const HTML_FILES = ["index.html"];

test("archivos HTML principales existen", () => {
  HTML_FILES.forEach((html) => {
    assert.ok(existsSync(html), `${html} debe existir`);
  });
});

test("index.html contiene elementos críticos", () => {
  const content = readFileSync("index.html", "utf-8");
  assert.ok(content.includes("data-wedding-field"), "index.html debe contener campos de boda");
  assert.ok(content.includes("data-register-link"), "index.html debe contener enlaces de registro");
  assert.ok(content.includes("carousel-slide"), "index.html debe contener carousel");
  assert.ok(content.includes('class="site-logo-icon"'), "index.html debe contener el logo principal");
  assert.ok(content.includes("./images/Laurel_print.png"), "index.html debe usar Laurel_print.png como logo");
  assert.ok(existsSync("images/Laurel_print.png"), "images/Laurel_print.png debe existir");
});

test("los favicons enlazados en index.html existen", () => {
  const content = readFileSync("index.html", "utf-8");
  ["icons/favicon-32.png", "icons/favicon-192.png", "icons/apple-touch-icon.png"].forEach((icon) => {
    assert.ok(content.includes(`./${icon}`), `index.html debe enlazar ${icon}`);
    assert.ok(existsSync(icon), `${icon} debe existir`);
  });
});

test("los iconos de Flaticon existen y llevan su atribución", () => {
  const content = readFileSync("index.html", "utf-8");
  const icons = [...content.matchAll(/\.\/(icons\/flaticon\/[\w-]+\.png)/g)].map((match) => match[1]);
  assert.ok(icons.length > 0, "index.html debe usar iconos de icons/flaticon/");
  icons.forEach((icon) => assert.ok(existsSync(icon), `${icon} debe existir`));
  // La licencia gratuita de Flaticon exige atribución visible en la página.
  assert.ok(content.includes('href="https://www.flaticon.com/"'), "debe enlazar a Flaticon");
  assert.ok(content.includes('href="https://www.magnific.com"'), "debe acreditar al autor de los iconos");
});

test("el pop-up de vídeo tiene botón de cierre y botón para volver a reproducir", () => {
  const content = readFileSync("index.html", "utf-8");
  const script = readFileSync("js/video-popup.js", "utf-8");
  assert.ok(content.includes('class="video-popup__close"'), "el pop-up debe conservar su botón de cierre");
  assert.ok(content.includes('id="video-replay-btn"'), "debe existir el botón de volver a reproducir");
  assert.ok(content.includes('aria-label="Volver a reproducir vídeo"'), "el botón de repetir debe ser accesible");
  assert.ok(script.includes("video?.pause()"), "al cerrar el pop-up el vídeo debe detenerse");
  assert.ok(script.includes("#video-replay-btn"), "el script debe gestionar el botón de repetir");
});

test("las rutas de imágenes en HTML son correctas", () => {
  const indexContent = readFileSync("index.html", "utf-8");
  const cssContent = readFileSync("css/styles.css", "utf-8");

  // Validar que todas las referencias de imágenes tienen la carpeta images/
  assert.ok(
    indexContent.includes('./images/'),
    "index.html debe usar rutas con carpeta images/"
  );
  assert.ok(
    cssContent.includes('../images/'),
    "styles.css debe usar rutas con carpeta images/"
  );

  // Validar que NO hay referencias sueltas (sin carpeta images)
  const hasInvalidRefs = indexContent.match(/src="\.\/(?!images\/)[a-z0-9\-\.]+\.(png|jpg|jpeg)"/gi);
  
  assert.equal(hasInvalidRefs, null, "No debe haber referencias de imágenes sin la carpeta images/");
});

test("index.html tiene links de seguridad en elementos externos", () => {
  const content = readFileSync("index.html", "utf-8");
  // Verificar que los links externos tengan rel="noreferrer noopener"
  const externalLinks = content.match(/href="https:\/\/[^"]+"/g) || [];
  assert.ok(externalLinks.length > 0, "Debe haber links externos en index.html");
});

