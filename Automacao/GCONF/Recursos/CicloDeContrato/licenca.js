const { expect } = require('@playwright/test');
const { preencherCamposEmOrdemVariada } = require('../preencher-campos');
const { formularioLicenca, fecharFormularioLicenca } = require('../formulario-licenca');
const { tabelaDoMonitor, formularioDoMonitor, buscar } = require('../monitor-de-contratos');

const seletores = {
    tipo: '#lic_at_tipo_licenca',
    hospedagem: '#lic_at_tipo_hospedagem',
    empresa: '#lic_cd_empresa',
    cliente: '#lic_cd_cliente',
    classificacao: '#lic_tp_classificacao',
    situacao: '#lic_at_status_licenca',
    usuarios: '#lic_nr_usuarios',
    numero: '#lic_nr_contrato',
    serie: '#lic_cd_serie',
    mesReajuste: '#lic_cd_mes_reajuste',
    diaFaturamento: '#lic_dd_faturamento',
};
const mensagemCriacao = /Licença\s+n[º°]\s*(\d+)\s+criada com sucesso/i;
const massasPorCaso = new WeakMap();

function escapar(texto) {
    return texto.replace(/[.*+?^$\{\}()|[\]\\]/g, '\\$&');
}

function campoConfigurado(formulario, rotulo, papel) {
    return rotulo.startsWith('#')
        ? formulario.locator(rotulo)
        : formulario.getByRole(papel, { name: rotulo, exact: true })
            .or(formulario.getByLabel(rotulo, { exact: true }));
}

async function contemEscolha(controle, nome) {
    return controle.evaluate((elemento, valor) => {
        if ([elemento.value, elemento.innerText].some(texto => texto?.trim() === valor)) {
            return true;
        }

        const componente = elemento.closest('.MuiAutocomplete-root');
        return Boolean(componente && Array.from(componente.querySelectorAll('.MuiChip-label,[aria-label]'))
            .some(item => item.textContent.trim() === valor || item.getAttribute('aria-label') === valor));
    }, nome);
}

async function conferirEscolha(controle, nome, campo) {
    await expect.poll(() => contemEscolha(controle, nome), {
        message: 'Conferir a opção selecionada em ' + campo,
    }).toBe(true);
}

async function escolher(page, controle, nome, campo, conferirLista) {
    await expect(controle, 'Controle único para ' + campo).toHaveCount(1);
    const escolhido = await contemEscolha(controle, nome);
    if (!escolhido || conferirLista) {
        await controle.click();
        const lista = page.getByRole('listbox').filter({ visible: true });
        if (conferirLista) {
            await conferirLista(lista);
        }
        if (escolhido) {
            await controle.press('Escape');
        } else {
            const opcao = lista.getByRole('option', { name: nome, exact: true });
            const rotulo = lista.getByLabel(nome, { exact: true });
            await expect(opcao.or(rotulo).first(), 'Opção disponível em ' + campo).toBeVisible();
            await (await opcao.count() ? opcao : rotulo).click();
        }
        await expect(lista).toBeHidden();
    }
    await conferirEscolha(controle, nome, campo);
}

function grupoDaDataGravada(formulario) {
    // O rótulo visível é externo ao grupo MUI e não é um nome ARIA.
    return formulario.locator('xpath=.//*[@role="group"][ancestor::*[preceding-sibling::*[1][normalize-space(.)="D. Emissão *"]]]');
}

async function preencherData(formulario, rotulo, iso) {
    const [ano, mes, dia] = iso.split('-');
    const grupo = rotulo ? campoConfigurado(formulario, rotulo, 'group') : grupoDaDataGravada(formulario);
    const segmentos = [
        ['Day', dia],
        ['Month', mes],
        ['Year', ano],
    ];
    await expect(grupo, 'Identificar o grupo da data de licença').toHaveCount(1);
    for (const [nome] of segmentos) {
        await expect(grupo.getByRole('spinbutton', { name: nome, exact: true }),
            'Identificar o segmento da data de licença: ' + nome).toHaveCount(1);
    }
    for (const [nome, valor] of segmentos) {
        await grupo.getByRole('spinbutton', { name: nome, exact: true }).fill(valor);
    }
    await grupo.getByRole('spinbutton', { name: 'Year', exact: true }).press('Tab');
    for (const [nome, valor] of segmentos) {
        const campo = grupo.getByRole('spinbutton', { name: nome, exact: true });
        await expect.poll(() => campo.evaluate(elemento =>
            Number(elemento.getAttribute('aria-valuenow') ?? elemento.value ?? elemento.textContent.trim())), {
            message: 'Conferir segmento da data de licença: ' + nome,
        }).toBe(Number(valor));
    }
}

async function campoMesGravado(formulario) {
    const campo = formulario.locator(seletores.mesReajuste);
    await expect(campo, 'Identificar o mês de reajuste pelo ID confirmado').toHaveCount(1);
    await expect(campo).toBeVisible();
    return campo;
}

async function conferirOpcoesDeMes(lista) {
    const meses = /^(?:janeiro|fevereiro|março|abril|maio|junho|julho|agosto|setembro|outubro|novembro|dezembro)$/i;
    await expect(lista, 'A lista de meses precisa estar aberta').toHaveCount(1);
    await expect.poll(async () => {
        const opcoes = await lista.getByRole('option').allTextContents();
        return new Set(opcoes.map(texto => texto.trim().toLowerCase()).filter(texto => meses.test(texto))).size;
    }, { message: 'O controle localizado deve oferecer meses de reajuste' }).toBeGreaterThan(1);
}

function correspondenciaCnpj(cnpj) {
    const digitos = cnpj.replace(/\D/g, '');
    expect(digitos, 'O CNPJ de teste deve ter 14 dígitos').toMatch(/^\d{14}$/);
    return new RegExp('^' + digitos.split('').join('[./\\-\\s]*') + '$');
}

async function seletorColuna(grade, cabecalho, nome) {
    const coluna = grade.getByRole('columnheader', { name: cabecalho });
    await expect(coluna, 'Identificar a coluna ' + nome + ' sem ambiguidade').toHaveCount(1);
    const indice = await coluna.getAttribute('aria-colindex');
    expect(indice, 'Índice ARIA da coluna ' + nome).toMatch(/^\d+$/);
    return '[role="gridcell"][aria-colindex="' + indice + '"]';
}

async function regimeDoCnpj(page, formulario, massa) {
    const celulaCnpj = page.getByRole('gridcell', { name: correspondenciaCnpj(massa.cnpj) });
    const grade = formulario.getByRole('grid').filter({ has: celulaCnpj });
    const linha = grade.getByRole('row').filter({ has: celulaCnpj });
    await expect(linha, 'Identificar unicamente o CNPJ sintético da licença').toHaveCount(1);

    const campoRegime = massa.licenca.campoRegime;
    const cabecalho = campoRegime
        ? new RegExp('^' + escapar(campoRegime) + '(?:\\s|$)', 'i')
        : /^Regime(?:\s|$)/i;
    if (campoRegime || await grade.getByRole('columnheader', { name: cabecalho }).count()) {
        return linha.locator(await seletorColuna(grade, cabecalho, 'regime do CNPJ'));
    }

    // A terceira célula da gravação só é uma referência segura na grade do próprio CNPJ, com uma linha.
    const linhas = grade.getByRole('row').filter({ has: page.getByRole('gridcell') });
    await expect(linhas, 'Confirmar uma única linha para localizar a célula de regime gravada').toHaveCount(1);
    const celula = linha.getByRole('gridcell').nth(2);
    await expect(celula, 'Terceira célula na linha do CNPJ').toBeVisible();
    await expect(celula.and(celulaCnpj), 'A célula de regime deve ser distinta da célula de CNPJ').toHaveCount(0);
    return celula;
}

async function preencherRegime(page, formulario, massa) {
    const celulaRegime = await regimeDoCnpj(page, formulario, massa);
    await celulaRegime.dblclick();
    await escolher(page, celulaRegime.getByRole('combobox'), massa.licenca.regime, 'regime do CNPJ');
    const linha = celulaRegime.locator('xpath=ancestor::*[@role="row"][1]');
    await linha.getByRole('menuitem', { name: 'Save', exact: true }).click();
    await expect(celulaRegime, 'Regime aplicado apenas ao CNPJ da massa')
        .toHaveText(massa.licenca.regime);
}

async function escolherClientePrincipal(page, controle, nome) {
    await expect(controle, 'Identificar unicamente o campo de pesquisa de cliente').toHaveCount(1);
    await expect(controle, 'O campo de pesquisa de cliente deve estar editável').toBeEditable();

    // O autocomplete filtra durante a digitação. A pesquisa parcial não é
    // uma seleção: só aceitamos a opção cujo texto completo coincide com a massa.
    const sugestoes = page.locator('[role=option], [role=listbox] li, .MuiAutocomplete-option')
        .filter({ visible: true });
    const rotuloExato = new RegExp('^\\s*' + escapar(nome) + '\\s*$', 'u');
    const opcao = sugestoes.filter({ hasText: rotuloExato });
    const termo = nome.split(/\s+/)[0];

    await controle.click();
    await controle.fill(termo);
    if (termo !== nome) {
        try {
            await expect(opcao, 'Aguardar sugestão exata na pesquisa parcial').toHaveCount(1, { timeout: 8000 });
        } catch (erro) {
            if (await opcao.count() > 1) {
                throw new Error('A pesquisa encontrou clientes com o mesmo nome; use uma massa inequívoca.');
            }
            // Se o termo inicial gerar uma lista muito ampla, refina a pesquisa.
            await controle.fill(nome);
        }
    }

    await expect(opcao, 'A sugestão deve corresponder a um único cliente pelo nome completo')
        .toHaveCount(1, { timeout: 15000 });
    await expect(opcao, 'Aguardar a sugestão visível do cliente').toBeVisible();
    await opcao.click();
    await expect(sugestoes, 'A lista de sugestões deve fechar após selecionar o cliente').toHaveCount(0);
    await conferirEscolha(controle, nome, 'cliente principal');
}

async function preencherVinculos(page, formulario, massa) {
    await escolher(page, formulario.locator(seletores.empresa), massa.empresa, 'empresa');
    await escolherClientePrincipal(page, formulario.locator(seletores.cliente), massa.clientePrincipal);

    // Confirma o vínculo real e não apenas o texto exibido no campo de pesquisa.
    const cnpj = formulario.getByRole('gridcell', { name: correspondenciaCnpj(massa.cnpj) });
    await expect(cnpj, 'O CNPJ da massa deve aparecer uma única vez após selecionar o cliente')
        .toHaveCount(1, { timeout: 15000 });
    await expect(cnpj, 'O vínculo do CNPJ deve estar visível').toBeVisible();
}

async function criarLicenca(page, massa, dados) {
    expect(dados.id, 'A criação é exclusiva para um ciclo que ainda não tem licença').toBeFalsy();
    await page.getByRole('button', { name: 'Nova licença', exact: true }).click();
    const formulario = formularioLicenca(page);
    await expect(formulario).toBeVisible();

    await preencherVinculos(page, formulario, massa);
    await escolher(page, formulario.locator(seletores.tipo), massa.licenca.tipo, 'tipo de licença');
    await escolher(page, formulario.locator(seletores.hospedagem), 'Data center ACOM', 'hospedagem');
    await escolher(page, formulario.locator(seletores.classificacao), massa.licenca.classificacao, 'classificação');
    await escolher(page, formulario.locator(seletores.situacao), 'Homologado', 'status da licença');
    await formulario.getByRole('checkbox', { name: 'Prime', exact: true }).check();

    await preencherCamposEmOrdemVariada('Dados livres da licença', {
        'Quantidade de usuários': () => formulario.locator(seletores.usuarios).fill(String(dados.usuarios)),
        'Número do contrato': () => formulario.locator(seletores.numero).fill(String(dados.numero)),
        'Série do contrato': () => formulario.locator(seletores.serie).fill(String(dados.serie)),
    });
    await preencherData(formulario, massa.licenca.campoData, massa.licenca.data);
    const rotuloMes = massa.licenca.campoMes;
    const mes = rotuloMes ? campoConfigurado(formulario, rotuloMes, 'combobox') : await campoMesGravado(formulario);
    await escolher(page, mes, massa.licenca.mes, 'mês', rotuloMes ? undefined : conferirOpcoesDeMes);
    await escolher(page, formulario.locator(seletores.diaFaturamento), String(massa.licenca.diaFaturamento), 'dia de faturamento');

    await preencherRegime(page, formulario, massa);
    // O controle pode rejeitar o texto ao perder o foco.
    await expect(formulario.locator(seletores.numero)).toHaveValue(String(dados.numero));
    await expect(formulario.locator(seletores.serie),
        'A série deve manter os quatro dígitos antes de salvar').toHaveValue(String(dados.serie));
    const confirmacao = page.getByText(mensagemCriacao);
    await expect(confirmacao, 'Nenhum aviso de criação anterior deve estar visível').toBeHidden();
    await formulario.getByRole('button', { name: 'Salvar', exact: true }).click();
    await expect(confirmacao, 'A operação deve retornar o identificador da nova licença').toBeVisible();
    const id = mensagemCriacao.exec(await confirmacao.innerText())?.[1];
    expect(id, 'Identificador numérico retornado pelo GCONF').toMatch(/^\d+$/);
    await expect(formulario).toBeHidden();
    massasPorCaso.set(dados, massa);
    return id;
}

async function consultarLicenca(page, dados, situacao, massa = massasPorCaso.get(dados)) {
    const id = String(dados.id ?? '');
    const numero = String(dados.numero ?? '');
    const serie = String(dados.serie ?? '');
    expect(serie, 'O ciclo deve informar a série do contrato').toMatch(/^\d{4}$/);
    expect(id, 'O ciclo deve ter uma licença criada antes da consulta').toMatch(/^\d+$/);
    expect(numero, 'A consulta deve usar o número de contrato do ciclo').toMatch(/^\d+$/);
    expect(situacao, 'A consulta do ciclo deve verificar a situação explicitamente')
        .toMatch(/^(Pendente|Ativo)$/);
    expect(massa?.empresa, 'Informe a empresa da massa original para consultar a licença').toBeTruthy();
    massasPorCaso.set(dados, massa);
    const grade = tabelaDoMonitor(page);
    if (!await grade.isVisible()) {
        const nome = 'Monitor de Contratos';
        const menu = page.getByRole('button', { name: nome, exact: true })
            .or(page.getByLabel(nome, { exact: true })).filter({ visible: true });
        await menu.click();
    }
    await expect(grade, 'A grade do Monitor está aberta').toBeVisible();

    const formulario = formularioDoMonitor(page);
    const busca = formulario.getByRole('textbox', { name: 'Todos', exact: true });
    // Evidência do Monitor atual: placeholder Todos, rótulo Nº Contrato.
    // Pesquisar pelo ID de licença retorna vazio; o ID é conferido na grade.
    await expect(formulario.getByText('Nº Contrato', { exact: true })).toBeVisible();
    await expect(busca, 'Identificar o campo Nº Contrato do Monitor').toHaveCount(1);
    // Empresa * é obrigatória e não deve depender do valor padrão carregado na tela.
    // O diagnóstico mostra o rótulo e o combobox no mesmo contêiner, fora da grade.
    const empresa = formulario.getByText(/^Empresa\s*\*$/).locator(
        'xpath=ancestor::*[.//*[@role="combobox"]][1]'
    ).getByRole('combobox');
    await expect(empresa, 'Identificar o filtro obrigatório de empresa').toHaveCount(1);

    async function executarBusca() {
        await escolher(page, empresa, massa.empresa, 'empresa da consulta');
        await busca.fill(numero);
        await busca.press('Tab');
        await expect(busca, 'A busca deve manter o número completo ao sair do campo').toHaveValue(numero);
        await buscar(page);
        await conferirEscolha(empresa, massa.empresa, 'empresa da consulta');
        await expect(busca, 'O filtro de contrato deve permanecer aplicado').toHaveValue(numero);
    }

    await executarBusca();

    const colunaId = await seletorColuna(grade, /^Licença(?:\s|$)/i, 'Licença');
    const colunaSituacao = await seletorColuna(grade, /^Situação(?:\s|$)/i, 'Situação');
    const colunaContrato = await seletorColuna(grade, /^Contrato(?:\s|$)/i, 'Contrato');
    const colunaSerie = await seletorColuna(grade, /^Série(?:\s|$)/i, 'Série');
    const licenca = page.locator(colunaId).and(page.getByRole('gridcell', { name: id, exact: true }));
    const contrato = page.locator(colunaContrato).and(page.getByRole('gridcell', { name: numero, exact: true }));
    const serieContrato = page.locator(colunaSerie).and(page.getByRole('gridcell', { name: serie, exact: true }));
    const linha = grade.getByRole('row').filter({ has: licenca }).filter({ has: contrato }).filter({ has: serieContrato });
    // O mesmo contrato já foi localizado em homologação, mas houve consultas vazias
    // intermitentes. Repetir apenas a leitura, uma vez, nunca a edição ou gravação.
    const mensagem = 'Identificar uma linha pelo ID, número e série do contrato criados no ciclo';
    const colunas = { id: colunaId, contrato: colunaContrato, serie: colunaSerie, situacao: colunaSituacao };
    async function registrarDiagnostico(tentativa) {
        const resultados = await grade.getByRole('row').evaluateAll((rows, campos) => rows
            .filter(row => row.querySelector('[role="gridcell"]')).slice(0, 10)
            .map(row => Object.fromEntries(Object.entries(campos).map(([nome, seletor]) => {
                const celula = row.querySelector(seletor);
                return [nome, celula ? celula.innerText.trim() || celula.getAttribute('aria-label')
                    || celula.querySelector('[aria-label]')?.getAttribute('aria-label')
                    || celula.querySelector('[title]')?.getAttribute('title') || '' : null];
            }))), colunas);
        console.log('CONSULTA_LICENCA | ' + JSON.stringify({
            tentativa, empresa: massa.empresa, numeroFiltro: await busca.inputValue(),
            id, numero, serie, situacaoEsperada: situacao,
            totalLinhasRenderizadas: await grade.getByRole('row').filter({ has: page.getByRole('gridcell') }).count(),
            gradeVazia: await grade.getByText('Nenhuma linha', { exact: true }).isVisible(),
            correspondencias: await linha.count(), resultados,
        }));
    }

    try {
        await expect(linha, mensagem).toHaveCount(1, { timeout: 15000 });
    } catch (erro) {
        await registrarDiagnostico(1);
        if (await linha.count() !== 0) throw erro;
        console.log('CONSULTA_LICENCA | REPETINDO_APENAS_BUSCA');
        await executarBusca();
        try {
            await expect(linha, mensagem).toHaveCount(1, { timeout: 15000 });
        } catch (falha) {
            await registrarDiagnostico(2);
            throw falha;
        }
    }
    const celulaSituacao = linha.locator(colunaSituacao);
    await expect(celulaSituacao, 'A linha deve expor sua própria situação').toHaveCount(1);
    await expect.poll(() => celulaSituacao.evaluate(e =>
        e.innerText.trim() || e.getAttribute('aria-label') ||
        e.querySelector('[aria-label]')?.getAttribute('aria-label') ||
        e.querySelector('[title]')?.getAttribute('title') || ''),
        { message: 'Situação exibida na linha da própria licença' }).toMatch(new RegExp('^' + situacao + '$', 'i'));
    return linha;
}

async function abrirEdicao(page, dados, massa = massasPorCaso.get(dados)) {
    const linha = await consultarLicenca(page, dados, 'Pendente', massa);
    const editar = linha.getByRole('menuitem', { name: 'Editar', exact: true })
        .or(linha.getByLabel('Editar', { exact: true }));
    await editar.click();
    const formulario = formularioLicenca(page);
    await expect(formulario).toBeVisible();
    await expect(formulario.locator(seletores.numero), 'Número do contrato da licença criada')
        .toHaveValue(String(dados.numero));
    await expect(formulario.locator(seletores.serie), 'Série do contrato da licença criada')
        .toHaveValue(String(dados.serie));

    expect(massa, 'A edição deve usar o mesmo objeto de dados da criação').toBeDefined();
    await conferirEscolha(formulario.locator(seletores.empresa), massa.empresa, 'empresa persistida');
    await conferirEscolha(formulario.locator(seletores.cliente), massa.clientePrincipal, 'cliente persistido');
    const reg = await regimeDoCnpj(page, formulario, massa);
    await expect(reg, 'Regime persistido no CNPJ da massa sintética').toHaveText(massa.licenca.regime);
    return formulario;
}

async function editarLicenca(page, dados, massa = massasPorCaso.get(dados)) {
    const formulario = await abrirEdicao(page, dados, massa);
    const usuarios = formulario.locator(seletores.usuarios);
    const anterior = String(dados.usuarios);
    const novo = String(dados.usuariosEditados);
    expect(novo, 'A edição deve alterar a quantidade de usuários').not.toBe(anterior);
    await expect(usuarios, 'Quantidade salva na criação da licença').toHaveValue(anterior);
    await usuarios.fill(novo);
    await formulario.getByRole('button', { name: 'Salvar', exact: true }).click();
    await expect(formulario).toBeHidden();

    await conferirEdicaoLicenca(page, dados, massa);
}

// Confirma a edição persistida sem salvar novamente; também permite retomada segura.
async function conferirEdicaoLicenca(page, dados, massa = massasPorCaso.get(dados)) {
    const reaberto = await abrirEdicao(page, dados, massa);
    await expect(reaberto.locator(seletores.usuarios), 'Conferir a alteração após reabrir a licença')
        .toHaveValue(String(dados.usuariosEditados));
    await fecharFormularioLicenca(page).click();
    await expect(reaberto).toBeHidden();
}

async function publicarLicenca(page, dados) {
    const linha = await consultarLicenca(page, dados, 'Pendente');
    const menu = linha.getByRole('menuitem', { name: /^(More|Mais|Mais ações)$/i })
        .or(linha.getByRole('button', { name: /^(More|Mais|Mais ações)$/i }));
    await menu.click();
    const acao = page.getByRole('menuitem', { name: 'Publicar', exact: true }).filter({ visible: true });
    const texto = page.getByRole('menu').getByText('Publicar', { exact: true }).filter({ visible: true });
    await expect(acao.or(texto).first(), 'O menu da licença deve oferecer a ação Publicar').toBeVisible();
    const confirmacao = page.getByText('Licença publicada com sucesso', { exact: true });
    await expect(confirmacao, 'Nenhum aviso de publicação anterior deve estar visível').toBeHidden();
    await (await acao.count() ? acao : texto).click();
    await expect(confirmacao, 'O GCONF confirma a publicação da licença').toBeVisible();
    await consultarLicenca(page, dados, 'Ativo');
    return { antes: 'Pendente', depois: 'Ativo' };
}

module.exports = { criarLicenca, consultarLicenca, editarLicenca, conferirEdicaoLicenca, publicarLicenca, preencherVinculos };



