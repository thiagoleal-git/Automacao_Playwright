const { randomBytes, randomInt } = require('node:crypto');
const { expect, test } = require('@playwright/test');
const { createBdd } = require('playwright-bdd');
const { loginGCONF } = require('../../../Recursos/login');
const { elementos_cadastro_aplicacoes } = require('../../../Recursos/localizadores');
const { preencherCamposEmOrdemVariada } = require('../../../Recursos/preencher-campos');
const { registrarNoCenario } = require('../../../Recursos/identificar-cenario');

const { Given, When, Then } = createBdd();
const dadosPorPagina = new WeakMap();

const nomeAbaIntegracao = 'Integração API';
const diasGravados = ['SEG', 'TER', 'QUA', 'SEX', 'SÁB'];

function formulario(page) {
    return page.getByRole('dialog').filter({ has: page.getByRole('tab', { name: nomeAbaIntegracao, exact: true }) });
}

function campoDescricao(tela) {
    return tela.locator('#ds_tipo_servico');
}

function campoSituacao(tela) {
    return tela.getByRole('combobox', { name: /^Situação\b/i }).or(
        tela.locator('input[role="combobox"][value="Ativo"], input[role="combobox"][value="Cancelado"]'),
    );
}

function linhaDoTipo(page, descricao) {
    return page.getByRole('grid').getByRole('row').filter({
        has: page.getByRole('gridcell', { name: descricao, exact: true }),
    });
}

async function encontrarTipo(page, descricao) {
    const linha = linhaDoTipo(page, descricao);
    const area = page.getByRole('grid').locator('.MuiDataGrid-virtualScroller');

    // A grade virtualiza as linhas. Se o registro já estiver renderizado, mantém a posição.
    await expect.poll(async () => {
        const quantidade = await linha.count();
        if (quantidade) {
            return quantidade;
        }

        let posicao = await rolarGrade(area, true);
        while (!await linha.count()) {
            const proxima = await rolarGrade(area, false);
            if (proxima === posicao) {
                break;
            }
            posicao = proxima;
        }
        return linha.count();
    }, { message: `Localizar exatamente um tipo de serviço com a descrição "${descricao}"` }).toBe(1);

    return linha;
}

function rolarGrade(area, voltarAoInicio) {
    return area.evaluate(async (elemento, inicio) => {
        const incremento = Math.max(1, Math.floor(elemento.clientHeight * 0.75));
        elemento.scrollTop = inicio ? 0 : elemento.scrollTop + incremento;
        await new Promise(resolve => requestAnimationFrame(() => requestAnimationFrame(resolve)));
        return elemento.scrollTop;
    }, voltarAoInicio);
}

async function abrirTipo(page, descricao) {
    const linha = await encontrarTipo(page, descricao);
    const editar = linha.getByRole('menuitem', { name: 'Editar', exact: true }).or(
        linha.getByRole('button', { name: 'Editar', exact: true }),
    );
    await expect(editar, `A ação Editar de "${descricao}" deve estar disponível`).toBeEnabled();
    // A ativação pelo teclado evita a interceptação pela barra horizontal da grade.
    await editar.press('Enter');

    const tela = formulario(page);
    await expect(campoDescricao(tela), 'O formulário deve reabrir o registro selecionado').toHaveValue(descricao);
    return tela;
}

async function salvar(tela, descricao) {
    await test.step(`Salvar o tipo de serviço "${descricao}"`, async () => {
        await tela.getByRole('button', { name: 'Salvar', exact: true }).click();
        await expect(tela, 'O formulário do tipo de serviço deve fechar após salvar').toBeHidden();
    });
}

function gerarTipo(situacao) {
    const id = randomBytes(5).toString('hex').toUpperCase();
    return {
        id,
        descricao: `QA TIPO ${id}`,
        procedimento: `QA PROC ${id}`,
        email: `QA${id}@EXAMPLE.INVALID`,
        situacao,
    };
}

async function preencherDadosGerais(tela, dados, grupo) {
    // Os três textos são campos independentes. A situação é controlada separadamente.
    await preencherCamposEmOrdemVariada(grupo, {
        Descrição: () => campoDescricao(tela).fill(dados.descricao),
        Procedimento: () => tela.locator('#ds_procedimento').fill(dados.procedimento),
        'E-mail de notificação': () => tela.locator('#email_notificacao').fill(dados.email),
    });
}

async function abrirNovoTipo(page, dados) {
    await page.getByRole('button', { name: 'Novo tipo de serviço', exact: true }).click();
    const tela = formulario(page);
    await expect(campoDescricao(tela), 'A descrição deve aparecer no formulário de novo tipo').toBeVisible();
    await preencherDadosGerais(tela, dados, 'Dados gerais do novo tipo de serviço');
    await test.step(`Selecionar a situação "${dados.situacao}"`, async () => {
        const campo = campoSituacao(tela);
        await campo.press('ArrowDown');
        await page.getByRole('option', { name: dados.situacao, exact: true }).click();
        await expect(campoSituacao(tela)).toHaveValue(dados.situacao);
    });
    return tela;
}

function validacaoLicenca(tela) {
    return tela.getByRole('checkbox', { name: 'Validar licença de uso', exact: true });
}

function integracaoInventti(tela) {
    return tela.getByRole('checkbox', { name: 'Integrar NFE API Inventti', exact: true });
}

async function preencherIntegracao(page, tela, dados) {
    const endpoint = `https://qa-${dados.id.toLowerCase()}.invalid`;
    const usuario = `QA_${dados.id}`;
    await tela.getByRole('tab', { name: nomeAbaIntegracao, exact: true }).click();
    await validacaoLicenca(tela).check();
    await integracaoInventti(tela).check();
    // Usa credenciais sintéticas. O endpoint reservado não direciona chamadas a um serviço externo.
    await preencherCamposEmOrdemVariada('Credenciais sintéticas da integração', {
        Usuário: () => tela.locator('#nm_usuario_acesso').fill(usuario),
        Senha: () => tela.locator('#sa_usuario_acesso').fill(`Qa-${dados.id}!`),
    });
    const nomeModulo = /^ADC\s*-\s*Administra/i;
    await tela.getByRole('combobox', { name: 'Select...', exact: true }).click();
    await page.getByLabel(nomeModulo).click();
    await tela.locator('#nm_endpoint_acesso').fill(endpoint);
    await tela.locator('#nm_endpoint_acesso').press('Tab');
    dados.integracao = { usuario, endpoint, nomeModulo };
}

async function cadastrarTipo(page, situacao, comIntegracao = false) {
    const dados = gerarTipo(situacao);
    registrarNoCenario(`Tipo de serviço para cadastro | ${dados.descricao} | ${situacao}`);
    const tela = await abrirNovoTipo(page, dados);
    if (comIntegracao) {
        await test.step('Configurar a Integração API do tipo de serviço', () => preencherIntegracao(page, tela, dados));
    }
    await salvar(tela, dados.descricao);
    await encontrarTipo(page, dados.descricao);
    dadosPorPagina.set(page, dados);
}

Given('que estou logado no GCONF e abro o cadastro de tipos de serviço', async ({ page }) => {
    await loginGCONF(page);
    await abrirCadastroTipos(page);
});

async function abrirCadastroTipos(page) {
    await page.locator(elementos_cadastro_aplicacoes.menu.menu_cadastro).click();
    const item = page.getByRole('button', { name: 'Tipos de Serviço', exact: true });
    await item.press('Enter');
    await expect(page.getByRole('button', { name: 'Novo tipo de serviço', exact: true }))
        .toBeVisible({ timeout: 15000 });
}

When('cadastro um tipo de serviço com situação {string}', async ({ page }, situacao) => {
    await cadastrarTipo(page, situacao);
});

When('altero a descrição, o procedimento e o e-mail do tipo de serviço', async ({ page }) => {
    const dados = dadosPorPagina.get(page);
    const tela = await abrirTipo(page, dados.descricao);
    const alterados = {
        ...dados,
        descricao: `QA EDIT ${dados.id}`,
        procedimento: `QA PROC EDIT ${dados.id}`,
        email: `QAEDIT${dados.id}@EXAMPLE.INVALID`,
    };
    registrarNoCenario(`Tipo de serviço para edição | ${dados.descricao} → ${alterados.descricao}`);
    await preencherDadosGerais(tela, alterados, 'Dados gerais da edição de tipo de serviço');
    await salvar(tela, alterados.descricao);
    dadosPorPagina.set(page, alterados);
});

Then('o tipo de serviço reaberto deve mostrar os dados gerais informados', async ({ page }) => {
    const dados = dadosPorPagina.get(page);
    const tela = await abrirTipo(page, dados.descricao);
    await expect(campoSituacao(tela), 'Situação salva do tipo de serviço').toHaveValue(dados.situacao);
    await expect.poll(() => tela.locator('#ds_procedimento').evaluate(campo => campo.value ?? campo.textContent), {
        message: 'Procedimento salvo do tipo de serviço',
    }).toBe(dados.procedimento);
    await expect.poll(async () => (await tela.locator('#email_notificacao').inputValue()).toLowerCase(),
        { message: 'E-mail de notificação salvo do tipo de serviço' }).toBe(dados.email.toLowerCase());
    registrarNoCenario(`Dados gerais conferidos após reabrir | ${dados.descricao}`);
});

When('cadastro um tipo de serviço com a integração Inventti configurada', async ({ page }) => {
    await cadastrarTipo(page, 'Ativo', true);
});

async function abrirAba(page, nome) {
    const { descricao } = dadosPorPagina.get(page);
    const tela = await abrirTipo(page, descricao);
    await tela.getByRole('tab', { name: nome, exact: true }).click();
    return tela;
}

Then('o tipo de serviço reaberto deve manter a configuração da integração', async ({ page }) => {
    const { integracao } = dadosPorPagina.get(page);
    const tela = await abrirAba(page, nomeAbaIntegracao);
    await expect(validacaoLicenca(tela), 'Validação de licença salva').toBeChecked();
    await expect(integracaoInventti(tela), 'Integração Inventti salva').toBeChecked();
    await expect(tela.locator('#nm_usuario_acesso'), 'Usuário sintético salvo').toHaveValue(integracao.usuario);
    await expect(tela.locator('#nm_endpoint_acesso'), 'Endpoint sintético salvo').toHaveValue(integracao.endpoint);
    await expect(tela.getByRole('combobox', { name: 'Select...', exact: true }),
        'Módulo ADC salvo no tipo de serviço').toHaveValue(integracao.nomeModulo);
});

When('desativo a integração Inventti mantendo a validação de licença', async ({ page }) => {
    const dados = dadosPorPagina.get(page);
    const tela = await abrirAba(page, nomeAbaIntegracao);
    await expect(integracaoInventti(tela), 'Inventti deve estar ativa antes da edição').toBeChecked();
    await integracaoInventti(tela).uncheck();
    await validacaoLicenca(tela).check();
    await expect(integracaoInventti(tela)).not.toBeChecked();
    await salvar(tela, dados.descricao);
    await page.reload();
    await abrirCadastroTipos(page);
});

Then('o tipo de serviço reaberto deve manter desativada a integração Inventti e ativa a validação de licença', async ({ page }) => {
    const tela = await abrirAba(page, nomeAbaIntegracao);
    await expect(integracaoInventti(tela), 'Inventti deve permanecer desativada').not.toBeChecked();
    await expect(validacaoLicenca(tela), 'A validação de licença deve permanecer ativa').toBeChecked();
});

function usarConfiguracaoPadrao(tela) {
    return tela.getByRole('checkbox', { name: /^Usar configuração de/ });
}

When('salvo o agendamento do tipo de serviço com a configuração padrão', async ({ page }) => {
    const dados = dadosPorPagina.get(page);
    const tela = await abrirAba(page, 'Agendamento');
    await usarConfiguracaoPadrao(tela).check();
    await expect(usarConfiguracaoPadrao(tela)).toBeChecked();
    await salvar(tela, dados.descricao);
    await page.reload();
    await abrirCadastroTipos(page);
});

Then('o tipo de serviço reaberto deve usar a configuração padrão de agendamento', async ({ page }) => {
    const tela = await abrirAba(page, 'Agendamento');
    await expect(usarConfiguracaoPadrao(tela), 'Uso da configuração padrão deve permanecer ativo').toBeChecked();
});

function botaoDoDia(tela, dia) {
    return tela.getByRole('button', { name: dia, exact: true });
}

function botaoSelecionado(botao) {
    // O controle pode expor o estado pelo atributo do botão ou pela classe do MUI.
    return botao.and(botao.page().locator('[aria-pressed="true"], .Mui-selected:not([aria-pressed])'));
}

When('substituo a configuração padrão por dias, intervalo e horários de execução', async ({ page }) => {
    const dados = dadosPorPagina.get(page);
    const tela = await abrirAba(page, 'Agendamento');
    await expect(usarConfiguracaoPadrao(tela), 'Configuração padrão salva antes da edição manual').toBeChecked();
    await usarConfiguracaoPadrao(tela).uncheck();

    const primeiroDia = randomInt(diasGravados.length);
    const dias = [diasGravados[primeiroDia], diasGravados[(primeiroDia + 2) % diasGravados.length]];
    const minutos = String(randomInt(1, 10));
    const inicio = `17:${String(randomInt(10, 50)).padStart(2, '0')}`;
    const fim = `18:${String(randomInt(0, 40)).padStart(2, '0')}`;
    dados.agendamento = { dias, minutos, inicio, fim };
    registrarNoCenario(`Agenda manual | ${dados.descricao} | ${dias.join(', ')} | ${minutos} min | ${inicio}–${fim}`);

    for (const dia of diasGravados) {
        const botao = botaoDoDia(tela, dia);
        await expect(botao, `O dia ${dia} deve estar disponível para configuração`).toBeVisible();
        if (await botaoSelecionado(botao).count() !== Number(dias.includes(dia))) {
            await botao.click();
        }
    }

    const intervalo = tela.locator('#qt_minutos');
    await intervalo.fill(minutos);
    await intervalo.press('Tab');
    // Mantém a sequência dos horários porque o fim deve ser posterior ao início.
    const campoInicio = tela.locator('#hr_inicio_execucao');
    await campoInicio.fill(inicio);
    await campoInicio.press('Tab');
    const campoFim = tela.locator('#hr_fim_execucao');
    await campoFim.fill(fim);
    await campoFim.press('Tab');
    await expect(usarConfiguracaoPadrao(tela)).not.toBeChecked();
    await salvar(tela, dados.descricao);
    await page.reload();
    await abrirCadastroTipos(page);
});

Then('o tipo de serviço reaberto deve mostrar o agendamento manual informado', async ({ page }) => {
    const { agendamento } = dadosPorPagina.get(page);
    const tela = await abrirAba(page, 'Agendamento');
    await expect(usarConfiguracaoPadrao(tela), 'Uso da configuração padrão deve permanecer desativado').not.toBeChecked();
    for (const dia of diasGravados) {
        const botao = botaoDoDia(tela, dia);
        await expect(botao, `O agendamento reaberto deve apresentar ${dia}`).toBeVisible();
        await expect(botaoSelecionado(botao), `Seleção salva do dia ${dia}`).toHaveCount(Number(agendamento.dias.includes(dia)));
    }
    await expect(tela.locator('#qt_minutos'), 'Intervalo salvo em minutos').toHaveValue(agendamento.minutos);
    await expect(tela.locator('#hr_inicio_execucao'), 'Horário inicial salvo').toHaveValue(agendamento.inicio);
    await expect(tela.locator('#hr_fim_execucao'), 'Horário final salvo').toHaveValue(agendamento.fim);
});

async function buscarNaGrade(page, termo) {
    const barra = page.getByRole('toolbar');
    const busca = barra.getByRole('textbox', { name: 'Buscar', exact: true }).or(
        barra.getByPlaceholder('Buscar', { exact: true }),
    );
    await busca.fill(termo);
    await busca.press('Enter');
}

Then('a busca na grade deve localizar o tipo de serviço pelo nome cadastrado', async ({ page }) => {
    const { descricao } = dadosPorPagina.get(page);
    await buscarNaGrade(page, descricao);
    await expect(linhaDoTipo(page, descricao), 'A busca deve localizar o registro criado nesta execução').toHaveCount(1);
    const linhasComDados = page.getByRole('grid').getByRole('row').filter({ has: page.getByRole('gridcell') });
    await expect(linhasComDados, 'A busca pela descrição única deve exibir apenas a linha correspondente').toHaveCount(1);
});

Then('a busca por um termo ausente deve ocultar o tipo de serviço cadastrado', async ({ page }) => {
    const { id, descricao } = dadosPorPagina.get(page);
    await buscarNaGrade(page, `QA AUSENTE ${id}`);
    await expect(linhaDoTipo(page, descricao), 'O registro cadastrado não deve aparecer para o termo ausente').toHaveCount(0);
    const linhasComDados = page.getByRole('grid').getByRole('row').filter({ has: page.getByRole('gridcell') });
    await expect(linhasComDados, 'Uma busca por termo ausente não deve retornar linhas com dados').toHaveCount(0);
});

When('tento salvar um novo tipo de serviço sem informar a descrição', async ({ page }) => {
    const dados = gerarTipo('Ativo');
    const tela = await abrirNovoTipo(page, dados);
    await campoDescricao(tela).clear();
    await tela.getByRole('button', { name: 'Salvar', exact: true }).click();
});

Then('o formulário de tipo de serviço deve indicar que a descrição é obrigatória', async ({ page }) => {
    const tela = formulario(page);
    const descricao = campoDescricao(tela);
    const descricaoInvalida = descricao.and(tela.locator(':invalid, [aria-invalid="true"]'));
    await expect(tela, 'O formulário deve continuar aberto para corrigir a descrição').toBeVisible();
    await expect(descricao, 'A descrição não informada deve permanecer em branco').toHaveValue('');
    await expect(descricaoInvalida, 'A descrição vazia deve estar sinalizada como inválida').toBeVisible();
});
