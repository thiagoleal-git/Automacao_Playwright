const { randomInt } = require('node:crypto');
const { expect } = require('@playwright/test');
const { createBdd } = require('playwright-bdd');
const { loginGCONF } = require('../../../Recursos/login.js');
const { elementos_cadastro_aplicacoes } = require('../../../Recursos/localizadores.js');

const { Given, When, Then } = createBdd();

Given('que estou logado no GCONF e abro o cadastro de documentos', async ({ page }) => {
    await loginGCONF(page);
    await expect(page).not.toHaveURL(/login/);
    await page.locator(elementos_cadastro_aplicacoes.menu.menu_cadastro).click();
    await page.locator(elementos_cadastro_aplicacoes.menu.submenu_cadastro_documentos).click();
    const botaoNovo = page.locator(elementos_cadastro_aplicacoes.pesquisa.botao_novo);
    await expect(botaoNovo, 'O botão Novo documento deve estar visível no cadastro').toBeVisible();
});

const documentos = new WeakMap();
const { pesquisa, cadastro } = elementos_cadastro_aplicacoes;

When('cadastro três documentos seguidos com nomes e preços dinâmicos', async ({ page }) => {
    // A grade completa permite conferir se o nome sorteado já existe.
    const total = page.getByText(/^\d+ Registros?$/i);
    await expect(total).toBeVisible();
    const quantidade = Number.parseInt(await total.innerText(), 10);
    const linhas = page.getByRole('grid').getByRole('row').filter({ has: page.getByRole('gridcell') });
    await expect(linhas, 'A listagem precisa mostrar todos os registros para verificar se o nome já existe').toHaveCount(quantidade);

    const nomes = await linhas.getByRole('gridcell', { name: /^NOVO DOCUMENTO \d{1,6}$/ }).allTextContents();
    const nomesExistentes = new Set(nomes.map(nome => nome.trim()));
    const criados = [];
    for (let indice = 0; indice < 3; indice++) {
        const documento = gerarDocumento(nomesExistentes);
        await cadastrarDocumento(page, documento);
        const linha = await buscarDocumento(page, documento.descricao);
        await expect(linha).toHaveCount(1);
        await expect(linha.getByRole('gridcell', { name: documento.preco, exact: true })).toBeVisible();
        criados.push(documento);
    }
    documentos.set(page, criados);
});

function gerarDocumento(nomesExistentes) {
    let numero;
    let descricao;
    do {
        numero = randomInt(1, 1_000_000);
        descricao = `NOVO DOCUMENTO ${numero}`;
    } while (nomesExistentes.has(descricao));
    nomesExistentes.add(descricao);
    // Calcula em centavos e formata com vírgula para a máscara do GCONF.
    const preco = ((10000 + (numero % 1000) * 37) / 100).toFixed(2).replace('.', ',');

    return { descricao, preco };
}

async function cadastrarDocumento(page, { descricao, preco }) {
    await page.locator(pesquisa.botao_novo).click();
    const campoDescricao = page.locator(cadastro.campo_descricao);
    await expect(campoDescricao).toBeVisible();
    await campoDescricao.fill(descricao);
    await page.locator(cadastro.campo_sigla).fill('TESTE');
    await page.locator(cadastro.campo_preco).fill(preco);
    await page.locator(cadastro.botao_salvar).click();
    await expect(campoDescricao).toBeHidden();
}

async function buscarDocumento(page, descricao) {
    await page.locator(pesquisa.campo_descricao).fill(descricao);
    await page.locator(pesquisa.botao_buscar).click();

    return page.getByRole('grid').getByRole('row').filter({
        has: page.getByRole('gridcell', { name: descricao, exact: true }),
    });
}

When('excluo os dois primeiros documentos criados nesta execução', async ({ page }) => {
    // Localiza pelo nome exato criado pelo cenário, sem depender da posição na grade.
    for (const documento of documentos.get(page).slice(0, 2)) {
        const linha = await buscarDocumento(page, documento.descricao);
        await expect(linha).toHaveCount(1);
        await expect(linha.getByRole('gridcell', { name: documento.preco, exact: true })).toBeVisible();

        await linha.getByRole('menuitem', { name: 'Excluir', exact: true }).click();
        const dialogo = page.getByRole('dialog').filter({
            hasText: 'Excluir documento?',
        });
        await expect(dialogo.getByText(`TESTE · ${documento.descricao}`, { exact: true })).toBeVisible();
        await dialogo.getByRole('button', { name: 'Excluir', exact: true }).click();
        await expect(dialogo).toBeHidden();

        const linhaAposExcluir = await buscarDocumento(page, documento.descricao);
        await expect(linhaAposExcluir).toHaveCount(0);
    }
});

Then('somente o terceiro documento criado deve permanecer na listagem', async ({ page }) => {
    for (const documento of documentos.get(page).slice(0, 2)) {
        const linha = await buscarDocumento(page, documento.descricao);
        await expect(linha).toHaveCount(0);
    }

    const { descricao, preco } = documentos.get(page)[2];
    const linha = await buscarDocumento(page, descricao);
    await expect(linha).toHaveCount(1);
    await expect(linha.getByRole('gridcell', { name: preco, exact: true })).toBeVisible();
});
