// [DESCOBERTA] Captura metadados dos controles visíveis no Monitor de Contratos.
// [VALIDAÇÃO] Exige que os filtros estejam realmente disponíveis antes e depois de uma consulta.
// [EVIDÊNCIAS ESPERADAS] Anexo JSON somente com IDs/tipos; não coleta valores contratuais.
const { When, Then } = require('playwright-bdd').createBdd();
const { expect, test } = require('@playwright/test');

const inventarios = new WeakMap();

When('inventario os campos de filtro do Monitor de Contratos', async ({ page }) => {
    const campos = await page.evaluate(() => [...document.querySelectorAll(
        'input, select, textarea, [role="combobox"], [role="spinbutton"]')]
        .filter(elemento => elemento.getClientRects().length > 0
            && elemento.getAttribute('type') !== 'hidden'
            && !elemento.disabled)
        .map((elemento, indice) => ({
            id: elemento.id || '(sem id: ' + indice + ')',
            tipo: elemento.getAttribute('type') || elemento.getAttribute('role')
                || elemento.tagName.toLowerCase(),
            obrigatorio: elemento.required || elemento.getAttribute('aria-required') === 'true',
        })));
    inventarios.set(page, campos);
    console.log('[MONITOR-CT10] Filtros/controles visíveis encontrados: '
        + campos.length + ' | IDs: ' + campos.map(item => item.id).join(', '));
    await test.info().attach('inventario-filtros-monitor.json', {
        body: Buffer.from(JSON.stringify(campos, null, 2)),
        contentType: 'application/json',
    });
});

Then('o inventário dos filtros do Monitor deve estar disponível', async ({ page }) => {
    const campos = inventarios.get(page);
    expect(campos, 'O inventário deve existir').toBeTruthy();
    expect(campos.length, 'O Monitor deve apresentar pelo menos um filtro editável')
        .toBeGreaterThan(0);
    // A opção deixa de ser "Todas" após selecionar "Ativo"; evitar oráculo de nome antigo.
    await expect(page.locator('#contract_monitor_table'),
        'A consulta deve manter a grade do Monitor disponível').toBeVisible();
});
