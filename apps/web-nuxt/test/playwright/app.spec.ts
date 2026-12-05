import type { Page } from '@playwright/test';
import { test as base, expect } from '@playwright/test';

type Fixtures = {
    browserFailures: string[];
};

const test = base.extend<Fixtures>({
    browserFailures: [async ({ page }, use) => {
        const failures: string[] = [];

        page.on('pageerror', error => failures.push(`page error: ${error.message}`));
        page.on('console', (message) => {
            if (message.type() === 'error')
                failures.push(`console error: ${message.text()}`);
        });
        page.on('response', (response) => {
            if (response.url().includes('/api/') && response.status() >= 400)
                failures.push(`api ${response.status()}: ${response.url()}`);
        });

        await use(failures);

        expect(failures, 'browser console and API errors').toEqual([]);
    }, { auto: true }],
});

const LIST = '.virtual-list';
const SEARCH_PLACEHOLDER = 'Search by name or ID...';

async function openApp(page: Page) {
    await page.goto('/', { waitUntil: 'networkidle' });
    await expect(page.locator(`${LIST} [data-index]`).first()).toBeVisible();
}

function listItem(page: Page, index: number) {
    return page.locator(`${LIST} [data-index="${index}"]`);
}

async function searchRequest(page: Page, predicate: (url: URL) => boolean) {
    return page.waitForResponse((response) => {
        if (!response.url().includes('/api/search?') || response.status() !== 200)
            return false;
        return predicate(new URL(response.url()));
    });
}

test('renders the type and generation filters', async ({ page }) => {
    await openApp(page);

    await expect(page.getByTestId('type-filter').getByRole('button')).toHaveCount(18);
    await expect(page.getByRole('button', { name: 'electric' })).toBeVisible();

    await page.getByRole('combobox').nth(0).click();
    await expect(page.getByRole('option')).toHaveCount(10);
    await expect(page.getByRole('option', { name: /2\. Gen/ })).toBeVisible();
});

test('filters the list by type', async ({ page }) => {
    await openApp(page);

    const response = searchRequest(page, url => url.searchParams.get('types') === 'electric');
    await page.getByRole('button', { name: 'electric' }).click();
    await response;

    await expect(listItem(page, 0)).toContainText('#0025');
    await expect(page).toHaveURL(/types=electric/);
});

test('filters the list by generation', async ({ page }) => {
    await openApp(page);

    await page.getByRole('combobox').nth(0).click();
    const response = searchRequest(page, url => url.searchParams.get('generation') === '2');
    await page.getByRole('option', { name: /2\. Gen/ }).click();
    await response;

    await expect(listItem(page, 0)).toContainText('#0152');
    await expect(page).toHaveURL(/generation=2/);
});

test('sorts by name and id descending', async ({ page }) => {
    await openApp(page);

    await page.getByRole('combobox').nth(1).click();
    let response = searchRequest(page, url => url.searchParams.get('sort') === 'name' && url.searchParams.get('order') === 'desc');
    await page.getByRole('option', { name: /Name \(Z/ }).click();
    await response;

    await expect(listItem(page, 0)).toContainText('#0718');
    await expect(page).toHaveURL(/sort=name-desc/);

    await page.getByRole('combobox').nth(1).click();
    response = searchRequest(page, url => url.searchParams.get('sort') === 'id' && url.searchParams.get('order') === 'desc');
    await page.getByRole('option', { name: /ID \(Descending\)/ }).click();
    await response;

    await expect(listItem(page, 0)).toContainText('#1025');
    await expect(page).toHaveURL(/sort=id-desc/);
});

test('searches by name and id and shows the empty state', async ({ page }) => {
    await openApp(page);
    const search = page.getByPlaceholder(SEARCH_PLACEHOLDER);

    let response = searchRequest(page, url => url.searchParams.get('name') === 'pikachu');
    await search.fill('pikachu');
    await response;
    await expect(listItem(page, 0)).toContainText('#0025');
    await expect(page).toHaveURL(/search=pikachu/);

    response = searchRequest(page, url => url.searchParams.get('name') === '25');
    await search.fill('25');
    await response;
    await expect(listItem(page, 0)).toContainText('#0025');
    await expect(page).toHaveURL(/search=25/);

    response = searchRequest(page, url => url.searchParams.get('name') === 'zzzzzz');
    await search.fill('zzzzzz');
    await response;
    await expect(page.getByText('No Pokémon found')).toBeVisible();
});

test('resets the list scroll position when the search changes', async ({ page }) => {
    await openApp(page);
    const list = page.locator(LIST);

    const scrolledTo = await list.evaluate((element) => {
        element.scrollTop = element.scrollHeight;
        element.dispatchEvent(new Event('scroll'));
        return element.scrollTop;
    });
    expect(scrolledTo).toBeGreaterThan(0);

    const response = searchRequest(page, url => url.searchParams.get('name') === 'a');
    await page.getByPlaceholder(SEARCH_PLACEHOLDER).fill('a');
    await response;

    await expect.poll(async () => list.evaluate(element => element.scrollTop)).toBe(0);
});

test('loads the next page when scrolling to the end', async ({ page }) => {
    await openApp(page);
    const list = page.locator(LIST);
    const initialHeight = await list.evaluate(element => element.scrollHeight);

    const response = searchRequest(page, url => url.searchParams.get('page') === '2');
    await list.evaluate((element) => {
        element.scrollTop = element.scrollHeight;
        element.dispatchEvent(new Event('scroll'));
    });
    await response;

    await expect.poll(async () => list.evaluate(element => element.scrollHeight)).toBeGreaterThan(initialHeight);
});
