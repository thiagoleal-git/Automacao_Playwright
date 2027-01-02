const { randomBytes } = require('node:crypto');
const { expect, test } = require('@playwright/test');
const { createBdd } = require('playwright-bdd');
const { loginGCONF } = require('../../Recursos/login');

const { Given, When, Then } = createBdd();

function areaDashboard(page) {
    return page.getByRole('main');
}

function pesquisaLicenca(page) {
    return areaDashboard(page).getByRole('combobox', { name: 'Pesquisar licença', exact: true });
}

function licencaSintetica() {
    return {
        busca: process.env.GCONF_DASHBOARD_BUSCA_LICENCA?.trim(),
        nome: process.env.GCONF_DASHBOARD_NOME_LICENCA?.trim(),
        id: process.env.GCONF_DASHBOARD_ID_LICENCA?.trim(),
    };
}

Given('que estou logado no GCONF', async ({ page }) => {
    await loginGCONF(page);
});

Given('que a licença sintética do Dashboard está configurada', async () => {
    const { busca, nome } = licencaSintetica();
    test.skip(!busca || !nome, 'Configure GCONF_DASHBOARD_BUSCA_LICENCA e GCONF_DASHBOARD_NOME_LICENCA para uma licença sintética de homologação.');
});

When('abro o Dashboard pelo menu', async ({ page }) => {
    await page.getByRole('complementary').getByRole('button', { name: 'Dashboard', exact: true }).click();
});

Then('a pesquisa de licenças deve estar disponível', async ({ page }) => {
    const pesquisa = pesquisaLicenca(page);
    await expect(pesquisa, 'O Dashboard deve exibir a pesquisa de licenças').toBeVisible();
    await expect(pesquisa, 'A pesquisa de licenças deve aceitar preenchimento').toBeEditable();
});

When('pesquiso por um termo sintético sem licença correspondente', async ({ page }) => {
    const termo = `QA SEM LICENCA ${randomBytes(8).toString('hex').toUpperCase()}`;
    await pesquisaLicenca(page).fill(termo);
});

Then('a pesquisa deve informar que não há opções de licença', async ({ page }) => {
    // O autocomplete mostra o estado vazio fora da lista quando não tem opções.
    const semOpcoes = page.locator('.MuiAutocomplete-noOptions').filter({ visible: true });
    await expect(semOpcoes, 'A pesquisa deve exibir o estado sem opções').toBeVisible();
    await expect(page.getByRole('option').filter({ visible: true }),
        'A pesquisa não deve oferecer uma licença para o termo sintético').toHaveCount(0);
});

When('pesquiso e seleciono a licença sintética', async ({ page }) => {
    const { busca, nome, id } = licencaSintetica();
    await pesquisaLicenca(page).fill(busca);
    // A sugestão pode trazer o tipo e o identificador antes do nome da entidade.
    const nomeEscapado = nome.replace(/[|\\{}()[\]^$+*?.]/g, '\\$&');
    const porNome = page.getByRole('option', {
        name: new RegExp('(?:^|·\\s*)' + nomeEscapado + '(?: - CNPJ [\\d./-]+)?$'),
    });
    if (id) expect(id).toMatch(/^\d+$/);
    const opcao = id ? porNome.filter({ hasText: new RegExp('Licença ' + id + '\\b') }) : porNome;
    await expect(opcao, 'A pesquisa deve localizar uma opção para a licença sintética').toHaveCount(1);
    await opcao.click();
    await expect(opcao, 'A lista de sugestões deve fechar ao selecionar a licença').toBeHidden();
});

Then('o Dashboard deve mostrar os dados da licença selecionada', async ({ page }) => {
    const painel = areaDashboard(page);
    const { id, nome } = licencaSintetica();
    if (id) await expect(painel.getByText(new RegExp('^Licença ' + id + ' · '))).toBeVisible();
    const empresas = painel.getByRole('grid').filter({
        has: page.getByRole('columnheader', { name: /^Razão Social/ }),
    });
    await expect(empresas).toHaveCount(1);
    // Cada plugin pode repetir a razão social da mesma empresa.
    const linhas = empresas.getByRole('row').filter({
        has: page.getByRole('gridcell', { name: nome, exact: true }),
    });
    await expect(linhas.first(), 'A grade deve identificar a empresa da licença selecionada').toBeVisible();
    for (const secao of ['Status da licença', 'Empresas e plugins']) {
        await expect(painel.getByText(secao, { exact: true }), `O Dashboard deve exibir "${secao}"`).toBeVisible();
    }
});
