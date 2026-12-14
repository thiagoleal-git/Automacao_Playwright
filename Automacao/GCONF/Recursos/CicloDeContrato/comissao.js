const { expect, test } = require('@playwright/test');

const camposUi = [
    'cliente', 'contrato', 'tipo', 'participante', 'grade', 'percentual',
    'parcelas', 'beneficiario', 'rotuloContrato', 'contratoCarregado', 'identidadeCarregada',
];

function preencherMoldeContrato(molde, dados) {
    if (!molde.includes('{numero}') || !molde.includes('{serie}')) {
        throw new Error('Os rótulos de contrato da Comissão devem conter {numero} e {serie}.');
    }
    return molde.replaceAll(/{(numero|serie|id)}/g, (_, chave) => String(dados[chave]));
}

function configurarComissao(massa, dados) {
    const { comissao } = massa;
    const clienteComissao = comissao?.cliente;
    const { ui, tipo, participante, percentual, parcelas } = comissao ?? {};
    if (!ui || camposUi.some(campo => typeof ui[campo] !== 'string' || !ui[campo].trim())) {
        throw new Error(`Confirme os localizadores da Comissão na massa: ${camposUi.join(', ')}.`);
    }
    if (!String(dados.id ?? '').trim() || !/^\d+$/.test(dados.numero) || !/^\d+$/.test(dados.serie)) {
        throw new Error('A Comissão exige a identidade da licença criada neste cenário e o número e a série do contrato.');
    }
    if (![clienteComissao, tipo, participante].every(valor => typeof valor === 'string' && valor.trim())) {
        throw new Error('Informe o cliente principal, o tipo e o beneficiário sintéticos da Comissão.');
    }
    if (ui.percentual === ui.parcelas || ui.percentual === ui.beneficiario || ui.parcelas === ui.beneficiario
        || /R\$|valor fixo/i.test(`${ui.percentual} ${ui.parcelas}`)) {
        throw new Error('Informe colunas distintas para percentual, parcelas e beneficiário. A Comissão não preenche valor fixo.');
    }
    if (!Number.isFinite(percentual) || percentual <= 0 || percentual > 100
        || !Number.isSafeInteger(parcelas) || parcelas <= 0) {
        throw new Error('Informe um percentual entre 0 e 100, acima de zero, e uma quantidade inteira positiva de parcelas.');
    }

    return {
        clienteComissao, tipo, participante, percentual, parcelas, ui,
        rotuloContrato: preencherMoldeContrato(ui.rotuloContrato, dados),
        identidadeCarregada: preencherMoldeContrato(ui.identidadeCarregada, dados),
    };
}

function seletor(page, nome) {
    return page.getByRole('combobox', { name: nome, exact: true });
}

async function selecionarOpcao(page, controle, valor) {
    await expect(controle, 'O seletor da Comissão deve identificar um único campo').toHaveCount(1);
    if (await controle.isEditable()) {
        await controle.fill(valor);
    } else {
        await controle.click();
    }
    const lista = page.getByRole('listbox').filter({ visible: true });
    const opcao = lista.getByRole('option', { name: valor, exact: true });
    const rotulo = lista.getByLabel(valor, { exact: true });
    await expect(opcao.or(rotulo).first(), 'A opção esperada deve estar disponível').toBeVisible();
    const escolha = await opcao.count() ? opcao : rotulo;
    await expect(escolha, 'A opção esperada deve ser inequívoca').toHaveCount(1);
    await escolha.click();
}

async function conferirSeletor(controle, valor) {
    await expect.poll(() => controle.evaluate(elemento =>
        (elemento.value ?? elemento.innerText ?? '').trim()
    ), { message: 'Conferir o valor exato selecionado na Comissão' }).toBe(valor);
}

function identidadeVisivel(page, comissao) {
    const regiao = page.locator(comissao.ui.contratoCarregado);
    const texto = page.getByText(comissao.identidadeCarregada, { exact: true });
    return regiao.and(texto).or(regiao.getByText(comissao.identidadeCarregada, { exact: true }));
}

async function conferirContrato(page, comissao) {
    await conferirSeletor(seletor(page, comissao.ui.cliente), comissao.clienteComissao);
    await conferirSeletor(seletor(page, comissao.ui.contrato), comissao.rotuloContrato);
    const identidade = identidadeVisivel(page, comissao);
    await expect(identidade, 'A Comissão deve mostrar a identidade do contrato carregado').toHaveCount(1);
    await expect(identidade).toBeVisible();
}

async function carregarContrato(page, comissao) {
    const { ui } = comissao;
    await page.getByRole('button', { name: 'Comissão de Contrato', exact: true }).click();
    await selecionarOpcao(page, seletor(page, ui.cliente), comissao.clientePrincipal);
    await selecionarOpcao(page, seletor(page, ui.contrato), comissao.rotuloContrato);
    await conferirSeletor(seletor(page, ui.contrato), comissao.rotuloContrato);
    // A confirmação precisa vir da região carregada, fora dos filtros de seleção.
    await expect(identidadeVisivel(page, comissao), 'O contrato deve aparecer na região confirmada somente após carregar').toBeHidden();
    await page.getByRole('button', { name: 'Carregar Contrato', exact: true }).click();
    await conferirContrato(page, comissao);
}

async function localizarGrade(page, seletorGrade) {
    const regiao = page.locator(seletorGrade);
    const grade = regiao.and(page.getByRole('grid')).or(regiao.getByRole('grid'));
    await expect(grade, 'Confirmar uma única grade de Comissão').toHaveCount(1);
    await expect(grade).toBeVisible();
    return grade;
}

async function localizarCelula(page, grade, linha, nomeColuna) {
    const cabecalho = grade.getByRole('columnheader', { name: nomeColuna, exact: true })
        .or(grade.getByRole('columnheader').filter({ has: page.getByText(nomeColuna, { exact: true }) }));
    await expect(cabecalho, `Conferir coluna da Comissão: ${nomeColuna}`).toHaveCount(1);
    const campo = await cabecalho.getAttribute('data-field');
    const indice = await cabecalho.getAttribute('aria-colindex');
    if (!campo && !indice) {
        throw new Error(`A coluna "${nomeColuna}" não expõe identificador estável para sua célula.`);
    }
    const atributo = campo ? `data-field=${JSON.stringify(campo)}` : `aria-colindex=${JSON.stringify(indice)}`;
    const celula = linha.getByRole('gridcell').and(linha.locator(`[${atributo}]`));
    await expect(celula).toHaveCount(1);
    return celula;
}

async function camposDaLinha(page, grade, linha, ui) {
    return {
        percentual: await localizarCelula(page, grade, linha, ui.percentual),
        parcelas: await localizarCelula(page, grade, linha, ui.parcelas),
        beneficiario: await localizarCelula(page, grade, linha, ui.beneficiario),
    };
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

async function conferirRascunho(page, grade, linhas, ui) {
    const quantidade = await linhas.count();
    expect(quantidade, 'Um contrato recém criado não deve ter várias linhas de Comissão').toBeLessThanOrEqual(1);
    if (!quantidade) return;

    const celulas = await camposDaLinha(page, grade, linhas, ui);
    const indicador = await lerCelula(celulas.beneficiario);
    expect(['', 'Selecione'].includes(indicador), 'O rascunho não deve ter beneficiário pré-existente').toBe(true);
    for (const celula of [celulas.percentual, celulas.parcelas]) {
        const texto = await lerCelula(celula);
        expect(['', '%', '-'].includes(texto) || valorNumerico(texto) === 0,
            'O rascunho não deve ter valores de outra Comissão').toBe(true);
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

async function conferirValores(celulas, { percentual, parcelas }) {
    await expect.poll(async () => valorNumerico(await lerCelula(celulas.percentual)),
        { message: 'Conferir o percentual na coluna de Comissão' }).toBe(percentual);
    await expect.poll(async () => valorNumerico(await lerCelula(celulas.parcelas)),
        { message: 'Conferir o número de parcelas na coluna de Comissão' }).toBe(parcelas);
}

async function conferirBeneficiario(celula, participante) {
    await expect.poll(() => lerCelula(celula),
        { message: 'Conferir o beneficiário exato na linha da Comissão' }).toBe(participante);
}

async function comissionarContrato(page, massa, dados) {
    const comissao = configurarComissao(massa, dados);
    const { ui, tipo, participante, percentual, parcelas } = comissao;

    await test.step('Carregar o contrato criado e preparar a linha da Comissão', async () => {
        await carregarContrato(page, comissao);
        const grade = await localizarGrade(page, ui.grade);
        const linhas = grade.getByRole('row').filter({ has: page.getByRole('gridcell') });
        await conferirRascunho(page, grade, linhas, ui);

        const tipoControle = seletor(page, ui.tipo);
        const participanteControle = seletor(page, ui.participante);
        await selecionarOpcao(page, tipoControle, tipo);
        await conferirSeletor(tipoControle, tipo);
        await selecionarOpcao(page, participanteControle, participante);
        await conferirSeletor(participanteControle, participante);

        await expect(linhas, 'A edição deve ter uma única linha de Comissão').toHaveCount(1);
        const celulas = await camposDaLinha(page, grade, linhas, ui);
        const campoMonetario = page.getByRole('gridcell', { name: /R\$/ });
        await expect(celulas.percentual.or(celulas.parcelas).and(campoMonetario),
            'A Comissão não deve selecionar a célula de valor em dinheiro').toHaveCount(0);
        if (!/%|percentual|porcentagem/i.test(ui.percentual)) {
            const campoComPercentual = page.getByRole('gridcell', { name: /%/ });
            await expect(celulas.percentual.and(campoComPercentual), 'A célula de Comissão deve representar %')
                .toBeVisible();
        }
        await preencherNumero(celulas.percentual, percentual);
        await preencherNumero(celulas.parcelas, parcelas);
        await conferirValores(celulas, comissao);

        await conferirContrato(page, comissao);
        await conferirSeletor(participanteControle, participante);
        await page.getByRole('menuitem', { name: 'Save', exact: true }).click();

        const celulaBeneficiario = await localizarCelula(page, grade, linhas, ui.beneficiario);
        if (await lerCelula(celulaBeneficiario) !== participante) {
            const escolha = celulaBeneficiario.getByRole('combobox')
                .or(celulaBeneficiario.getByPlaceholder('Selecione', { exact: true }));
            await selecionarOpcao(page, escolha, participante);
        }
        await conferirBeneficiario(celulaBeneficiario, participante);
        await conferirValores(celulas, comissao);
        await conferirContrato(page, comissao);

        await page.getByRole('button', { name: 'Salvar', exact: true }).click();
        await expect(page.getByText(/Comissões salvas com sucesso/i)).toBeVisible();
    });

    await test.step('Recarregar o contrato e conferir a Comissão persistida', async () => {
        await page.reload();
        await carregarContrato(page, comissao);
        const grade = await localizarGrade(page, ui.grade);
        const linhas = grade.getByRole('row').filter({ has: page.getByRole('gridcell') });
        await expect(linhas, 'O contrato deve ter somente a linha de Comissão salva pelo cenário').toHaveCount(1);
        const celulas = await camposDaLinha(page, grade, linhas, ui);
        await conferirValores(celulas, comissao);
        await conferirBeneficiario(celulas.beneficiario, participante);
    });
}

module.exports = { comissionarContrato, configurarComissao, preencherMoldeContrato };
