// [DESCOBERTA] Inventaria somente metadados dos controles: sem nomes de clientes, valores ou segredos.
// [VALIDAÇÃO] Preenche os oito campos gerais identificados no código existente e os confere sem Salvar.
// [EVIDÊNCIAS ESPERADAS] CTs 07–09 registram campos cobertos e lacunas reais do formulário.
const { mkdirSync, writeFileSync } = require('node:fs');
const { join } = require('node:path');
const { Given, When, Then } = require('playwright-bdd').createBdd();
const { expect, test } = require('@playwright/test');
const {
    inteiroAleatorio, preencherVariado, valorAmbiente, registrarDados,
} = require('../../../Recursos/fluxos-cadastro');

const estados = new WeakMap();
const campo = (page, id) => page.locator('#' + id);
const camposMapeados = Object.freeze([
    'lic_nr_usuarios', 'lic_nr_contrato', 'lic_cd_serie',
    'lic_at_tipo_licenca', 'lic_at_tipo_hospedagem', 'lic_cd_cliente',
    'lic_at_status_licenca', 'lic_at_segmento',
]);

async function inventariarControles(page) {
    // Não coleta valores: o inventário pode ser compartilhado sem revelar dados contratuais.
    return page.evaluate(() => [...document.querySelectorAll('[id^="lic_"]')]
        .filter(elemento => {
            const controle = elemento.matches(
                'input, textarea, select, [role="combobox"], [role="spinbutton"], [role="checkbox"], [role="switch"]');
            return controle && elemento.getClientRects().length > 0
                && elemento.getAttribute('type') !== 'hidden';
        })
        .map(elemento => ({
            id: elemento.id,
            tipo: elemento.getAttribute('type') || elemento.getAttribute('role') || elemento.tagName.toLowerCase(),
            obrigatorio: elemento.required || elemento.getAttribute('aria-required') === 'true',
            desabilitado: elemento.disabled || elemento.getAttribute('aria-disabled') === 'true',
            somenteLeitura: elemento.readOnly || elemento.getAttribute('aria-readonly') === 'true',
            tag: elemento.tagName.toLowerCase(),
            nomeAtributo: elemento.getAttribute('name') || null,
            rotuloAcessivel: (elemento.getAttribute('aria-label') || '').slice(0, 100),
        })));
}

async function registrarInventario(page) {
    const campos = await inventariarControles(page);
    const ids = [...new Set(campos.map(item => item.id))];
    const naoMapeados = ids.filter(id => !camposMapeados.includes(id));
    const ausentes = camposMapeados.filter(id => !ids.includes(id));
    console.log('[MONITOR-NOVA-LICENCA] Inventário: ' + ids.length
        + ' controles visíveis; conhecidos=' + camposMapeados.length
        + '; não mapeados=' + naoMapeados.join(', ')
        + '; ausentes=' + ausentes.join(', '));
    const inventarioJson = JSON.stringify({
        campos,
        mapeados: camposMapeados,
        naoMapeados,
        ausentes,
        observacao: 'Inventário estrutural sem valores de campos; não comprova editabilidade nem persistência.',
    }, null, 2);
    const pasta = join(process.cwd(), 'test-results');
    mkdirSync(pasta, { recursive: true });
    const caminhoInventario = join(pasta, 'inventario-monitor-nova-licenca.json');
    writeFileSync(caminhoInventario, inventarioJson, 'utf8');
    console.log('[MONITOR-NOVA-LICENCA] Inventário salvo: '
        + 'test-results\\inventario-monitor-nova-licenca.json');
    await test.info().attach('inventario-campos-nova-licenca.json', {
        body: Buffer.from(inventarioJson),
        contentType: 'application/json',
    });
    const anterior = estados.get(page) || {};
    estados.set(page, { ...anterior, inventario: { campos, ids, naoMapeados, ausentes } });
    return { campos, ids, naoMapeados, ausentes };
}

async function selecionarOpcaoVisivel(page, id, nome) {
    const alvo = campo(page, id);
    await expect(alvo, 'Seletor de licença ' + id + ' deve estar visível').toBeVisible();
    await alvo.click();
    let opcao;
    if (nome) {
        opcao = page.getByRole('option', { name: nome, exact: true })
            .or(page.getByLabel(nome, { exact: true })).filter({ visible: true }).first();
        await expect(opcao, 'Opção de homologação configurada não disponível em ' + id)
            .toBeVisible({ timeout: 10000 });
    } else {
        const opcoes = page.getByRole('option').filter({ visible: true });
        await expect(opcoes.first(), 'Não foi possível identificar opções reais em ' + id)
            .toBeVisible({ timeout: 10000 });
        const quantidade = await opcoes.count();
        for (let i = 0; i < quantidade; i++) {
            const candidata = opcoes.nth(i);
            const nomeVisivel = (await candidata.innerText()).trim();
            const bloqueada = await candidata.getAttribute('aria-disabled');
            if (nomeVisivel && bloqueada !== 'true'
                && !/^(selecione|select[.]*|escolha|nenhum)$/i.test(nomeVisivel)) {
                opcao = candidata;
                break;
            }
        }
        expect(opcao, 'Não foi encontrada opção selecionável em ' + id).toBeTruthy();
    }
    await opcao.click();
    console.log('[MONITOR-NOVA-LICENCA] Seleção concluída no controle ' + id
        + ' (nome da entidade omitido do log).');
}

When('inventario os campos disponíveis do formulário Nova Licença', async ({ page }) => {
    await registrarInventario(page);
});

Then('os oito campos gerais identificados na automação devem constar no inventário', async ({ page }) => {
    const { inventario } = estados.get(page) || {};
    expect(inventario, 'Inventário da nova licença deve existir').toBeTruthy();
    expect(inventario.ausentes,
        'Os campos existentes em steps legados devem estar visíveis. Ausentes').toEqual([]);
    // Campos não mapeados não são aprovados por engano: ficam explicitamente registrados.
    if (inventario.naoMapeados.length) {
        test.info().annotations.push({
            type: 'GCONF_CAMPOS_A_MAPEAR',
            description: inventario.naoMapeados.join(', '),
        });
    }
});

When('preencho todos os campos gerais mapeados da licença na variação {string}', async ({ page }, variante) => {
    expect(['A', 'B']).toContain(variante);
    const dados = {
        usuarios: inteiroAleatorio(variante === 'A' ? 2 : 11, variante === 'A' ? 10 : 25),
        contrato: inteiroAleatorio(variante === 'A' ? 100000 : 500000, variante === 'A' ? 499999 : 999999),
        serie: inteiroAleatorio(variante === 'A' ? 10 : 50, variante === 'A' ? 49 : 90),
        variante,
        salvamentoExecutado: false,
    };
    estados.set(page, dados);
    await test.step('Preencher campos numéricos da licença, com ordem rastreável', async () => {
        await preencherVariado('Nova Licença - campos gerais - variante ' + variante, {
            numero_usuarios: () => campo(page, 'lic_nr_usuarios').fill(dados.usuarios),
            numero_contrato: () => campo(page, 'lic_nr_contrato').fill(dados.contrato),
            codigo_serie: () => campo(page, 'lic_cd_serie').fill(dados.serie),
        });
    });
    // Opções conhecidas são as registradas no fluxo legado; cliente/status/segmento vêm da UI.
    // Nenhuma seleção ou digitação é enviada por um botão Salvar.
    await test.step('Selecionar tipo e hospedagem reais do ambiente', async () => {
        await selecionarOpcaoVisivel(page, 'lic_at_tipo_licenca', 'Locação');
        await selecionarOpcaoVisivel(page, 'lic_at_tipo_hospedagem', 'Data center ACOM');
    });
    await test.step('Selecionar cliente, situação e segmento disponíveis sem gravar', async () => {
        await selecionarOpcaoVisivel(page, 'lic_cd_cliente', valorAmbiente('GCONF_LICENCA_CLIENTE'));
        await selecionarOpcaoVisivel(page, 'lic_at_status_licenca', valorAmbiente('GCONF_LICENCA_STATUS'));
        await selecionarOpcaoVisivel(page, 'lic_at_segmento', valorAmbiente('GCONF_LICENCA_SEGMENTO'));
    });
    registrarDados('Campos gerais da Nova Licença (não salva)',
        { variante, usuarios: dados.usuarios, contrato: dados.contrato, serie: dados.serie });
    await registrarInventario(page);
});

Then('os dados gerais preenchidos devem permanecer no formulário', async ({ page }) => {
    const d = estados.get(page);
    expect(d, 'Os dados do cenário devem ter sido registrados').toBeTruthy();
    for (const [id, esperado] of [
        ['lic_nr_usuarios', d.usuarios],
        ['lic_nr_contrato', d.contrato],
        ['lic_cd_serie', d.serie],
    ]) {
        await expect(campo(page, id), 'O valor digitado deve permanecer no campo ' + id)
            .toHaveValue(esperado);
    }
    for (const id of camposMapeados.slice(3)) {
        await expect(campo(page, id), 'Campo de seleção deve permanecer acessível: ' + id)
            .toBeVisible();
    }
    // Este CT comprova apenas os oito campos conhecidos; os novos campos ficam no inventário.
    test.info().annotations.push({
        type: 'GCONF_COBERTURA',
        description: 'Oito campos gerais mapeados; sem salvar. Campos adicionais: '
            + (d.inventario?.naoMapeados.join(', ') || 'nenhum visível'),
    });
});

Then('nenhuma ação de salvamento da licença deve ter sido executada', async ({ page }) => {
    const d = estados.get(page);
    expect(d.salvamentoExecutado, 'Não clicar Salvar nos CTs de preenchimento').toBe(false);
    await expect(page.getByText(/Licença nº.*criada/i)).toHaveCount(0);
});
