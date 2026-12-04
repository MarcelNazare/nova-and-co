// Makes large product photos lighter in the published site, so pages load
// quickly on mobile data. Your original uploads are never changed.
import { readdir, readFile, writeFile } from 'node:fs/promises';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import sharp from 'sharp';

export default function shrinkPhotos() {
  return {
    name: 'shrink-photos',
    hooks: {
      'astro:build:done': async ({ dir, logger }) => {
        const root = join(fileURLToPath(dir), 'images', 'products');
        const files = await readdir(root, { recursive: true }).catch(() => []);
        let count = 0;
        for (const file of files.filter((f) => /\.(jpe?g|png|webp)$/i.test(f))) {
          try {
            const path = join(root, file);
            const original = await readFile(path);
            const image = sharp(original).rotate().resize({ width: 1400, height: 1400, fit: 'inside', withoutEnlargement: true });
            if (/png$/i.test(file)) image.png({ compressionLevel: 9 });
            else if (/webp$/i.test(file)) image.webp({ quality: 80 });
            else image.jpeg({ quality: 80, mozjpeg: true });
            const smaller = await image.toBuffer();
            if (smaller.length < original.length) { await writeFile(path, smaller); count++; }
          } catch (error) {
            logger.warn(`Could not shrink ${file}: ${error.message}`);
          }
        }
        logger.info(`Shrunk ${count} product photo(s).`);
      },
    },
  };
}
