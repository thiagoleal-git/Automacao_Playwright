const { spawnSync } = require('node:child_process');
const fs = require('node:fs');
const os = require('node:os');
const path = require('node:path');
const { chromium, expect } = require('@playwright/test');
const { carregarMassaDoCiclo } = require('./Recursos/CicloDeContrato/massa');
const { escolher } = require('./Recursos/CicloDeContrato/licenca');
const { abrirMonitorDeContratos, buscar, tabelaDoMonitor } = require('./Recursos/monitor-de-contratos');

async function consultarMassa(massa) {
    const browser = await chromium.launch({ headless: true });
    try {
        const page = await browser.newPage({ locale: 'pt-BR' });
        await abrirMonitorDeContratos(page);
        expect(new URL(page.url()).origin).toBe(new URL(massa.origemHomologacao).origin);
        await escolher(page, page.locator('#cd_empresa'), massa.empresa, 'empresa');
        await page.locator('#cd_cliente').fill(massa.clientePrincipal);
        const opcao = page.getByRole('option').filter({ hasText: massa.clientePrincipal });
        await expect(opcao).toHaveCount(1);
        expect((await opcao.innerText()).replace(/\D/g, '')).toContain(massa.cnpj.replace(/\D/g, ''));
        await opcao.click();
        await expect(page.locator('#cd_cliente')).not.toHaveValue('');
        const lerRegistros = () => tabelaDoMonitor(page).getByRole('row').evaluateAll(linhas => linhas.map(linha => {
            const ler = campo => linha.querySelector('[role="gridcell"][data-field="' + campo + '"]')?.innerText.trim();
            return { id: ler('id_licenca'), numero: ler('nr_contrato'), tipo: ler('ds_tipo_licenca') };
        }));
        // Uma consulta vazia transitória pode anteceder a renderização dos dados.
        // A segunda tentativa é exclusivamente de leitura, antes de iniciar a suíte.
        for (let tentativa = 0; tentativa < 2; tentativa++) {
            await buscar(page);
            let par;
            const encontrou = await expect.poll(async () => {
                par = (await lerRegistros())
                    .filter(r => r.tipo === massa.licenca.tipo && /^\d+$/.test(r.id) && /^\d+$/.test(r.numero))
                    .sort((a, b) => Number(b.id) - Number(a.id))[0];
                return Boolean(par);
            }).toBe(true).then(() => true, () => false);
            if (encontrou) return par;
        }
        throw new Error('Nenhuma licença consultável para o cliente de homologação.');
    } finally {
        await browser.close();
    }
}

async function executar() {
    if (process.argv.length !== 3 || process.argv[2] !== '--gravar') {
        throw new Error('Uso: npm run test:gconf:completa -- --gravar');
    }
    const massa = carregarMassaDoCiclo();
    const { numero, id } = await consultarMassa(massa);
    const pasta = fs.mkdtempSync(path.join(os.tmpdir(), 'gconf-'));
    const arquivo = path.join(pasta, 'documento.json');
    try {
        const resultado = spawnSync(process.execPath, [process.env.npm_execpath, 'run', 'test:gconf:regressao'], {
            stdio: 'inherit',
            env: {
                ...process.env,
                GCONF_CONTRATOS_E2E: '1',
                GCONF_DOCUMENTO_RODADA: arquivo,
                GCONF_MONITOR_EMPRESA_TESTE: massa.empresa,
                GCONF_MONITOR_CONTRATO_TESTE: numero,
                GCONF_MONITOR_LICENCA_TESTE: id,
                GCONF_DASHBOARD_BUSCA_LICENCA: massa.clientePrincipal,
                GCONF_DASHBOARD_NOME_LICENCA: massa.clientePrincipal,
                GCONF_DASHBOARD_ID_LICENCA: id,
            },
        });
        if (resultado.error) throw resultado.error;
        process.exitCode = resultado.status ?? 1;
    } finally {
        fs.rmSync(arquivo, { force: true });
        fs.rmdirSync(pasta);
    }
}

executar().catch(erro => {
    console.error('Falha na preparação da regressão:', erro.message.split('\n')[0]);
    process.exitCode = 1;
});
