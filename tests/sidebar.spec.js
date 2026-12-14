const { test, expect } = require('@playwright/test');

test.describe.configure({ retries: 1 });

test.describe('Sidebar Feature', () => {
  test.beforeEach(async ({ page }) => {
    await page.goto('http://localhost:4000/');
  });

  test('sidebar nav wrapper exists in header', async ({ page }) => {
    const sidebarNavWrapper = page.locator('.sidebar-nav-wrapper');
    await expect(sidebarNavWrapper).toBeVisible();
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

  test('sidebar has padding div', async ({ page }) => {
    const sidebarNavPad = page.locator('.sidebar-nav-pad');
    await expect(sidebarNavPad).toBeTruthy();
    await expect(sidebarNavPad).toBeVisible();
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
  });

  test('responsive behavior at mobile', async ({ page }) => {
    await page.setViewportSize({ width: 700, height: 800 });
    const header = page.locator('header');
    await expect(header).toHaveCSS('position', 'static');
  });
});
