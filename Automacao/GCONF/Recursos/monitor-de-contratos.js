const { expect } = require('@playwright/test');
const { loginGCONF } = require('./login');

async function abrirMonitorDeContratos(page) {
    await loginGCONF(page);
    await page.getByRole('button', { name: 'Monitor de Contratos', exact: true }).click();
    await expect(page.locator('#contract_monitor_table'), 'A grade do Monitor de Contratos deve aparecer')
        .toBeVisible();
}

module.exports = { abrirMonitorDeContratos };
