import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { expect, test } from '@playwright/test';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../..');
const languages = ['en', 'si', 'ta'];
const viewports = [
  { width: 1920, height: 1080 }, { width: 1440, height: 900 }, { width: 1366, height: 768 },
  { width: 1280, height: 720 }, { width: 1024, height: 768 }, { width: 768, height: 1024 },
  { width: 430, height: 932 }, { width: 390, height: 844 }, { width: 375, height: 667 }, { width: 320, height: 568 },
];

for (const locale of languages) {
  for (const viewport of viewports) {
    test(`${locale} landing at ${viewport.width}x${viewport.height}`, async ({ page }) => {
      await page.setViewportSize(viewport);
      await page.route('**/api/**', (route) => route.fulfill({ status: 200, contentType: 'application/json', body: '{"data":[]}' }));
      await page.goto('/');
      const selector = page.locator('select:visible').first();
      await expect(selector).toBeVisible();
      await selector.selectOption(locale);
      await expect(page.locator('html')).toHaveAttribute('lang', locale);
      await expect(page.locator('h1')).toBeVisible();
      const heading = await page.locator('h1').evaluate((element) => ({ width: element.clientWidth, content: element.scrollWidth }));
      expect(heading.content, `heading text overflows its box: ${JSON.stringify(heading)}`).toBeLessThanOrEqual(heading.width + 1);
      if (locale === 'en') await expect(page.locator('h1')).toContainText('The calm, organised home');
      else await expect(page.locator('h1')).not.toContainText('The calm, organised home');

      const dimensions = await page.evaluate(() => ({
        viewport: window.innerWidth,
        document: document.documentElement.scrollWidth,
        overflowing: [...document.querySelectorAll('body *')]
          .map((element) => ({ element, rect: element.getBoundingClientRect() }))
          .filter(({ rect }) => rect.right > window.innerWidth + 1 || rect.left < -1)
          .slice(0, 8)
          .map(({ element, rect }) => ({ tag: element.tagName, className: String(element.className).slice(0, 100), text: element.textContent.trim().slice(0, 50), right: Math.round(rect.right), left: Math.round(rect.left) })),
      }));
      expect(dimensions.document, `horizontal overflow: ${JSON.stringify(dimensions)}`).toBeLessThanOrEqual(dimensions.viewport);

      if (viewport.width === 1440) {
        const output = path.join(root, 'artifacts/i18n');
        fs.mkdirSync(output, { recursive: true });
        await page.evaluate(async () => {
          for (let y = 0; y < document.documentElement.scrollHeight; y += Math.max(250, window.innerHeight * 0.65)) {
            window.scrollTo(0, y);
            await new Promise((resolve) => setTimeout(resolve, 35));
          }
          window.scrollTo(0, 0);
          await new Promise((resolve) => setTimeout(resolve, 120));
        });
        await page.screenshot({ path: path.join(output, `${locale}-landing.png`), fullPage: true, animations: 'disabled' });
      }
    });
  }
}
