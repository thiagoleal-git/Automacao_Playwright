// Utilitários compartilhados para os fluxos gravados em 11/12/2026.
// Os testes usam exclusivamente homologação e não incorporam senhas da gravação.
const { randomInt, randomUUID } = require('node:crypto');
const { expect, test } = require('@playwright/test');
const { loginGCONF } = require('./login');
const { registrarNoCenario } = require('./identificar-cenario');
const { preencherCamposEmOrdemVariada } = require('./preencher-campos');
const { abrirDestino } = require('./navegacao');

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
    // Identificador por execução: instante + UUID, sem depender apenas de 6 dígitos randômicos.
    return (prefixo + ' ' + Date.now().toString(36) + randomUUID().replaceAll('-', '').slice(0, 8)).toUpperCase();
}

function inteiroAleatorio(min, max) {
    return String(randomInt(min, max + 1));
}

async function entrarNoCadastro(page, titulo) {
    await loginGCONF(page);
    await expect(page).not.toHaveURL(/\/login\/?(?:[?#]|$)/);
    await abrirDestino(page, titulo, { dentroDeCadastros: true });
}

async function entrarNoMenu(page, titulo) {
    await loginGCONF(page);
    await expect(page).not.toHaveURL(/\/login\/?(?:[?#]|$)/);
    await abrirDestino(page, titulo, { dentroDeCadastros: false });
}

function formulario(page, seletorPrincipal) {
    const elemento = page.locator(seletorPrincipal);
    const modal = page.getByRole('dialog').filter({ has: elemento });
    return modal;
}

async function selecionarOpcao(page, disparador, nome) {
    await disparador.click();
    const opcao = page.getByRole('option', { name: nome, exact: true }).filter({ visible: true });
    const quantidade = await opcao.count();
    if (quantidade === 1) {
        await opcao.click();
        return;
    }
    if (quantidade > 1) {
        throw new Error('Opção "' + nome + '" ambígua: ' + quantidade + ' resultados.');
    }
    const label = page.getByLabel(nome, { exact: true }).filter({ visible: true });
    await expect(label, 'A opção "' + nome + '" deve ser identificada de forma única')
        .toHaveCount(1);
    await label.click();
}

async function mudarCheckbox(page, nome, marcado) {
    const caixa = page.getByRole('checkbox', { name: nome, exact: true });
    if (marcado) await caixa.check();
    else await caixa.uncheck();
    await expect(caixa).toBeChecked({ checked: marcado });
}

function gradeDoCadastro(page, tabela) {
    return tabela ? page.locator(tabela) : page.getByRole('grid').filter({ visible: true });
}

function linhaExata(page, nome, tabela) {
    return gradeDoCadastro(page, tabela).getByRole('row').filter({
        has: page.getByRole('gridcell', { name: nome, exact: true }),
    });
}

async function localizarCadastroNaGrade(page, nome, tabela) {
    const grade = gradeDoCadastro(page, tabela);
    await expect(grade, 'É necessário identificar somente uma grade de cadastro').toHaveCount(1);
    const linha = linhaExata(page, nome, tabela);
    if (await linha.count() === 1) return linha;

    const busca = grade.getByRole('textbox', { name: 'Buscar', exact: true });
    if (await busca.count() === 1) {
        await busca.fill(nome);
        await busca.press('Enter');
        await expect(linha, 'Busca deve localizar somente o registro gerado').toHaveCount(1);
        return linha;
    }

    const rolagem = grade.locator('.MuiDataGrid-virtualScroller');
    if (await rolagem.count() === 1) {
        // A grade MUI renderiza só as linhas visíveis; percorre a área sem usar nth para dados.
        let anterior = -1;
        for (let tentativa = 0; tentativa < 200; tentativa++) {
            if (await linha.count() === 1) return linha;
            const posicao = await rolagem.evaluate(async (elemento, inicio) => {
                const passo = Math.max(1, Math.floor(elemento.clientHeight * 0.75));
                elemento.scrollTop = inicio ? 0 : elemento.scrollTop + passo;
                await new Promise(resolve => requestAnimationFrame(() => requestAnimationFrame(resolve)));
                return elemento.scrollTop;
            }, tentativa === 0);
            if (posicao === anterior) break;
            anterior = posicao;
        }
    }
    await expect(linha, 'O registro gerado deve existir uma única vez na grade completa').toHaveCount(1);
    return linha;
}

async function procurarEEditar(page, nome, seletorPrincipal, tabela) {
    return test.step('Reabrir registro pelo nome exato: ' + nome, async () => {
        const linha = await localizarCadastroNaGrade(page, nome, tabela);
        const direto = linha.getByRole('button', { name: 'Editar', exact: true })
            .or(linha.getByRole('menuitem', { name: 'Editar', exact: true }))
            .filter({ visible: true });
        if (await direto.count() === 1) {
            await direto.press('Enter');
        } else {
            // Não clica no primeiro ícone sem rótulo (pode ser Excluir).
            const acoes = linha.getByRole('button', { name: /^(Ações|Mais opções|Opções)$/i })
                .or(linha.locator('button[aria-haspopup="menu"]'))
                .filter({ visible: true });
            await expect(acoes, 'Localizar o menu de ações da linha sem adivinhar qual ícone editar')
                .toHaveCount(1);
            await acoes.click();
            const editar = page.getByRole('menuitem', { name: 'Editar', exact: true });
            await expect(editar, 'Menu Editar deve estar visível').toHaveCount(1);
            await editar.click();
        }
        await expect(page.locator(seletorPrincipal),
            'O formulário reaberto deve mostrar o registro correto').toHaveValue(nome);
    });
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
    await expect(campo, 'O campo inválido deve ser identificado uma única vez').toHaveCount(1);
    await expect(campo, 'O campo inválido deve continuar acessível').toBeVisible();

    // Jamais aceitar um texto genérico "Obrigatório" de OUTRO campo.
    const evidencia = await campo.evaluate(elemento => {
        const nativo = elemento.matches(':invalid');
        const aria = elemento.getAttribute('aria-invalid') === 'true';
        const wrapper = elemento.closest('.MuiFormControl-root, [data-invalid-field]');
        const mui = Boolean(wrapper && wrapper.querySelector('.Mui-error'));
        const descricao = (elemento.getAttribute('aria-describedby') || '')
            .split(/\s+/).filter(Boolean).some(id => {
                const alvo = elemento.ownerDocument.getElementById(id);
                return alvo && (/obrigat[oó]ri|inv[aá]lid|informe|preencha|incorret/i)
                    .test(alvo.textContent || '');
            });
        return { nativo, aria, mui, descricao };
    });
    expect(Object.values(evidencia).some(Boolean),
        mensagem || 'O campo ' + seletor + ' precisa indicar seu próprio erro de preenchimento')
        .toBeTruthy();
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
