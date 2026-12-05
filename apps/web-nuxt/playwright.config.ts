import { defineConfig, devices } from '@playwright/test';

export default defineConfig({
    testDir: './test/playwright',
    use: {
        baseURL: 'http://localhost:3001',
    },
    webServer: [
        {
            command: 'pnpm --filter @repo/api-hono run start',
            url: 'http://localhost:8000/health',
            timeout: 120_000,
            reuseExistingServer: !process.env.CI,
        },
        {
            command: 'pnpm run dev',
            url: 'http://localhost:3001',
            timeout: 120_000,
            reuseExistingServer: !process.env.CI,
        },
    ],
    projects: [
        // Local runs use the installed Chrome; CI installs Playwright's Chromium.
        { name: 'chromium', use: { ...devices['Desktop Chrome'], ...(process.env.CI ? {} : { channel: 'chrome' }) } },
    ],
});
