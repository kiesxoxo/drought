// Run with npm run icons after editing the master SVG. Uses the same
// Chromium installation as the browser tests.
import { Buffer } from 'node:buffer';
import { readFile, writeFile } from 'node:fs/promises';
import { chromium } from '@playwright/test';

// The logo component is plain SVG with CSS fallbacks for standalone use.
const source = await readFile('src/components/Panel/Logo.svelte', 'utf8');
const dir = 'public/images/favicon';
await writeFile('public/images/drought.svg', source);

// ICO directory followed by one PNG per resolution.
function ico(images) {
  const header = Buffer.alloc(6 + images.length * 16);
  header.writeUInt16LE(1, 2);
  header.writeUInt16LE(images.length, 4);
  let offset = header.length;
  images.forEach((png, index) => {
    const entry = 6 + index * 16;
    header[entry] = png.readUInt32BE(16);
    header[entry + 1] = png.readUInt32BE(20);
    header.writeUInt16LE(1, entry + 4);
    header.writeUInt16LE(32, entry + 6);
    header.writeUInt32LE(png.length, entry + 8);
    header.writeUInt32LE(offset, entry + 12);
    offset += png.length;
  });
  return Buffer.concat([header, ...images]);
}

const browser = await chromium.launch();
try {
  const page = await browser.newPage();
  await page.setContent(
    '<style>body{margin:0}svg{display:block;width:100%}</style>' + source
  );

  const render = async (size, filename, square = false) => {
    await page.setViewportSize({ width: size, height: size });
    await page.evaluate(
      ({ size, square }) => {
        // iOS supplies its own corner mask. Keep the full background opaque.
        document.querySelector('rect').setAttribute('rx', square ? '0' : '14');
        // At tab size preserve the droplet silhouette instead of a subpixel gap.
        document.querySelector('#drought-wave').style.display =
          size === 16 ? 'none' : '';
      },
      { size, square }
    );
    return page.screenshot({
      omitBackground: !square,
      path: filename ? dir + '/' + filename : undefined,
    });
  };

  const small = await render(16, 'favicon-16x16.png');
  const medium = await render(32, 'favicon-32x32.png');
  await writeFile(dir + '/favicon.ico', ico([small, medium, await render(48)]));
  await render(150, 'mstile-150x150.png');
  await render(180, 'apple-touch-icon.png', true);
  await render(192, 'android-chrome-192x192.png');
  await render(512, 'android-chrome-512x512.png');

  const mark = await page
    .locator('path[fill-rule="evenodd"]')
    .getAttribute('d');
  await writeFile(
    dir + '/safari-pinned-tab.svg',
    `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64">
  <path fill-rule="evenodd" d="${mark}"/>
</svg>
`
  );
} finally {
  await browser.close();
}
