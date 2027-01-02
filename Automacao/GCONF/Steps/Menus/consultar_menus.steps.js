const { expect } = require('@playwright/test');
const { createBdd } = require('playwright-bdd');
const { loginGCONF } = require('../../Recursos/login');

const { Given, Then } = createBdd();

Given('que acesso o menu {string} e a tela {string} do GCONF', async ({ page }, menu, tela) => {
    await loginGCONF(page);
    await page.locator(`[role="button"][aria-label="${menu}"]`).click();
    if (menu !== tela) await page.getByRole('button', { name: tela, exact: true }).click();
    await expect(page.getByRole('button', { name: tela, exact: true })
        .and(page.locator('button'))).toBeVisible();
});

Then('a grade desse módulo deve expor {string} e {string}', async ({ page }, coluna, outra) => {
    // A validação usa apenas cabeçalhos para evitar ler dados pessoais ou de configuração.
    const grade = page.getByRole('grid');
    await expect(grade).toHaveCount(1);
    for (const nome of [coluna, outra]) {
        await expect(grade.getByRole('columnheader').getByText(nome, { exact: true })).toBeVisible();
    }
});
