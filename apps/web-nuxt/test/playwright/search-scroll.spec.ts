import { expect, test } from '@playwright/test';

test('resets the list scroll position when the search changes', async ({ page }) => {
    await page.goto('/', { waitUntil: 'networkidle' });

    const list = page.locator('.virtual-list');
    const search = page.getByPlaceholder('Search by name or ID...');

    await list.evaluate((element) => {
        element.scrollTop = 800;
        element.dispatchEvent(new Event('scroll'));
    });
    await expect.poll(async () => list.evaluate(element => element.scrollTop)).toBeGreaterThan(700);

    const resultsResponse = page.waitForResponse(response =>
        response.url().includes('/api/search?')
        && response.url().includes('name=a')
        && response.status() === 200,
    );
    await search.fill('a');
    await resultsResponse;

    await expect.poll(async () => list.evaluate(element => element.scrollTop)).toBe(0);
});
