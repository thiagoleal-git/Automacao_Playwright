const { expect } = require('@playwright/test');
const { abrirEdicao } = require('./licenca');

async function vincularDocumento(page, massa, dados, documento) {
    const { codigo, preco, descricao } = documento;
    expect(descricao).toMatch(/^NOVO DOCUMENTO \d+$/);
    expect(codigo).toMatch(/^\d+$/);
    expect(preco).toMatch(/^[1-9]\d*,\d{2}$/);
    const formulario = await abrirEdicao(page, dados, massa);
    await expect(formulario.locator('#lic_vl_total')).toHaveValue('0,00');
    await page.getByRole('tab', { name: 'Plugins', exact: true }).click();
    const existentes = page.getByRole('grid').locator('[data-field="item"][role=gridcell]');
    await expect(existentes).toHaveText(['']);
    await page.getByRole('button', { name: 'Novo plugin', exact: true }).click();
    const itens = page.getByRole('grid').filter({ has: page.locator('[data-field="sigla"]') });
    const empresas = page.getByRole('grid').filter({ has: page.getByRole('columnheader', { name: /^CNPJ/ }) });
    const empresa = empresas.getByRole('row').filter({
        has: page.getByRole('gridcell', { name: new RegExp('^' + massa.cnpj.replace(/\D/g, '').split('').join('\\D*') + '$') }),
    });
    await expect(empresa).toHaveCount(1);
    const item = itens.getByRole('row', { name: new RegExp('^Selecionar linha Documento Fiscal ' + codigo + ' TESTE ' + preco + ' ') });
    const area = itens.locator('.MuiDataGrid-virtualScroller');
    await expect.poll(async () => {
        await area.evaluate(el => { el.scrollTop = el.scrollHeight; });
        return item.count();
    }, { timeout: 15000, message: 'Conferir código, sigla e preço do documento sintético na grade' }).toBe(1);
    await item.getByRole('checkbox').check();
    await empresa.getByRole('checkbox').check();
    await expect(itens.getByRole('row', { name: new RegExp('^Total ' + preco + ' ') })).toBeVisible();
    for (const grade of [itens, empresas]) {
        await expect(grade.getByRole('rowgroup').getByRole('checkbox', { checked: true })).toHaveCount(1);
    }
    await page.getByRole('button', { name: 'Salvar', exact: true }).click();
    await expect(itens).toBeHidden();
    const vinculo = page.getByRole('row').filter({ has: page.getByRole('gridcell', { name: 'TESTE - ' + descricao, exact: true }) });
    await expect(vinculo.getByRole('gridcell', { name: preco, exact: true })).toBeVisible();
    await expect(vinculo.locator('[data-field="at_situacao"]')).toHaveText('Ativo');
    await page.getByRole('tab', { name: 'Cadastro', exact: true }).click();
    await page.reload();
    const reaberto = await abrirEdicao(page, dados, massa);
    await expect(reaberto.locator('#lic_vl_total')).toHaveValue(preco);
    await page.getByRole('tab', { name: 'Plugins', exact: true }).click();
    await expect(vinculo.getByRole('gridcell', { name: preco, exact: true })).toBeVisible();
    await page.reload();
}

module.exports = { vincularDocumento };
