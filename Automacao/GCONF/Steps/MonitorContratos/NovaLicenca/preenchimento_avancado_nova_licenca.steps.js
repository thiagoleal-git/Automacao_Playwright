// [DESCOBERTA] Localizadores confirmados pela gravação Playwright de 11/12/2026.
// [VALIDAÇÃO] Exercita datas, dia de faturamento e possíveis campos monetários da Nova Licença.
// [EVIDÊNCIAS ESPERADAS] IDs/formatos e resultado por CT, sem copiar dados reais nem salvar contrato.
'use strict';

const { When, Then } = require('playwright-bdd').createBdd();
const { expect, test } = require('@playwright/test');

const memoria = new WeakMap();

async function escopoLicenca(page) {
    const usuarios = page.locator('#lic_nr_usuarios');
    await expect(usuarios, 'O formulário Nova Licença deve estar aberto').toBeVisible();

    const seletores = [
        page.getByRole('dialog').filter({ has: usuarios }),
        page.locator('.MuiDialog-paper').filter({ has: usuarios }),
        page.locator('.MuiDrawer-paper').filter({ has: usuarios }),
        page.locator('form').filter({ has: usuarios }),
    ];
    for (const escopo of seletores) {
        if (await escopo.count() === 1) return escopo;
    }
    // Sem escopo inequívoco, não editar campos potencialmente pertencentes ao Monitor.
    throw new Error('Não foi identificado um escopo único da Nova Licença contendo #lic_nr_usuarios. '
        + 'Revise o relatório/trace para mapear o contêiner real antes de preencher datas ou valores.');
}

async function valorDoControle(controle) {
    return controle.evaluate(elemento => {
        if ('value' in elemento) return String(elemento.value).trim();
        return String(elemento.getAttribute('aria-valuetext')
            || elemento.getAttribute('aria-valuenow')
            || elemento.textContent || '').trim();
    });
}

When('preencho os três componentes de data registrados no Playwright com datas válidas',
    async ({ page }) => {
        const escopo = await escopoLicenca(page);
        const grupos = {
            dia: escopo.getByRole('spinbutton', { name: 'Day', exact: true }),
            mes: escopo.getByRole('spinbutton', { name: 'Month', exact: true }),
            ano: escopo.getByRole('spinbutton', { name: 'Year', exact: true }),
        };
        const contagens = {
            dia: await grupos.dia.count(),
            mes: await grupos.mes.count(),
            ano: await grupos.ano.count(),
        };
        console.log('[MONITOR-NOVA-LICENCA] DatePicker: ' + JSON.stringify(contagens));
        // A gravação identificou três seletores; não escolher componentes por adivinhação.
        for (const [tipo, quantidade] of Object.entries(contagens)) {
            expect(quantidade, 'Esperados 3 segmentos de ' + tipo + ' no formulário Nova Licença')
                .toBe(3);
        }
        const hoje = new Date();
        const mes = String(hoje.getMonth() + 1).padStart(2, '0');
        const ano = String(hoje.getFullYear());
        const datas = [10, 11, 12].map(dia => ({
            dia: String(dia).padStart(2, '0'), mes, ano,
        }));
        for (let indice = 0; indice < 3; indice++) {
            const data = datas[indice];
            await test.step('Preencher calendário ' + (indice + 1), async () => {
                await grupos.dia.nth(indice).fill(data.dia);
                await grupos.mes.nth(indice).fill(data.mes);
                await grupos.ano.nth(indice).fill(data.ano);
            });
        }
        const anterior = memoria.get(page) || {};
        memoria.set(page, { ...anterior, datas, escopo: 'Nova Licença' });
        await test.info().attach('datas-preenchidas-licenca.json', {
            body: Buffer.from(JSON.stringify({ datas, contagens }, null, 2)),
            contentType: 'application/json',
        });
    });

Then('as três datas informadas devem permanecer no formulário', async ({ page }) => {
    const { datas } = memoria.get(page) || {};
    expect(datas, 'As datas devem ser preenchidas no mesmo CT').toHaveLength(3);
    const escopo = await escopoLicenca(page);
    for (let indice = 0; indice < datas.length; indice++) {
        for (const [nome, valor, tipo] of [
            ['Day', datas[indice].dia, 'dia'],
            ['Month', datas[indice].mes, 'mes'],
            ['Year', datas[indice].ano, 'ano'],
        ]) {
            const controle = escopo.getByRole('spinbutton', { name: nome, exact: true }).nth(indice);
            await expect.poll(async () => (await valorDoControle(controle)).replace(/^0(?=\d$)/, ''),
                { message: 'Calendário ' + (indice + 1) + ': verificar ' + tipo })
                .toBe(valor.replace(/^0(?=\d$)/, ''));
        }
    }
});

When('seleciono o dia de faturamento {string} no formulário Nova Licença',
    async ({ page }, dia) => {
        const escopo = await escopoLicenca(page);
        const controle = escopo.locator('#lic_dd_faturamento');
        await expect(controle, 'Dia do faturamento identificado na gravação').toBeVisible();
        await controle.click();
        const opcao = page.getByRole('option', { name: dia, exact: true }).filter({ visible: true });
        await expect(opcao, 'O dia de faturamento deve ter uma opção inequívoca').toHaveCount(1);
        await opcao.click();
        const anterior = memoria.get(page) || {};
        memoria.set(page, { ...anterior, faturamento: dia });
    });

When('marco a opção Prime no formulário Nova Licença', async ({ page }) => {
    const escopo = await escopoLicenca(page);
    const prime = escopo.getByRole('checkbox', { name: 'Prime', exact: true });
    await expect(prime, 'Checkbox Prime registrado na gravação').toHaveCount(1);
    await prime.check();
    await expect(prime).toBeChecked();
    const anterior = memoria.get(page) || {};
    memoria.set(page, { ...anterior, prime: true });
});

Then('a configuração de faturamento deve permanecer preenchida', async ({ page }) => {
    const { faturamento, prime } = memoria.get(page) || {};
    expect(faturamento, 'Dia de faturamento foi selecionado').toBeTruthy();
    expect(prime, 'A opção Prime foi marcada').toBe(true);
    const escopo = await escopoLicenca(page);
    const controle = escopo.locator('#lic_dd_faturamento');
    await expect(controle).toBeVisible();
    const valor = await valorDoControle(controle);
    expect(valor, 'Dia do faturamento selecionado deve permanecer visível').toContain(faturamento);
    await expect(escopo.getByRole('checkbox', { name: 'Prime', exact: true })).toBeChecked();
});

function cabecalhoFinanceiro(cabecalho) {
    return /pre[cç]o|valor|moeda|mensalidade|cobran[cç]a|r\$\s*|faturamento|unit[aá]rio/i
        .test(cabecalho);
}

When('identifico uma célula monetária editável dentro do formulário Nova Licença',
    async ({ page }) => {
        const escopo = await escopoLicenca(page);
        const celulas = escopo.getByRole('gridcell').filter({
            hasText: /^\s*(?:R\$\s*)?\d[\d.]*,\d{2,5}\s*$/,
        });
        const encontradas = [];
        for (const celula of await celulas.all()) {
            if (!await celula.isVisible()) continue;
            const dados = await celula.evaluate(elemento => {
                const tabela = elemento.closest('[role="grid"]');
                const atributo = elemento.getAttribute('data-field');
                const indice = elemento.getAttribute('aria-colindex');
                let cabecalho = '';
                if (tabela && atributo) {
                    const todos = [...tabela.querySelectorAll('[role="columnheader"]')];
                    const candidato = todos.find(item => item.getAttribute('data-field') === atributo);
                    cabecalho = candidato?.textContent?.trim() || '';
                }
                if (!cabecalho && tabela && indice) {
                    const candidato = tabela.querySelector(
                        '[role="columnheader"][aria-colindex="' + indice + '"]');
                    cabecalho = candidato?.textContent?.trim() || '';
                }
                return {
                    cabecalho, atributo: atributo || null, indice: indice || null,
                    editavel: elemento.getAttribute('aria-readonly') !== 'true',
                    exibicaoMonetaria: /R\$\s*/.test(elemento.textContent || ''),
                };
            });
            // Uma célula "100,00000" pode ser percentual; cabeçalho deve confirmar natureza financeira.
            if ((cabecalhoFinanceiro(dados.cabecalho) || dados.exibicaoMonetaria)
                && dados.editavel) encontradas.push({ celula, dados });
        }
        await test.info().attach('auditoria-colunas-financeiras.json', {
            body: Buffer.from(JSON.stringify({
                candidatasNumericas: await celulas.count(),
                candidatasFinanceiras: encontradas.map(item => item.dados),
            }, null, 2)),
            contentType: 'application/json',
        });
        expect(encontradas.length,
            'Não foi identificada exatamente uma célula com cabeçalho financeiro editável. '
            + 'A gravação contém "100,00000", mas não prova se é dinheiro ou percentual. '
            + 'Mapeie o cabeçalho real antes de editar.')
            .toBe(1);
        const anterior = memoria.get(page) || {};
        memoria.set(page, { ...anterior, monetario: { celula: encontradas[0].celula } });
    });

When('preencho temporariamente o valor monetário {string} sem confirmar a edição',
    async ({ page }, valor) => {
        const m = memoria.get(page)?.monetario;
        expect(m, 'Célula financeira verificada deve existir').toBeTruthy();
        m.anterior = (await m.celula.innerText()).trim();
        await m.celula.dblclick();
        const editores = m.celula.getByRole('textbox')
            .or(m.celula.getByRole('spinbutton'))
            .or(m.celula.getByRole('combobox')).filter({ visible: true });
        await expect(editores, 'O campo deve expor um editor após duplo clique').toHaveCount(1);
        m.editor = editores;
        const tipo = await editores.getAttribute('type');
        m.valor = tipo === 'number' ? valor.replace(',', '.') : valor;
        await editores.fill(m.valor);
        m.recebido = await valorDoControle(editores);
    });

Then('o editor monetário deve ter recebido o valor informado', async ({ page }) => {
    const m = memoria.get(page)?.monetario;
    expect(m, 'O editor deve ter sido usado neste cenário').toBeTruthy();
    expect(m.recebido, 'Editor deve conter o valor digitado').toBe(m.valor);
});

Then('a edição monetária deve ser cancelada sem salvar a licença', async ({ page }) => {
    const m = memoria.get(page)?.monetario;
    expect(m, 'Célula monetária editada deve existir').toBeTruthy();
    // Escape cancela a edição da grade. Não pressiona Enter nem Salvar.
    await m.editor.press('Escape');
    await expect.poll(async () => (await m.celula.innerText()).trim(), {
        message: 'Edição monetária deve voltar ao valor original após Escape',
    }).toBe(m.anterior);
    await expect(page.getByText(/Licença nº.*criada/i)).toHaveCount(0);
});
