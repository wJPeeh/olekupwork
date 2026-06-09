/**
 * Generates the PWA PNG icons from an inline SVG (clock / shift mark) so we
 * don't need to commit binary art that's hard to review. Run with:
 *   npm run generate-icons
 *
 * Outputs into /public:
 *   - pwa-192x192.png            (any)
 *   - pwa-512x512.png            (any)
 *   - maskable-icon-512x512.png  (maskable, with safe-zone padding)
 *   - apple-touch-icon.png       (180x180, iOS home screen)
 */
import { fileURLToPath } from 'node:url';
import { dirname, resolve } from 'node:path';
import sharp from 'sharp';

const __dirname = dirname(fileURLToPath(import.meta.url));
const publicDir = resolve(__dirname, '..', 'public');

const BG = '#1a1a1a';
const GOLD = '#c9a84c';

// A centered clock. `inset` is the fraction of padding around the art
// (used to keep the maskable icon inside the platform safe zone).
const clockSvg = (size, { rounded = true, inset = 0.12 } = {}) => {
  const pad = size * inset;
  const cx = size / 2;
  const cy = size / 2;
  const r = (size - pad * 2) / 2;
  const stroke = Math.max(2, size * 0.05);
  const radius = rounded ? size * 0.22 : 0;

  return `
    <svg xmlns="http://www.w3.org/2000/svg" width="${size}" height="${size}" viewBox="0 0 ${size} ${size}">
      <rect width="${size}" height="${size}" rx="${radius}" fill="${BG}" />
      <circle cx="${cx}" cy="${cy}" r="${r}" fill="none" stroke="${GOLD}" stroke-width="${stroke}" />
      <path d="M ${cx} ${cy - r * 0.55} L ${cx} ${cy} L ${cx + r * 0.42} ${cy + r * 0.28}"
            fill="none" stroke="${GOLD}" stroke-width="${stroke}"
            stroke-linecap="round" stroke-linejoin="round" />
    </svg>`;
};

const render = async (name, size, opts) => {
  const out = resolve(publicDir, name);
  await sharp(Buffer.from(clockSvg(size, opts))).png().toFile(out);
  console.log(`  ✓ ${name} (${size}x${size})`);
};

const run = async () => {
  console.log('Generating PWA icons into /public …');
  await render('pwa-192x192.png', 192, { inset: 0.14 });
  await render('pwa-512x512.png', 512, { inset: 0.14 });
  // Maskable: full-bleed background + extra padding so the clock survives the crop.
  await render('maskable-icon-512x512.png', 512, { rounded: false, inset: 0.22 });
  await render('apple-touch-icon.png', 180, { rounded: false, inset: 0.12 });
  console.log('Done.');
};

run().catch((err) => {
  console.error(err);
  process.exit(1);
});
