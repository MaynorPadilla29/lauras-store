import sharp from "sharp";
import { copyFileSync, mkdirSync, statSync, writeFileSync } from "node:fs";
import { join } from "node:path";

const carpeta = "src/assets";
const respaldo = "../../respaldo-logos";

const logos = [
  { archivo: "logo-isotipo.png", ancho: 256 },
  { archivo: "logo-principal.png", ancho: 800 },
];

mkdirSync(respaldo, { recursive: true });

for (const { archivo, ancho } of logos) {
  const ruta = join(carpeta, archivo);
  const antes = statSync(ruta).size;

  copyFileSync(ruta, join(respaldo, archivo));

  const salida = await sharp(ruta)
    .resize({ width: ancho, withoutEnlargement: true })
    .png({ palette: true, quality: 90, compressionLevel: 9, effort: 10 })
    .toBuffer();

  writeFileSync(ruta, salida);

  const kb = (n) => (n / 1024).toFixed(0);
  console.log(`${archivo}: ${kb(antes)} kB -> ${kb(salida.length)} kB`);
}