// Complementa o diagnóstico inicial com rótulos, máscaras e dependências reais.
// Apenas navegação e consultas; nunca pressiona a ação Salvar/Aplicar.
const fs = require('node:fs');
const path = require('node:path');
const { randomInt } = require('node:crypto');
const { chromium } = require('playwright');
const { expect } = require('@playwright/test');
const { dadosGCONF, loginGCONF } = require('../login');
const { formularioLicenca } = require('../formulario-licenca');
const { preencherVinculos } = require('./licenca');
const perfis = process.argv.includes('--pontual');

const contrato = process.argv.find(a => a.startsWith('--contrato='))?.split('=')[1];
const arquivo = path.resolve('test-results', 'diagnostico-detalhes-ct19-' + Date.now() + '.json');
const dados = { contratoConsultado: contrato, telas: [], erros: [] };
const caminhoMassa = path.join(__dirname, '../../../Config_Geral/Variaveis/dados_ciclo_contrato.local.json');

function gravar() {
    fs.mkdirSync(path.dirname(arquivo), { recursive: true });
    fs.writeFileSync(arquivo, JSON.stringify(dados, null, 2) + '\n', 'utf8');
}
function erro(etapa, e) {
    dados.erros.push({ etapa, erro: e.message });
    console.error('FALHA_DESCOBERTA | ' + etapa + ' | ' + e.message);
    gravar();
}
function escapar(texto) { return texto.replace(/[.*+?^\${}()|[\]\\]/g, '\\$&'); }

async function inventariar(nome, raiz) {
    await expect(raiz).toBeVisible();
    await raiz.page().waitForTimeout(300);
    const controles = await raiz.locator('input,select,textarea,[role=group],[role=spinbutton],button')
        .evaluateAll(es => es.filter(e => e.getClientRects().length && e.type !== 'password').map(e => {
            const contexto = [];
            // Preserva textos curtos dos ancestrais do controle. Alguns rótulos
            // são externos ao componente MUI e não aparecem em aria-label.
            if (e.id || e.getAttribute('role') === 'group') {
                for (let n = e, i = 0; n && i < 6; n = n.parentElement, i++) {
                    const texto = (n.innerText || '').trim();
                    contexto.push({
                        tag: n.tagName, id: n.id, role: n.getAttribute('role'),
                        ariaLabel: n.getAttribute('aria-label'), ariaLabelledBy: n.getAttribute('aria-labelledby'),
                        rotulos: Array.from(n.querySelectorAll('label,legend')).map(l => l.innerText.trim()).filter(Boolean).slice(0, 8),
                        texto: texto.length <= 220 ? texto : null,
                        vizinhoAnterior: (n.previousElementSibling?.innerText || '').trim().slice(0, 120),
                    });
                }
            }
            return {
                id: e.id, tag: e.tagName, role: e.getAttribute('role'), tipo: e.type,
                label: e.getAttribute('aria-label'), labelledby: e.getAttribute('aria-labelledby'),
                labels: Array.from(e.labels || []).map(l => l.innerText.trim()),
                texto: e.tagName === 'BUTTON' || e.getAttribute('role') === 'group' ? e.innerText.trim().slice(0, 180) : undefined,
                valor: e.value ?? e.getAttribute('aria-valuenow'), valorAcessivel: e.getAttribute('aria-valuetext'),
                required: !!e.required || e.getAttribute('aria-required') === 'true',
                disabled: e.matches(':disabled') || !!e.closest('[aria-disabled=true]'),
                readonly: !!e.readOnly, maxLength: e.maxLength, placeholder: e.getAttribute('placeholder'),
                contexto,
            };
        }));
    const cabecalhos = await raiz.getByRole('columnheader').evaluateAll(es => es.map(e => ({
        texto: e.innerText.trim(), campo: e.getAttribute('data-field'), indice: e.getAttribute('aria-colindex'),
    })));
    const grades = await raiz.getByRole('grid').evaluateAll(es => es.map(e => ({
        id: e.id, colunas: e.getAttribute('aria-colcount'), linhas: e.getAttribute('aria-rowcount'),
    })));
    const r = { nome, controles, cabecalhos, grades };
    dados.telas.push(r);
    gravar();
    console.log(nome + ' | CONTROLES=' + controles.length + ' | COLUNAS_VISIVEIS=' + cabecalhos.length);
    return r;
}

async function selecionar(page, controle, nome) {
    await expect(controle).toHaveCount(1);
    if (await controle.evaluate(e => (e.value || e.innerText || '').trim()) === nome) return;
    await controle.click();
    const opcao = page.getByRole('option', { name: nome, exact: true }).filter({ visible: true });
    await expect(opcao).toHaveCount(1, { timeout: 12000 });
    await opcao.click();
    await expect(controle).toHaveValue(nome);
}

async function pesquisarSugestao(page, controle, busca, padrao) {
    await expect(controle).toHaveCount(1);
    await expect(controle).toBeEditable();
    await controle.click();
    await controle.fill(busca);
    const opcoes = page.locator('[role=option],[role=listbox] li,.MuiAutocomplete-option').filter({ visible: true });
    const alvo = opcoes.filter({ hasText: padrao });
    await alvo.first().waitFor({ timeout: 8000 }).catch(() => {});
    const correspondencias = await alvo.allTextContents();
    return { alvo, correspondencias, opcoes: (await opcoes.allTextContents()).slice(0, 20) };
}

async function cabecalhosAposRolagem(page, grade, nome) {
    const scroller = grade.locator('.MuiDataGrid-virtualScroller');
    if (await scroller.count() !== 1) return;
    const max = await scroller.evaluate(e => Math.max(0, e.scrollWidth - e.clientWidth));
    if (!max) return;
    // A grade virtualiza as colunas: consulta os trechos intermediário e final.
    for (const posicao of [Math.round(max / 2), max]) {
        await scroller.evaluate((e, x) => { e.scrollLeft = x; }, posicao);
        await page.waitForTimeout(400);
        const colunas = await grade.getByRole('columnheader').evaluateAll(es => es.map(e => ({
            texto: e.innerText.trim(), campo: e.getAttribute('data-field'), indice: e.getAttribute('aria-colindex'),
        })));
        dados.telas.push({ nome: nome + ' | ROLAGEM ' + posicao, cabecalhos: colunas });
        gravar();
    }
    await scroller.evaluate(e => { e.scrollLeft = 0; });
}

async function executar() {
    if (!/^\d+$/.test(contrato || '')) throw Error('Informe --contrato=NUMERO para consultar uma licença previamente conhecida.');
    const massa = JSON.parse(fs.readFileSync(caminhoMassa, 'utf8'));
    if (massa.origemHomologacao !== new URL(dadosGCONF().url).origin) throw Error('AMBIENTE_DIVERGENTE');
    const b = await chromium.launch({ headless: process.argv.includes('--headless'), slowMo: 100 });
    try {
        const p = await b.newPage();
        await loginGCONF(p);
        const dashboard = p.getByText('Dashboard de atendimento', { exact: true });
        await dashboard.waitFor({ timeout: 30000 });
        if (new URL(p.url()).origin !== massa.origemHomologacao) throw Error('AMBIENTE_DIVERGENTE');
        const home = p.url();
        console.log('LOGIN=OK');
        async function abrir(nome) {
            await p.goto(home);
            await dashboard.waitFor({ timeout: 15000 });
            await p.getByRole('button', { name: nome, exact: true }).click({ timeout: 15000 });
        }

        try {
            await abrir('Monitor de Contratos');
            await p.getByRole('button', { name: 'Nova licença', exact: true }).click();
            const f = formularioLicenca(p);
            await expect(f).toHaveCount(1, { timeout: 15000 });
            await inventariar('Nova Licença | Inicial e rótulos das datas', f);
            await preencherVinculos(p, f, massa);
            await selecionar(p, f.locator('#lic_at_tipo_licenca'), massa.licenca.tipo);
            await selecionar(p, f.locator('#lic_at_tipo_hospedagem'), 'Data center ACOM');
            await selecionar(p, f.locator('#lic_tp_classificacao'), massa.licenca.classificacao);
            await selecionar(p, f.locator('#lic_at_status_licenca'), 'Homologado');
            await selecionar(p, f.locator('#lic_cd_mes_reajuste'), massa.licenca.mes);
            await selecionar(p, f.locator('#lic_dd_faturamento'), String(massa.licenca.diaFaturamento));
            await f.locator('#lic_nr_usuarios').fill(String(massa.licenca.usuarios || 28));
            await f.locator('#lic_nr_contrato').fill(String(randomInt(10_000_000, 100_000_000)));
            const serie = f.locator('#lic_cd_serie');
            await serie.fill('12345');
            await serie.press('Tab');
            dados.serieSondagem = { entrada: '12345', aposBlur: await serie.inputValue() };
            console.log('SERIE_DIGITADA=12345 | RENDERIZADA=' + dados.serieSondagem.aposBlur);
            const prime = f.getByRole('checkbox', { name: 'Prime', exact: true });
            if (await prime.count() === 1 && await prime.isEnabled()) await prime.check();
            if (perfis) {
                dados.sondagensSerie = [];
                for (const entrada of ['2864', '1234']) {
                    await serie.fill(entrada);
                    const antesBlur = await serie.inputValue();
                    await serie.press('Tab');
                    const aposBlur = await serie.inputValue();
                    dados.sondagensSerie.push({ entrada, antesBlur, aposBlur });
                    if (aposBlur !== entrada) {
                        await serie.fill('');
                        await serie.pressSequentially(entrada);
                        const digitado = await serie.inputValue();
                        await serie.press('Tab');
                        dados.sondagensSerie.push({ entrada, metodo: 'teclado', antesBlur: digitado, aposBlur: await serie.inputValue() });
                    }
                }
                const emissao = f.locator('xpath=.//*[@role="group"][ancestor::*[preceding-sibling::*[1][normalize-space(.)="D. Emissão *"]]]');
                await expect(emissao).toHaveCount(1);
                const hoje = new Date();
                const partes = [['Day', String(hoje.getDate()).padStart(2, '0')],
                    ['Month', String(hoje.getMonth() + 1).padStart(2, '0')],
                    ['Year', String(hoje.getFullYear())]];
                for (const [nome, valor] of partes) await emissao.getByRole('spinbutton', { name: nome, exact: true }).fill(valor);
                await emissao.getByRole('spinbutton', { name: 'Year', exact: true }).press('Tab');
                dados.sondagemEmissao = await emissao.getByRole('spinbutton').evaluateAll(es => es.map(e => ({
                    nome: e.getAttribute('aria-label'), valor: e.getAttribute('aria-valuenow'), texto: e.innerText,
                })));
                gravar();
            }
            await inventariar('Nova Licença | Dados de rascunho, sem salvar', f);
            const segmento = f.locator('#lic_at_segmento');
            if (await segmento.isEnabled()) {
                await segmento.click();
                const lista = p.getByRole('option').filter({ visible: true });
                await lista.first().waitFor({ timeout: 5000 }).catch(() => {});
                dados.segmentosDisponiveis = await lista.allTextContents();
                await p.keyboard.press('Escape');
                gravar();
            }
        } catch (e) { erro('Nova Licença', e); }

        try {
            await abrir('Reajuste de Contrato');
            if (perfis) {
                const gradeInicial = p.getByRole('grid').filter({ has: p.getByRole('columnheader', { name: /^Contrato(?:\s|$)/i }) });
                await expect(gradeInicial).toHaveCount(1);
                const linhas = gradeInicial.getByRole('row').filter({ has: p.getByRole('gridcell') });
                await expect(linhas.first()).toBeVisible({ timeout: 15000 });
                dados.reajusteAmostra = await linhas.evaluateAll(es => es.slice(0, 3).map(e =>
                    Array.from(e.querySelectorAll('[role=gridcell]')).filter(c => /^(id_licenca|nr_contrato|cd_serie|vl_|pr_|dt_)/.test(c.getAttribute('data-field') || '')).map(c => ({ campo: c.getAttribute('data-field'), texto: c.innerText.trim() }))));
                const linhaAmostra = linhas.first();
                const caixa = linhaAmostra.getByRole('checkbox', { name: /^(Selecionar|Deselecionar) linha$/ });
                await expect(caixa).toBeEnabled();
                await caixa.check();
                await inventariar('Reajuste | Uma linha de referência marcada, sem salvar', p.locator('body'));
                await caixa.uncheck();
                gravar();
            }
            await p.locator('#nr_contrato').fill(contrato);
            if (perfis) {
                dados.buscaReajuste = { antes: await p.locator('#nr_contrato').inputValue() };
                await p.locator('#nr_contrato').press('Tab');
                dados.buscaReajuste.aposBlur = await p.locator('#nr_contrato').inputValue();
            }
            await p.locator('#bt_buscar').click();
            const linha = p.getByRole('row').filter({ has: p.getByRole('gridcell', { name: contrato, exact: true }) });
            await linha.first().waitFor({ timeout: 10000 }).catch(() => {});
            const n = await linha.count();
            dados.reajuste = { linhasEncontradas: n };
            console.log('REAJUSTE_LINHAS_CONTRATO=' + n);
            await inventariar('Reajuste | Consulta pelo número conhecido', p.locator('body'));
            if (n === 1) {
                dados.reajuste.celulas = await linha.getByRole('gridcell').evaluateAll(es => es.map(e => ({
                    campo: e.getAttribute('data-field'), texto: e.innerText.trim(),
                })));
                const caixa = linha.getByRole('checkbox', { name: 'Selecionar linha', exact: true });
                if (await caixa.count() === 1 && await caixa.isEnabled()) {
                    await caixa.check();
                    await inventariar('Reajuste | Uma linha selecionada, sem aplicar ou salvar', p.locator('body'));
                }
            }
            const grade = p.getByRole('grid').filter({ has: p.getByRole('columnheader', { name: /^Contrato(?:\s|$)/i }) });
            if (await grade.count() === 1) await cabecalhosAposRolagem(p, grade, 'Reajuste');
        } catch (e) { erro('Reajuste', e); }

        for (const cliente of [...new Set([massa.clientePrincipal, massa.empresa])]) {
            const registro = { pesquisa: cliente };
            dados.comissao ??= [];
            dados.comissao.push(registro);
            try {
                await abrir('Comissão de Contrato');
                const controle = p.locator('#client');
                const termo = cliente.split(/\s+/)[0];
                const exato = new RegExp('^\\s*' + escapar(cliente) + '\\s*$', 'i');
                let lista = await pesquisarSugestao(p, controle, termo, exato);
                if (!lista.correspondencias.length && termo !== cliente) {
                    lista = await pesquisarSugestao(p, controle, cliente, exato);
                }
                registro.opcoesCliente = lista.opcoes;
                registro.correspondenciasCliente = lista.correspondencias;
                if (lista.correspondencias.length !== 1) {
                    console.log('COMISSAO_CLIENTE_INEQUIVOCO=NAO | ' + cliente);
                    gravar();
                    continue;
                }
                await lista.alvo.click();
                const campoContrato = p.locator('#contract');
                await expect(campoContrato).toBeEnabled({ timeout: 10000 });
                const encontrado = await pesquisarSugestao(p, campoContrato, contrato,
                    new RegExp('(?<!\\d)' + escapar(contrato) + '(?!\\d)'));
                registro.opcoesContrato = encontrado.opcoes;
                registro.correspondenciasContrato = encontrado.correspondencias;
                console.log('COMISSAO_CONTRATOS_CORRESPONDENTES=' + encontrado.correspondencias.length + ' | ' + cliente);
                if (encontrado.correspondencias.length === 1) {
                    await encontrado.alvo.click();
                    await p.getByRole('button', { name: 'Carregar Contrato', exact: true }).click();
                    await p.getByRole('grid').first().waitFor({ timeout: 12000 }).catch(() => {});
                    await inventariar('Comissão | Contrato conhecido carregado, sem salvar', p.locator('body'));
                    if (perfis) {
                        registro.opcoesEditores = [];
                        const grade = p.getByRole('grid');
                        const seletores = [
                            ['comissionado', grade.getByRole('combobox').filter({ visible: true })],
                            ['indicador', p.locator('#partnerIndicator').filter({ visible: true })],
                        ];
                        for (const [nome, controle] of seletores) {
                            if (await controle.count() !== 1 || !await controle.isEnabled()) continue;
                            await controle.click();
                            const lista = p.getByRole('option').filter({ visible: true });
                            await lista.first().waitFor({ timeout: 5000 }).catch(() => {});
                            registro.opcoesEditores.push({ nome, opcoes: (await lista.allTextContents()).slice(0, 30) });
                            await p.keyboard.press('Escape');
                        }
                        gravar();
                    }
                }
                gravar();
            } catch (e) { erro('Comissão | ' + cliente, e); }
        }
    } finally { await b.close(); }
}

executar().catch(e => erro('GERAL', e)).finally(() => {
    gravar();
    console.log('ERROS=' + dados.erros.length);
    console.log('ARQUIVO=' + arquivo);
    if (dados.erros.length) process.exitCode = 1;
});

