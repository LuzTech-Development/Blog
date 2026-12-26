import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import { preview } from 'astro';
import { chromium } from 'playwright';

const read = file =>
  readFile(new URL('../dist/' + file, import.meta.url), 'utf8');
const sitemap = await read('sitemap-0.xml');
assert.match(
  await read('robots.txt'),
  /Sitemap: https:\/\/blog\.luztech\.dev\.br\/sitemap-index\.xml/
);
assert.match(sitemap, /hreflang="pt-BR"/);
assert.match(sitemap, /hreflang="en-US"/);
assert.doesNotMatch(sitemap, /emscripten-simple|\/404\//);
assert.equal(JSON.parse(await read('site.webmanifest')).name, 'LuzTech Blog');

const server = await preview({ server: { host: '127.0.0.1', port: 4873 } });
const origin = 'http://127.0.0.1:' + server.port;
let browser;
try {
  browser = await chromium.launch();
  for (const width of [390, 1280]) {
    const mobile = width < 768;
    const page = await browser.newPage({
      locale: 'pt-BR',
      viewport: { width, height: 830 },
      hasTouch: mobile,
      ...(mobile
        ? {
            userAgent:
              'Mozilla/5.0 (iPhone; CPU iPhone OS 18_0 like Mac OS X) AppleWebKit/605.1.15 Mobile/15E148 Safari/604.1'
          }
        : {}),
      colorScheme: mobile ? 'dark' : 'light'
    });
    page.setDefaultTimeout(10000);
    const errors = [];
    page.on('pageerror', error => errors.push(error.message));
    await page.route(/^https:\/\//, route => route.abort());
    await page.goto(origin);
    await page.waitForURL(origin + '/pt-br/');
    await page.waitForSelector('[data-ui-card]');
    if (mobile) {
      const summary = page.locator('footer lt-install summary');
      await summary.tap();
      await page.locator('footer lt-install details p').waitFor();
      assert.ok(
        await page.evaluate(() => document.body.scrollWidth <= innerWidth)
      );
      await summary.tap();
    }
    const install = page.locator('footer lt-install button');
    await page.evaluate(() => {
      window.dispatchEvent(
        Object.assign(new Event('beforeinstallprompt', { cancelable: true }), {
          prompt: async () => {
            document.body.dataset.installRequested = 'true';
          }
        })
      );
    });
    await install.waitFor();
    assert.equal(
      await install.getAttribute('aria-label'),
      'Instalar aplicativo'
    );
    assert.equal(await install.getAttribute('title'), 'Instalar aplicativo');
    assert.equal((await install.textContent()).trim(), '');
    assert.equal(await install.locator('svg[aria-hidden="true"]').count(), 1);
    await install.click();
    assert.equal(
      await page.locator('body').getAttribute('data-install-requested'),
      'true'
    );
    assert.ok(await install.isHidden());
    const nav = page.locator('[data-ui-rail]');
    assert.equal(
      await nav.evaluate(el => getComputedStyle(el).position),
      mobile ? 'fixed' : 'static'
    );
    assert.ok(
      await page.evaluate(() => document.body.scrollWidth <= innerWidth)
    );
    assert.equal(
      await page.locator('body').getAttribute('data-ui-theme'),
      mobile ? 'luztech' : 'light'
    );
    assert.equal(await page.locator('link[rel="canonical"]').count(), 1);
    assert.equal(
      await page.locator('link[type="application/rss+xml"]').count(),
      1
    );
    assert.equal(await page.locator('link[hreflang="en-US"]').count(), 1);
    assert.equal(await page.locator('link[rel="manifest"]').count(), 1);
    assert.ok(
      await page.locator('header img').evaluate(img => img.naturalWidth > 0)
    );
    await page.click('#theme-btn');
    await nav.locator('a[href*="/tags"]').click();
    await page.waitForSelector('[data-ui-badge]');
    await page.waitForFunction(
      theme => document.body.dataset.uiTheme === theme,
      mobile ? 'light' : 'luztech'
    );
    await page.evaluate(() =>
      history.replaceState(
        history.state,
        '',
        '?q=azure&private=no#main-content'
      )
    );
    await page.click('[data-preferred-locale]');
    await page.waitForURL(origin + '/en-us/tags/?q=azure#main-content');
    assert.equal(
      await page.evaluate(() => localStorage.getItem('preferred-locale')),
      'en-us'
    );
    assert.equal(
      await page
        .locator('footer lt-install summary')
        .getAttribute('aria-label'),
      'Install app'
    );
    await nav.locator('a[href*="/posts"]').click();
    await page
      .locator('a[href="/en-us/posts/stargazed-container2wasm/"]')
      .first()
      .click();
    await page.waitForSelector('#article .copy-code');
    const blocks = page.locator('#article pre code');
    const buttons = page.locator('#article .copy-code');
    assert.ok((await blocks.count()) > 1);
    assert.equal(await buttons.count(), await blocks.count());
    await page.evaluate(() => {
      Object.defineProperty(navigator, 'clipboard', {
        configurable: true,
        value: {
          writeText: async text => {
            document.body.dataset.copied = text;
          }
        }
      });
    });
    await buttons.first().click();
    assert.equal(
      await page.locator('body').getAttribute('data-copied'),
      await blocks.first().textContent()
    );
    const trigger = page.locator('#article figure img').first();
    if (mobile) await trigger.tap();
    else await trigger.press('Enter');
    const preview = page.locator('dialog[open] img');
    await preview.waitFor();
    await preview.evaluate(img => img.decode());
    const before = await preview.evaluate(img => img.width);
    await page.getByRole('button', { name: 'Zoom in', exact: true }).click();
    assert.ok((await preview.evaluate(img => img.width)) > before);
    if (mobile) {
      await page.locator('.image-viewport').evaluate(el => {
        for (const [type, x] of [
          ['touchstart', 90],
          ['touchmove', 180]
        ]) {
          el.dispatchEvent(
            new TouchEvent(type, {
              cancelable: true,
              touches: [0, x].map(
                (clientX, identifier) =>
                  new Touch({ identifier, target: el, clientX, clientY: 100 })
              )
            })
          );
        }
      });
      assert.ok((await preview.evaluate(img => img.width)) > before * 2);
    }
    await page.keyboard.press('Escape');
    await preview.waitFor({ state: 'hidden' });
    assert.ok(await trigger.evaluate(img => document.activeElement === img));
    await page.waitForSelector('[property="article:published_time"]', {
      state: 'attached'
    });
    assert.equal(
      await page.locator('[property="og:type"]').getAttribute('content'),
      'article'
    );
    const image = await page
      .locator('[property="og:image"]')
      .getAttribute('content');
    assert.ok((await page.request.get(origin + new URL(image).pathname)).ok());
    await page.goto(origin + '/?feed=rss');
    await page.waitForURL(origin + '/en-us/rss.xml');
    assert.deepEqual(errors, []);
    await page.close();
  }
} finally {
  await browser?.close();
  await server.stop();
}
