const { randomBytes, randomInt } = require('node:crypto');
const { expect } = require('@playwright/test');
const { createBdd } = require('playwright-bdd');
const { loginGCONF } = require('../../../Recursos/login');
const { elementos_cadastro_aplicacoes } = require('../../../Recursos/localizadores');
const { preencherCamposEmOrdemVariada } = require('../../../Recursos/preencher-campos');
const { registrarNoCenario } = require('../../../Recursos/identificar-cenario');

const { Given, When, Then } = createBdd();
const dadosPorPagina = new WeakMap();
const tipoServico = /-\s*GIR-INVENTÁRIO ROTATIVO$/i;
const diasPorPeriodo = {
    'dias úteis': ['SEG', 'QUA', 'SEX'],
    'fim de semana': ['SÁB', 'DOM'],
};

function gradeServicos(page) {
    return page.locator('#Services_table');
}

function buscaServicos(page) {
    return gradeServicos(page).getByRole('textbox', { name: 'Buscar', exact: true });
}

function linhaServico(page, descricao) {
    return gradeServicos(page).getByRole('row').filter({
        has: page.getByRole('gridcell', { name: descricao, exact: true }),
    });
}

function formularioServico(page) {
    return page.getByRole('dialog').filter({ has: page.locator('#ds_servico') });
}

function formularioBanco(page) {
    return page.getByRole('dialog').filter({ has: page.locator('#ds_servidor') });
}

function opcao(formulario, nome) {
    return formulario.getByRole('checkbox', { name: nome, exact: true });
}

function novoServico() {
    const sufixo = randomBytes(5).toString('hex').toUpperCase();
    const controle = randomInt(1, 5);
    return {
        sufixo,
        descricao: `QA SERVICO ${sufixo}`,
        controle: String(controle),
        alerta: String(controle + randomInt(5, 10)),
        servidor: '127.0.0.1',
        usuario: `qa_servico_${sufixo}`,
        senha: `QaFicticia_${sufixo}!`,
        porta: String(randomInt(60_000, 61_000)),
        banco: `qa_log_${sufixo}`,
        ssl: false,
    };
}

async function abrirCadastroServicos(page) {
    const menuServicos = page.getByRole('button', { name: 'Serviços', exact: true });
    const novo = page.getByRole('button', { name: 'Novo serviço', exact: true });
    const menuCadastros = page.locator(elementos_cadastro_aplicacoes.menu.menu_cadastro);
    await expect(menuCadastros).toBeVisible();
    if (!await novo.isVisible()) {
        if (!await menuServicos.isVisible()) {
            await menuCadastros.click();
        }
        await menuServicos.click();
    }
    await expect(novo).toBeVisible();
    await expect(gradeServicos(page)).toBeVisible();
}

async function preencherCampo(formulario, seletor, valor) {
    const campo = formulario.locator(seletor);
    await campo.fill(valor);
    await campo.press('Tab');
}

async function selecionarTipoServico(page, formulario) {
    const tipos = formulario.getByRole('combobox', { name: 'Select...', exact: true });
    await tipos.fill('GIR');
    await page.getByLabel(tipoServico).or(page.getByRole('option', { name: tipoServico })).click();
}

async function preencherDadosGerais(formulario, dados) {
    await preencherCamposEmOrdemVariada('dados gerais do serviço', {
        Descrição: () => preencherCampo(formulario, '#ds_servico', dados.descricao),
        Intervalos: async () => {
            await preencherCampo(formulario, '#nr_minutos_execucao_controle', dados.controle);
            await preencherCampo(formulario, '#nr_minutos_execucao_alerta', dados.alerta);
        },
    });
}

async function prepararNovoServico(page, dados) {
    await page.getByRole('button', { name: 'Novo serviço', exact: true }).click();
    const formulario = formularioServico(page);
    await expect(formulario).toBeVisible();
    await selecionarTipoServico(page, formulario);
    await opcao(formulario, 'Reiniciar').uncheck();
    await preencherDadosGerais(formulario, dados);
    // Estes dados atendem apenas ao formulário do registro sintético. O endereço é sempre local.
    await preencherCamposEmOrdemVariada('configuração de log do serviço', {
        Servidor: () => preencherCampo(formulario, '#log_ds_servidor', dados.servidor),
        Usuário: () => preencherCampo(formulario, '#log_ds_usuario', dados.usuario),
        Senha: () => preencherCampo(formulario, '#log_ds_senha', dados.senha),
        Porta: () => preencherCampo(formulario, '#log_nr_porta', dados.porta),
        'Banco de autenticação': () => preencherCampo(formulario, '#log_ds_banco_autenticacao', dados.banco),
    });
    await opcao(formulario, 'Usar SSL').setChecked(dados.ssl);
}

async function salvarServico(page, mensagem) {
    const formulario = formularioServico(page);
    await expect(opcao(formulario, 'Reiniciar')).not.toBeChecked();
    await formulario.getByRole('button', { name: 'Salvar', exact: true }).click();
    await expect(page.getByText(mensagem), 'Mensagem de sucesso ao salvar o serviço').toBeVisible();
    await expect(formulario).toBeHidden();
}

async function buscarServico(page, descricao) {
    const busca = buscaServicos(page);
    await busca.fill(descricao);
    await busca.press('Enter');
}

async function reabrirServico(page, descricao) {
    await buscarServico(page, descricao);
    const linha = linhaServico(page, descricao);
    await expect(linha, `A grade deve localizar exatamente o serviço "${descricao}"`).toHaveCount(1);
    const editar = linha.getByRole('menuitem', { name: 'Editar', exact: true })
        .or(linha.getByRole('button', { name: 'Editar', exact: true }));
    await editar.press('Enter', { timeout: 5000 });
    const formulario = formularioServico(page);
    await expect(formulario.locator('#ds_servico'), 'A edição deve abrir o serviço localizado').toHaveValue(descricao);
    return formulario;
}

async function conferirServico(formulario, dados) {
    await expect(formulario.getByText(tipoServico), 'Tipo salvo do serviço').toBeVisible();
    await expect(formulario.locator('#nr_minutos_execucao_controle'), 'Intervalo de controle salvo').toHaveValue(dados.controle);
    await expect(formulario.locator('#nr_minutos_execucao_alerta'), 'Intervalo de alerta salvo').toHaveValue(dados.alerta);
    await expect(formulario.locator('#log_ds_servidor'), 'Servidor de log salvo').toHaveValue(dados.servidor);
    await expect(formulario.locator('#log_ds_usuario'), 'Usuário de log salvo').toHaveValue(dados.usuario);
    await expect(formulario.locator('#log_nr_porta'), 'Porta de log salva').toHaveValue(dados.porta);
    await expect(formulario.locator('#log_ds_banco_autenticacao'), 'Banco de autenticação salvo').toHaveValue(dados.banco);
    await expect(opcao(formulario, 'Reiniciar')).not.toBeChecked();
    await expect(opcao(formulario, 'Usar SSL')).toBeChecked({ checked: dados.ssl });
}

Given('que estou logado no GCONF e abro o cadastro de serviços', async ({ page }) => {
    await loginGCONF(page);
    await abrirCadastroServicos(page);
});

When('cadastro um serviço com dados sintéticos', async ({ page }) => {
    const original = novoServico();
    dadosPorPagina.set(page, { original });
    registrarNoCenario(`Serviço para cadastro | ${original.descricao}`);
    await prepararNovoServico(page, original);
    await salvarServico(page, /^Serviço cadastrado com sucesso$/i);
});

Then('o serviço reaberto deve mostrar os dados do cadastro', async ({ page }) => {
    const { original } = dadosPorPagina.get(page);
    await conferirServico(await reabrirServico(page, original.descricao), original);
});

When('altero a descrição, os intervalos e a opção Usar SSL do serviço', async ({ page }) => {
    const dados = dadosPorPagina.get(page);
    const { original } = dados;
    const edicao = {
        ...original,
        descricao: `${original.descricao} EDITADO`,
        controle: String(Number(original.controle) + 1),
        alerta: String(Number(original.alerta) + 2),
        ssl: true,
    };
    dados.edicao = edicao;
    const formulario = await reabrirServico(page, original.descricao);
    await preencherDadosGerais(formulario, edicao);
    await opcao(formulario, 'Usar SSL').check();
    await expect(opcao(formulario, 'Usar SSL')).toBeChecked();
    registrarNoCenario(`Serviço antes e depois da edição | ${original.descricao} → ${edicao.descricao}`);
    await salvarServico(page, /^Serviço editado com sucesso$/i);
});

Then('o serviço reaberto deve mostrar os dados da edição', async ({ page }) => {
    const { edicao } = dadosPorPagina.get(page);
    await conferirServico(await reabrirServico(page, edicao.descricao), edicao);
});

When('busco o serviço pela descrição gerada', async ({ page }) => {
    await buscarServico(page, dadosPorPagina.get(page).original.descricao);
});

Then('encontro uma linha correspondente ao serviço', async ({ page }) => {
    const { descricao } = dadosPorPagina.get(page).original;
    await expect(linhaServico(page, descricao)).toHaveCount(1);
});

When('substituo a busca por uma descrição sem correspondência', async ({ page }) => {
    const { sufixo } = dadosPorPagina.get(page).original;
    await buscarServico(page, `QA AUSENTE ${sufixo}`);
});

Then('o serviço deixa de aparecer na grade', async ({ page }) => {
    const { descricao } = dadosPorPagina.get(page).original;
    await expect(linhaServico(page, descricao)).toHaveCount(0);
});

When('limpo a busca e busco de novo o nome do serviço', async ({ page }) => {
    await buscarServico(page, '');
    await expect(buscaServicos(page)).toBeEmpty();
    await buscarServico(page, dadosPorPagina.get(page).original.descricao);
});

When('preencho um serviço e alterno as opções Reiniciar e Usar SSL no rascunho', async ({ page }) => {
    const original = novoServico();
    dadosPorPagina.set(page, { original });
    registrarNoCenario(`Serviço em rascunho | ${original.descricao}`);
    await prepararNovoServico(page, original);
    const formulario = formularioServico(page);
    for (const nome of ['Reiniciar', 'Usar SSL']) {
        const checkbox = opcao(formulario, nome);
        await checkbox.check();
        await expect(checkbox).toBeChecked();
        await checkbox.uncheck();
        await expect(checkbox).not.toBeChecked();
    }
});

When('recarrego a tela sem salvar o serviço', async ({ page }) => {
    await page.reload();
    await expect(formularioServico(page)).toBeHidden();
    await abrirCadastroServicos(page);
});

Then('o nome gerado para o rascunho não aparece na grade de serviços', async ({ page }) => {
    const { descricao } = dadosPorPagina.get(page).original;
    await buscarServico(page, descricao);
    await expect(linhaServico(page, descricao)).toHaveCount(0);
});

When('abro o rascunho de um banco de dados no serviço criado', async ({ page }) => {
    const { descricao } = dadosPorPagina.get(page).original;
    const servico = await reabrirServico(page, descricao);
    await servico.getByRole('button', { name: 'Adicionar banco de dados', exact: true }).click();
    const banco = formularioBanco(page);
    await expect(banco).toBeVisible();
    // O teste usa o formulário em rascunho, sem escolher um cliente ou salvar a configuração.
    await opcao(banco, 'Habilitado').uncheck();
});

When('preencho a configuração fictícia do banco de dados', async ({ page }) => {
    const dados = dadosPorPagina.get(page);
    const { sufixo } = dados.original;
    dados.banco = {
        '#ds_servidor': '127.0.0.1',
        '#ds_banco': `qa_base_${sufixo}`,
        '#ds_usuario': `qa_base_user_${sufixo}`,
        '#ds_senha': `QaRascunho_${sufixo}!`,
        '#nr_porta': String(randomInt(61_000, 62_000)),
        '#ds_tabela_log': `qa_tabela_${sufixo}`,
        '#nr_minutos_execucao': String(randomInt(2, 6)),
    };
    const formulario = formularioBanco(page);
    const campos = {
        Servidor: '#ds_servidor',
        Banco: '#ds_banco',
        Usuário: '#ds_usuario',
        Senha: '#ds_senha',
        Porta: '#nr_porta',
        'Tabela de log': '#ds_tabela_log',
        'Intervalo de execução': '#nr_minutos_execucao',
    };
    await preencherCamposEmOrdemVariada('banco de dados em rascunho', Object.fromEntries(
        Object.entries(campos).map(([nome, id]) => [nome, () => preencherCampo(formulario, id, dados.banco[id])]),
    ));
});

Then('o formulário mostra a configuração informada com o banco desabilitado e sem cliente', async ({ page }) => {
    const formulario = formularioBanco(page);
    for (const [id, valor] of Object.entries(dadosPorPagina.get(page).banco)) {
        await expect(formulario.locator(id), `Valor do campo ${id} no rascunho`).toHaveValue(valor);
    }
    await expect(opcao(formulario, 'Habilitado')).not.toBeChecked();
    await expect(formulario.getByText(/^Cliente\s*\*$/)).toBeVisible();
    await expect(formulario.getByRole('combobox', { name: 'Select...', exact: true })).toHaveValue('');
});

When('ativo o controle por dia e horário para {string}', async ({ page }, periodo) => {
    const dados = dadosPorPagina.get(page);
    const formulario = formularioBanco(page);
    const horaInicio = periodo === 'dias úteis' ? randomInt(8, 12) : randomInt(13, 17);
    const minutos = String(randomInt(0, 60)).padStart(2, '0');
    const horario = hora => `${String(hora).padStart(2, '0')}:${minutos}`;
    dados.horario = { inicio: horario(horaInicio), termino: horario(horaInicio + 1) };
    await opcao(formulario, 'Controlar por dia e horário').check();
    for (const dia of diasPorPeriodo[periodo]) {
        await formulario.getByRole('button', { name: dia, exact: true }).click();
    }
    // As duas horas formam um intervalo. O início é preenchido antes do término.
    await preencherCampo(formulario, '#hr_inicio', dados.horario.inicio);
    await preencherCampo(formulario, '#hr_termino', dados.horario.termino);
});

Then('o rascunho da agenda mostra os horários informados', async ({ page }) => {
    const { horario } = dadosPorPagina.get(page);
    const formulario = formularioBanco(page);
    await expect(opcao(formulario, 'Controlar por dia e horário')).toBeChecked();
    await expect(formulario.locator('#hr_inicio')).toHaveValue(horario.inicio);
    await expect(formulario.locator('#hr_termino')).toHaveValue(horario.termino);
    await expect(opcao(formulario, 'Habilitado')).not.toBeChecked();
});

When('desativo o controle por dia e horário', async ({ page }) => {
    await opcao(formularioBanco(page), 'Controlar por dia e horário').uncheck();
});

Then('os horários não podem ser alterados com a agenda desativada', async ({ page }) => {
    const formulario = formularioBanco(page);
    await expect(opcao(formulario, 'Controlar por dia e horário')).not.toBeChecked();
    for (const id of ['#hr_inicio', '#hr_termino']) {
        const campo = formulario.locator(id);
        await expect.poll(async () => await campo.isVisible() && await campo.isEditable(), {
            message: `O campo ${id} deve ficar indisponível com a agenda desativada`,
        }).toBe(false);
    }
});
