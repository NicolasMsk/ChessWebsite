const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');

const root = path.resolve(__dirname, '..');
const read = file => fs.readFileSync(path.join(root, file), 'utf8');

test('aucune page en noindex dans les sitemaps', () => {
  for (const sitemap of ['sitemap.xml', 'blog/sitemap.xml']) {
    for (const [, url] of read(sitemap).matchAll(/<loc>https:\/\/www\.cours-echecs-paris\.fr\/([^<]*)<\/loc>/g)) {
      if (url.endsWith('.xml')) continue;
      const file = url === '' || url.endsWith('/') ? url + 'index.html' : url;
      assert.ok(fs.existsSync(path.join(root, file)), sitemap + ' : fichier absent pour ' + url);
      assert.doesNotMatch(read(file), /<meta[^>]+name="robots"[^>]+noindex/i, sitemap + ' contient une page noindex : ' + url);
    }
  }
});

test("l'index du blog n'expose aucun faux lien ${…} aux robots", () => {
  const html = read('blog/index.html');
  assert.doesNotMatch(html, /(?:href|src)="\$\{/, 'attribut href/src construit par un gabarit JavaScript');
});
