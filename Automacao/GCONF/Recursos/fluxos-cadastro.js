// Utilitários compartilhados para os fluxos gravados em 11/12/2026.
// Os testes usam exclusivamente homologação e não incorporam senhas da gravação.
const { randomInt } = require('node:crypto');
const { expect, test } = require('@playwright/test');
const { loginGCONF } = require('./login');
const { registrarNoCenario } = require('./identificar-cenario');
const { preencherCamposEmOrdemVariada } = require('./preencher-campos');

function valorAmbiente(chave) {
    return (process.env[chave] || '').trim();
}

function exigeAmbiente(chaves) {
    const ausentes = chaves.filter(chave => !valorAmbiente(chave));
    test.skip(ausentes.length > 0, 'Configurar variáveis de homologação: ' + ausentes.join(', '));
}

function permiteGravacao() {
    test.skip(valorAmbiente('GCONF_PERMITIR_GRAVACAO_NOVOS') !== 'SIM',
        'Cadastros novos exigem GCONF_PERMITIR_GRAVACAO_NOVOS=SIM em homologação.');
}

function permiteLicenca() {
    permiteGravacao();
    test.skip(valorAmbiente('GCONF_PERMITIR_GRAVACAO_LICENCA') !== 'SIM',
        'Criação/edição de licenças exige autorização explícita.');
}

function habilitarExploratorios() {
    test.skip(valorAmbiente('GCONF_EXECUTAR_EXPLORATORIOS') !== 'SIM',
        'Regra negativa ainda não comprovada; execute exploratoriamente com GCONF_EXECUTAR_EXPLORATORIOS=SIM.');
}

function nomeUnico(prefixo) {
    return (prefixo + ' ' + randomInt(100000, 1000000)).toUpperCase();
}

function inteiroAleatorio(min, max) {
    return String(randomInt(min, max + 1));
}

async function entrarNoCadastro(page, titulo) {
    await loginGCONF(page);
    await expect(page).not.toHaveURL(/\/login\/?(?:[?#]|$)/);
    await page.getByRole('button', { name: 'Cadastros', exact: true }).click();
    await page.getByRole('button', { name: titulo, exact: true }).click();
}

async function entrarNoMenu(page, titulo) {
    await loginGCONF(page);
    await expect(page).not.toHaveURL(/\/login\/?(?:[?#]|$)/);
    await page.getByRole('button', { name: titulo, exact: true }).click();
}

function formulario(page, seletorPrincipal) {
    const elemento = page.locator(seletorPrincipal);
    const modal = page.getByRole('dialog').filter({ has: elemento });
    return modal;
}

async function selecionarOpcao(page, disparador, nome) {
    await disparador.click();
    const opcao = page.getByRole('option', { name: nome, exact: true });
    const label = page.getByLabel(nome, { exact: true });
    if (await opcao.count()) {
        await opcao.first().click();
    } else {
        await expect(label, 'Opção ' + nome + ' deve existir no cadastro').toBeVisible();
        await label.first().click();
    }
}

async function mudarCheckbox(page, nome, marcado) {
    const caixa = page.getByRole('checkbox', { name: nome, exact: true });
    if (marcado) await caixa.check();
    else await caixa.uncheck();
    await expect(caixa).toBeChecked({ checked: marcado });
}

function linhaExata(page, nome, tabela) {
    const escopo = tabela ? page.locator(tabela) : page.getByRole('grid');
    return escopo.getByRole('row').filter({
        has: page.getByRole('gridcell', { name: nome, exact: true }),
    });
}

async function procurarEEditar(page, nome, seletorPrincipal, tabela) {
    const linha = linhaExata(page, nome, tabela);
    await expect(linha, 'Deve localizar somente o cadastro gerado nesta execução').toHaveCount(1);
    const acao = linha.locator('.MuiDataGrid-actionsCell button');
    await expect(acao.first(), 'Ação de edição deve existir na linha exata').toBeVisible();
    await acao.first().click();

    if (!(await page.locator(seletorPrincipal).isVisible().catch(() => false))) {
        const editar = page.getByRole('menuitem', { name: 'Editar', exact: true });
        await expect(editar, 'Menu Editar deve estar disponível').toBeVisible();
        await editar.click();
    }
    await expect(page.locator(seletorPrincipal)).toBeVisible();
}

async function salvarEConferir(page, contexto, mensagem) {
    const alvo = contexto && await contexto.count() ? contexto : page.locator('body');
    await alvo.getByRole('button', { name: 'Salvar', exact: true }).click();
    if (mensagem) {
        await expect(page.getByText(mensagem, { exact: false }).first(),
            'Mensagem de confirmação após salvar').toBeVisible();
    }
}

async function conferirRejeicao(page, seletor, mensagem) {
    const campo = page.locator(seletor);
    await expect(campo, 'O campo inválido deve continuar acessível').toBeVisible();
    const invalido = await campo.evaluate(elemento => {
        const nativo = typeof elemento.matches === 'function' && elemento.matches(':invalid');
        const aria = elemento.getAttribute('aria-invalid') === 'true';
        const wrapper = elemento.closest('.MuiFormControl-root');
        const mui = Boolean(wrapper && wrapper.querySelector('.Mui-error'));
        return nativo || aria || mui;
    });
    const textoErro = page.getByText(/obrigat[oó]ri|inv[aá]lid|preencha|informe|necess[aá]ri|incorret/i);
    const erroVisivel = await textoErro.first().isVisible().catch(() => false);
    expect(invalido || erroVisivel,
        mensagem || 'Deve existir indicação de erro de preenchimento').toBeTruthy();
}

async function preencherVariado(grupo, campos) {
    await preencherCamposEmOrdemVariada(grupo, campos);
}

function registrarDados(rotulo, dados) {
    // Evita registrar senhas e outros dados sensíveis.
    registrarNoCenario(rotulo + ' | ' + JSON.stringify(dados));
}

module.exports = {
    valorAmbiente, exigeAmbiente, permiteGravacao, permiteLicenca,
    habilitarExploratorios, nomeUnico, inteiroAleatorio, entrarNoCadastro,
    entrarNoMenu, formulario, selecionarOpcao, mudarCheckbox, linhaExata,
    procurarEEditar, salvarEConferir, conferirRejeicao, preencherVariado,
    registrarDados,
};
