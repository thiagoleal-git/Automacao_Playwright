const { expect, test } = require('@playwright/test');

function preencherMoldeContrato(molde, dados) {
    if (!molde.includes('{numero}') || !molde.includes('{serie}')) {
        throw new Error('Se informado, o rótulo de contrato da Comissão deve conter {numero} e {serie}.');
    }
    return molde.replaceAll(/{(numero|serie|id)}/g, (_, chave) => String(dados[chave]));
}

function configurarComissao(massa, dados) {
    const { ui: controles, clienteComissao: cliente, tipo, participante, percentual, parcelas } = massa.comissao ?? {};
    const ui = controles ?? {};
    const numero = String(dados.numero ?? '');
    const serie = String(dados.serie ?? '');
    if (!String(dados.id ?? '').trim() || !/^\d+$/.test(numero) || !/^\d+$/.test(serie) || numero === serie) {
        throw new Error('A Comissão exige a licença criada neste cenário e o número e a série distintos do contrato.');
    }
    if (![cliente, tipo, participante].every(valor => typeof valor === 'string' && valor.trim())) {
        throw new Error('Informe o cliente, o tipo e o beneficiário de homologação da Comissão.');
    }
    if (!Number.isFinite(percentual) || percentual <= 0 || percentual > 100
        || !Number.isSafeInteger(parcelas) || parcelas <= 0) {
        throw new Error('Informe um percentual entre 0 e 100, acima de zero, e parcelas inteiras positivas.');
    }
    if (Boolean(ui.contratoCarregado) !== Boolean(ui.identidadeCarregada)) {
        throw new Error('Informe em conjunto os campos opcionais comissao.ui.contratoCarregado e identidadeCarregada.');
    }
    const colunas = [ui.percentual, ui.parcelas, ui.beneficiario].filter(Boolean);
    if (new Set(colunas).size !== colunas.length || /R\$|valor fixo/i.test(`${ui.percentual ?? ''} ${ui.parcelas ?? ''}`)) {
        throw new Error('Use colunas distintas para percentual, parcelas e beneficiário. A Comissão não preenche dinheiro.');
    }

    // Aceita separadores, prefixos ou ordem diferentes, sem confundir um
    // contrato com outro cujos dígitos apenas contenham o número procurado.
    const token = valor => `(?=[\\s\\S]*(?<!\\d)${valor}(?!\\d))`;
    const par = new RegExp(`^${token(numero)}${token(serie)}`);
    return {
        cliente, tipo, participante, percentual, parcelas, ui, numero, par,
        rotuloContrato: ui.rotuloContrato ? preencherMoldeContrato(ui.rotuloContrato, dados) : par,
        identidadeCarregada: ui.identidadeCarregada ? preencherMoldeContrato(ui.identidadeCarregada, dados) : par,
    };
}

function opcoesDe(page, valor) {
    const lista = page.getByRole('listbox').filter({ visible: true });
    const opcoes = page.getByRole('option', { name: valor, exact: typeof valor === 'string' }).filter({ visible: true });
    return { opcoes, rotulos: lista.getByLabel(valor, { exact: typeof valor === 'string' }).filter({ visible: true }) };
}

async function abrirLista(controle, busca) {
    if (busca && await controle.isEditable()) {
        await controle.click();
        await controle.fill(busca);
    } else {
        await controle.click();
    }
    if (await controle.getAttribute('aria-expanded') === 'false') {
        await controle.press('ArrowDown');
    }
}

async function selecionarOpcao(page, controle, valor, busca) {
    await expect(controle, 'O seletor da Comissão deve identificar um único campo').toHaveCount(1);
    await abrirLista(controle, busca);
    const { opcoes, rotulos } = opcoesDe(page, valor);
    await expect(opcoes.or(rotulos).first(), 'A opção esperada deve estar disponível').toBeVisible();
    const escolha = await opcoes.count() ? opcoes : rotulos;
    await expect(escolha, 'A opção esperada deve ser inequívoca').toHaveCount(1);
    await escolha.click();
    if (await controle.getAttribute('aria-expanded') === 'true') {
        await controle.press('Escape');
    }
}

async function localizarSeletor(page, ui, chave, valor, nomeSugerido) {
    // IDs confirmados no inventário da tela atual, sem tentativa nos demais filtros.
    const idConfirmado = { cliente: '#client', contrato: '#contract', participante: '#partnerIndicator' }[chave];
    if (!ui[chave] && idConfirmado) {
        const controle = page.locator(idConfirmado).filter({ visible: true });
        await expect(controle, 'Identificar o seletor de ' + chave + ' por ID').toHaveCount(1);
        return controle;
    }
    const nome = ui[chave] || nomeSugerido;
    if (nome) {
        const conhecido = page.getByRole('combobox', { name: nome, exact: true }).filter({ visible: true });
        if (ui[chave] || await conhecido.count() === 1) {
            await expect(conhecido, `Localizar o seletor de ${chave}`).toHaveCount(1);
            return conhecido;
        }
    }

    // A gravação usa botões por posição. Descobre pelo conteúdo das opções,
    // sem escolher nada durante a inspeção e sem entrar nos editores da grade.
    const controles = page.getByRole('combobox').and(page.locator(':not([role="grid"] *)'))
        .filter({ visible: true });
    const candidatos = [];
    for (const controle of await controles.all()) {
        if (await controle.isDisabled()) continue;
        await abrirLista(controle);
        const { opcoes, rotulos } = opcoesDe(page, valor);
        try {
            await opcoes.or(rotulos).first().waitFor({ state: 'visible', timeout: 850 });
            const id = await controle.getAttribute('id');
            candidatos.push(id ? page.locator(`[id=${JSON.stringify(id)}]`) : controle);
        } catch (erro) {
            if (erro.name !== 'TimeoutError') throw erro;
        } finally {
            await controle.press('Escape');
        }
    }
    if (candidatos.length !== 1) {
        throw new Error(`A gravação não identifica um seletor único de ${chave}. Confirme comissao.ui.${chave} com o nome acessível da tela.`);
    }
    return candidatos[0];
}

async function conferirSeletor(controle, valor) {
    await expect.poll(async () => {
        const textos = await controle.evaluate(elemento => [
            elemento.value,
            elemento.innerText,
            elemento.getAttribute('aria-valuetext'),
            elemento.closest('.MuiAutocomplete-root')?.innerText,
        ].filter(texto => typeof texto === 'string').map(texto => texto.trim()));
        return textos.some(texto => typeof valor === 'string' ? texto === valor : valor.test(texto));
    }, { message: 'Conferir a opção selecionada na Comissão' }).toBe(true);
}

function gradeComissao(page, ui) {
    const grades = page.getByRole('grid').filter({ visible: true });
    if (!ui.grade) return grades;
    const regiao = page.locator(ui.grade);
    return grades.and(regiao).or(regiao.getByRole('grid').filter({ visible: true }));
}

function linhasDaGrade(page, grade) {
    return grade.getByRole('row').filter({ has: page.getByRole('gridcell') });
}

function identidadeVisivel(page, comissao) {
    const regiao = page.locator(comissao.ui.contratoCarregado);
    const texto = page.getByText(comissao.identidadeCarregada, { exact: typeof comissao.identidadeCarregada === 'string' });
    return regiao.and(texto).or(regiao.getByText(comissao.identidadeCarregada,
        { exact: typeof comissao.identidadeCarregada === 'string' }));
}

async function conferirContrato(page, comissao, tela) {
    await conferirSeletor(tela.cliente, comissao.cliente);
    await conferirSeletor(tela.contrato, comissao.par);
    await expect(tela.grade, 'Confirmar uma única grade de Comissão no contrato carregado').toHaveCount(1);
    if (comissao.ui.contratoCarregado) {
        const identidade = identidadeVisivel(page, comissao);
        await expect(identidade, 'A Comissão deve mostrar a identidade do contrato carregado').toHaveCount(1);
        await expect(identidade).toBeVisible();
    }
}

async function carregarContrato(page, comissao) {
    const { ui } = comissao;
    await page.getByRole('button', { name: 'Comissão de Contrato', exact: true }).click();
    const cliente = await localizarSeletor(page, ui, 'cliente', comissao.cliente, 'Cliente');
    await selecionarOpcao(page, cliente, comissao.cliente, comissao.cliente);
    await conferirSeletor(cliente, comissao.cliente);
    const contrato = await localizarSeletor(page, ui, 'contrato', comissao.rotuloContrato, 'Contrato');
    await selecionarOpcao(page, contrato, comissao.rotuloContrato, comissao.numero);
    await conferirSeletor(contrato, comissao.par);

    const grade = gradeComissao(page, ui);
    if (ui.contratoCarregado) {
        // Um rótulo de confirmação precisa vir de fora dos filtros.
        await expect(identidadeVisivel(page, comissao), 'A identidade só deve aparecer depois de carregar').toBeHidden();
    } else {
        // O Codegen não mostra a região de identificação. Quando não foi
        // informada, a grade precisa surgir em resposta ao carregamento.
        await expect(grade, 'Sem confirmação explícita, a grade deve surgir somente após Carregar Contrato')
            .toHaveCount(0);
    }

    await page.getByRole('button', { name: 'Carregar Contrato', exact: true }).click();
    const tela = { cliente, contrato, grade };
    await conferirContrato(page, comissao, tela);
    return tela;
}

function lerCelula(celula) {
    return celula.evaluate(elemento => {
        const campo = elemento.querySelector('input:not([type="hidden"]), textarea');
        return (campo?.value || elemento.innerText).trim();
    });
}

function valorNumerico(texto) {
    const valor = texto.replace(/\s|%/g, '');
    const normalizado = valor.includes(',') ? valor.replaceAll('.', '').replace(',', '.') : valor;
    return /^\d+(?:\.\d+)?$/.test(normalizado) ? Number(normalizado) : NaN;
}

function celulaNaColuna(linha, coluna) {
    return linha.getByRole('gridcell').and(linha.locator(coluna));
}

async function seletorDaColuna(elemento, chave) {
    const campo = await elemento.getAttribute('data-field');
    const indice = await elemento.getAttribute('aria-colindex');
    if (!campo && !indice) {
        throw new Error(`A coluna ${chave} da Comissão não expõe identificador estável para confirmar a gravação.`);
    }
    return campo ? `[data-field=${JSON.stringify(campo)}]` : `[aria-colindex=${JSON.stringify(indice)}]`;
}

function cabecalhoDaGrade(page, grade, nome) {
    return grade.getByRole('columnheader', { name: nome, exact: typeof nome === 'string' })
        .or(grade.getByRole('columnheader').filter({ has: page.getByText(nome, { exact: typeof nome === 'string' }) }));
}

async function colunaDefinida(page, grade, chave, configurado, rotuloPadrao) {
    const cabecalho = cabecalhoDaGrade(page, grade, configurado || rotuloPadrao);
    if (!configurado && !await cabecalho.count()) return null;
    await expect(cabecalho, `Conferir a coluna de ${chave} na Comissão`).toHaveCount(1);
    return seletorDaColuna(cabecalho, chave);
}

async function colunaPercentual(page, grade, linha, ui) {
    const confirmada = await colunaDefinida(page, grade, 'percentual', ui.percentual, /^% Comissão(?:\s|$)/i);
    if (confirmada) return confirmada;
    const porcentagem = linha.getByRole('gridcell', { name: /%/ });
    await expect(porcentagem, 'Identificar a célula de % mostrada na gravação').toHaveCount(1);
    return seletorDaColuna(porcentagem, 'percentual');
}

async function colunaParcelas(page, grade, linha, ui, percentual) {
    const confirmada = await colunaDefinida(page, grade, 'parcelas', ui.parcelas, /^Q\. Parcelas(?:\s|$)/i);
    if (confirmada) return confirmada;

    // Na gravação há uma célula R$ além do percentual. Excluí-la só é
    // seguro se a própria grade identificar de forma inequívoca essa célula.
    const moeda = linha.getByRole('gridcell', { name: /R\$/ });
    if (await moeda.count() !== 1) {
        throw new Error('Identifique o cabeçalho em comissao.ui.parcelas para distinguir parcelas e valor em R$.');
    }
    const restantes = linha.getByRole('gridcell')
        .and(linha.locator(`:not(${percentual})`))
        .and(linha.getByRole('gridcell', { name: /^(?!.*R\$)/ }))
        .filter({ hasNot: page.getByPlaceholder('Selecione', { exact: true }) })
        .filter({ has: page.locator('input[type="number"], input[inputmode="numeric"]') });
    if (await restantes.count() !== 1) {
        throw new Error('Informe comissao.ui.parcelas com o cabeçalho confirmado. A gravação só mostra o campo por posição.');
    }
    return seletorDaColuna(restantes, 'parcelas');
}

async function colunaBeneficiario(page, grade, linha, ui) {
    const confirmada = await colunaDefinida(page, grade, 'beneficiário', ui.beneficiario, /^Comissionado(?:\s|$)/i);
    if (confirmada) return confirmada;
    const celula = linha.getByRole('gridcell').filter({ has: page.getByPlaceholder('Selecione', { exact: true }) });
    await expect(celula, 'Identificar a célula que exibe Selecione após Save').toHaveCount(1);
    return seletorDaColuna(celula, 'beneficiário');
}

async function conferirRascunho(linhas) {
    const quantidade = await linhas.count();
    expect(quantidade, 'Um contrato recém criado não deve ter várias linhas de Comissão').toBeLessThanOrEqual(1);
    if (!quantidade) return;

    for (const celula of await linhas.getByRole('gridcell').all()) {
        const texto = await lerCelula(celula);
        expect(['', '%', 'R$', '-', 'Selecione'].includes(texto) || valorNumerico(texto.replace('R$', '')) === 0,
            'O rascunho não deve ter valores ou beneficiário de outra Comissão').toBe(true);
    }
}

async function preencherNumero(celula, valor) {
    const campo = celula.getByRole('textbox').or(celula.getByRole('spinbutton'));
    if (!await campo.count()) {
        await celula.dblclick();
    }
    await expect(campo).toHaveCount(1);
    const texto = await campo.getAttribute('type') === 'number'
        ? String(valor)
        : String(valor).replace('.', ',');
    await campo.fill(texto);
    await campo.press('Tab');
}

async function conferirValores(linha, colunas, comissao) {
    for (const chave of ['percentual', 'parcelas']) {
        const celula = celulaNaColuna(linha, colunas[chave]);
        await expect.poll(async () => valorNumerico(await lerCelula(celula)),
            { message: `Conferir ${chave} na coluna de Comissão` }).toBe(comissao[chave]);
    }
}

async function conferirBeneficiario(celula, participante) {
    await expect.poll(() => lerCelula(celula),
        { message: 'Conferir o beneficiário exato na linha da Comissão' }).toBe(participante);
}

async function comissionarContrato(page, massa, dados) {
    const comissao = configurarComissao(massa, dados);
    const { ui, tipo, participante, percentual, parcelas } = comissao;

    const colunas = await test.step('Carregar o contrato criado e preparar a linha da Comissão', async () => {
        const tela = await carregarContrato(page, comissao);
        const { grade } = tela;
        const linhas = linhasDaGrade(page, grade);
        await conferirRascunho(linhas);

        // A opção PARCEIRO pertence ao editor Comissionado da própria linha, não ao indicador externo.
        const tipoControle = linhas.locator('[role="gridcell"][data-field="cd_comissionado"]').getByRole('combobox');
        await expect(tipoControle, 'Editor Comissionado da linha nova').toHaveCount(1);
        await selecionarOpcao(page, tipoControle, tipo);
        await conferirSeletor(tipoControle, tipo);
        const participanteControle = await localizarSeletor(page, ui, 'participante', participante);
        await selecionarOpcao(page, participanteControle, participante);
        await conferirSeletor(participanteControle, participante);

        await expect(linhas, 'A edição deve ter uma única linha de Comissão').toHaveCount(1);
        const colunaPct = await colunaPercentual(page, grade, linhas, ui);
        const colunaParc = await colunaParcelas(page, grade, linhas, ui, colunaPct);
        expect(colunaPct, 'Percentual e parcelas devem estar em colunas distintas').not.toBe(colunaParc);
        const colunas = { percentual: colunaPct, parcelas: colunaParc };
        const celulaPct = celulaNaColuna(linhas, colunaPct);
        const celulaParc = celulaNaColuna(linhas, colunaParc);
        const campoMonetario = page.getByRole('gridcell', { name: /R\$/ });
        await expect(celulaPct.or(celulaParc).and(campoMonetario),
            'A Comissão não deve selecionar a célula de valor em dinheiro').toHaveCount(0);
        if (ui.percentual && !/%|percentual|porcentagem/i.test(ui.percentual)) {
            await expect(celulaPct.and(page.getByRole('gridcell', { name: /%/ })),
                'A célula de Comissão deve representar %').toBeVisible();
        }
        await preencherNumero(celulaPct, percentual);
        await preencherNumero(celulaParc, parcelas);
        await conferirValores(linhas, colunas, comissao);

        await conferirContrato(page, comissao, tela);
        await conferirSeletor(participanteControle, participante);
        await page.getByRole('menuitem', { name: 'Save', exact: true }).click();

        colunas.beneficiario = await colunaBeneficiario(page, grade, linhas, ui);
        expect(new Set(Object.values(colunas)).size).toBe(3);
        const celulaBeneficiario = celulaNaColuna(linhas, colunas.beneficiario);
        if (await lerCelula(celulaBeneficiario) !== participante) {
            const escolha = celulaBeneficiario.getByRole('combobox')
                .or(celulaBeneficiario.getByPlaceholder('Selecione', { exact: true }));
            await selecionarOpcao(page, escolha, participante);
        }
        await conferirBeneficiario(celulaBeneficiario, participante);
        await conferirValores(linhas, colunas, comissao);
        await conferirContrato(page, comissao, tela);

        await page.getByRole('button', { name: 'Salvar', exact: true }).click();
        await expect(page.getByText(/Comissões salvas com sucesso/i)).toBeVisible();
        return colunas;
    });

    await test.step('Recarregar o contrato e conferir a Comissão persistida', async () => {
        await page.reload();
        const { grade } = await carregarContrato(page, comissao);
        const linhas = linhasDaGrade(page, grade);
        await expect(linhas, 'O contrato deve ter somente a linha de Comissão salva pelo cenário').toHaveCount(1);
        await conferirValores(linhas, colunas, comissao);
        await conferirBeneficiario(celulaNaColuna(linhas, colunas.beneficiario), participante);
    });
}

module.exports = { comissionarContrato };

