// [DESCOBERTA] Campos da gravação Playwright: Entidade, Nº licença, duas datas e Situação.
// [VALIDAÇÃO] Preenche todos os filtros principais identificados sem gravar dados do contrato.
// [EVIDÊNCIAS ESPERADAS] Confere os campos visíveis após preenchimento e registra datas/número sem cliente real.
'use strict';
const { When, Then } = require('playwright-bdd').createBdd();
const { expect, test } = require('@playwright/test');
const { valorAmbiente } = require('../../Recursos/fluxos-cadastro');

const memoria = new WeakMap();

async function valor(controle) {
    return controle.evaluate(el => 'value' in el ? String(el.value).trim()
        : String(el.getAttribute('aria-valuenow') || el.textContent || '').trim());
}

When('preencho entidade, número e intervalo de datas dos filtros principais do Monitor',
    async ({ page }) => {
        const numero = valorAmbiente('GCONF_MONITOR_NUMERO') || '15'; // 15 é a entrada registrada na gravação original, não contrato existente confirmado.
        const campoNumero = page.getByRole('textbox', { name: 'Todos', exact: true });
        await expect(campoNumero, 'Campo de número da licença deve ser inequívoco').toHaveCount(1);
        await campoNumero.fill(numero);

        const entidade = page.getByRole('combobox', { name: 'Todos', exact: true });
        await expect(entidade, 'Filtro Entidade da gravação deve ser identificado sem ambiguidade')
            .toHaveCount(1);
        await entidade.click();
        const filtroExato = valorAmbiente('GCONF_MONITOR_EMPRESA');
        let opcao;
        if (filtroExato) {
            opcao = page.getByRole('option', { name: filtroExato, exact: true })
                .filter({ visible: true });
            await expect(opcao, 'Entidade de homologação parametrizada deve existir')
                .toHaveCount(1);
        } else {
            const opções = page.getByRole('option').filter({ visible: true });
            const quantidade = await opções.count();
            for (let i = 0; i < quantidade; i++) {
                const candidata = opções.nth(i);
                const nome = (await candidata.innerText()).trim();
                const bloqueada = await candidata.getAttribute('aria-disabled');
                if (nome && bloqueada !== 'true' && !/^todos?$/i.test(nome)) {
                    opcao = candidata;
                    break;
                }
            }
        }
        expect(opcao, 'É necessário selecionar uma entidade real mostrada pelo ambiente')
            .toBeTruthy();
        await opcao.click();

        const segmentos = {
            dia: page.getByRole('spinbutton', { name: 'Day', exact: true }),
            mes: page.getByRole('spinbutton', { name: 'Month', exact: true }),
            ano: page.getByRole('spinbutton', { name: 'Year', exact: true }),
        };
        // A gravação expõe dois grupos de datas na pesquisa, não usar campos de outra tela.
        for (const [nome, grupo] of Object.entries(segmentos)) {
            await expect(grupo, 'Dois controles de ' + nome + ' são esperados no Monitor')
                .toHaveCount(2);
        }
        const atual = new Date();
        const datas = [
            { dia: '01', mes: String(atual.getMonth() + 1).padStart(2, '0'), ano: String(atual.getFullYear()) },
            { dia: '15', mes: String(atual.getMonth() + 1).padStart(2, '0'), ano: String(atual.getFullYear()) },
        ];
        for (let i = 0; i < 2; i++) {
            await test.step('Preencher período do Monitor, componente ' + (i + 1), async () => {
                await segmentos.dia.nth(i).fill(datas[i].dia);
                await segmentos.mes.nth(i).fill(datas[i].mes);
                await segmentos.ano.nth(i).fill(datas[i].ano);
            });
        }
        console.log('[MONITOR-CT11] Filtros preenchidos: número=' + numero
            + '; entidade selecionada do ambiente; intervalo='
            + datas.map(d => d.dia + '/' + d.mes + '/' + d.ano).join(' a '));
        memoria.set(page, { numero, datas });
        await test.info().attach('filtros-principais-monitor.json', {
            body: Buffer.from(JSON.stringify({ numero, datas, entidade: 'selecionada da UI' }, null, 2)),
            contentType: 'application/json',
        });
    });

Then('os filtros principais devem manter os dados preenchidos', async ({ page }) => {
    const dados = memoria.get(page);
    expect(dados, 'Dados de entrada deste CT devem estar disponíveis').toBeTruthy();
    // O campo de número pode perder o accessible name "Todos" após ser preenchido.
    const numero = page.getByRole('textbox', { name: 'Todos', exact: true });
    await expect(numero, 'Número da licença não pode ser apagado silenciosamente')
        .toHaveValue(dados.numero);
    for (let i = 0; i < 2; i++) {
        for (const [nome, esperado] of [
            ['Day', dados.datas[i].dia],
            ['Month', dados.datas[i].mes],
            ['Year', dados.datas[i].ano],
        ]) {
            const controle = page.getByRole('spinbutton', { name: nome, exact: true }).nth(i);
            await expect.poll(async () => (await valor(controle)).replace(/^0(?=\d$)/, ''),
                { message: 'Período ' + (i + 1) + ' não preservou ' + nome })
                .toBe(esperado.replace(/^0(?=\d$)/, ''));
        }
    }
    await expect(page.locator('#contract_monitor_table'),
        'Grade deve continuar disponível após preenchimento').toBeVisible();
});
