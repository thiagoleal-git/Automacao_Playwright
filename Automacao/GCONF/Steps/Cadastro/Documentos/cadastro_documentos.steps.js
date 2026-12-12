const { randomInt } = require('node:crypto');
const { expect, test } = require('@playwright/test');
const { createBdd } = require('playwright-bdd');
const { loginGCONF } = require('../../../Recursos/login.js');
const { elementos_cadastro_aplicacoes } = require('../../../Recursos/localizadores.js');
const { preencherCamposEmOrdemVariada } = require('../../../Recursos/preencher-campos.js');
const { registrarNoCenario } = require('../../../Recursos/identificar-cenario.js');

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
    const linhas = linhasDosDocumentos(page);
    // Uma grade virtual pode renderizar menos linhas do que o total informado.
    const renderizadas = await linhas.count();
    registrarNoCenario('Documentos antes do teste: total ' + quantidade
        + ', linhas renderizadas ' + renderizadas);
    await expect(page.getByRole('grid'), 'A grade de Documentos deve estar visível').toBeVisible();

    const nomes = await linhas.getByRole('gridcell', { name: /^NOVO DOCUMENTO \d{1,6}$/ }).allTextContents();
    const nomesExistentes = new Set(nomes.map(nome => nome.trim()));
    const criados = [];
    for (let indice = 0; indice < 3; indice++) {
        const documento = gerarDocumento(nomesExistentes);
        await cadastrarDocumento(page, documento, indice + 1);
        const linha = await aguardarDocumentoPersistido(page, documento.descricao);
        await expect(linha.getByRole('gridcell', { name: documento.preco, exact: true }),
            'Preço de ' + documento.descricao + ' na listagem').toBeVisible();
        criados.push(documento);
    }
    documentos.set(page, criados);
});

async function aguardarDocumentoPersistido(page, descricao) {
    return test.step('Conferir persistência de ' + descricao, async () => {
        const linha = localizarDocumento(page, descricao);
        try {
            await expect(linha, 'Documento deve ser localizado após salvar')
                .toHaveCount(1, { timeout: 12000 });
        } catch (primeiraFalha) {
            const resumo = page.getByText(/^\d+ Registros?$/i);
            const registros = await resumo.allTextContents();
            const visiveis = await linhasDosDocumentos(page).count();
            registrarNoCenario('Documento não apareceu na grade: ' + descricao
                + ' | total informado ' + (registros.join(', ') || '(indisponível)')
                + ' | linhas renderizadas ' + visiveis
                + '. Recarregando a listagem uma única vez para distinguir estado obsoleto.');

            // Recarrega somente depois de o formulário fechar. Falhas reais
            // de gravação continuam aparecendo como falha do CT.
            await page.reload();
            await expect(page.locator(pesquisa.botao_novo),
                'Após atualizar, o cadastro de Documentos deve continuar disponível').toBeVisible();

            try {
                await expect(linha, 'O documento deve existir após recarregar a listagem')
                    .toHaveCount(1, { timeout: 12000 });
            } catch (segundaFalha) {
                const apos = await resumo.allTextContents();
                const linhasApos = await linhasDosDocumentos(page).count();
                throw new Error('Documento ' + descricao
                    + ' não localizado mesmo após recarregar a listagem. '
                    + 'Total informado: ' + (apos.join(', ') || '(indisponível)')
                    + '; linhas renderizadas: ' + linhasApos
                    + '. Conferir screenshot para distinguir persistência de paginação/virtualização.',
                    { cause: segundaFalha });
            }
        }
        return linha;
    });
}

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

async function cadastrarDocumento(page, { descricao, preco }, numeroDocumento) {
    registrarNoCenario(`Documento ${numeroDocumento} para cadastro | ${descricao} | preço ${preco}`);
    await page.locator(pesquisa.botao_novo).click();
    const campoDescricao = page.locator(cadastro.campo_descricao);
    await expect(campoDescricao).toBeVisible();
    await preencherCamposEmOrdemVariada(`Documento ${numeroDocumento}`, {
        Descrição: () => campoDescricao.fill(descricao),
        Sigla: () => page.locator(cadastro.campo_sigla).fill('TESTE'),
        Preço: () => page.locator(cadastro.campo_preco).fill(preco),
    });
    await page.locator(cadastro.botao_salvar).click();
    await expect(campoDescricao).toBeHidden();
}

function linhasDosDocumentos(page) {
    return page.getByRole('grid').getByRole('row').filter({ has: page.getByRole('gridcell') });
}

function localizarDocumento(page, descricao) {
    return linhasDosDocumentos(page).filter({
        has: page.getByRole('gridcell', { name: descricao, exact: true }),
    });
}

async function conferirExclusoes(page, excluidos, mantido) {
    const total = page.getByText(/^\d+ Registros?$/i);
    const linhaMantida = localizarDocumento(page, mantido.descricao);
    const precoMantido = linhaMantida.getByRole('gridcell', { name: mantido.preco, exact: true });

    const nomesExcluidos = excluidos.map(documento => documento.descricao).join(', ');
    const mensagem = `A grade completa deve mostrar ${mantido.descricao} e omitir ${nomesExcluidos}`;

    // A ausência só vale com a grade completa e o terceiro documento presente.
    await expect.poll(async () => {
        const [totais, linhas, registrosMantidos, precosMantidos, ...registrosExcluidos] = await Promise.all([
            total.allTextContents(),
            linhasDosDocumentos(page).count(),
            linhaMantida.count(),
            precoMantido.count(),
            ...excluidos.map(documento => localizarDocumento(page, documento.descricao).count()),
        ]);

        return {
            gradeCompleta: totais.length === 1 && Number.parseInt(totais[0], 10) === linhas,
            registrosMantidos,
            precosMantidos,
            registrosExcluidos,
        };
    }, { message: mensagem }).toEqual({
        gradeCompleta: true,
        registrosMantidos: 1,
        precosMantidos: 1,
        registrosExcluidos: excluidos.map(() => 0),
    });
}

When('excluo os dois primeiros documentos criados nesta execução', async ({ page }) => {
    // Localiza pelo nome exato criado pelo cenário, sem depender da posição na grade.
    const [primeiro, segundo, mantido] = documentos.get(page);
    for (const documento of [primeiro, segundo]) {
        const linha = await aguardarDocumentoPersistido(page, documento.descricao);
        await expect(linha, `Antes de excluir: localização de ${documento.descricao}`).toHaveCount(1);
        await expect(linha.getByRole('gridcell', { name: documento.preco, exact: true }),
            `Preço de ${documento.descricao} na listagem`).toBeVisible();

        await linha.getByRole('menuitem', { name: 'Excluir', exact: true }).click();
        const dialogo = page.getByRole('dialog').filter({
            hasText: 'Excluir documento?',
        });
        await expect(dialogo.getByText(`TESTE · ${documento.descricao}`, { exact: true })).toBeVisible();
        await dialogo.getByRole('button', { name: 'Excluir', exact: true }).click();
        await expect(dialogo).toBeHidden();

        await conferirExclusoes(page, [documento], mantido);
    }
});

Then('somente o terceiro documento criado deve permanecer na listagem', async ({ page }) => {
    const [primeiro, segundo, mantido] = documentos.get(page);
    await conferirExclusoes(page, [primeiro, segundo], mantido);
    const linhaMantida = localizarDocumento(page, mantido.descricao);
    await expect(linhaMantida.getByRole('gridcell', { name: mantido.preco, exact: true }),
        `Preço de ${mantido.descricao} na listagem final`).toBeVisible();
    registrarNoCenario(`Excluídos: ${primeiro.descricao}, ${segundo.descricao} | Mantido: ${mantido.descricao}`);
});
