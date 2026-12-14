const { randomInt, randomUUID } = require('node:crypto');
const { expect, test } = require('@playwright/test');
const { createBdd } = require('playwright-bdd');
const { loginGCONF } = require('../../../Recursos/login.js');
const { elementos_cadastro_aplicacoes } = require('../../../Recursos/localizadores.js');
const { preencherCamposEmOrdemVariada } = require('../../../Recursos/preencher-campos.js');
const { registrarNoCenario } = require('../../../Recursos/identificar-cenario.js');

const { Given, When, Then } = createBdd();

// Os menus são reconstruídos após refresh: a URL de uma SPA não garante manter a tela.
async function abrirCadastroDocumentos(page) {
    const botaoNovo = page.locator(elementos_cadastro_aplicacoes.pesquisa.botao_novo);
    if (await botaoNovo.isVisible().catch(() => false)) return;

    const submenu = page.locator(elementos_cadastro_aplicacoes.menu.submenu_cadastro_documentos);
    if (!await submenu.isVisible().catch(() => false)) {
        const menu = page.locator(elementos_cadastro_aplicacoes.menu.menu_cadastro);
        await expect(menu, 'O menu Cadastros deve estar acessível após o login').toBeVisible();
        await menu.click();
    }
    await expect(submenu, 'Aplicações/Documentos pertence ao menu Cadastros').toBeVisible();
    await submenu.click();
    await expect(botaoNovo, 'O botão Novo deve aparecer na tela de Documentos').toBeVisible();
}

Given('que estou logado no GCONF e abro o cadastro de documentos', async ({ page }) => {
    await loginGCONF(page);
    await expect(page).not.toHaveURL(/login/);
    await abrirCadastroDocumentos(page);
});

const documentos = new WeakMap();
const { pesquisa, cadastro } = elementos_cadastro_aplicacoes;

When('cadastro três documentos seguidos com nomes e preços dinâmicos', async ({ page }) => {
    const total = page.getByText(/^\d+ Registros?$/i);
    await expect(total).toBeVisible();
    const quantidade = Number.parseInt(await total.innerText(), 10);
    const linhas = linhasDosDocumentos(page);
    registrarNoCenario('Documentos antes do teste: ' + quantidade
        + ' registros; ' + await linhas.count() + ' linhas renderizadas. '
        + 'Busca por registro cobrirá páginas e rolagem.');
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

// Procura o identificador exato em todas as páginas e nas linhas virtualizadas.
// Uma grade de 27 registros pode renderizar somente 25; ausência na primeira
// página nunca é evidência suficiente de falha de gravação.
function botaoPaginacao(page, sentido) {
    // Os botões do rodapé MUI podem ficar FORA de [role="grid"].
    // A página deve possuir um único controle visível por sentido.
    const nome = sentido === 'anterior'
        ? /go to previous page|previous page|p[aá]gina anterior|anterior/i
        : /go to next page|next page|pr[oó]xima p[aá]gina|pr[oó]ximo/i;
    const html = sentido === 'anterior'
        ? 'button[aria-label*="previous page" i], button[aria-label*="anterior" i], button[title*="previous page" i]'
        : 'button[aria-label*="next page" i], button[aria-label*="próxima" i], button[title*="next page" i]';
    return page.getByRole('button', { name: nome }).or(page.locator(html)).filter({ visible: true });
}

async function estadoGrade(page) {
    const grade = page.getByRole('grid');
    // Não emite conteúdo de clientes no log. O texto só identifica transições
    // internamente quando a grade é paginada ou virtualizada.
    return grade.getByRole('row').filter({ has: grade.getByRole('gridcell') })
        .evaluateAll(linhas => linhas.map(linha =>
            linha.getAttribute('data-id') || linha.innerText).filter(Boolean));
}

async function mudarPagina(page, botao) {
    await expect(botao, 'Botão de paginação deve ser inequívoco').toHaveCount(1);
    const indicador = page.locator('.MuiTablePagination-displayedRows').filter({ visible: true });
    const antes = await estadoGrade(page);
    const textoAntes = await indicador.count() === 1 ? await indicador.innerText() : null;
    await botao.click();
    if (textoAntes !== null) {
        await expect(indicador, 'Paginação deve mudar o intervalo exibido')
            .not.toHaveText(textoAntes, { timeout: 8000 });
    }
    // Confere também a atualização das LINHAS. O rodapé pode mudar antes dos dados.
    await expect.poll(async () => JSON.stringify(await estadoGrade(page)),
        { message: 'As linhas da grade devem atualizar ao mudar de página', timeout: 8000 })
        .not.toBe(JSON.stringify(antes));
}

async function primeiraPagina(page) {
    const anterior = botaoPaginacao(page, 'anterior');
    for (let volta = 0; volta < 100; volta++) {
        const quantidade = await anterior.count();
        if (quantidade === 0) return;
        if (quantidade !== 1) throw new Error('Mais de um controle de página anterior na grade.');
        if (!await anterior.isEnabled()) return;
        await mudarPagina(page, anterior);
    }
    throw new Error('A paginação de Documentos não chegou à primeira página em 100 tentativas.');
}

async function examinarPagina(page, descricao, vistos) {
    const linha = localizarDocumento(page, descricao);
    const grade = page.getByRole('grid');
    const rolagem = grade.locator('.MuiDataGrid-virtualScroller');
    if (await rolagem.count() > 1) {
        throw new Error('Mais de uma área virtualizada na grade de Documentos.');
    }

    if (await rolagem.count() === 1) {
        await rolagem.evaluate(async elemento => {
            elemento.scrollTop = 0;
            // Espera a grade virtualizada remontar as primeiras linhas.
            await new Promise(resolve => requestAnimationFrame(() => requestAnimationFrame(resolve)));
        });
    }
    for (let passagem = 0; passagem < 120; passagem++) {
        for (const chave of await estadoGrade(page)) vistos.add(chave);
        if (await linha.count() === 1) return linha;
        if (await linha.count() > 1) {
            throw new Error('Descrição duplicada na grade: ' + descricao);
        }
        if (await rolagem.count() === 0) return null;
        const posicao = await rolagem.evaluate(async elemento => {
            const antes = elemento.scrollTop;
            const passo = Math.max(1, Math.floor(elemento.clientHeight * 0.75));
            elemento.scrollTop = antes + passo;
            await new Promise(resolve => requestAnimationFrame(() => requestAnimationFrame(resolve)));
            return { antes, depois: elemento.scrollTop };
        });
        if (posicao.antes === posicao.depois) return null;
    }
    throw new Error('Rolagem de Documentos excedeu 120 movimentos sem atingir o final.');
}

async function esperarGradeComRegistros(page) {
    const grade = page.getByRole('grid');
    await expect(grade, 'Grade de Documentos deve permanecer visível').toBeVisible();
    const total = page.getByText(/^\d+ Registros?$/i);
    await expect(total).toHaveCount(1);
    const anunciados = Number.parseInt(await total.innerText(), 10);
    if (anunciados === 0) {
        // Uma grade realmente vazia só é aceitável quando o contador também é zero.
        await expect(linhasDosDocumentos(page)).toHaveCount(0);
        return;
    }
    try {
        await expect.poll(() => linhasDosDocumentos(page).count(), {
            message: 'Aguardar linhas da grade após salvar/excluir: contador = ' + anunciados,
            timeout: 12000,
        }).toBeGreaterThan(0);
    } catch (erro) {
        throw new Error('A grade anunciou ' + anunciados
            + ' registros, mas manteve zero linhas renderizadas por 12s. '
            + 'Não é seguro concluir ausência nem continuar excluindo. '
            + 'Investigue estado de carregamento, paginação e possível falha da UI.',
            { cause: erro });
    }
}

async function totalDocumentos(page) {
    const contador = page.getByText(/^\d+ Registros?$/i);
    await expect(contador).toHaveCount(1);
    const quantidade = Number.parseInt(await contador.innerText(), 10);
    if (!Number.isFinite(quantidade)) {
        throw new Error('Contador de Documentos não numérico.');
    }
    return quantidade;
}

async function buscarDocumentoTodasPaginas(page, descricao) {
    const grade = page.getByRole('grid');
    await expect(grade).toBeVisible();
    await primeiraPagina(page);
    await esperarGradeComRegistros(page);
    const vistos = new Set();
    let paginas = 0;

    while (paginas < 100) {
        paginas++;
        const linha = await examinarPagina(page, descricao, vistos);
        if (linha) return { linha, paginas, vistos: vistos.size };

        const proxima = botaoPaginacao(page, 'proxima');
        const quantidade = await proxima.count();
        if (quantidade > 1) throw new Error('Mais de um controle de próxima página na grade.');
        if (quantidade === 0 || !await proxima.isEnabled()) break;
        await mudarPagina(page, proxima);
    }
    if (paginas >= 100) throw new Error('Varredura de Documentos excedeu 100 páginas.');

    const contador = page.getByText(/^\d+ Registros?$/i);
    const resumos = await contador.allTextContents();
    const total = resumos.length === 1 ? Number.parseInt(resumos[0], 10) : NaN;
    registrarNoCenario('Varredura do documento ' + descricao
        + ': ' + paginas + ' página(s), ' + vistos.size
        + ' linhas distintas observadas, total informado ' + (Number.isFinite(total) ? total : 'indisponível'));
    // Só afirmar que NÃO existe se todos os registros anunciados foram percorridos.
    if (!Number.isFinite(total) || vistos.size < total) {
        throw new Error('Busca inconclusiva por ' + descricao
            + ': varredura observou ' + vistos.size + ' de ' + (Number.isFinite(total) ? total : '?')
            + ' registros. Verifique paginação, virtualização e filtros; não inferir ausência.');
    }
    return { linha: null, paginas, vistos: vistos.size };
}

async function aguardarDocumentoPersistido(page, descricao) {
    return test.step('Conferir persistência de ' + descricao, async () => {
        let encontrado = await buscarDocumentoTodasPaginas(page, descricao);
        if (encontrado.linha) return encontrado.linha;

        // A navegação pode voltar ao início ao atualizar. Reconstrói o menu
        // antes de verificar uma segunda vez; nunca presume a rota da SPA.
        registrarNoCenario('Registro não encontrado após varredura completa; '
            + 'recarregando uma vez e reabrindo Aplicações/Documentos.');
        await page.reload();
        await abrirCadastroDocumentos(page);
        encontrado = await buscarDocumentoTodasPaginas(page, descricao);
        if (!encontrado.linha) {
            throw new Error('Documento ' + descricao
                + ' ausente mesmo após varredura integral e recarga; possível falha de persistência.');
        }
        return encontrado.linha;
    });
}

function gerarDocumento(nomesExistentes) {
    // Dados do caminho feliz: cada documento recebe um UUID próprio por execução.
    // O valor continua variado em centavos para respeitar a máscara monetária.
    let descricao, sigla;
    do {
        const id = randomUUID().replaceAll('-', '').slice(0, 10).toUpperCase();
        descricao = 'NOVO DOCUMENTO ' + id;
        sigla = id.slice(0, 8);
    } while (nomesExistentes.has(descricao));
    nomesExistentes.add(descricao);
    const preco = (randomInt(10000, 49999) / 100).toFixed(2).replace('.', ',');
    return { descricao, sigla, preco };
}

async function cadastrarDocumento(page, { descricao, sigla, preco }, numeroDocumento) {
    registrarNoCenario(`Documento ${numeroDocumento} para cadastro | ${descricao} | preço ${preco}`);
    await page.locator(pesquisa.botao_novo).click();
    const campoDescricao = page.locator(cadastro.campo_descricao);
    await expect(campoDescricao).toBeVisible();
    await preencherCamposEmOrdemVariada(`Documento ${numeroDocumento}`, {
        Descrição: () => campoDescricao.fill(descricao),
        Sigla: () => page.locator(cadastro.campo_sigla).fill(sigla),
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
    // Confere identidade em toda a grade, não somente nas 25 linhas atuais.
    for (const documento of excluidos) {
        const resultado = await buscarDocumentoTodasPaginas(page, documento.descricao);
        expect(resultado.linha, 'O documento excluído ' + documento.descricao
            + ' não deve permanecer no conjunto completo').toBeNull();
    }
    const linhaMantida = await aguardarDocumentoPersistido(page, mantido.descricao);
    await expect(linhaMantida.getByRole('gridcell', { name: mantido.preco, exact: true }),
        'O documento mantido deve continuar com o preço original').toBeVisible();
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
        const quantidadeAntes = await totalDocumentos(page);
        await dialogo.getByRole('button', { name: 'Excluir', exact: true }).click();
        await expect(dialogo).toBeHidden();
        await expect.poll(() => totalDocumentos(page), {
            message: 'Após excluir um documento, o contador deve diminuir exatamente um registro',
            timeout: 12000,
        }).toBe(quantidadeAntes - 1);
        await esperarGradeComRegistros(page);
        await conferirExclusoes(page, [documento], mantido);
    }
});

Then('somente o terceiro documento criado deve permanecer na listagem', async ({ page }) => {
    const [primeiro, segundo, mantido] = documentos.get(page);
    await conferirExclusoes(page, [primeiro, segundo], mantido);
    const linhaMantida = await aguardarDocumentoPersistido(page, mantido.descricao);
    await expect(linhaMantida.getByRole('gridcell', { name: mantido.preco, exact: true }),
        'Preço de ' + mantido.descricao + ' na listagem final').toBeVisible();
    registrarNoCenario(`Excluídos: ${primeiro.descricao}, ${segundo.descricao} | Mantido: ${mantido.descricao}`);
});
