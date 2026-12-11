const { defineConfig, devices } = require('@playwright/test');
const { defineBddConfig } = require('playwright-bdd');

const testDir = defineBddConfig({
    features: './Automacao/GCONF/Feature/**/*.feature',
    steps: './Automacao/GCONF/Steps/**/*.steps.js',
});

module.exports = defineConfig({
    testDir,
    timeout: 40000,
    reporter: [
        ['./reporters/evidencias-gconf.js'],
        ['list'],
        ['html', { open: 'never' }],
    ],
    use: {
        headless: true,
        locale: 'pt-BR',
        screenshot: 'only-on-failure',
    },
    projects: [
        {
            name: 'chromium',
            use: { ...devices['Desktop Chrome'] },
        },
    ],
});
