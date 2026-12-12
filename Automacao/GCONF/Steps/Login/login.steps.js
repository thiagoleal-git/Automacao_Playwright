const { randomUUID } = require('node:crypto');
const { expect } = require('@playwright/test');
const { createBdd } = require('playwright-bdd');
const { loginGCONF, loginInvalido, tentarLoginInvalido } = require('../../Recursos/login');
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

// Casos negativos independentes: cada CT usa uma página nova e nenhum dado válido do cliente.
When('tento autenticar sem informar usuário e senha', async ({ page }) => {
    await tentarLoginInvalido(page, '', '');
});

When('tento autenticar com usuário aleatório e senha vazia', async ({ page }) => {
    await tentarLoginInvalido(page, 'qa_sem_senha_' + randomUUID().slice(0, 8), '');
});

When('tento autenticar com espaços em branco no usuário', async ({ page }) => {
    await tentarLoginInvalido(page, '   ', 'senha_invalida_qa');
});

When('tento autenticar com nome de usuário excessivamente longo', async ({ page }) => {
    await tentarLoginInvalido(page, 'qa_' + 'x'.repeat(250) + randomUUID().slice(0, 8), 'senha_invalida_qa');
});

When('tento autenticar com caracteres especiais no usuário', async ({ page }) => {
    await tentarLoginInvalido(page, 'qa_<teste>&"\'_' + randomUUID().slice(0, 8), 'senha_invalida_qa');
});

When('tento autenticar pelo Enter com credenciais inválidas', async ({ page }) => {
    await tentarLoginInvalido(page,
        'qa_enter_' + randomUUID().slice(0, 8), 'senha_invalida_qa', { porEnter: true });
});

Then('devo permanecer na tela de login', async ({ page }) => {
    await expect(page).toHaveURL(/\/login\/?(?:[?#]|$)/);
    await expect(page.locator(elementos_Login.LOGIN.campo_senha)).toBeVisible();
});
