const { test, expect } = require('@playwright/test');

test.describe.configure({ retries: 1 });

test.describe('Sidebar Feature', () => {
  test.beforeEach(async ({ page }) => {
    await page.goto('http://localhost:4000/');
  });

  test('sidebar nav ul directly inside <header>', async ({ page }) => {
    // The sidebar <ul> is a direct child of <header> (no wrapper div)
    const sidebarNav = page.locator('header > ul.sidebar-nav');
    await expect(sidebarNav).toBeVisible();

    // The removed .sidebar-nav-wrapper must not exist in the DOM
    const wrapperCount = await page.locator('.sidebar-nav-wrapper').count();
    expect(wrapperCount).toBe(0);
  });

  test('sidebar nav ul exists', async ({ page }) => {
    const sidebarNav = page.locator('.sidebar-nav');
    await expect(sidebarNav).toBeVisible();
    const listItems = sidebarNav.locator('li');
    const count = await listItems.count();
    console.log(`Sidebar has ${count} items`);
    expect(count).toBeGreaterThan(0);
  });

  test('sidebar links navigate to headings', async ({ page }) => {
    const sidebarNav = page.locator('.sidebar-nav');
    const firstLink = sidebarNav.locator('li a').first();
    const href = await firstLink.getAttribute('href');
    expect(href).toMatch(/^#/);

    // Click the link and check if page scrolls
    await firstLink.click();
    await page.waitForTimeout(500);

    const targetId = href.slice(1);
    const targetElement = page.locator(`#${targetId}`);
    await expect(targetElement).toBeVisible();
  });

  test('sidebar links have correct text content', async ({ page }) => {
    const sidebarNav = page.locator('.sidebar-nav');
    const links = sidebarNav.locator('li a');
    const count = await links.count();

    for (let i = 0; i < Math.min(count, 5); i++) {
      const text = await links.nth(i).textContent();
      console.log(`Link ${i}: "${text.trim()}"`);
      expect(text.trim()).toBeTruthy();
      expect(text.trim()).not.toBe('minimal-sidebar');
    }
  });

  test('minimal-sidebar links are hidden', async ({ page }) => {
    const minimalSidebarLinks = page.locator('a.minimal-sidebar-link');
    const count = await minimalSidebarLinks.count();
    console.log(`Found ${count} minimal-sidebar links (should be hidden)`);
    // These links should be hidden via CSS
    for (let i = 0; i < count; i++) {
      await expect(minimalSidebarLinks.nth(i)).toBeHidden();
    }
  });

  test('responsive behavior at desktop', async ({ page }) => {
    await page.setViewportSize({ width: 1200, height: 800 });
    const header = page.locator('header');
    await expect(header).toHaveCSS('position', 'fixed');
    await expect(header).toHaveCSS('width', '270px');
    // max-height: calc(90vh - 90px) = 720 - 90 = 630px at 800px viewport
    await expect(header).toHaveCSS('max-height', '630px');
  });

  test('responsive behavior at short viewport', async ({ page }) => {
    await page.setViewportSize({ width: 1200, height: 500 });
    const header = page.locator('header');
    // max-height: calc(90vh - 20px) = 450 - 20 = 430px at 500px viewport height
    await expect(header).toHaveCSS('max-height', '430px');
    // max-height: 580px media query hides the footer
    await expect(page.locator('footer')).toBeHidden();
  });

  test('responsive behavior at mobile', async ({ page }) => {
    await page.setViewportSize({ width: 700, height: 800 });
    const header = page.locator('header');
    await expect(header).toHaveCSS('position', 'static');
    // max-height unset at <=960px breakpoint
    await expect(header).toHaveCSS('max-height', 'none');
  });

  test('responsive behavior at narrow width', async ({ page }) => {
    await page.setViewportSize({ width: 400, height: 800 });
    const header = page.locator('header');
    // max-width: 960px applies at 400px: header is static
    await expect(header).toHaveCSS('position', 'static');
    // max-width: 480px sets body padding: 15px
    const pad = await page.evaluate(() => getComputedStyle(document.body).paddingLeft);
    expect(pad).toBe('15px');
    // max-width: 480px sets .downloads li width: 33% (≈ 1/3 of ul width)
    const ratios = await page.evaluate(() => {
      const ul = document.querySelector('header ul.downloads');
      return Array.from(ul.querySelectorAll('li'))
        .map(li => li.getBoundingClientRect().width / ul.getBoundingClientRect().width);
    });
    expect(ratios.length).toBeGreaterThan(0);
    for (const ratio of ratios) {
      expect(Math.abs(ratio - 0.33)).toBeLessThan(0.05);
    }
  });

  test('view link present in header', async ({ page }) => {
    const viewLink = page.locator('header p.view a');
    await expect(viewLink).toBeVisible();
    await expect(viewLink).toContainText('View the Project on GitHub');
  });

  test('downloads list rendered in header', async ({ page }) => {
    const downloads = page.locator('header ul.downloads');
    await expect(downloads).toBeVisible();
    const downloadLinks = downloads.locator('li a');
    await expect(downloadLinks).toHaveCount(3);
    await expect(downloadLinks.nth(0)).toHaveText(/Download ZIP File/);
    await expect(downloadLinks.nth(1)).toHaveText(/Download TAR Ball/);
    await expect(downloadLinks.nth(2)).toHaveText(/View On GitHub/);
  });

  test('responsive resize between desktop and mobile', async ({ page }) => {
    const header = page.locator('header');

    // Desktop
    await page.setViewportSize({ width: 1200, height: 800 });
    await expect(header).toHaveCSS('position', 'fixed');
    await expect(header).toHaveCSS('width', '270px');
    await expect(header).toHaveCSS('max-height', '630px');

    // Resize to mobile
    await page.setViewportSize({ width: 700, height: 800 });
    await expect(header).toHaveCSS('position', 'static');
    await expect(header).toHaveCSS('max-height', 'none');

    // Resize back to desktop
    await page.setViewportSize({ width: 1200, height: 800 });
    await expect(header).toHaveCSS('position', 'fixed');
    await expect(header).toHaveCSS('width', '270px');
    await expect(header).toHaveCSS('max-height', '630px');
  });

  test('responsive resize through dimension grid', async ({ page }) => {
    // Full cross product of viewport dimensions: widths 360..1280 and heights
    // 280..960, both in 40px steps (24 x 18 = 432 sizes).
    const widths = [];
    for (let w = 360; w <= 1280; w += 40) widths.push(w);
    const heights = [];
    for (let h = 280; h <= 960; h += 40) heights.push(h);

    const observed = [];
    for (const height of heights) {
      for (const width of widths) {
        await page.setViewportSize({ width, height });
        const info = await page.evaluate(() => {
          const header = document.querySelector('header');
          const footer = document.querySelector('footer');
          return {
            maxHeight: getComputedStyle(header).maxHeight,
            footerHidden: footer ? getComputedStyle(footer).display === 'none' : false,
          };
        });
        observed.push({ width, height, maxHeight: info.maxHeight, footerHidden: info.footerHidden });
      }
    }

    // Expected values from the SCSS media rules:
    // - width >= 960 and height <= 580: max-height calc(90vh - 20px) (= 0.9*height - 20), footer hidden
    // - width > 960 and height > 580: max-height calc(90vh - 90px) (= 0.9*height - 90), footer visible
    // - otherwise: max-height none (initial), footer visible
    for (const { width, height, maxHeight, footerHidden } of observed) {
      let expectedMaxHeight = 'none';
      let expectedFooterHidden = false;
      if (width >= 960 && height <= 580) {
        expectedMaxHeight = `${Math.round((height * 9 - 200) / 10)}px`;
        expectedFooterHidden = true;
      } else if (width > 960 && height > 580) {
        expectedMaxHeight = `${Math.round((height * 9 - 900) / 10)}px`;
      }
      expect(maxHeight).toBe(expectedMaxHeight);
      expect(footerHidden).toBe(expectedFooterHidden);
    }
  });
});
