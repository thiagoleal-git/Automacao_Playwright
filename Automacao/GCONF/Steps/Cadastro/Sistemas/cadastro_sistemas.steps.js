const { randomInt } = require('node:crypto');
const { expect } = require('@playwright/test');
const { createBdd } = require('playwright-bdd');
const { loginGCONF } = require('../../../Recursos/login');
const { elementos_cadastro_aplicacoes } = require('../../../Recursos/localizadores');
const { preencherCamposEmOrdemVariada } = require('../../../Recursos/preencher-campos.js');
const { registrarNoCenario } = require('../../../Recursos/identificar-cenario.js');

const { Given, When, Then } = createBdd();
const dadosPorPagina = new WeakMap();

function linhaComTexto(page, descricao) {
    return page.getByRole('row').filter({
        has: page.getByText(descricao, { exact: true }),
    });
}

function campoSistema(page, texto) {
    // O texto de exemplo pode ser exposto como placeholder ou nome acessível.
    return page.getByPlaceholder(texto).or(page.getByRole('textbox', { name: texto }));
}

function formularioExecutavel(page) {
    return page.getByRole('dialog').filter({ has: page.locator('#sigla') });
}

async function abrirSistema(page, nome) {
    const linha = linhaComTexto(page, nome);
    await expect(linha).toHaveCount(1);
    await linha.getByLabel('Editar', { exact: true }).click();
}

async function abrirExecutavel(page, descricao) {
    const linha = linhaComTexto(page, descricao);
    await expect(linha).toHaveCount(1);
    await linha.getByRole('menuitem', { name: 'Editar', exact: true }).click();
}

async function fecharSistema(page) {
    await page.getByRole('dialog').getByRole('button', { name: 'Fechar', exact: true }).click();
    await expect(page.getByRole('button', { name: 'Adicionar executável', exact: true })).toBeHidden();
}

async function conferirExecutavel(formulario, { sigla, descricao, validarLicenca, dataCenter }) {
    await expect(formulario.locator('#sigla'), 'Sigla salva do executável').toHaveValue(sigla);
    await expect(formulario.locator('#descricao'), 'Descrição salva do executável').toHaveValue(descricao);
    await expect(formulario.getByRole('checkbox', { name: 'Validar licença', exact: true }))
        .toBeChecked({ checked: validarLicenca });
    await expect(formulario.getByRole('checkbox', { name: 'Data Center', exact: true }))
        .toBeChecked({ checked: dataCenter });
    await expect(formulario.getByRole('checkbox', { name: 'Listar', exact: true })).toBeChecked();
}

Given('que estou logado no GCONF e abro o cadastro de sistemas', async ({ page }) => {
    await loginGCONF(page);
    await page.locator(elementos_cadastro_aplicacoes.menu.menu_cadastro).click();
    await page.getByRole('button', { name: 'Sistemas', exact: true }).click();
    await expect(page.getByRole('button', { name: 'Novo sistema', exact: true })).toBeVisible();
    await expect(page.getByRole('grid').getByRole('gridcell').first(),
        'A grade de sistemas de homologação deve estar carregada antes de abrir o diálogo').toBeVisible();
});

When('cadastro um sistema com dados dinâmicos', async ({ page }) => {
    const sufixo = randomInt(100_000, 1_000_000);
    const sistema = {
        nome: `Auto Teste ${sufixo}`,
        numero: String(randomInt(10, 100)),
        versao: `1.${randomInt(0, 100)}`,
    };

    registrarNoCenario(`Sistema para cadastro | ${sistema.nome}`);
    await page.getByRole('button', { name: 'Novo sistema', exact: true }).click();
    const campoNome = campoSistema(page, 'Ex.: EVEREST');
    await expect(campoNome, 'O campo de nome deve aparecer após clicar em Novo sistema').toBeVisible();
    await preencherCamposEmOrdemVariada('Sistema', {
        Nome: () => campoNome.fill(sistema.nome),
        Número: () => campoSistema(page, 'Ex.: 42').fill(sistema.numero),
        Versão: () => campoSistema(page, 'Ex.: 3.0.31.0').fill(sistema.versao),
    });
    await page.getByRole('button', { name: 'Salvar', exact: true }).click();

    const linha = linhaComTexto(page, sistema.nome);
    await expect(linha).toHaveCount(1);
    await expect(linha.getByText(sistema.numero, { exact: true }), 'Número salvo do sistema').toBeVisible();
    await expect(linha.getByText(sistema.versao, { exact: true }), 'Versão salva do sistema').toBeVisible();
    dadosPorPagina.set(page, { sistema, sufixo });
});

When('adiciono um executável ao sistema cadastrado', async ({ page }) => {
    const dados = dadosPorPagina.get(page);
    const sigla = Array.from({ length: 4 }, () => String.fromCharCode(randomInt(65, 91))).join('');
    const descricao = `AUTO TESTE ${dados.sufixo}`;
    registrarNoCenario(`Executável para cadastro | ${descricao}`);

    await abrirSistema(page, dados.sistema.nome);
    await page.getByRole('button', { name: 'Adicionar executável', exact: true }).click();
    const formulario = formularioExecutavel(page);
    await preencherCamposEmOrdemVariada('Executável', {
        Sigla: () => formulario.locator('#sigla').fill(sigla),
        Descrição: () => formulario.locator('#descricao').fill(descricao),
    });
    await formulario.getByRole('checkbox', { name: 'Validar licença', exact: true }).check();
    await formulario.getByRole('checkbox', { name: 'Listar', exact: true }).check();
    await formulario.getByRole('checkbox', { name: 'Data Center', exact: true }).check();
    await formulario.getByRole('button', { name: 'Salvar', exact: true }).click();
    await expect(formulario).toBeHidden();
    await expect(linhaComTexto(page, descricao)).toHaveCount(1);
    await fecharSistema(page);

    dados.executavel = { sigla, descricao, descricaoEditada: `AUTO EDITADO ${dados.sufixo}` };
});

Then('o executável deve manter os dados do cadastro ao ser reaberto', async ({ page }) => {
    const { sistema, executavel } = dadosPorPagina.get(page);
    await abrirSistema(page, sistema.nome);
    await abrirExecutavel(page, executavel.descricao);

    await conferirExecutavel(formularioExecutavel(page), {
        sigla: executavel.sigla,
        descricao: executavel.descricao,
        validarLicenca: true,
        dataCenter: true,
    });
});

When('edito a descrição e as opções do executável', async ({ page }) => {
    const { executavel } = dadosPorPagina.get(page);
    registrarNoCenario(`Descrição do executável na edição | ${executavel.descricaoEditada}`);
    const formulario = formularioExecutavel(page);
    await formulario.locator('#descricao').fill(executavel.descricaoEditada);
    await formulario.getByRole('checkbox', { name: 'Validar licença', exact: true }).uncheck();
    await formulario.getByRole('checkbox', { name: 'Data Center', exact: true }).uncheck();
    await formulario.getByRole('checkbox', { name: 'Listar', exact: true }).check();
    await formulario.getByRole('button', { name: 'Salvar', exact: true }).click();
    await expect(formulario).toBeHidden();
    await fecharSistema(page);
});

Then('o executável deve manter as alterações ao reabrir o sistema', async ({ page }) => {
    const { sistema, executavel } = dadosPorPagina.get(page);
    await abrirSistema(page, sistema.nome);
    await abrirExecutavel(page, executavel.descricaoEditada);

    await conferirExecutavel(formularioExecutavel(page), {
        sigla: executavel.sigla,
        descricao: executavel.descricaoEditada,
        validarLicenca: false,
        dataCenter: false,
    });
});
