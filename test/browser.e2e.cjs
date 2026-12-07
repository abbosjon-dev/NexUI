// NexUI — browser tests for docs/index.html (requires Playwright). Run: npm run test:e2e [screenshotDir]
const { chromium } = require('playwright');
(async () => {
  const path = require('node:path');
  const S = process.argv[2] || require('node:os').tmpdir();
  const url = 'file://' + path.join(__dirname, '..', 'docs', 'index.html');
  const browser = await chromium.launch();
  const page = await browser.newPage({ viewport: { width: 1280, height: 900 } });
  const errors = [];
  page.on('pageerror', (e) => errors.push(e.message));
  page.on('console', (m) => m.type() === 'error' && errors.push(m.text()));
  await page.goto(url);
  let fails = 0;
  const check = (name, cond) => { if (!cond) fails++; console.log(`${cond ? 'PASS' : 'FAIL'}  ${name}`); };
  const style = (sel, prop) => page.$eval(sel, (el, p) => getComputedStyle(el)[p], prop);

  check('btn-primary bg', (await style('.nx-btn-primary', 'backgroundColor')) === 'rgb(31, 78, 240)');
  check('locale detected uz', (await page.evaluate(() => NexUI.getLocale())) === 'uz');
  check('i18n label applied', (await page.getAttribute('[data-nx-theme-toggle]', 'aria-label')) === 'Mavzuni almashtirish');
  const ratio = (await page.$eval('.nx-col-md-4', (e) => e.getBoundingClientRect().width)) / (await page.$eval('#grid .nx-row', (e) => e.getBoundingClientRect().width));
  check(`col-md-4 width ~33% (${ratio.toFixed(3)})`, Math.abs(ratio - 0.333) < 0.02);
  check('grid-cols-md-6', (await style('#colors .nx-grid', 'gridTemplateColumns')).split(' ').length === 6);
  check('utility mt-6 via layer', (await style('.nx-mt-6.nx-accordion', 'marginTop')) === '24px');
  await page.screenshot({ path: `${S}/light.png` });

  await page.click('[data-nx-target="#demoModal"]');
  check('modal open', await page.$eval('#demoModal', (e) => e.classList.contains('is-open') && getComputedStyle(e).display === 'flex'));
  await page.waitForTimeout(150);
  check('modal focus inside', await page.evaluate(() => document.getElementById('demoModal').contains(document.activeElement)));
  await page.screenshot({ path: `${S}/modal.png` });
  await page.keyboard.press('Escape');
  check('modal closed by ESC', !(await page.$eval('#demoModal', (e) => e.classList.contains('is-open'))));
  check('focus restored', await page.evaluate(() => document.activeElement.getAttribute('data-nx-target') === '#demoModal'));

  await page.click('[data-nx-toggle="dropdown"]');
  check('dropdown open', await page.$eval('.nx-dropdown', (e) => e.classList.contains('is-open')));
  await page.keyboard.press('ArrowDown');
  check('dropdown arrow focus', await page.evaluate(() => document.activeElement.classList.contains('nx-dropdown-item')));
  await page.mouse.click(5, 600);
  check('dropdown outside click closes', !(await page.$eval('.nx-dropdown', (e) => e.classList.contains('is-open'))));

  await page.click('[data-nx-target="#tab-mobile"]');
  check('tab switch', (await page.$eval('#tab-mobile', (e) => !e.hidden && e.classList.contains('is-active'))) && (await page.$eval('#tab-web', (e) => e.hidden)));
  await page.focus('[data-nx-target="#tab-mobile"]');
  await page.keyboard.press('ArrowRight');
  check('tab arrow key', await page.$eval('#tab-desktop', (e) => e.classList.contains('is-active')));
  check('tab aria roles', (await page.getAttribute('.nx-tabs', 'role')) === 'tablist');

  await page.click('[data-nx-target="#demoDrawer"]');
  await page.waitForTimeout(450);
  check('drawer open', await page.$eval('#demoDrawer', (e) => e.classList.contains('is-open') && e.getBoundingClientRect().right <= innerWidth + 1));
  await page.mouse.click(100, 400);
  check('drawer outside click closes', !(await page.$eval('#demoDrawer', (e) => e.classList.contains('is-open'))));

  await page.evaluate(() => NexUI.toast.success('Test toast', { title: 'OK' }));
  check('toast rendered', (await page.$$('.nx-toast')).length === 1);

  await page.click('[data-nx-dismiss="alert"]');
  check('alert dismissed', (await page.$$('.nx-alert')).length === 3);

  await page.click('[data-nx-theme-toggle]'); await page.waitForTimeout(400);
  check('dark theme attr', (await page.getAttribute('html', 'data-nx-theme')) === 'dark');
  check('dark body bg', (await style('body', 'backgroundColor')) === 'rgb(11, 18, 32)');
  await page.evaluate(() => scrollTo(0, 0));
  await page.screenshot({ path: `${S}/dark.png` });
  check('theme persisted', (await page.evaluate(() => localStorage.getItem('nx-theme'))) === 'dark');

  await page.selectOption('[data-nx-locale-select]', 'ar');
  check('rtl dir', (await page.getAttribute('html', 'dir')) === 'rtl');
  check('rtl i18n', (await page.getAttribute('[data-nx-theme-toggle]', 'aria-label')) === 'تبديل السمة');
  await page.evaluate(() => { NexUI.setTheme('light'); scrollTo(0, document.getElementById('cards').offsetTop - 80); }); await page.waitForTimeout(500);
  await page.screenshot({ path: `${S}/rtl.png` });

  const m = await browser.newPage({ viewport: { width: 390, height: 844 } });
  await m.goto(url);
  check('mobile collapse hidden', (await m.$eval('#nav', (e) => getComputedStyle(e).display)) === 'none');
  await m.click('.nx-navbar-toggle');
  check('mobile collapse opens', (await m.$eval('#nav', (e) => getComputedStyle(e).display)) === 'flex');
  check('aria-expanded true', (await m.getAttribute('.nx-navbar-toggle', 'aria-expanded')) === 'true');
  await m.screenshot({ path: `${S}/mobile.png` });

  check('no JS errors', errors.length === 0);
  if (errors.length) console.log(errors);
  console.log(fails ? `\n${fails} FAILED` : '\nALL PASSED');
  process.exitCode = fails ? 1 : 0;
  await browser.close();
})();
