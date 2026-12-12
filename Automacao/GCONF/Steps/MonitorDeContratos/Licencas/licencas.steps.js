const { randomBytes, randomInt } = require('node:crypto');
const { expect, test } = require('@playwright/test');
const { createBdd } = require('playwright-bdd');

const { abrirMonitorDeContratos } = require('../../../Recursos/monitor-de-contratos');
const { preencherCamposEmOrdemVariada } = require('../../../Recursos/preencher-campos');
const { registrarNoCenario } = require('../../../Recursos/identificar-cenario');

const { Given, When, Then } = createBdd();
const estadoPorPagina = new WeakMap();

const campos = {
    tipo: '#lic_at_tipo_licenca',
    hospedagem: '#lic_at_tipo_hospedagem',
    usuarios: '#lic_nr_usuarios',
    clientePrincipal: '#lic_cd_cliente',
    status: '#lic_at_status_licenca',
    segmento: '#lic_at_segmento',
    numeroContrato: '#lic_nr_contrato',
    serie: '#lic_cd_serie',
};
const metodosDeEscrita = new Set(['POST', 'PUT', 'PATCH', 'DELETE']);

function formularioLicenca(page) {
    return page.getByRole('dialog').filter({ has: page.locator(campos.tipo) });
}

function campoLicenca(page, chave) {
    return formularioLicenca(page).locator(campos[chave]);
}

async function abrirNovaLicenca(page) {
    await page.getByRole('button', { name: 'Nova licença', exact: true }).click();
    await expect(formularioLicenca(page), 'Formulário de nova licença').toBeVisible();
}

async function conferirSelecao(page, chave, nome) {
    const formulario = formularioLicenca(page);
    const controle = campoLicenca(page, chave);
    await expect.poll(async () => {
        const texto = await controle.evaluate(elemento =>
            (elemento.value || elemento.innerText || '').trim()
        );
        // Em alguns seletores, o GCONF expõe a escolha num rótulo, fora do input.
        return texto === nome || await formulario.getByLabel(nome, { exact: true })
            .filter({ visible: true }).count() > 0;
    }, { message: `Conferir ${chave} selecionado como "${nome}"` }).toBe(true);
}

async function selecionarOpcoes(page, chave, opcoes) {
    for (const nome of opcoes) {
        await test.step(`Selecionar ${nome} no campo de ${chave}`, async () => {
            const controle = campoLicenca(page, chave);
            await controle.click();
            const opcao = page.getByRole('option', { name: nome, exact: true }).filter({ visible: true });
            const rotulo = page.getByRole('listbox').getByLabel(nome, { exact: true })
                .filter({ visible: true });
            await expect(opcao.or(rotulo).first()).toBeVisible();
            const escolha = await opcao.count() ? opcao : rotulo;
            await escolha.click();
            await expect(escolha).toBeHidden();
            await conferirSelecao(page, chave, nome);
        });
    }
}

function dataDoRascunho() {
    const data = new Date();
    data.setUTCDate(randomInt(10, 21));
    const [ano, mes, dia] = data.toISOString().slice(0, 10).split('-');
    return { Day: dia, Month: mes, Year: ano };
}

function campoDeData(page, segmento) {
    // A gravação identifica somente a primeira data segmentada do formulário
    // de licença. Limita a ordem a esse formulário, sem inferir sua finalidade.
    return formularioLicenca(page).getByRole('spinbutton', { name: segmento, exact: true }).first();
}

function campoPrime(page) {
    return formularioLicenca(page).getByRole('checkbox', { name: 'Prime', exact: true });
}

Given('que estou no formulário de nova licença do Monitor de Contratos', async ({ page }) => {
    await abrirMonitorDeContratos(page);
    await abrirNovaLicenca(page);
    estadoPorPagina.set(page, {});
});

When('tento salvar a licença sem preencher os campos obrigatórios', async ({ page }) => {
    const formulario = formularioLicenca(page);
    const estado = estadoPorPagina.get(page);
    const botao = formulario.getByRole('button', { name: 'Salvar', exact: true });
    for (const rotulo of ['Empresa', 'Tipo Licença', 'Tipo Hospedagem', 'Nº Usuários', 'Cliente Principal']) {
        await expect(formulario.getByText(`${rotulo} *`, { exact: true })).toBeVisible();
    }
    await expect(botao).toBeVisible();
    estado.botaoDesabilitado = await botao.isDisabled();
    if (estado.botaoDesabilitado) {
        return;
    }

    // O controle vazio pode continuar habilitado. Nunca deixa o formulário
    // disparar uma gravação mesmo se a validação de interface tiver regredido.
    expect(page.context().serviceWorkers(), 'A interceptação exige uma sessão sem service worker ativo').toHaveLength(0);
    estado.escritas = [];
    await page.route('**/*', async route => {
        const metodo = route.request().method();
        if (metodosDeEscrita.has(metodo)) {
            estado.escritas.push(metodo);
            await route.abort();
            return;
        }
        await route.fallback();
    });
    await botao.click();
});

Then('o cadastro de licença deve bloquear o salvamento do rascunho incompleto', async ({ page }) => {
    const formulario = formularioLicenca(page);
    const estado = estadoPorPagina.get(page);

    try {
        await expect(formulario, 'O rascunho sem os dados obrigatórios permanece aberto').toBeVisible();
        if (estado.botaoDesabilitado) {
            await expect(formulario.getByRole('button', { name: 'Salvar', exact: true })).toBeDisabled();
            return;
        }

        const campoInvalido = formulario.locator('input:invalid, [aria-invalid="true"]')
            .filter({ visible: true }).first();
        const aviso = formulario.getByText(/obrigatóri[oa]/i).filter({ visible: true }).first();
        await expect(campoInvalido.or(aviso).first(), 'O formulário sinaliza os campos obrigatórios em branco')
            .toBeVisible();
    } finally {
        if (estado.escritas) {
            // A proteção permanece ativa até a página de teste ser descartada.
            expect(estado.escritas, 'O formulário incompleto não deve tentar gravar a licença').toEqual([]);
        }
    }
});

When('alterno o tipo da nova licença entre {string}, {string}, {string} e {string}',
    async ({ page }, primeiro, segundo, terceiro, quarto) => {
        await selecionarOpcoes(page, 'tipo', [primeiro, segundo, terceiro, quarto]);
    }
);

Then('o rascunho deve mostrar {string} como tipo de licença', async ({ page }, tipo) => {
    await conferirSelecao(page, 'tipo', tipo);
});

When('seleciono a hospedagem {string} e preencho uma quantidade de usuários no rascunho de licença',
    async ({ page }, hospedagem) => {
        const estado = estadoPorPagina.get(page);
        estado.hospedagem = hospedagem;
        estado.usuarios = String(randomInt(20, 121));
        registrarNoCenario(`Rascunho de licença | hospedagem ${hospedagem} | ${estado.usuarios} usuários`);
        await selecionarOpcoes(page, 'hospedagem', [hospedagem]);
        await campoLicenca(page, 'usuarios').fill(estado.usuarios);
    }
);

Then('o rascunho de licença deve manter a hospedagem e a quantidade informadas', async ({ page }) => {
    const { hospedagem, usuarios } = estadoPorPagina.get(page);
    await conferirSelecao(page, 'hospedagem', hospedagem);
    await expect(campoLicenca(page, 'usuarios')).toHaveValue(usuarios);
});

When('alterno o status da nova licença de {string} para {string} e volto para {string}',
    async ({ page }, inicial, intermediario, final) => {
        await selecionarOpcoes(page, 'status', [inicial, intermediario, final]);
    }
);

Then('o rascunho deve mostrar {string} como status da licença', async ({ page }, status) => {
    await conferirSelecao(page, 'status', status);
});

When('preencho número e série de contrato e uma data no rascunho de licença', async ({ page }) => {
    const estado = estadoPorPagina.get(page);
    estado.numero = String(randomInt(10000, 100000));
    estado.serie = String(randomInt(10, 100));
    estado.data = dataDoRascunho();
    registrarNoCenario(`Dados sintéticos | contrato ${estado.numero} | série ${estado.serie} | ${Object.values(estado.data).join('/')}`);
    await preencherCamposEmOrdemVariada('Rascunho de licença', {
        'Número do contrato': () => campoLicenca(page, 'numeroContrato').fill(estado.numero),
        'Série do contrato': () => campoLicenca(page, 'serie').fill(estado.serie),
    });
    for (const [segmento, valor] of Object.entries(estado.data)) {
        await campoDeData(page, segmento).fill(valor);
    }
    await campoDeData(page, 'Year').press('Tab');
});

Then('o rascunho de licença deve manter os dados de contrato e a data informados', async ({ page }) => {
    const { numero, serie, data } = estadoPorPagina.get(page);
    await expect(campoLicenca(page, 'numeroContrato')).toHaveValue(numero);
    await expect(campoLicenca(page, 'serie')).toHaveValue(serie);
    for (const [segmento, valor] of Object.entries(data)) {
        const controle = campoDeData(page, segmento);
        await expect.poll(async () => Number(await controle.evaluate(elemento =>
            elemento.getAttribute('aria-valuenow') ?? elemento.textContent.trim()
        )), { message: `Conferir ${segmento} da data de licença` }).toBe(Number(valor));
    }
});

When('abro a inclusão de empresa e pesquiso por um nome sintético', async ({ page }) => {
    await formularioLicenca(page).getByRole('button', { name: 'Incluir Empresa', exact: true }).click();
    const campoBusca = page.getByRole('textbox', { name: 'Digite pelo menos 3 caracteres', exact: true })
        .or(page.getByPlaceholder('Digite pelo menos 3 caracteres', { exact: true }));
    await expect(campoBusca).toBeVisible();
    const nome = `QA${randomBytes(8).toString('hex').toUpperCase()}`;
    registrarNoCenario(`Busca sintética de empresa | ${nome}`);
    const [resposta] = await Promise.all([
        // Confere a consulta com os dados desta execução antes de aceitar a
        // grade vazia, pois ela já pode começar com a mensagem "Nenhuma linha".
        page.waitForResponse(resposta => {
            const requisicao = resposta.request();
            return ['GET', 'POST'].includes(requisicao.method())
                && `${requisicao.url()} ${requisicao.postData() ?? ''}`.toUpperCase().includes(nome);
        }, { timeout: 5000 }),
        campoBusca.fill(nome),
    ]);
    expect(resposta.ok(), 'A consulta do nome sintético deve retornar com sucesso').toBe(true);
});

Then('a busca de empresa da licença deve ficar sem resultados', async ({ page }) => {
    const resultado = page.locator('#empresa_resultados_table');
    await expect(resultado).toBeVisible();
    await expect(resultado.getByText('Nenhuma linha', { exact: true })).toBeVisible();
    await expect(resultado.getByRole('row').filter({ has: page.getByRole('gridcell') })).toHaveCount(0);
});

When('preencho a quantidade de usuários do rascunho de licença e tento fechá-lo', async ({ page }) => {
    const estado = estadoPorPagina.get(page);
    estado.usuarios = String(randomInt(20, 121));
    await campoLicenca(page, 'usuarios').fill(estado.usuarios);
    await formularioLicenca(page).getByRole('button', { name: 'Fechar', exact: true }).click();
});

When('volto da confirmação de fechamento da licença', async ({ page }) => {
    await page.getByRole('button', { name: 'Voltar', exact: true }).click();
    await expect(page.getByRole('button', { name: 'Descartar', exact: true })).toBeHidden();
});

Then('a quantidade informada deve continuar no rascunho de licença', async ({ page }) => {
    await expect(formularioLicenca(page)).toBeVisible();
    await expect(campoLicenca(page, 'usuarios')).toHaveValue(estadoPorPagina.get(page).usuarios);
});

When('descarto o rascunho de licença', async ({ page }) => {
    await formularioLicenca(page).getByRole('button', { name: 'Fechar', exact: true }).click();
    await page.getByRole('button', { name: 'Descartar', exact: true }).click();
    await expect(formularioLicenca(page)).toBeHidden();
});

Then('a nova licença não deve manter a quantidade do rascunho descartado', async ({ page }) => {
    await abrirNovaLicenca(page);
    await expect(campoLicenca(page, 'usuarios')).not.toHaveValue(estadoPorPagina.get(page).usuarios);
});

When('alterno o segmento da nova licença entre {string}, {string} e {string} e marco a opção Prime',
    async ({ page }, primeiro, segundo, terceiro) => {
        await selecionarOpcoes(page, 'segmento', [primeiro, segundo, terceiro]);
        await campoPrime(page).check();
    }
);

Then('o rascunho deve mostrar {string} como segmento da licença com Prime marcado', async ({ page }, segmento) => {
    await conferirSelecao(page, 'segmento', segmento);
    await expect(campoPrime(page)).toBeChecked();
});
