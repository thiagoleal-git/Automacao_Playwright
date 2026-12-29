// Diagnóstico interativo do CT19: altera somente o estado dos formulários.
// Nunca executa Salvar, Publicar, Aplicar ou Carregar Contrato.
const fs = require('node:fs');
const path = require('node:path');
const { chromium } = require('playwright');
const { expect } = require('@playwright/test');
const { dadosGCONF, loginGCONF } = require('../login');
const { preencherVinculos } = require('./licenca');
const { formularioLicenca } = require('../formulario-licenca');

const seletores = {
    tipo: '#lic_at_tipo_licenca',
    hospedagem: '#lic_at_tipo_hospedagem',
    classificacao: '#lic_tp_classificacao',
    situacao: '#lic_at_status_licenca',
    mes: '#lic_cd_mes_reajuste',
    dia: '#lic_dd_faturamento',
};
const caminhoMassa = path.join(__dirname, '../../../Config_Geral/Variaveis/dados_ciclo_contrato.local.json');
const saida = path.resolve('test-results', 'diagnostico-regras-ct19-' + Date.now() + '.json');
const resultado = { estados: [], listas: [], erros: [] };

function gravarEvidencia() {
    fs.mkdirSync(path.dirname(saida), { recursive: true });
    fs.writeFileSync(saida, JSON.stringify(resultado, null, 2) + '\n', 'utf8');
}

function registrarErro(etapa, erro) {
    resultado.erros.push({ etapa, erro: erro.message });
    gravarEvidencia();
    console.error('FALHA_DESCOBERTA | ' + etapa + ' | ' + erro.message);
}

async function menu(page, nome) {
    await page.getByRole('button', { name: nome, exact: true }).click({ timeout: 15000 });
}

async function listarOpcoes(page, form, seletor) {
    const campo = form.locator(seletor);
    const quantidade = await campo.count();
    if (quantidade !== 1) return { estado: quantidade ? 'ambiguo' : 'ausente', opcoes: [] };
    if (!await campo.isVisible()) return { estado: 'oculto', opcoes: [] };
    if (!await campo.isEnabled()) return { estado: 'desabilitado', opcoes: [] };
    if (await campo.evaluate(e => e.tagName === 'SELECT')) {
        const opcoes = await campo.evaluate(e => Array.from(e.options).map(o => ({
            texto: o.textContent.trim(), habilitado: !o.disabled,
        })));
        return { estado: 'habilitado', opcoes };
    }

    try {
        await campo.click({ timeout: 8000 });
        const opcoes = page.getByRole('option').filter({ visible: true });
        await opcoes.first().waitFor({ state: 'visible', timeout: 5000 });
        const itens = await opcoes.evaluateAll(es => es.map(e => ({
            texto: e.innerText.trim(),
            habilitado: !e.disabled && e.getAttribute('aria-disabled') !== 'true',
        })));
        return { estado: 'habilitado', opcoes: itens };
    } catch (erro) {
        return { estado: 'lista-nao-identificada', opcoes: [], erro: erro.message };
    } finally {
        if (await campo.getAttribute('aria-expanded') === 'true'
            || await page.getByRole('listbox').filter({ visible: true }).count()) {
            await page.keyboard.press('Escape');
        }
    }
}

function habilitadas(lista) {
    return [...new Set(lista.opcoes.filter(o => o.habilitado && o.texto).map(o => o.texto))];
}

async function escolher(page, form, seletor, nome) {
    const campo = form.locator(seletor);
    await expect(campo, 'Controle único: ' + seletor).toHaveCount(1);
    await expect(campo).toBeEnabled();
    if (await campo.evaluate(e => e.tagName === 'SELECT')) {
        await campo.selectOption({ label: nome });
        return;
    }
    const atual = await campo.evaluate(e => (e.value || e.innerText || '').trim());
    if (atual === nome) return;
    await campo.click();
    const opcao = page.getByRole('option', { name: nome, exact: true }).filter({ visible: true });
    await expect(opcao, 'Opção única: ' + nome).toHaveCount(1, { timeout: 10000 });
    await opcao.click();
}

async function capturar(nome, raiz) {
    await expect(raiz, 'A tela diagnosticada precisa permanecer visível').toBeVisible();
    // Pequena janela de estabilização apenas para o inventário, não uma asserção funcional.
    await raiz.page().waitForTimeout(350);
    const elementos = await raiz.locator('input,select,textarea,button,[role=combobox],[role=spinbutton],[role=checkbox],[role=group]')
        .evaluateAll(es => es.filter(e => e.getClientRects().length && e.type !== 'password').map(e => {
            const referencias = (e.getAttribute('aria-labelledby') || '').split(/\s+/)
                .map(id => document.getElementById(id)?.innerText?.trim()).filter(Boolean);
            const rotulo = e.getAttribute('aria-label') || referencias.join(' ')
                || Array.from(e.labels || []).map(l => l.innerText).join(' ')
                || e.closest('.MuiFormControl-root')?.querySelector('label')?.innerText
                || e.innerText?.trim().slice(0, 140);
            const aplicavel = ['INPUT', 'SELECT', 'TEXTAREA'].includes(e.tagName);
            return {
                id: e.id, tag: e.tagName, role: e.getAttribute('role'), tipo: e.type,
                rotulo, valor: aplicavel ? e.value : e.getAttribute('aria-valuenow'),
                valorAcessivel: e.getAttribute('aria-valuetext'),
                habilitado: !e.matches(':disabled') && !e.closest('[aria-disabled=true]'),
                obrigatorio: !!e.required || e.getAttribute('aria-required') === 'true',
                somenteLeitura: !!e.readOnly || e.getAttribute('aria-readonly') === 'true',
                marcado: e.type === 'checkbox' || e.type === 'radio' ? e.checked : e.getAttribute('aria-checked'),
                min: e.min || e.getAttribute('aria-valuemin'), max: e.max || e.getAttribute('aria-valuemax'),
                maxLength: aplicavel ? e.maxLength : undefined,
                placeholder: e.getAttribute('placeholder'),
            };
        }));
    const colunas = await raiz.getByRole('columnheader').evaluateAll(es => es.map(e => ({
        texto: e.innerText.trim(), campo: e.getAttribute('data-field'), indice: e.getAttribute('aria-colindex'),
    })));
    resultado.estados.push({ nome, elementos, colunas });
    gravarEvidencia();
    console.log(nome + ' | CONTROLES=' + elementos.length + ' | COLUNAS=' + colunas.length);
}

async function executar() {
    const massa = JSON.parse(fs.readFileSync(caminhoMassa, 'utf8'));
    const origem = new URL(dadosGCONF().url).origin;
    if (massa.origemHomologacao !== origem) throw new Error('A origem do ambiente diverge da massa local.');
    for (const chave of ['empresa', 'clientePrincipal', 'cnpj']) {
        if (typeof massa[chave] !== 'string' || !massa[chave].trim() || massa[chave].startsWith('<')) {
            throw new Error('Preencha ' + chave + ' na massa local.');
        }
    }

    const browser = await chromium.launch({ headless: process.argv.includes('--headless'), slowMo: 100 });
    try {
        const page = await browser.newPage();
        await loginGCONF(page);
        const dashboard = page.getByText('Dashboard de atendimento', { exact: true });
        await dashboard.waitFor({ state: 'visible', timeout: 30000 });
        if (new URL(page.url()).origin !== origem) throw new Error('A página autenticada não pertence à homologação.');
        const home = page.url();
        console.log('LOGIN=OK');

        async function abrirTela(nome) {
            await page.goto(home);
            await dashboard.waitFor({ state: 'visible', timeout: 15000 });
            await menu(page, nome);
        }

        async function abrirNovaLicenca() {
            await abrirTela('Monitor de Contratos');
            await menu(page, 'Nova licença');
            const form = formularioLicenca(page);
            await expect(form, 'Identificar um único formulário de licença aberto').toHaveCount(1, { timeout: 15000 });
            await expect(form).toBeVisible();
            if (!resultado.navegacaoFormulario) {
                // O cabeçalho pode conter botões de navegação fora do corpo dos campos.
                // Inventaria nomes acessíveis/atributos sem clicar ou descartar o rascunho.
                resultado.navegacaoFormulario = {
                    botoes: await page.getByRole('button').filter({ visible: true }).evaluateAll(es => es.map(e => ({
                        texto: e.innerText.trim(), ariaLabel: e.getAttribute('aria-label'),
                        title: e.getAttribute('title'), id: e.id,
                    }))),
                    fecharNaPagina: await page.getByRole('button', { name: 'Fechar', exact: true }).filter({ visible: true }).count(),
                    fecharNoFormulario: await form.getByRole('button', { name: 'Fechar', exact: true }).filter({ visible: true }).count(),
                    voltarNaPagina: await page.getByRole('button', { name: 'Voltar', exact: true }).filter({ visible: true }).count(),
                };
                await capturar('Nova Licença | SEM PREENCHIMENTO', form);
            }
            // Usa a mesma função do caso real, sem criar a licença.
            await preencherVinculos(page, form, massa);
            console.log('VINCULO_CLIENTE=CONFIRMADO');
            return form;
        }

        let form = await abrirNovaLicenca();
        const tipos = await listarOpcoes(page, form, seletores.tipo);
        resultado.listas.push({ etapa: 'Tipos de licença', ...tipos });
        gravarEvidencia();
        const nomesTipos = habilitadas(tipos);
        console.log('TIPOS=' + JSON.stringify(nomesTipos));
        if (!nomesTipos.length) throw new Error('TIPOS_NAO_IDENTIFICADOS');

        for (const [indiceTipo, tipo] of nomesTipos.entries()) {
            try {
                if (indiceTipo > 0) form = await abrirNovaLicenca();
                await escolher(page, form, seletores.tipo, tipo);
                await capturar(tipo + ' | PADRAO', form);

                const hospedagens = await listarOpcoes(page, form, seletores.hospedagem);
                resultado.listas.push({ etapa: tipo + ' | HOSPEDAGENS', ...hospedagens });
                const nomesHospedagem = habilitadas(hospedagens);
                console.log(tipo + ' | HOSPEDAGENS=' + JSON.stringify(nomesHospedagem));
                if (hospedagens.estado === 'lista-nao-identificada' || hospedagens.estado === 'ambiguo') {
                    registrarErro(tipo + ' | HOSPEDAGENS', new Error(hospedagens.erro || hospedagens.estado));
                }

                const variantes = nomesHospedagem.length ? nomesHospedagem : [null];
                for (const [indice, hospedagem] of variantes.entries()) {
                    const prefixo = tipo + ' | ' + (hospedagem || 'SEM OPCAO SELECIONADA');
                    try {
                        // Cada variante adicional começa com formulário novo, sem herdar Prime ou outros valores.
                        if (indice > 0) {
                            form = await abrirNovaLicenca();
                            await escolher(page, form, seletores.tipo, tipo);
                        }
                        if (hospedagem) await escolher(page, form, seletores.hospedagem, hospedagem);
                        await capturar(prefixo + ' | PRIME PADRAO', form);
                        for (const chave of ['classificacao', 'situacao', 'mes', 'dia']) {
                            const lista = await listarOpcoes(page, form, seletores[chave]);
                            resultado.listas.push({ etapa: prefixo + ' | ' + chave, ...lista });
                        }
                        gravarEvidencia();

                        const prime = form.getByRole('checkbox', { name: 'Prime', exact: true });
                        if (await prime.count() === 1 && await prime.isVisible() && await prime.isEnabled()) {
                            const anterior = await prime.isChecked();
                            await prime.setChecked(!anterior);
                            await capturar(prefixo + ' | PRIME ' + !anterior, form);
                            for (const chave of ['classificacao', 'situacao', 'mes', 'dia']) {
                                const lista = await listarOpcoes(page, form, seletores[chave]);
                                resultado.listas.push({ etapa: prefixo + ' | PRIME ' + !anterior + ' | ' + chave, ...lista });
                            }
                            gravarEvidencia();
                        }
                    } catch (erro) {
                        registrarErro(prefixo, erro);
                    }
                }
            } catch (erro) {
                registrarErro(tipo, erro);
            }
        }

        for (const tela of ['Reajuste de Contrato', 'Comissão de Contrato']) {
            try {
                await abrirTela(tela);
                await capturar(tela, page.locator('body'));
                if (tela === 'Reajuste de Contrato') {
                    const buscar = page.getByRole('button', { name: 'Buscar', exact: true }).filter({ visible: true });
                    if (await buscar.count() === 1 && await buscar.isEnabled()) {
                        await buscar.click();
                        await capturar(tela + ' | APOS BUSCAR (somente consulta)', page.locator('body'));
                    }
                }
            } catch (erro) {
                registrarErro(tela, erro);
            }
        }
    } finally {
        await browser.close();
    }
}

executar().catch(erro => {
    registrarErro('GERAL', erro);
}).finally(() => {
    gravarEvidencia();
    console.log('ESTADOS_CAPTURADOS=' + resultado.estados.length);
    console.log('ERROS=' + resultado.erros.length);
    console.log('ARQUIVO=' + saida);
    if (resultado.erros.length) process.exitCode = 1;
});
