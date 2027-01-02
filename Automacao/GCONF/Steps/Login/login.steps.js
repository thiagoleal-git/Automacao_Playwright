const { randomUUID } = require('node:crypto');
const { expect } = require('@playwright/test');
const { createBdd } = require('playwright-bdd');
const { loginGCONF, loginInvalido } = require('../../Recursos/login');
const { elementos_Login, elementos_cadastro_aplicacoes } = require('../../Recursos/localizadores');

const { When, Then } = createBdd();

When('entro no GCONF com credenciais válidas', async ({ page }) => {
    await loginGCONF(page);
});

Then('o menu Cadastros deve estar disponível', async ({ page }) => {
    await expect(page.locator(elementos_cadastro_aplicacoes.menu.menu_cadastro)).toBeVisible();
});

When('tento entrar no GCONF com um usuário inválido', async ({ page }) => {
    await loginInvalido(page, `qa_invalido_${randomUUID().slice(0, 8)}`, 'SenhaInvalida123');
});

Then('devo permanecer na tela de login', async ({ page }) => {
    await expect(page.getByText(/sessão expirada|usuário inválido|senha incorreta|credenciais inválidas/i))
        .toBeVisible({ timeout: 20000 });
    await expect(page.getByRole('button', { name: 'Acessar', exact: true })).toBeEnabled();
    await expect(page).toHaveURL(/\/login\/?(?:[?#]|$)/);
    await expect(page.locator(elementos_Login.LOGIN.campo_senha)).toBeVisible();
});
