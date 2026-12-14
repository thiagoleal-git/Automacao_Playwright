const { randomInt } = require('node:crypto');
const { expect, test } = require('@playwright/test');
const { createBdd } = require('playwright-bdd');
const { abrirMonitorDeContratos } = require('../../../Recursos/monitor-de-contratos');
const { registrarNoCenario } = require('../../../Recursos/identificar-cenario');

const { Given, When, Then } = createBdd();

const consultas = new WeakMap();
const tabelaId = '#contract_monitor_table';
const semLinhasTexto = 'Nenhuma linha';
const situacoes = /^(?:bloquead[oa]|cancelad[oa]|pendente|ativ[oa])$/i;
const padroesColunasDeData = {
    Liberação: /libera[çc][ãa]o/i,
    Vencimento: /vencimento/i,
    Emissão: /emiss[ãa]o/i,
};

function tabelaDoMonitor(page) {
    return page.locator(tabelaId);
}

function formularioDoMonitor(page) {
    return page.locator('form').filter({
        has: page.getByRole('button', { name: 'Buscar', exact: true }),
    });
}

function linhasDeDados(tabela) {
    return tabela.getByRole('row').filter({ has: tabela.page().getByRole('gridcell') });
}

function campoSituacao(formulario) {
    return formulario.getByRole('combobox', { name: 'Todas', exact: true });
}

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

    const seletor = formulario.getByRole('combobox', { name: 'Todos', exact: true });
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

// O Codegen não inclui a URL da API. Dê preferência às transições da própria grade;
// só aceite a rede como alternativa em consulta fetch/XHR de contratos ou licenças.
function requisicaoDeConsulta(request) {
    return ['fetch', 'xhr'].includes(request.resourceType())
        && /(?:contrat|contract|licen[cçs])/i.test(new URL(request.url()).pathname);
}

async function observarGrade(tabela) {
    return tabela.evaluateHandle(raiz => {
        const seletorCarregamento = '.MuiDataGrid-loadingOverlay,[role="progressbar"],[aria-busy="true"]';
        const seletorResultados = '[role="rowgroup"],[data-rowindex],.MuiDataGrid-overlay,.MuiDataGrid-overlayWrapper';
        const estado = { atualizou: false, carregou: false };
        const estaCarregando = () => raiz.matches(seletorCarregamento)
            || Array.from(raiz.querySelectorAll(seletorCarregamento)).some(item => item.getClientRects().length > 0);
        const contemResultado = no => no.nodeType === Node.ELEMENT_NODE
            && (no.matches(seletorResultados) || no.querySelector(seletorResultados));
        const observador = new MutationObserver(mudancas => {
            estado.carregou ||= estaCarregando();
            estado.atualizou ||= mudancas.some(({ type, target, addedNodes, removedNodes }) =>
                type === 'childList' && (target.parentElement?.closest('[role="rowgroup"]')
                    || target.nodeType === Node.ELEMENT_NODE && target.matches('[role="rowgroup"],[data-rowindex]')
                    || [...addedNodes, ...removedNodes].some(contemResultado)));
        });
        observador.observe(raiz, { childList: true, subtree: true, attributes: true, attributeFilter: ['aria-busy'] });
        return {
            ler: () => ({ ...estado, carregando: estaCarregando() }),
            desligar: () => observador.disconnect(),
        };
    });
}

async function buscar(page) {
    const tabela = tabelaDoMonitor(page);
    const buscar = formularioDoMonitor(page).getByRole('button', { name: 'Buscar', exact: true });
    const observacao = await observarGrade(tabela);
    const pendentes = new Set();
    let concluidas = 0;
    let falhas = 0;
    const aoIniciar = request => {
        if (requisicaoDeConsulta(request)) {
            pendentes.add(request);
        }
    };
    const aoConcluir = async request => {
        if (!pendentes.has(request)) {
            return;
        }
        try {
            const resposta = await request.response();
            if (resposta?.ok()) {
                concluidas++;
            } else {
                falhas++;
            }
        } catch {
            falhas++;
        } finally {
            pendentes.delete(request);
        }
    };
    const aoFalhar = request => {
        if (pendentes.delete(request)) {
            falhas++;
        }
    };

    page.on('request', aoIniciar);
    page.on('requestfinished', aoConcluir);
    page.on('requestfailed', aoFalhar);
    try {
        await buscar.click();
        await expect.poll(async () => {
            const { atualizou, carregou, carregando } = await observacao.evaluate(estado => estado.ler());
            const linhas = await linhasDeDados(tabela).count();
            const vazio = await tabela.getByText(semLinhasTexto, { exact: true }).isVisible();
            return {
                processouBusca: Boolean(atualizou || carregou || concluidas > 0),
                resultadoRecebido: (linhas > 0) !== vazio,
                carregando,
                requisicoesPendentes: pendentes.size,
                requisicoesComFalha: falhas,
            };
        }, {
            timeout: 10000,
            message: 'Buscar deve atualizar o Monitor de Contratos e concluir com linhas ou estado vazio',
        }).toEqual({
            processouBusca: true,
            resultadoRecebido: true,
            carregando: false,
            requisicoesPendentes: 0,
            requisicoesComFalha: 0,
        });
    } finally {
        page.off('request', aoIniciar);
        page.off('requestfinished', aoConcluir);
        page.off('requestfailed', aoFalhar);
        await observacao.evaluate(estado => estado.desligar()).catch(() => {});
        await observacao.dispose();
    }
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

async function buscarPorLicenca(page, numero) {
    const formulario = formularioDoMonitor(page);
    await escolherEmpresaDeTeste(page, formulario);
    expect(/^\d+$/.test(numero), 'A licença de teste deve conter somente dígitos').toBe(true);
    const campo = formulario.getByRole('textbox', { name: 'Todos', exact: true });
    await campo.fill(numero);
    await expect.poll(async () => (await campo.inputValue()) === numero,
        { message: 'O campo deve aceitar o número completo da consulta' }).toBe(true);
    await buscar(page);
    consultas.set(page, { numero });
}

Given('que a licença sintética do Monitor está configurada', async () => {
    test.skip(!process.env.GCONF_MONITOR_LICENCA_TESTE?.trim(),
        'Configure GCONF_MONITOR_LICENCA_TESTE com uma licença sintética existente em homologação.');
});

When('busco pelo número configurado da licença de teste', async ({ page }) => {
    await buscarPorLicenca(page, process.env.GCONF_MONITOR_LICENCA_TESTE.trim());
});

Then('o monitor apresenta somente a licença de teste consultada', async ({ page }) => {
    const { numero } = consultas.get(page);
    const tabela = tabelaDoMonitor(page);
    await expect(linhasDeDados(tabela), 'A licença de teste configurada deve existir').toHaveCount(1);
    const confereLicenca = await conferirColuna(tabela, /^Licença(?:\s|$)/i, valor => valor === numero);
    expect(confereLicenca, 'A coluna Licença deve estar visível para validar a fixture').toBe(true);
    registrarNoCenario('Consulta pela fixture de licença retornou somente o registro esperado');
});

When('busco pelo número sintético de uma licença ausente', async ({ page }) => {
    const numero = String(randomInt(900_000, 1_000_000));
    registrarNoCenario(`Número sintético para busca sem resultado | ${numero}`);
    await buscarPorLicenca(page, numero);
});

Then('o monitor apresenta a grade sem licenças para o número sintético', async ({ page }) => {
    const tabela = tabelaDoMonitor(page);
    await expect(tabela.getByText(semLinhasTexto, { exact: true }),
        'A consulta pelo número sintético deve retornar estado vazio').toBeVisible();
    await expect(linhasDeDados(tabela)).toHaveCount(0);
});

When('busco contratos na situação {string}', async ({ page }, situacao) => {
    const formulario = formularioDoMonitor(page);
    await escolherOpcao(page, campoSituacao(formulario), situacao);
    await conferirSelecao(campoSituacao(formulario), situacao);
    await buscar(page);
});

Then('os resultados do monitor respeitam a situação {string}', async ({ page }, situacao) => {
    await conferirSelecao(campoSituacao(formularioDoMonitor(page)), situacao);
    const tabela = tabelaDoMonitor(page);
    if (await conferirVazioOuLinhas(tabela)) {
        const colunaExposta = await conferirColuna(tabela, /^Situação(?:\s|$)/i, valor =>
            situacoes.test(valor) && normalizarSituacao(valor) === normalizarSituacao(situacao));
        expect(colunaExposta, 'A situação das linhas retornadas deve estar disponível na grade').toBe(true);
    }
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

    const campo = formulario.getByRole('combobox', { name: 'Select...', exact: true });
    await escolherOpcao(page, campo, tipo);
    await expect(formulario.getByLabel(tipo, { exact: true }), 'O tipo de data selecionado deve estar no formulário').toBeVisible();
    await buscar(page);
    consultas.set(page, { inicio, fim });
});

Then('os resultados do monitor respeitam o período de {string}', async ({ page }, tipo) => {
    const { inicio, fim } = consultas.get(page);
    await expect(formularioDoMonitor(page).getByLabel(tipo, { exact: true })).toBeVisible();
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
