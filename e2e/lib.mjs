import { devices } from 'playwright';
import { mkdirSync } from 'node:fs';

/**
 * A phone-sized browser page that collects uncaught page errors. `lang` presets the Polashi/Avalon language;
 * `options` overrides the context's, e.g. `{ deviceScaleFactor: 2 }`.
 */
export async function phone(browser, errors, lang = 'en', options = {}) {
  const ctx = await browser.newContext({ ...devices['iPhone 13'], ...options });
  await ctx.addInitScript((l) => {
    localStorage.setItem('sus.lang', JSON.stringify(l));
    // Keeps these games out of the stats.
    localStorage.setItem('sus.test', 'true');
  }, lang);
  const page = await ctx.newPage();
  page.on('pageerror', (e) => errors.push(e.message));
  page.on('dialog', (d) => d.accept());
  return { ctx, page };
}

/**
 * Screens re-render as the server pushes updates, so a button can disappear between finding and clicking it.
 * Bots treat that as "nothing to do this round" rather than a failure.
 */
export const tap = (locator) => locator.click({ timeout: 2000 }).then(() => true, () => false);

export const visible = (locator) => locator.isVisible().catch(() => false);

export async function holdAndRelease(page, locator, ms = 150) {
  const box = await locator.boundingBox();
  if (!box) return false;
  await page.mouse.move(box.x + box.width / 2, box.y + box.height / 2);
  await page.mouse.down();
  await page.waitForTimeout(ms);
  await page.mouse.up();
  return true;
}

export async function saveScreens(dir, pages) {
  mkdirSync(dir, { recursive: true });
  await Promise.all(pages.map((page, i) => page.screenshot({ path: `${dir}/phone-${i}.png` }).catch(() => {})));
}

export const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

/**
 * For the word games, whose interface is English whatever the words' language: any Bengali on the screen outside the
 * words themselves, or null. Words are the grids (`ol[lang]`) and single words set in the Bangla font (an element
 * with the class and no child elements: a word, a topic, a clue, the "বাংলা" choice); `names` are players' names,
 * which may be in Bangla too. Polashi's name is Bangla on every game picker. A whole screen or panel set in the Bangla
 * font still counts, since it has children.
 */
export async function banglaOutsideWords(page, names = []) {
  const text = await page.evaluate(() => {
    const root = document.body.cloneNode(true);
    for (const el of root.querySelectorAll('ol[lang], .font-bangla')) if (el.matches('ol[lang]') || !el.children.length) el.remove();
    return root.textContent ?? '';
  });
  const rest = [...names, 'পলাশী'].reduce((t, n) => t.split(n).join(' '), text);
  if (rest.trim().length < 20) return `almost no text on the screen: ${JSON.stringify(rest.trim())}`;
  const bangla = rest.match(/[^\s]*[ঀ-৿][^\s]*/g);
  return bangla ? bangla.slice(0, 5).join(' ') : null;
}
