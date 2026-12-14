// [DESCOBERTA] Inventário real MONITOR-CT18: 28 controles visíveis, 13 habilitados e 15 desabilitados.
// [VALIDAÇÃO] Exercita os cinco controles editáveis ainda sem cobertura, além dos oito já automatizados.
// [EVIDÊNCIAS ESPERADAS] Verifica cada um dos 13 campos sem pressionar Salvar ou editar campos bloqueados.
'use strict';
const { When, Then } = require('playwright-bdd').createBdd();
const { expect, test } = require('@playwright/test');
const { valorAmbiente } = require('../../../Recursos/fluxos-cadastro');

const porPagina = new WeakMap();
const campo = (page, id) => page.locator('#' + id);

const habilitados = Object.freeze([
    'lic_cd_empresa', 'lic_at_tipo_licenca', 'lic_at_tipo_hospedagem',
    'lic_nr_usuarios', 'lic_cd_cliente', 'lic_tp_classificacao',
    'lic_fl_prime', 'lic_at_status_licenca', 'lic_at_segmento',
    'lic_nr_contrato', 'lic_cd_serie', 'lic_cd_mes_reajuste', 'lic_dd_faturamento',
]);

const bloqueados = Object.freeze([
    'lic_id_licenca', 'lic_contato_principal', 'lic_telefone', 'lic_email',
    'lic_entidade', 'lic_vl_everest', 'lic_vl_datacenter',
    'lic_vl_adicional', 'lic_vl_desconto', 'lic_vl_acrescimo', 'lic_vl_total',
    'lic_chave', 'lic_dh_criacao', 'lic_dh_liberacao', 'lic_at_situacao',
]);

async function selecionar(page, id, nomePreferido) {
    const alvo = campo(page, id);
    await expect(alvo, 'O campo ' + id + ' deve existir e estar disponível').toBeVisible();
    await expect(alvo).toBeEnabled();
    await alvo.click();
    let opcao;
    if (nomePreferido) {
        opcao = page.getByRole('option', { name: nomePreferido, exact: true })
            .or(page.getByLabel(nomePreferido, { exact: true }))
            .filter({ visible: true });
        await expect(opcao, 'Opção "' + nomePreferido + '" indisponível para ' + id)
            .toHaveCount(1, { timeout: 10000 });
    } else {
        const opcoes = page.getByRole('option').filter({ visible: true });
        await expect(opcoes.first(), 'Lista de empresas não foi aberta em ' + id)
            .toBeVisible({ timeout: 10000 });
        for (const candidata of await opcoes.all()) {
            const descricao = (await candidata.innerText()).trim();
            const desabilitada = await candidata.getAttribute('aria-disabled');
            if (descricao && desabilitada !== 'true'
                && !/^(selecione|selecione uma opção|todos?|nenhum|escolha)$/i.test(descricao)) {
                opcao = candidata;
                break;
            }
        }
        expect(opcao, 'Não existe empresa selecionável na lista de ' + id).toBeTruthy();
    }
    await opcao.click();
    const valor = await alvo.inputValue();
    expect(valor.trim(), 'O campo ' + id + ' deve ter valor após a seleção').not.toBe('');
    return valor;
}

When('seleciono uma empresa disponível para o cadastro de Nova licença', async ({ page }) => {
    // Seleção apenas no formulário temporário. Não criar ou vincular empresas no banco.
    const nome = valorAmbiente('GCONF_LICENCA_EMPRESA') || null;
    const selecionado = await selecionar(page, 'lic_cd_empresa', nome);
    const anterior = porPagina.get(page) || {};
    porPagina.set(page, { ...anterior, empresa: selecionado });
    console.log('[MONITOR-NOVA-LICENCA] Empresa selecionada na interface (nome omitido).');
});

When('preencho classificação e dados de faturamento e ajusto Prime na variação {string}',
    async ({ page }, variante) => {
        expect(['A', 'B']).toContain(variante);
        // Opções "A", "Janeiro" e "7" foram gravadas no codegen de 11/12/2026.
        const classificacao = await selecionar(page, 'lic_tp_classificacao', 'A');
        const mes = await selecionar(page, 'lic_cd_mes_reajuste', 'Janeiro');
        const faturamento = await selecionar(page, 'lic_dd_faturamento', '7');
        const prime = campo(page, 'lic_fl_prime');
        await expect(prime).toBeVisible();
        await expect(prime).toBeEnabled();
        if (variante === 'A') await prime.check();
        else await prime.uncheck();
        await expect(prime).toBeChecked({ checked: variante === 'A' });
        const anterior = porPagina.get(page) || {};
        porPagina.set(page, {
            ...anterior,
            classificacao, mes, faturamento,
            prime: variante === 'A', variante,
        });
        console.log('[MONITOR-NOVA-LICENCA] Classificação, mês, faturamento e Prime configurados.');
    });

Then('os treze controles habilitados da Nova licença devem permanecer preenchidos',
    async ({ page }) => {
        const dados = porPagina.get(page);
        expect(dados?.empresa, 'Empresa deve ser selecionada no mesmo cenário').toBeTruthy();
        expect(dados?.classificacao, 'Classificação deve ser selecionada').toBeTruthy();
        const provas = [];
        for (const id of habilitados) {
            const alvo = campo(page, id);
            await expect(alvo, 'Controle editável ausente: ' + id).toHaveCount(1);
            await expect(alvo).toBeVisible();
            await expect(alvo).toBeEnabled();
            if (id === 'lic_fl_prime') {
                await expect(alvo).toBeChecked({ checked: dados.prime });
                provas.push({ id, habilitado: true, conferido: true, check: dados.prime });
                continue;
            }
            const valor = await alvo.inputValue();
            expect(valor.trim(), 'Controle habilitado permaneceu vazio: ' + id).not.toBe('');
            const esperado = {
                lic_cd_empresa: dados.empresa,
                lic_tp_classificacao: dados.classificacao,
                lic_cd_mes_reajuste: dados.mes,
                lic_dd_faturamento: dados.faturamento,
            }[id];
            if (esperado !== undefined) {
                await expect(alvo, 'Seleção não preservada para ' + id).toHaveValue(esperado);
            }
            provas.push({ id, habilitado: true, conferido: true });
        }
        await test.info().attach('monitor-nova-licenca-13-campos-verificados.json', {
            body: Buffer.from(JSON.stringify({
                total: provas.length,
                controles: provas,
                persistencia: 'Não testada; formulário não salvo',
                valores: 'Omitidos intencionalmente',
            }, null, 2)),
            contentType: 'application/json',
        });
        console.log('[MONITOR-NOVA-LICENCA] ' + provas.length
            + ' campos habilitados conferidos. Nenhum salvamento realizado.');
    });

Then('os quinze controles bloqueados devem permanecer desabilitados',
    async ({ page }) => {
        const provas = [];
        for (const id of bloqueados) {
            const alvo = campo(page, id);
            await expect(alvo, 'Controle de saída ausente: ' + id).toHaveCount(1);
            await expect(alvo).toBeVisible();
            await expect(alvo, 'Campo protegido não pode ser editável: ' + id).toBeDisabled();
            provas.push({ id, desabilitado: true });
        }
        await test.info().attach('monitor-nova-licenca-15-campos-bloqueados.json', {
            body: Buffer.from(JSON.stringify({ total: provas.length, controles: provas }, null, 2)),
            contentType: 'application/json',
        });
        console.log('[MONITOR-NOVA-LICENCA] 15 controles desabilitados comprovados.');
    });
