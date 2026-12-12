const { defineConfig, devices } = require('@playwright/test');
const { defineBddConfig } = require('playwright-bdd');

// Tempo adicional entre ações do navegador, ajustável pelo CMD.
// Exemplo: set "GCONF_SLOW_MO=800" (800 ms por operação Playwright).
const slowMo = Number(process.env.GCONF_SLOW_MO || 0);
if (!Number.isFinite(slowMo) || slowMo < 0 || slowMo > 5000) {
    throw new Error('GCONF_SLOW_MO deve ser um número entre 0 e 5000 (milissegundos).');
}

const testDir = defineBddConfig({
    features: './Automacao/GCONF/Feature/**/*.feature',
    steps: './Automacao/GCONF/Steps/**/*.steps.js',
});

module.exports = defineConfig({
    testDir,
    // A execução acompanhada precisa de tempo maior para não falhar só pela lentidão.
    timeout: slowMo > 0 ? 180000 : 40000,
    reporter: [
        ['./reporters/evidencias-gconf.js'],
        ['list'],
        ['html', { open: 'never' }],
    ],
    use: {
        headless: true,
        launchOptions: { slowMo },
        locale: 'pt-BR',
        screenshot: 'only-on-failure',
        // Diagnósticos pesados são opt-in para reduzir armazenamento.
        trace: process.env.GCONF_CAPTURAR_TRACE === 'SIM' ? 'retain-on-failure' : 'off',
        video: process.env.GCONF_GRAVAR_VIDEO === 'SIM' ? 'retain-on-failure' : 'off',
    },
    projects: [
        {
            name: 'chromium',
            use: { ...devices['Desktop Chrome'] },
        },
    ],
});
