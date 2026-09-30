import { test, expect } from '@playwright/test';

test('recherche des logements CROUS', async ({ page }) => {
    await page.goto('/crous');

    await expect(
        page.getByRole('heading', {
            name: /logements crous/i,
        })
    ).toBeVisible();

    // Adapter les sélecteurs aux vrais éléments de ton interface
    await page.getByLabel(/ville/i).fill('Rennes');

    await page.getByRole('button', {
        name: /rechercher/i,
    }).click();

    await expect(page.getByText(/Rennes/i).first()).toBeVisible();
});