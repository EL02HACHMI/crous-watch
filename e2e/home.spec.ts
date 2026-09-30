import { test, expect } from '@playwright/test';

test('la page d’accueil Veilleo fonctionne', async ({ page }) => {
    await page.goto('/');

    await expect(page).toHaveTitle(/Veilleo/i);

    await expect(
        page.getByRole('heading', {
            name: /logement.*crous/i,
        })
    ).toBeVisible();
});