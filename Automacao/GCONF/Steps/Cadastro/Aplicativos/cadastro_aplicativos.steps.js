const { randomInt, randomUUID } = require('node:crypto');
const { expect, test } = require('@playwright/test');
const { createBdd } = require('playwright-bdd');
const { loginGCONF } = require('../../../Recursos/login');
const { elementos_cadastro_aplicacoes } = require('../../../Recursos/localizadores');
const { preencherCamposEmOrdemVariada } = require('../../../Recursos/preencher-campos');
const { registrarNoCenario } = require('../../../Recursos/identificar-cenario');
const { permiteGravacao } = require('../../../Recursos/fluxos-cadastro');
const { observarEscritas } = require('../../../Recursos/telemetria-salvamento');
const { abrirDestino } = require('../../../Recursos/navegacao');

const { Given, When, Then } = createBdd();
const aplicativos = new WeakMap();

const opcoes = [
    'Participa do catálogo',
    'Listar aplicativo no ADS',
    'Data Center',
    'Validar licença',
    'Listar',
];

function valorMonetario(minimo, maximo) {
    return (randomInt(minimo, maximo) / 100).toFixed(2).replace('.', ',');
}

function linhaAplicativo(page, descricao) {
    return page.getByRole('grid').getByRole('row').filter({
        has: page.getByRole('gridcell', { name: descricao, exact: true }),
    });
}

async function buscarAplicativoNaGrade(page, descricao) {
    const linha = linhaAplicativo(page, descricao);
    // Uma busca anterior pode já ter posicionado a grade no aplicativo.
    if (await linha.count()) {
        return linha;
    }
    const grade = page.getByRole('grid');
    const area = grade.locator('.MuiDataGrid-virtualScroller');
    await expect(area, 'A área de rolagem da grade de Aplicativos deve estar visível').toBeVisible();

    // A grade monta apenas as linhas próximas à área visível. Percorre a lista
    // com sobreposição para conferir também os registros fora da primeira tela.
    let posicao = await rolarGrade(area, true);
    while (!await linha.count()) {
        const proxima = await rolarGrade(area, false);
        if (proxima === posicao) {
            break;
        }
        posicao = proxima;
    }
    return linha;
}

async function rolarGrade(area, voltarAoInicio) {
    return area.evaluate(async (elemento, inicio) => {
        const incremento = Math.max(1, Math.floor(elemento.clientHeight * 0.75));
        elemento.scrollTop = inicio ? 0 : elemento.scrollTop + incremento;
        await new Promise(resolve => requestAnimationFrame(() => requestAnimationFrame(resolve)));
        return elemento.scrollTop;
    }, voltarAoInicio);
}

function dadosGerais(page) {
    return page.getByRole('tab', { name: 'Dados gerais', exact: true });
}

function abaStore(page) {
    return page.getByRole('tab', { name: 'EVEREST Store', exact: true });
}

const perfis = {
    catálogo: [0, [0]],
    ads: [1, [1]],
    datacenter: [2, [2]],
    licença: [3, [3]],
    listagem: [4, [4]],
    comercial: [5, [0, 1]],
    opções: [6, [0, 1, 2, 3, 4]],
    store: [7, [0, 4]],
    retorno: [8, [1, 3]],
    obrigatórios: [9, [2, 4]],
};

const tipos = ['Aplicativo', 'Aplicativo Adicional', 'Relatório'];

async function abrirOpcoes(page, campo) {
    await campo.press('ArrowDown');
    const lista = page.getByRole('listbox').filter({ visible: true });
    const semOpcoes = page.locator('.MuiAutocomplete-noOptions').filter({ visible: true });
    await expect(lista.or(semOpcoes)).toBeVisible({ timeout: 3000 });
    return lista;
}

async function localizarTipo(page) {
    // Identifica o campo pelo conjunto de opções gravado, pois o rótulo acessível não é exposto.
    const conhecidos = ['cd_sistema', 'at_situacao', 'tp_publicacao', 'cd_grupo_aplicativo', 'cd_categoria'];
    const campos = page.getByRole('combobox').filter({ visible: true });
    for (const campo of await campos.all()) {
        if (conhecidos.includes(await campo.getAttribute('id')) || await campo.isDisabled()) {
            continue;
        }
        const lista = await abrirOpcoes(page, campo);
        const opcoesDoCampo = await lista.getByRole('option').allTextContents();
        await campo.press('Escape');
        if (tipos.every(tipo => opcoesDoCampo.some(texto => texto.trim() === tipo))) {
            return campo;
        }
    }
    throw new Error('Campo de tipo não encontrado pelas opções Aplicativo, Aplicativo Adicional e Relatório.');
}

async function selecionar(page, campo, nome) {
    const lista = await abrirOpcoes(page, campo);
    // O sistema pode aparecer como "123 - Everest Test", conforme o catálogo.
    // Não seleciona outra entidade só para fazer o teste passar.
    const opcao = nome === 'Everest Test'
        ? lista.getByRole('option', { name: /^\s*(?:\d+\s*-\s*)?Everest Test\s*$/i })
        : lista.getByRole('option', { name: nome, exact: true });
    try {
        await expect(opcao, 'A opção solicitada deve existir uma única vez').toHaveCount(1, { timeout: 5000 });
    } catch (erro) {
        const disponiveis = (await lista.getByRole('option').allTextContents()).slice(0, 20);
        throw new Error('Opção "' + nome + '" não localizada no catálogo. '
            + 'Opções renderizadas: ' + disponiveis.join(' | '), { cause: erro });
    }
    await opcao.click({ timeout: 5000 });
}

async function conferirSistema(page) {
    const campo = page.locator('#cd_sistema');
    const selecao = page.getByText(/^\d+\s*-\s*Everest Test$/i);
    // O seletor pode exibir a escolha no próprio campo ou em um item selecionado.
    await expect.poll(async () => await campo.inputValue() === 'Everest Test' || await selecao.isVisible(),
        { message: 'O sistema Everest Test deve estar associado ao aplicativo' }).toBe(true);
}

async function selecionarDoCatalogo(page, seletor, indice) {
    const campo = page.locator(seletor);
    const lista = await abrirOpcoes(page, campo);
    const disponiveis = lista.getByRole('option').filter({ hasNotText: /^\s*$/ });
    const nomes = [];
    for (const opcao of await disponiveis.all()) {
        if (await opcao.isEnabled()) {
            nomes.push((await opcao.innerText()).trim());
        }
    }
    if (!nomes.length) {
        await campo.press('Escape');
        return null;
    }
    const nome = nomes[indice % nomes.length];
    await lista.getByRole('option', { name: nome, exact: true }).click({ timeout: 5000 });
    return nome;
}

async function preencherPrecos(page, { preco, adicional }) {
    await page.locator('#vl_preco').fill(preco);
    await page.locator('#vl_adicional').fill(adicional);
    await page.locator('#vl_adicional').press('Tab');
}

async function definirOpcoes(page, marcadas) {
    for (const nome of opcoes) {
        await page.getByRole('checkbox', { name: nome, exact: true }).setChecked(marcadas.includes(nome));
    }
    await test.step('Conferir as opções antes de salvar', () => conferirOpcoes(page, marcadas));
}

async function conferirOpcoes(page, marcadas) {
    const observadas = {};
    for (const nome of opcoes) {
        const caixa = page.getByRole('checkbox', { name: nome, exact: true });
        await expect(caixa, 'Checkbox "' + nome + '" deve ser único').toHaveCount(1);
        observadas[nome] = await caixa.isChecked();
    }
    // Evidência antes do assert: permite diferenciar clique incorreto de falha após persistir.
    const esperado = Object.fromEntries(opcoes.map(nome => [nome, marcadas.includes(nome)]));
    registrarNoCenario('Opções - esperado: ' + JSON.stringify(esperado)
        + ' | observado: ' + JSON.stringify(observadas));
    await test.info().attach('comparacao-flags-aplicativo', {
        body: JSON.stringify({ esperado, observado: observadas }, null, 2),
        contentType: 'application/json',
    });
    for (const nome of opcoes) {
        const marcada = esperado[nome];
        await expect(page.getByRole('checkbox', { name: nome, exact: true }),
            'A opção "' + nome + '" deve estar ' + (marcada ? 'marcada' : 'desmarcada'))
            .toBeChecked({ checked: marcada });
    }
}

async function encontrarAplicativoSalvo(page, descricao) {
    return test.step(`Localizar "${descricao}" na grade de Aplicativos`, async () => {
        await expect.poll(async () => (await buscarAplicativoNaGrade(page, descricao)).count(), {
            message: `A busca na grade deve localizar uma linha com a descrição exata "${descricao}"`,
        }).toBe(1);
        return linhaAplicativo(page, descricao);
    });
}

async function atualizarListaAplicativos(page) {
    return test.step('Atualizar Aplicativos a partir da sessão do servidor', async () => {
        const formulario = page.getByRole('dialog').filter({ has: dadosGerais(page) });
        await expect(formulario, 'Não atualizar a página com edições abertas').toBeHidden();
        await page.reload();

        const novo = page.getByRole('button', { name: 'Novo aplicativo', exact: true });
        try {
            await expect(novo, 'A lista pode permanecer selecionada após refresh')
                .toBeVisible({ timeout: 3500 });
        } catch {
            // Em algumas SPAs o refresh retorna à tela inicial, mesmo quando
            // o URL parece apontar para o módulo original.
            await abrirDestino(page, 'Aplicativos', { dentroDeCadastros: true });
            await expect(novo, 'O módulo Aplicativos deve carregar após navegação').toBeVisible();
        }
        registrarNoCenario('Listagem de Aplicativos atualizada antes da validação de persistência');
    });
}

async function abrirAplicativo(page, descricao) {
    await atualizarListaAplicativos(page);
    const linha = await encontrarAplicativoSalvo(page, descricao);
    await test.step(`Reabrir o formulário de "${descricao}"`, async () => {
        const menuEditar = linha.getByRole('menuitem', { name: 'Editar', exact: true });
        const botaoEditar = linha.getByRole('button', { name: 'Editar', exact: true });
        const editar = menuEditar.or(botaoEditar);
        await expect(editar, 'A ação Editar deve estar visível na linha do aplicativo localizado').toBeVisible();
        await expect(editar, 'A ação Editar deve estar habilitada').toBeEnabled();
        // A barra horizontal e o aviso de sucesso podem cobrir o ponto de clique.
        await editar.press('Enter', { timeout: 5000 });
        await expect(page.locator('#descricao'),
            'A descrição no formulário reaberto deve identificar o aplicativo procurado').toHaveValue(descricao);
    });
}

async function salvar(page, descricao, mensagemEsperada = null) {
    await test.step(`Salvar "${descricao}"`, async () => {
        const formulario = page.getByRole('dialog').filter({ has: dadosGerais(page) });
        const observador = observarEscritas(page);
        try {
            await formulario.getByRole('button', { name: 'Salvar', exact: true }).click();
            if (mensagemEsperada) {
                await expect(page.getByText(mensagemEsperada),
                    'Cadastro positivo deve exibir mensagem explícita de conclusão')
                    .toBeVisible({ timeout: 10000 });
            }
            await expect(formulario, 'O diálogo do aplicativo deve fechar após clicar em Salvar').toBeHidden();
            // O fechamento visual pode ocorrer antes da segunda gravação POST terminar.
            // Esperar requestfinished e um breve período sem novas escritas evita reabrir dados antigos.
            await observador.aguardarConclusao({ timeoutMs: 20000, silencioMs: 700 });
        } finally {
            // HTTP 2xx, por si só, não comprova persistência.
            // Registra somente método/status/tipo para investigar CT07/09/10.
            const requisicoes = observador.encerrar();
            const resumo = {
                descricao_ct: descricao,
                contexto: 'Operações iniciadas e finalizadas durante o salvamento (até a conclusão da rede)',
                requisicoes,
                observacao: 'Nenhuma URL, corpo ou credencial coletados; reabrir o cadastro continua obrigatório.',
            };
            registrarNoCenario('Salvar - requisições observadas: ' + JSON.stringify(requisicoes));
            await test.info().attach('http-salvar-aplicativo', {
                body: JSON.stringify(resumo, null, 2),
                contentType: 'application/json',
            });
        }
    });
}

function dataPublicacao(indice) {
    const data = new Date();
    data.setUTCDate(data.getUTCDate() + indice + 1);
    const [ano, mes, dia] = data.toISOString().slice(0, 10).split('-');
    return { Day: dia, Month: mes, Year: ano };
}

async function conferirDataPublicacao(page, data) {
    for (const [segmento, valor] of Object.entries(data)) {
        const campo = page.getByRole('spinbutton', { name: segmento, exact: true });
        await expect.poll(() => campo.evaluate(elemento =>
            Number(elemento.getAttribute('aria-valuenow') ?? elemento.textContent.trim())), {
            message: `A data de publicação deve manter o segmento "${segmento}"`,
        }).toBe(Number(valor));
    }
}

async function preencherApresentacao(page, dados, { preencherData = true } = {}) {
    await abaStore(page).click();
    const titulo = page.locator('#nm_apresentacao');
    await titulo.fill(dados.apresentacao);
    await titulo.press('Tab');

    if (preencherData) {
        for (const [segmento, valor] of Object.entries(dados.publicacaoStore)) {
            await page.getByRole('spinbutton', { name: segmento, exact: true }).fill(valor);
        }
        await page.getByRole('spinbutton', { name: 'Year', exact: true }).press('Tab');
    }

    const editor = page.locator('#ds_apresentacao');
    await editor.fill(dados.texto);
    await editor.blur();
    await test.step('Conferir a apresentação antes de salvar', () => conferirCamposApresentacao(page, dados));
}

async function conferirCamposApresentacao(page, dados) {
    const titulo = page.locator('#nm_apresentacao');
    const corpo = page.locator('#ds_apresentacao');
    const observado = {
        titulo: await titulo.inputValue(),
        texto: await corpo.innerText(),
    };
    const esperado = { titulo: dados.apresentacao, texto: dados.texto };
    registrarNoCenario('EVEREST Store - esperado: ' + JSON.stringify(esperado)
        + ' | observado: ' + JSON.stringify(observado));
    await test.info().attach('comparacao-apresentacao-store', {
        body: JSON.stringify({ esperado, observado }, null, 2),
        contentType: 'application/json',
    });
    await expect(titulo, 'O título da apresentação deve corresponder ao valor esperado')
        .toHaveValue(dados.apresentacao);
    await expect(corpo, 'O texto da apresentação deve corresponder ao valor esperado')
        .toHaveText(dados.texto);
    await conferirDataPublicacao(page, dados.publicacaoStore);
}

async function conferirApresentacao(page, dados) {
    await test.step(`Conferir a apresentação de "${dados.descricao}" na EVEREST Store`, async () => {
        await abaStore(page).click();
        await conferirCamposApresentacao(page, dados);
    });
}

async function registrar(fase, dados) {
    registrarNoCenario(`[${fase}] ${dados.descricao} (${dados.sigla}) | preço ${dados.preco} | adicional ${dados.adicional} | flags ${dados.marcadas.join(", ")}`);
    await test.info().attach(fase, { body: JSON.stringify(dados, null, 2), contentType: 'application/json' });
}

Given('que estou logado no GCONF e abro o cadastro de aplicativos', async ({ page }) => {
    await loginGCONF(page);
    await page.locator(elementos_cadastro_aplicacoes.menu.menu_cadastro).click();
    await page.getByRole('button', { name: 'Aplicativos', exact: true }).click();
    await expect(page.getByRole('button', { name: 'Novo aplicativo', exact: true })).toBeVisible();
});

async function prepararCadastro(page, tipo, situacao, publicacao, perfil) {
    const [indice, indicesMarcados] = perfis[perfil];
    // Mantém o mesmo identificador na descrição original e na descrição editada.
    const identificador = randomUUID().replaceAll('-', '').slice(0, 12).toUpperCase();
    const dados = {
        identificador,
        descricao: `QA APP ${identificador}`,
        sigla: Array.from({ length: 4 }, () => String.fromCharCode(randomInt(65, 91))).join(''),
        preco: valorMonetario(10000 + indice * 500, 10500 + indice * 500),
        adicional: valorMonetario(2000 + indice * 250, 2250 + indice * 250),
        tipo,
        situacao,
        publicacao,
        perfil,
        publicacaoStore: dataPublicacao(indice),
        marcadas: indicesMarcados.map(indice => opcoes[indice]),
        apresentacao: `Apresentação QA ${identificador}`,
        texto: `Descrição de homologação ${identificador}`,
    };
    await test.step(`Preencher o cadastro de "${dados.descricao}" com o perfil "${perfil}"`, async () => {
        await expect(await buscarAplicativoNaGrade(page, dados.descricao),
            'A descrição gerada deve estar ausente da grade antes do cadastro').toHaveCount(0);
        await page.getByRole('button', { name: 'Novo aplicativo', exact: true }).click();
        await preencherCamposEmOrdemVariada('Cadastro de aplicativo', {
            Descrição: () => page.locator('#descricao').fill(dados.descricao),
            Sigla: () => page.locator('#sigla').fill(dados.sigla),
        });

        // Conserva a sequência dos seletores e catálogos usados pelo formulário.
        await test.step(`Selecionar tipo de aplicativo "${tipo}"`,
            async () => selecionar(page, await localizarTipo(page), tipo));
        await test.step('Associar o sistema de homologação', async () => {
            await selecionar(page, page.locator('#cd_sistema'), 'Everest Test');
            await conferirSistema(page);
        });
        await test.step(`Selecionar situação "${situacao}"`,
            () => selecionar(page, page.locator('#at_situacao'), situacao));
        await test.step(`Selecionar publicação "${publicacao}"`,
            () => selecionar(page, page.locator('#tp_publicacao'), publicacao));
        dados.grupo = await test.step('Selecionar grupo de aplicativo',
            () => selecionarDoCatalogo(page, '#cd_grupo_aplicativo', indice));
        dados.categoria = await test.step('Selecionar categoria de aplicativo',
            () => selecionarDoCatalogo(page, '#cd_categoria', indice));
        await test.step('Preencher preço e adicional', () => preencherPrecos(page, dados));
        await test.step('Preencher apresentação e data de publicação na EVEREST Store',
            () => preencherApresentacao(page, dados));
        // Configura as opções na última visita a Dados gerais, antes de salvar.
        await dadosGerais(page).click();
        await test.step('Configurar as opções do aplicativo', () => definirOpcoes(page, dados.marcadas));
    });
    await registrar('Dados antes do cadastro', dados);
    return dados;
}

When('cadastro um aplicativo de tipo {string}, situação {string} e publicação {string} no perfil {string}', async ({ page }, tipo, situacao, publicacao, perfil) => {
    const dados = await prepararCadastro(page, tipo, situacao, publicacao, perfil);
    await salvar(page, dados.descricao, /Aplicativo cadastrado com sucesso/i);
    await encontrarAplicativoSalvo(page, dados.descricao);
    aplicativos.set(page, dados);
});

When('altero a descrição e os preços do aplicativo', async ({ page }) => {
    const antes = aplicativos.get(page);
    await abrirAplicativo(page, antes.descricao);
    await registrar('Dados antes da edição', antes);

    const depois = {
        ...antes,
        descricaoAnterior: antes.descricao,
        descricao: `QA APP EDITADO ${antes.identificador}`,
        preco: valorMonetario(16000, 20000),
        adicional: valorMonetario(6000, 9000),
    };
    await test.step('Alterar descrição do aplicativo', () => page.locator('#descricao').fill(depois.descricao));
    await test.step('Alterar preço e adicional', () => preencherPrecos(page, depois));
    await salvar(page, depois.descricao);
    aplicativos.set(page, depois);
});

When('altero as opções do aplicativo mantendo apenas Listar marcada', async ({ page }) => {
    const dados = aplicativos.get(page);
    await abrirAplicativo(page, dados.descricao);
    await test.step('Conferir as opções do cadastro reaberto antes da edição',
        () => conferirOpcoes(page, dados.marcadas));
    await registrar('Opções antes da edição', dados);
    const marcadas = ['Listar'];
    await definirOpcoes(page, marcadas);
    await salvar(page, dados.descricao);
    aplicativos.set(page, { ...dados, marcadas });
});

When('salvo os textos de apresentação na EVEREST Store', async ({ page }) => {
    const dados = aplicativos.get(page);
    const edicao = {
        ...dados,
        apresentacao: `Apresentação editada ${dados.identificador}`,
        texto: `Descrição editada ${dados.identificador}`,
    };
    await abrirAplicativo(page, dados.descricao);
    await test.step('Editar os textos e manter a data da EVEREST Store',
        () => preencherApresentacao(page, edicao, { preencherData: false }));
    await registrar('Apresentação conferida antes de salvar a edição', edicao);
    // O botão Salvar também está no diálogo com a aba EVEREST Store ativa.
    await salvar(page, edicao.descricao);
    aplicativos.set(page, edicao);
});

When('altero a descrição e volto da confirmação de descarte', async ({ page }) => {
    const dados = aplicativos.get(page);
    await abrirAplicativo(page, dados.descricao);
    const descricao = `QA APP VOLTAR ${dados.identificador}`;
    await page.locator('#descricao').fill(descricao);
    await page.getByRole('button', { name: 'Fechar', exact: true }).click();
    await page.getByRole('button', { name: 'Voltar', exact: true }).click();
    await expect(page.locator('#descricao')).toHaveValue(descricao);
    await salvar(page, descricao);
    aplicativos.set(page, { ...dados, descricaoAnterior: dados.descricao, descricao });
});

Then('o aplicativo deve manter os dados gerais e os preços informados', async ({ page }) => {
    const dados = aplicativos.get(page);
    await abrirAplicativo(page, dados.descricao);
    await test.step(`Conferir os dados gerais salvos de "${dados.descricao}"`, async () => {
        await expect(page.locator('#sigla'), 'A sigla deve refletir o valor salvo').toHaveValue(dados.sigla);
        const campoTipo = await localizarTipo(page);
        await expect.poll(() => campoTipo.evaluate(elemento => elemento.value ?? elemento.textContent.trim()), {
            message: 'O tipo deve refletir a opção salva',
        }).toBe(dados.tipo);
        await expect(page.locator('#at_situacao'), 'A situação deve refletir a opção salva').toHaveValue(dados.situacao);
        await expect(page.locator('#tp_publicacao'), 'A publicação deve refletir a opção salva')
            .toHaveValue(dados.publicacao);
        await expect(page.locator('#vl_preco'), 'O preço deve refletir o valor salvo').toHaveValue(dados.preco);
        await expect(page.locator('#vl_adicional'), 'O adicional deve refletir o valor salvo')
            .toHaveValue(dados.adicional);
        await test.step('Conferir as opções salvas', () => conferirOpcoes(page, dados.marcadas));
        await conferirSistema(page);
        if (dados.grupo !== null) {
            await expect(page.locator('#cd_grupo_aplicativo'), 'O grupo deve refletir a opção salva')
                .toHaveValue(dados.grupo);
        }
        if (dados.categoria !== null) {
            await expect(page.locator('#cd_categoria'), 'A categoria deve refletir a opção salva')
                .toHaveValue(dados.categoria);
        }
    });
    await conferirApresentacao(page, dados);
    await page.getByRole('button', { name: 'Fechar', exact: true }).click();
    if (dados.descricaoAnterior) {
        const linhaAntiga = await buscarAplicativoNaGrade(page, dados.descricaoAnterior);
        await expect(linhaAntiga, `A descrição anterior "${dados.descricaoAnterior}" deve estar ausente da grade`)
            .toHaveCount(0);
    }
    await registrar('Dados conferidos depois de salvar', dados);
});

Then('os textos da EVEREST Store devem permanecer após reabrir o aplicativo', async ({ page }) => {
    const dados = aplicativos.get(page);
    await abrirAplicativo(page, dados.descricao);
    await conferirApresentacao(page, dados);
    await registrar('Apresentação conferida depois de salvar', dados);
});

const camposObrigatorios = {
    descrição: '#descricao',
    sigla: '#sigla',
};

When('tento cadastrar um aplicativo sem preencher {string}', async ({ page }, campo) => {
    const dados = await prepararCadastro(page, 'Aplicativo', 'Ativo', 'Público', 'obrigatórios');
    await test.step(`Tentar salvar "${dados.descricao}" com o campo "${campo}" vazio`, async () => {
        await page.locator(camposObrigatorios[campo]).clear();
        await page.getByRole('button', { name: 'Salvar', exact: true }).click();
    });
});

Then('o formulário deve indicar que {string} é obrigatória', async ({ page }, campo) => {
    const seletor = camposObrigatorios[campo];
    const entrada = page.locator(seletor);
    const invalido = entrada.and(page.locator(':invalid, [aria-invalid="true"]'));
    await expect(invalido, `O campo obrigatório "${campo}" vazio deve ser sinalizado como inválido`).toBeVisible();
    await expect(entrada, `O campo "${campo}" deve permanecer vazio`).toHaveValue('');
    await expect(page.getByText(/Aplicativo cadastrado com sucesso/i)).toHaveCount(0);
});


// Recuperação do formulário após uma validação: erro não pode apagar dados válidos.
When('tento salvar um aplicativo com {string} vazia, corrijo e concluo a inclusão', async ({ page }, campo) => {
    permiteGravacao();
    const seletor = camposObrigatorios[campo];
    if (!seletor) throw new Error('Campo obrigatório não mapeado: ' + campo);

    const dados = await prepararCadastro(page, 'Aplicativo', 'Ativo', 'Público', 'obrigatórios');
    const formulario = page.getByRole('dialog').filter({ has: dadosGerais(page) });
    const entrada = formulario.locator(seletor);

    await test.step('Invalidar somente o campo ' + campo, async () => {
        await entrada.clear();
        await formulario.getByRole('button', { name: 'Salvar', exact: true }).click();
        await expect(formulario, 'O cadastro deve permanecer aberto para correção').toBeVisible();
        await expect(entrada.and(page.locator(':invalid, [aria-invalid="true"]')),
            'O campo ' + campo + ' deve ser o responsável pelo erro').toBeVisible();
        await expect(page.getByText(/Aplicativo cadastrado com sucesso/i)).toHaveCount(0);
    });

    await test.step('Corrigir o campo e salvar o mesmo formulário', async () => {
        await entrada.fill(campo === 'descrição' ? dados.descricao : dados.sigla);
        await salvar(page, dados.descricao);
        await encontrarAplicativoSalvo(page, dados.descricao);
        aplicativos.set(page, dados);
    });
});

When('descarto uma edição de aplicativo sem alterar o registro salvo', async ({ page }) => {
    permiteGravacao();
    const dados = await prepararCadastro(page, 'Aplicativo', 'Ativo', 'Público', 'retorno');
    await salvar(page, dados.descricao);
    await encontrarAplicativoSalvo(page, dados.descricao);
    aplicativos.set(page, dados);

    await abrirAplicativo(page, dados.descricao);
    const descricaoDescartada = 'QA DESCARTAR ' + dados.identificador;
    await page.locator('#descricao').fill(descricaoDescartada);
    await page.getByRole('button', { name: 'Fechar', exact: true }).click();
    const descartar = page.getByRole('button', { name: 'Descartar', exact: true });
    await expect(descartar, 'A confirmação deve permitir descartar as alterações').toBeVisible();
    await descartar.click();
    await expect(page.locator('#descricao'), 'O formulário editado deve ser fechado').toBeHidden();
    const antigo = await encontrarAplicativoSalvo(page, dados.descricao);
    await expect(antigo).toHaveCount(1);
    await expect(await buscarAplicativoNaGrade(page, descricaoDescartada)).toHaveCount(0);
});
