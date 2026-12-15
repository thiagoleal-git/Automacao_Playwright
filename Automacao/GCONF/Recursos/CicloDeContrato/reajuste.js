const { expect } = require('@playwright/test');
const { registrarNoCenario } = require('../identificar-cenario');

const nomeBotaoData = /^Choose date(?:,|$)/i;

function literalEmRegExp(texto) {
    return texto.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}

function nomeDeColuna(rotulo) {
    return new RegExp(`^${literalEmRegExp(rotulo)}(?:\\s+(?:Filtrar|Ordenar))*$`, 'iu');
}

function lerCentavos(texto) {
    const valor = texto.replace(/\s/g, '').replace(/^R\$/i, '');
    const partes = /^(\d+|\d{1,3}(?:\.\d{3})+),(\d{2})$/.exec(valor);
    if (!partes) {
        throw new Error('A coluna financeira do Reajuste deve mostrar um valor em reais com dois centavos.');
    }
    return BigInt(partes[1].replaceAll('.', '')) * 100n + BigInt(partes[2]);
}

function percentagemDoCampo(texto) {
    const valor = texto.replace(/[\s%]/g, '');
    if (!valor) {
        return 0;
    }
    return /^\d+(?:,\d+)?$/.test(valor) ? Number(valor.replace(',', '.')) : null;
}

function reajustarCentavos(centavos, percentualAcrescimo) {
    // Calcula em centavos e arredonda ao centavo mais próximo, com meio centavo para cima.
    return (centavos * (100n + BigInt(percentualAcrescimo)) + 50n) / 100n;
}

function partesDeData(data) {
    if (typeof data !== 'string' || !/^\d{4}-\d{2}-\d{2}$/.test(data)) {
        throw new Error('As datas do Reajuste devem usar o formato AAAA-MM-DD.');
    }
    const instante = new Date(`${data}T00:00:00.000Z`);
    if (Number.isNaN(instante.getTime()) || instante.toISOString().slice(0, 10) !== data) {
        throw new Error('As datas do Reajuste devem ser datas de calendário válidas.');
    }
    const [ano, mes, dia] = data.split('-');
    return { ano, mes, dia };
}

function validarMassa(config, dados) {
    const { situacao, campoDataInicio, campoDataFim, dataInicio, dataFim, colunaValor, percentualAcrescimo } = config;
    const { id, numero, serie } = dados;
    for (const valor of [situacao, colunaValor]) {
        if (typeof valor !== 'string' || !valor.trim()) {
            throw new Error('Configure a situação e o rótulo exato da coluna financeira do Reajuste.');
        }
    }
    if (campoDataInicio !== undefined || campoDataFim !== undefined) {
        if (![campoDataInicio, campoDataFim].every(valor => typeof valor === 'string' && valor.trim())
            || campoDataInicio.trim() === campoDataFim.trim()) {
            throw new Error('Informe ambos os rótulos de data do Reajuste, diferentes entre si, ou omita os dois.');
        }
    }
    partesDeData(dataInicio);
    partesDeData(dataFim);
    if (dataFim < dataInicio) {
        throw new Error('A data final do Reajuste não pode anteceder a data inicial.');
    }
    if (!Number.isSafeInteger(percentualAcrescimo) || percentualAcrescimo <= 0) {
        throw new Error('O acréscimo do Reajuste deve ser um percentual inteiro positivo.');
    }
    if (!/^\d+$/.test(id) || !/^\d+$/.test(numero) || id === numero || !serie) {
        throw new Error('O Reajuste exige ID da licença, número de contrato distinto do ID e série da massa da execução.');
    }
}

function segmentosData(campo, data) {
    const { dia, mes, ano } = partesDeData(data);
    return [
        ['Day', dia],
        ['Month', mes],
        ['Year', ano],
    ].map(([nome, valor]) => ({
        segmento: campo.getByRole('spinbutton', { name: nome, exact: true }),
        valor,
    }));
}

async function identificarCampoData(campo) {
    await expect(campo, 'Deve existir exatamente um controle para esta data do Reajuste').toHaveCount(1);
    const segmentos = ['Day', 'Month', 'Year'].map(nome => campo.getByRole('spinbutton', { name: nome, exact: true }));
    const quantidades = await Promise.all(segmentos.map(segmento => segmento.count()));
    const ehGrupo = quantidades.every(quantidade => quantidade === 1);
    if (ehGrupo) {
        return { campo, ehGrupo };
    }

    const tipo = await campo.evaluate(elemento => elemento instanceof HTMLInputElement ? elemento.type : null);
    if (!['date', 'text'].includes(tipo)) {
        throw new Error('O controle de data do Reajuste precisa expor uma entrada ou os três segmentos de data.');
    }
    return { campo, ehGrupo, nativo: tipo === 'date' };
}

async function identificarDataPeloCalendario(botao) {
    const controle = botao.locator('xpath=ancestor::*[.//*[@role="spinbutton"] or .//input[@type="date"]][1]');
    await expect(controle, 'O botão de calendário deve pertencer a um controle de data identificável').toHaveCount(1);
    await expect(controle.getByRole('button', { name: nomeBotaoData }),
        'O controle de data deve conter apenas o próprio calendário').toHaveCount(1);

    const entradaNativa = controle.locator('input[type="date"]').filter({ visible: true });
    return identificarCampoData(await entradaNativa.count() ? entradaNativa : controle);
}

async function identificarDatas(page, { campoDataInicio, campoDataFim }) {
    if (campoDataInicio !== undefined) {
        const campoPeloRotulo = rotulo => page.getByLabel(rotulo, { exact: true })
            .or(page.getByRole('group', { name: rotulo, exact: true }))
            .filter({ visible: true });
        return Promise.all([campoDataInicio, campoDataFim].map(rotulo => identificarCampoData(campoPeloRotulo(rotulo))));
    }

    // Na gravação, os dois calendários são usados em ordem: início e fim.
    const calendarios = page.getByRole('button', { name: nomeBotaoData }).filter({ visible: true });
    await expect(calendarios, 'O Reajuste deve exibir exatamente os dois calendários da gravação').toHaveCount(2);
    return Promise.all([calendarios.first(), calendarios.last()].map(identificarDataPeloCalendario));
}

function valorDaData(data, nativo) {
    const { ano, mes, dia } = partesDeData(data);
    return nativo ? data : `${dia}/${mes}/${ano}`;
}

async function preencherData(controle, data) {
    const { campo, ehGrupo, nativo } = controle;
    if (ehGrupo) {
        const segmentos = segmentosData(campo, data);
        for (const { segmento, valor } of segmentos) {
            await segmento.fill(valor);
        }
        await segmentos.at(-1).segmento.press('Tab');
    } else {
        await campo.fill(valorDaData(data, nativo));
        await campo.press('Tab');
    }
}

async function conferirData(controle, data) {
    const { campo, ehGrupo, nativo } = controle;
    if (ehGrupo) {
        for (const { segmento, valor } of segmentosData(campo, data)) {
            await expect.poll(async () => Number(await segmento.getAttribute('aria-valuenow') ?? await segmento.textContent()),
                { message: 'O segmento deve manter a data programada para o Reajuste' }).toBe(Number(valor));
        }
    } else {
        await expect(campo, 'A data programada deve constar no campo do Reajuste').toHaveValue(valorDaData(data, nativo));
    }
}

async function aplicarFiltros(page, numero, situacao) {
    const consulta = page.getByRole('textbox', { name: 'Todos', exact: true });
    const situacoes = page.getByRole('combobox', { name: 'Todas', exact: true });
    const buscar = page.getByRole('button', { name: 'Buscar', exact: true });

    await expect(consulta).toBeVisible();
    await consulta.fill(numero);
    await expect(consulta).toHaveValue(numero);

    const situacaoSelecionada = () => situacoes.evaluate((campo, esperado) => {
        if (campo.value?.trim() === esperado || campo.textContent.trim() === esperado) {
            return true;
        }
        const autocomplete = campo.closest('.MuiAutocomplete-root');
        return Boolean(autocomplete && Array.from(autocomplete.querySelectorAll('.MuiChip-label,[aria-label]'))
            .some(item => item.textContent.trim() === esperado || item.getAttribute('aria-label') === esperado));
    }, situacao);

    if (!await situacaoSelecionada()) {
        await situacoes.click();
        await page.getByRole('option', { name: situacao, exact: true }).click();
    }
    await expect.poll(situacaoSelecionada, { message: 'O filtro deve manter a situação configurada' }).toBe(true);
    await buscar.click();
}

async function celulaPorColuna(linha, coluna) {
    const campo = await coluna.getAttribute('data-field');
    const indice = await coluna.getAttribute('aria-colindex');
    let celula;
    if (campo && /^[a-z\d_-]+$/i.test(campo)) {
        celula = linha.locator(`[role="gridcell"][data-field="${campo}"]`);
    } else if (indice && /^\d+$/.test(indice)) {
        celula = linha.locator(`[role="gridcell"][aria-colindex="${indice}"]`);
    } else {
        throw new Error('A coluna exibida na grade não identifica a respectiva célula.');
    }
    await expect(celula, 'A linha alvo deve expor uma única célula para a coluna conferida').toHaveCount(1);
    return celula;
}

async function localizarLicenca(page, config, dados) {
    const colunaPeloRotulo = nomeDeColuna(config.colunaValor);
    const grade = page.getByRole('grid').filter({
        has: page.getByRole('columnheader', { name: colunaPeloRotulo }),
    });
    await expect(grade, 'A grade de Reajuste deve expor unicamente a coluna financeira configurada').toHaveCount(1);

    const mesmaCelula = valor => page.getByRole('gridcell', { name: valor, exact: true });
    const linha = grade.getByRole('row')
        .filter({ has: mesmaCelula(dados.id) })
        .filter({ has: mesmaCelula(dados.numero) });
    await expect(linha, 'ID da licença e número do contrato devem identificar uma única linha do Reajuste')
        .toHaveCount(1);

    const colunaSituacao = grade.getByRole('columnheader', { name: nomeDeColuna('Situação') });
    if (await colunaSituacao.count() === 1) {
        const celula = await celulaPorColuna(linha, colunaSituacao);
        await expect(celula).toHaveText(config.situacao);
    } else {
        await expect(linha.getByRole('gridcell', { name: config.situacao, exact: true }),
            'A licença selecionada deve corresponder à situação configurada').toHaveCount(1);
    }

    const colunaSerie = grade.getByRole('columnheader', { name: nomeDeColuna('Série') });
    if (await colunaSerie.count() === 1) {
        await expect(await celulaPorColuna(linha, colunaSerie)).toHaveText(dados.serie);
    }

    const colunaValor = grade.getByRole('columnheader', { name: colunaPeloRotulo });
    await expect(colunaValor, 'O rótulo configurado deve identificar uma única coluna financeira').toHaveCount(1);
    return { grade, linha, valor: await celulaPorColuna(linha, colunaValor) };
}

async function aplicarUmaVez(page) {
    const confirmacao = /^Reajuste aplicado em\s+1\s+licen[çc]as?\b/i;
    const mensagem = page.getByText(confirmacao);
    const nomeConfirmar = /^(Aplicar|Confirmar)$/i;
    const dialogo = page.getByRole('dialog').filter({ has: page.getByRole('button', { name: nomeConfirmar }) });
    const aplicar = page.getByRole('button', { name: 'Aplicar', exact: true });
    await expect(aplicar, 'Deve existir uma única ação inicial de Aplicar').toHaveCount(1);
    await expect(mensagem, 'A confirmação deve pertencer à aplicação atual').toBeHidden();
    await aplicar.click();

    // O Codegen registrou dois cliques. O segundo só é válido como confirmação no diálogo.
    const desfecho = await Promise.any([
        mensagem.waitFor({ state: 'visible', timeout: 8000 }).then(() => 'sucesso'),
        dialogo.waitFor({ state: 'visible', timeout: 8000 }).then(() => 'confirmar'),
    ]).catch(() => {
        throw new Error('Reajuste sem confirmação conclusiva. Confira o registro antes de repetir a ação.');
    });
    if (desfecho === 'confirmar') {
        await expect(dialogo).toHaveCount(1);
        const quantidades = [...(await dialogo.innerText()).matchAll(/\b(\d+)\s+licen[çc]as?\b/gi)];
        expect(quantidades.every(([, quantidade]) => quantidade === '1'),
            'Uma confirmação quantificada deve informar somente uma licença').toBe(true);
        await dialogo.getByRole('button', { name: nomeConfirmar }).click();
        await expect(mensagem, 'O Reajuste deve confirmar a aplicação em exatamente uma licença').toBeVisible();
    }
    await expect(dialogo).toBeHidden();
}

async function reajustarContrato(page, massa, dados) {
    const config = massa.reajuste;
    if (!config || typeof config !== 'object') {
        throw new Error('A massa da execução deve conter a configuração de Reajuste.');
    }
    const contrato = {
        id: String(dados.id ?? '').trim(),
        numero: String(dados.numero ?? '').trim(),
        serie: String(dados.serie ?? '').trim(),
    };
    validarMassa(config, contrato);

    const { situacao, percentualAcrescimo, dataInicio, dataFim } = config;
    await page.getByRole('button', { name: 'Reajuste de Contrato', exact: true }).click();
    await aplicarFiltros(page, contrato.numero, situacao);
    const { grade, linha, valor } = await localizarLicenca(page, config, contrato);
    const antes = lerCentavos(await valor.innerText());
    const esperado = reajustarCentavos(antes, percentualAcrescimo);
    expect(esperado > antes, 'O acréscimo deve produzir um valor monetário diferente antes da gravação').toBe(true);

    const [inicio, fim] = await identificarDatas(page, config);
    const desconto = page.locator('#pr_desconto');
    const acrescimo = page.locator('#pr_acrescimo');
    const checkboxDaLicenca = linha.getByRole('checkbox', { name: 'Selecionar linha', exact: true });
    const licencasMarcadas = grade.getByRole('checkbox', { name: 'Selecionar linha', exact: true, checked: true });
    await expect(licencasMarcadas, 'Nenhuma licença deve estar selecionada antes do Reajuste').toHaveCount(0);
    await checkboxDaLicenca.check();

    await desconto.fill('');
    await acrescimo.fill(String(percentualAcrescimo));
    await preencherData(inicio, dataInicio);
    await preencherData(fim, dataFim);
    await page.getByRole('button', { name: 'Aplicar', exact: true }).focus();
    await conferirData(inicio, dataInicio);
    await conferirData(fim, dataFim);

    await expect.poll(async () => percentagemDoCampo(await desconto.inputValue()),
        { message: 'O Reajuste deve usar somente acréscimo, sem desconto' }).toBe(0);
    await expect.poll(async () => percentagemDoCampo(await acrescimo.inputValue()),
        { message: 'O acréscimo exibido deve corresponder ao percentual configurado' }).toBe(percentualAcrescimo);

    const conferido = await localizarLicenca(page, config, contrato);
    expect(lerCentavos(await conferido.valor.innerText()), 'O valor de origem deve permanecer estável antes de aplicar')
        .toBe(antes);
    await expect(conferido.linha.getByRole('checkbox', { name: 'Selecionar linha', exact: true })).toBeChecked();
    await expect(licencasMarcadas, 'Somente a licença da execução pode receber o Reajuste').toHaveCount(1);
    await aplicarUmaVez(page);

    await aplicarFiltros(page, contrato.numero, situacao);
    const recarregada = await localizarLicenca(page, config, contrato);
    await expect.poll(async () => lerCentavos(await recarregada.valor.innerText()),
        { message: 'A licença da execução deve manter o valor reajustado ao retornar ao mesmo filtro' }).toBe(esperado);
    registrarNoCenario(`Reajuste confirmado em 1 licença | acréscimo de ${percentualAcrescimo}% | ${antes} → ${esperado} centavos`);
}

module.exports = { reajustarContrato };
