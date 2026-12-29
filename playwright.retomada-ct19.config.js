// Execução isolada para retomar uma licença criada em teste interrompido.
// Não é descoberta pela configuração BDD da regressão.
const { defineConfig, devices } = require('@playwright/test');

module.exports = defineConfig({
    testDir: './Automacao/GCONF/Retomada',
    testMatch: 'ct19-retomada.spec.js',
    timeout: 180000,
    workers: 1,
    retries: 0,
    outputDir: 'test-results/retomada-ct19',
    reporter: [['list'], ['html', { open: 'never', outputFolder: 'test-results/retomada-ct19-report' }]],
    use: { headless: true, locale: 'pt-BR', screenshot: 'only-on-failure' },
    projects: [{ name: 'chromium', use: { ...devices['Desktop Chrome'] } }],
});
