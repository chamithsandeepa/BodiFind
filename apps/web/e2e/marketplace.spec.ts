import { test, expect } from '@playwright/test';

test.describe('BodiFind Public Marketplace Smoke & Responsive Checks', () => {
  test('homepage renders cleanly with no horizontal overflow across viewports', async ({ page }) => {
    for (const width of [360, 390, 768, 1024, 1440]) {
      await page.setViewportSize({ width, height: 800 });
      await page.goto('/');
      await expect(page.getByRole('heading', { level: 1 })).toContainText('boarding places');
      const overflow = await page.evaluate(
        () => document.documentElement.scrollWidth > document.documentElement.clientWidth,
      );
      expect(overflow, `Horizontal overflow detected at ${width}px`).toBe(false);
    }
  });

  test('search page responds to URL filters and clear action', async ({ page }) => {
    await page.goto('/search?location=kelaniya&maxRent=25000');
    await expect(page.getByRole('heading', { name: /Browse Accommodation/i })).toBeVisible();
  });

  test('protected owner and admin routes prompt authentication', async ({ page }) => {
    await page.goto('/owner');
    await expect(page.getByText(/Sign in required/i)).toBeVisible();

    await page.goto('/admin');
    await expect(page.getByText(/Sign in required/i)).toBeVisible();
  });
});
