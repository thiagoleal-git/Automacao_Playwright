const { expect } = require('@playwright/test');
const { registrarNoCenario } = require('../identificar-cenario');
const { consultarLicenca, escolher, conferirEscolha } = require('./licenca');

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

function calcularAcrescimo(centavos, percentualAcrescimo) {
    // Hipótese de cálculo sustentada pela amostra de homologação: percentual sobre V. Contrato.
    return (centavos * BigInt(percentualAcrescimo) + 50n) / 100n;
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

async function identificarDatas(page, { campoDataInicio, campoDataFim }) {
    if (campoDataInicio !== undefined) {
        const campoPeloRotulo = rotulo => page.getByLabel(rotulo, { exact: true })
            .or(page.getByRole('group', { name: rotulo, exact: true }))
            .filter({ visible: true });
        return Promise.all([campoDataInicio, campoDataFim].map(rotulo => identificarCampoData(campoPeloRotulo(rotulo))));
    }

    // Os nomes são rótulos externos, não nomes acessíveis do grupo.
    const campo = rotulo => page.locator('xpath=.//*[@role="group"][ancestor::*[preceding-sibling::*[1][normalize-space(.)=' + JSON.stringify(rotulo) + ']]]').filter({ visible: true });
    return Promise.all(['D. Inicial', 'D. Final'].map(rotulo => identificarCampoData(campo(rotulo))));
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

async function aplicarFiltros(page, numero, nomeEmpresa) {
    const empresa = page.getByText(/^Empresa\s*\*$/).filter({ visible: true })
        .locator('xpath=ancestor::*[.//*[@role="combobox"]][1]').getByRole('combobox');
    await escolher(page, empresa, nomeEmpresa, 'empresa do reajuste');
    const consulta = page.locator('#nr_contrato').filter({ visible: true });
    const buscar = page.locator('#bt_buscar').filter({ visible: true });
    await expect(consulta).toBeVisible();
    await consulta.fill(numero);
    await consulta.press('Tab');
    await expect(consulta).toHaveValue(numero);
    await buscar.click();
    await conferirEscolha(empresa, nomeEmpresa, 'empresa do reajuste');
    await expect(consulta).toHaveValue(numero);
}

async function localizarLicenca(page, config, dados) {
    const grade = page.getByRole('grid').filter({
        has: page.locator('[role="columnheader"][data-field="nr_contrato"]'),
    });
    await expect(grade, 'Identificar a grade do Reajuste').toHaveCount(1);
    const celulaExata = (campo, valor) => page.locator('[role="gridcell"][data-field="' + campo + '"]')
        .and(page.getByRole('gridcell', { name: valor, exact: true }));
    const linha = grade.getByRole('row')
        .filter({ has: celulaExata('id_licenca', dados.id) })
        .filter({ has: celulaExata('nr_contrato', dados.numero) });
    await expect(linha, 'ID da licença e número do contrato devem identificar uma única linha do Reajuste')
        .toHaveCount(1, { timeout: 15000 });
    await expect(linha.locator('[role="gridcell"][data-field="cd_serie"]')).toHaveText(dados.serie);
    const colunaValor = grade.getByRole('columnheader', { name: nomeDeColuna(config.colunaValor) });
    return { grade, linha, colunaValor };
}

async function lerCampo(linha, campo) {
    const celula = linha.locator('[role="gridcell"][data-field="' + campo + '"]');
    await expect(celula, 'Identificar o campo ' + campo + ' na linha alvo').toHaveCount(1);
    return (await celula.innerText()).trim();
}

async function lerFinanceiro(linha) {
    const contrato = lerCentavos(await lerCampo(linha, 'vl_contrato'));
    const datacenter = lerCentavos(await lerCampo(linha, 'vl_datacenter'));
    const bruto = lerCentavos(await lerCampo(linha, 'vl_bruto'));
    return { contrato, datacenter, bruto };
}

async function aplicarUmaVez(page) {
    const confirmacao = /^Reajuste (?:aplicado|salvo) em\s+1\s+licen[çc]a(?:s|\(s\))?\.?$/i;
    const mensagem = page.getByText(confirmacao);
    const nomeConfirmar = /^(Aplicar|Confirmar|Salvar)$/i;
    const dialogo = page.getByRole('dialog').filter({ has: page.getByRole('button', { name: nomeConfirmar }) });
    const aplicar = page.locator('#bt_salvar').filter({ visible: true });
    await expect(aplicar, 'Deve existir uma única ação inicial de Salvar').toHaveCount(1);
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
    await consultarLicenca(page, contrato, situacao, massa);
    await page.getByRole('button', { name: 'Reajuste de Contrato', exact: true }).click();
    await expect(page.locator('#pr_acrescimo:visible')).toBeVisible();
    await aplicarFiltros(page, contrato.numero, massa.empresa);
    const { grade, linha, colunaValor } = await localizarLicenca(page, config, contrato);
    await expect(colunaValor, 'O teste compara a coluna V. Total').toHaveAttribute('data-field', 'vl_total');
    const base = await lerFinanceiro(linha);
    if (dados.precoDocumento) expect(base.contrato).toBe(lerCentavos(dados.precoDocumento));
    expect(base.bruto, 'Valor bruto deve refletir contrato + Data Center').toBe(base.contrato + base.datacenter);
    const acrescimoEsperado = calcularAcrescimo(base.contrato, percentualAcrescimo);
    expect(acrescimoEsperado > 0n, 'O contrato criado deve possuir base positiva; sem isso não é possível comprovar a regra monetária do Reajuste').toBe(true);
    const esperado = base.bruto + acrescimoEsperado;

    const [inicio, fim] = await identificarDatas(page, config);
    const desconto = page.locator('#pr_desconto').filter({ visible: true });
    const acrescimo = page.locator('#pr_acrescimo').filter({ visible: true });
    const nomeSelecao = /^(Selecionar|Deselecionar) linha$/;
    const checkboxDaLicenca = linha.getByRole('checkbox', { name: nomeSelecao });
    const licencasMarcadas = grade.getByRole('checkbox', { name: nomeSelecao, checked: true });
    await expect(licencasMarcadas, 'Nenhuma licença deve estar selecionada antes do Reajuste').toHaveCount(0);
    await checkboxDaLicenca.check();

    await desconto.fill('');
    await acrescimo.fill(String(percentualAcrescimo));
    await preencherData(inicio, dataInicio);
    await preencherData(fim, dataFim);
    await page.locator('#bt_salvar').filter({ visible: true }).focus();
    await conferirData(inicio, dataInicio);
    await conferirData(fim, dataFim);

    await expect.poll(async () => percentagemDoCampo(await desconto.inputValue()),
        { message: 'O Reajuste deve usar somente acréscimo, sem desconto' }).toBe(0);
    await expect.poll(async () => percentagemDoCampo(await acrescimo.inputValue()),
        { message: 'O acréscimo exibido deve corresponder ao percentual configurado' }).toBe(percentualAcrescimo);

    const conferido = await localizarLicenca(page, config, contrato);
    expect(await lerFinanceiro(conferido.linha), 'A base monetária não pode mudar antes de salvar').toEqual(base);
    await expect(conferido.linha.getByRole('checkbox', { name: nomeSelecao })).toBeChecked();
    await expect(page.getByText('1 marcada(s)', { exact: true })).toBeVisible();
    await expect(licencasMarcadas, 'Somente a licença da execução pode receber o Reajuste').toHaveCount(1);
    await aplicarUmaVez(page);

    await aplicarFiltros(page, contrato.numero, massa.empresa);
    const recarregada = await localizarLicenca(page, config, contrato);
    await expect.poll(async () => lerCentavos(await lerCampo(recarregada.linha, 'vl_total')),
        { message: 'V. Total deve corresponder à base bruta mais o acréscimo' }).toBe(esperado);
    await expect.poll(async () => lerCentavos(await lerCampo(recarregada.linha, 'vl_acrescimo'))).toBe(acrescimoEsperado);
    await expect.poll(async () => percentagemDoCampo(await lerCampo(recarregada.linha, 'pr_acrescimo'))).toBe(percentualAcrescimo);
    await expect.poll(async () => percentagemDoCampo(await lerCampo(recarregada.linha, 'pr_desconto'))).toBe(0);
    for (const [campo, iso] of [['dt_inicial', dataInicio], ['dt_final', dataFim]]) {
        await expect.poll(() => lerCampo(recarregada.linha, campo)).toBe(valorDaData(iso, false));
    }
    registrarNoCenario(`Reajuste confirmado em 1 licença | acréscimo de ${percentualAcrescimo}% | base ${base.contrato} | acréscimo ${acrescimoEsperado} | total ${esperado} centavos`);
}

module.exports = { reajustarContrato };

