const { randomInt } = require('node:crypto');
const { expect, test } = require('@playwright/test');
const { createBdd } = require('playwright-bdd');
const { abrirMonitorDeContratos, tabelaDoMonitor, formularioDoMonitor, linhasDeDados, buscar } = require('../../../Recursos/monitor-de-contratos');
const { registrarNoCenario } = require('../../../Recursos/identificar-cenario');

const { Given, When, Then } = createBdd();

const consultas = new WeakMap();
const semLinhasTexto = 'Nenhuma linha';
const situacoes = /^(?:bloquead[oa]|cancelad[oa]|pendente|ativ[oa])$/i;
const padroesColunasDeData = {
    Liberação: /libera[çc][ãa]o/i,
    Vencimento: /vencimento|Venc\. Contrato/i,
    Emissão: /emiss[ãa]o/i,
};


async function escolherOpcao(page, campo, nome) {
    // O autocomplete publica as opções em um listbox fora do formulário.
    const opcao = page.getByRole('listbox').getByRole('option', { name: nome, exact: true });
    await campo.click();
    await expect(opcao, 'A opção exata deve estar disponível no controle do filtro').toBeVisible();
    await opcao.click();
}

async function escolherEmpresaDeTeste(page, formulario) {
    const empresa = process.env.GCONF_MONITOR_EMPRESA_TESTE?.trim();
    if (!empresa) {
        return;
    }

    const seletor = formulario.locator('#cd_empresa');
    await escolherOpcao(page, seletor, empresa);
    await conferirSelecao(seletor, empresa);
    registrarNoCenario('Filtro de empresa de teste aplicado');
}

async function conferirSelecao(campo, esperado) {
    const temSelecao = async () => campo.evaluate((elemento, valor) => {
        if (elemento.value === valor || elemento.textContent.trim() === valor) {
            return true;
        }

        // Autocomplete multisseleção mantém a escolha como chip ao lado do input.
        const grupo = elemento.closest('.MuiAutocomplete-root');
        return Boolean(grupo && Array.from(grupo.querySelectorAll('.MuiChip-label,[aria-label]'))
            .some(item => item.textContent.trim() === valor || item.getAttribute('aria-label') === valor));
    }, esperado);

    await expect.poll(temSelecao, { message: 'O filtro deve manter a opção escolhida' }).toBe(true);
}

async function conferirVazioOuLinhas(tabela) {
    const linhas = linhasDeDados(tabela);
    if (!await linhas.count()) {
        await expect(tabela.getByText(semLinhasTexto, { exact: true })).toBeVisible();
        return false;
    }

    await expect(tabela.getByText(semLinhasTexto, { exact: true })).toBeHidden();
    return true;
}

async function conferirColuna(tabela, nome, confere) {
    const coluna = tabela.getByRole('columnheader', { name: nome });
    if (!await coluna.count()) {
        return false;
    }

    await expect(coluna, 'A coluna do filtro deve ser identificável sem ambiguidade').toHaveCount(1);
    const indice = await coluna.getAttribute('aria-colindex');
    expect(indice, 'A coluna deve expor seu índice ARIA na grade').toMatch(/^\d+$/);

    const resultados = await linhasDeDados(tabela).locator(`[role="gridcell"][aria-colindex="${indice}"]`)
        .evaluateAll(celulas => celulas.map(celula =>
            celula.innerText.trim() || celula.getAttribute('aria-label')
            || celula.querySelector('[aria-label]')?.getAttribute('aria-label')
            || celula.querySelector('[title]')?.getAttribute('title') || ''));
    expect(resultados.length, 'A coluna deve expor seu valor em cada linha renderizada')
        .toBe(await linhasDeDados(tabela).count());
    expect(resultados.filter(valor => !confere(valor)).length,
        'As células renderizadas na coluna devem respeitar o filtro aplicado').toBe(0);
    return true;
}

function normalizarSituacao(valor) {
    return valor.trim().toLocaleLowerCase('pt-BR').replace(/([oa])$/, '');
}

function lerData(texto) {
    const [, dia, mes, ano] = /\b(\d{2})\/(\d{2})\/(\d{4})\b/.exec(texto) ?? [];
    if (ano) {
        return Number(`${ano}${mes}${dia}`);
    }

    const [, anoIso, mesIso, diaIso] = /(\d{4})-(\d{2})-(\d{2})/.exec(texto) ?? [];
    return anoIso ? Number(`${anoIso}${mesIso}${diaIso}`) : NaN;
}

function segmentosDaData(grupo, data) {
    const [dia, mes, ano] = data.split('/');
    return [
        ['Day', dia],
        ['Month', mes],
        ['Year', ano],
    ].map(([segmento, valor]) => ({
        campo: grupo.getByRole('spinbutton', { name: segmento, exact: true }),
        segmento,
        valor,
    }));
}

function gruposDeData(page) {
    return formularioDoMonitor(page).getByRole('group').filter({
        has: page.getByRole('spinbutton', { name: 'Day', exact: true }),
    });
}

async function preencherData(grupo, data) {
    for (const { campo, valor } of segmentosDaData(grupo, data)) {
        await campo.fill(valor);
    }
}

async function conferirData(grupo, data) {
    for (const { campo, segmento, valor } of segmentosDaData(grupo, data)) {
        await expect.poll(async () => Number(await campo.getAttribute('aria-valuenow') ?? await campo.textContent()),
            { message: `O segmento ${segmento} deve manter o valor preenchido` }).toBe(Number(valor));
    }
}

Given('que acesso as consultas do Monitor de Contratos no GCONF', async ({ page }) => {
    await abrirMonitorDeContratos(page);
    await expect(formularioDoMonitor(page), 'A busca deve pertencer ao formulário do Monitor').toHaveCount(1);
});

When('busco os contratos sem restrições', async ({ page }) => {
    const formulario = formularioDoMonitor(page);
    await expect(formulario.getByRole('textbox', { name: 'Todos', exact: true })).toHaveValue('');
    await buscar(page);
});

Then('o monitor apresenta o resultado da consulta sem restrições', async ({ page }) => {
    await conferirVazioOuLinhas(tabelaDoMonitor(page));
    registrarNoCenario('Busca sem filtros concluída na grade do Monitor');
});

async function buscarPorContrato(page, numero) {
    const formulario = formularioDoMonitor(page);
    await escolherEmpresaDeTeste(page, formulario);
    expect(/^\d+$/.test(numero), 'O número do contrato de teste deve conter somente dígitos').toBe(true);
    const campo = formulario.getByRole('textbox', { name: 'Todos', exact: true });
    await expect(formulario.getByText('Nº Contrato', { exact: true })).toBeVisible();
    await campo.fill(numero);
    await campo.press('Tab');
    await expect.poll(async () => (await campo.inputValue()) === numero,
        { message: 'O campo deve aceitar o número completo da consulta' }).toBe(true);
    await buscar(page);
    consultas.set(page, { numero });
}

Given('que o contrato e a licença de teste do Monitor estão configurados', async () => {
    test.skip(!process.env.GCONF_MONITOR_CONTRATO_TESTE?.trim() || !process.env.GCONF_MONITOR_LICENCA_TESTE?.trim(),
        'Configure GCONF_MONITOR_CONTRATO_TESTE e GCONF_MONITOR_LICENCA_TESTE com o número do contrato e o ID da licença correspondente.');
});

When('busco pelo número configurado do contrato de teste', async ({ page }) => {
    await buscarPorContrato(page, process.env.GCONF_MONITOR_CONTRATO_TESTE.trim());
});

Then('o monitor apresenta o contrato e a licença de teste consultados', async ({ page }) => {
    const { numero } = consultas.get(page);
    const tabela = tabelaDoMonitor(page);
    const id = process.env.GCONF_MONITOR_LICENCA_TESTE.trim();
    const linhas = linhasDeDados(tabela);
    // O mesmo contrato pode ter mais de uma licença: não suponha cardinalidade 1.
    // A grade inicial pode continuar visível enquanto a consulta filtrada é processada.
    const contrato = page.locator('[data-field="nr_contrato"]').and(
        page.getByRole('gridcell', { name: numero, exact: true }));
    await expect(linhas.filter({ has: contrato }).first(), 'Aguardar o contrato solicitado')
        .toBeVisible({ timeout: 15000 });
    expect(await conferirColuna(tabela, /^Contrato(?:\s|$)/i, valor => valor === numero),
        'A coluna Contrato deve estar visível e respeitar a consulta').toBe(true);
    const colunaLicenca = tabela.getByRole('columnheader', { name: /^Licença(?:\s|$)/i });
    await expect(colunaLicenca).toHaveCount(1);
    const indice = await colunaLicenca.getAttribute('aria-colindex');
    expect(indice).toMatch(/^\d+$/);
    const alvo = page.locator('[role="gridcell"][aria-colindex="' + indice + '"]').and(page.getByRole('gridcell', { name: id, exact: true }));
    await expect(linhas.filter({ has: alvo }), 'O contrato consultado deve conter a licença configurada').toHaveCount(1);
    registrarNoCenario('Consulta por contrato retornou a licença esperada');
});

When('busco pelo número sintético de um contrato ausente', async ({ page }) => {
    const numero = String(randomInt(900_000, 1_000_000));
    registrarNoCenario(`Número sintético para busca sem resultado | ${numero}`);
    await buscarPorContrato(page, numero);
});

Then('o monitor apresenta a grade sem licenças para o número sintético', async ({ page }) => {
    const tabela = tabelaDoMonitor(page);
    await expect(tabela.getByText(semLinhasTexto, { exact: true }),
        'A consulta pelo número sintético deve retornar estado vazio').toBeVisible();
    await expect(linhasDeDados(tabela)).toHaveCount(0);
});

When('busco contratos na situação {string}', async ({ page }, situacao) => {
    await buscar(page);
    const coluna = tabelaDoMonitor(page).getByRole('columnheader', { name: /^Situação\b/i });
    await coluna.getByRole('button', { name: 'Filtrar', exact: true }).click();
    await page.getByRole('checkbox', { name: '(Selecionar tudo)', exact: true }).uncheck();
    await page.getByRole('checkbox', { name: situacao, exact: true }).check();
    await page.getByRole('button', { name: 'OK', exact: true }).click();
    await expect(page.getByRole('checkbox', { name: situacao, exact: true })).toBeHidden();
    consultas.set(page, { situacao });
});

Then('os resultados do monitor respeitam a situação {string}', async ({ page }, situacao) => {
    expect(consultas.get(page).situacao).toBe(situacao);
    const tabela = tabelaDoMonitor(page);
    await expect(linhasDeDados(tabela).first()).toBeVisible();
    const colunaExposta = await conferirColuna(tabela, /^Situação(?:\s|$)/i, valor =>
        situacoes.test(valor) && normalizarSituacao(valor) === normalizarSituacao(situacao));
    expect(colunaExposta, 'A situação das linhas retornadas deve estar disponível na grade').toBe(true);
    registrarNoCenario(`Busca concluída com a situação ${situacao}`);
});

When('busco contratos por data de {string} entre {string} e {string}', async ({ page }, tipo, inicio, fim) => {
    const formulario = formularioDoMonitor(page);
    await escolherEmpresaDeTeste(page, formulario);
    const grupos = gruposDeData(page);
    // A gravação expõe dois grupos idênticos. A ordem é início, depois fim.
    await expect(grupos, 'O formulário deve mostrar dois grupos de data').toHaveCount(2);
    await preencherData(grupos.nth(0), inicio);
    await preencherData(grupos.nth(1), fim);

    const campo = formulario.locator('#tp_data');
    await escolherOpcao(page, campo, tipo);
    await conferirSelecao(campo, tipo);
    await buscar(page);
    consultas.set(page, { inicio, fim });
});

Then('os resultados do monitor respeitam o período de {string}', async ({ page }, tipo) => {
    const { inicio, fim } = consultas.get(page);
    await conferirSelecao(formularioDoMonitor(page).locator('#tp_data'), tipo);
    const grupos = gruposDeData(page);
    await expect(grupos).toHaveCount(2);
    await conferirData(grupos.nth(0), inicio);
    await conferirData(grupos.nth(1), fim);
    const tabela = tabelaDoMonitor(page);
    const possuiLinhas = await conferirVazioOuLinhas(tabela);
    test.skip(!possuiLinhas,
        `Filtro de ${tipo} aplicado, mas não há registros para comprovar as datas retornadas.`);

    const colunaExposta = await conferirColuna(tabela, padroesColunasDeData[tipo], valor => {
        const data = lerData(valor);
        return Number.isFinite(data) && data >= lerData(inicio) && data <= lerData(fim);
    });
    test.skip(!colunaExposta,
        `Filtro de ${tipo} aplicado, mas a grade não disponibiliza a coluna para validação por registro.`);
    registrarNoCenario(`Busca de ${tipo} validada no período de ${inicio} a ${fim}`);
});


