// [DESCOberta] Seleciona os CTs do Monitor de Contratos / Nova licença pelos códigos e pelas tags BDD.
// [VALIDAÇÃO] Executa novos CTs de preenchimento ANTES dos 15 casos existentes, em quatro rodadas.
// [EVIDÊNCIAS ESPERADAS] Preserva resumo, HTML, traces e prints de cada fase separadamente.
'use strict';

const { spawnSync } = require('node:child_process');
const { existsSync, mkdirSync, copyFileSync, cpSync } = require('node:fs');
const path = require('node:path');

const raiz = path.resolve(__dirname, '..');
const pastaResultados = path.join(raiz, 'test-results');

function montarPlanos() {
    return [
        {
            titulo: '1/4 - AUDITORIA DE REGRAS CONDICIONAIS (4 CTs)',
            comando: 'npm run test:gconf:regressao -- --grep "@auditoria-condicional" --headed --output=test-results/monitor-auditoria-condicional',
            resumo: 'resumo-monitor-auditoria-condicional.md',
            html: 'html-monitor-auditoria-condicional',
        },
        {
            titulo: '2/4 - PREENCHIMENTO INTEGRAL DA NOVA LICENÇA (2 CTs)',
            comando: 'npm run test:gconf:regressao -- --grep "MONITOR-CT24|MONITOR-CT25" --headed --output=test-results/monitor-preenchimento-total',
            resumo: 'resumo-monitor-preenchimento-total.md',
            html: 'html-monitor-preenchimento-total',
        },
        {
            titulo: '3/4 - DEMAIS CENÁRIOS PRIORITÁRIOS (9 CTs)',
            comando: 'npm run test:gconf:regressao -- --grep "@preenchimento-prioritario" --grep-invert "MONITOR-CT24|MONITOR-CT25|@auditoria-condicional" --headed --output=test-results/monitor-preenchimento-complementar',
            resumo: 'resumo-monitor-preenchimento-complementar.md',
            html: 'html-monitor-preenchimento-complementar',
        },
        {
            titulo: '4/4 - CENÁRIOS ORIGINAIS DO MONITOR (15 CTs)',
            comando: 'npm run test:gconf:regressao -- --grep "MONITOR-CT" --grep-invert "@preenchimento-prioritario" --headed --output=test-results/monitor-demais',
            resumo: 'resumo-monitor-demais.md',
            html: 'html-monitor-demais',
        },
    ];
}

function preservarEvidencias(plano) {
    mkdirSync(pastaResultados, { recursive: true });
    const origemResumo = path.join(pastaResultados, 'resumo-gconf.md');
    if (existsSync(origemResumo)) {
        const destino = path.join(pastaResultados, plano.resumo);
        copyFileSync(origemResumo, destino);
        console.log('Resumo preservado em: ' + path.relative(raiz, destino));
    } else {
        console.warn('O resumo da fase não foi gerado; consulte o console acima.');
    }
    const origemHtml = path.join(raiz, 'playwright-report');
    if (existsSync(origemHtml)) {
        const destino = path.join(pastaResultados, plano.html);
        cpSync(origemHtml, destino, { recursive: true, force: true });
        console.log('Relatório visual preservado em: ' + path.relative(raiz, destino));
    }
}

function executar() {
    const ambiente = {
        ...process.env,
        GCONF_SLOW_MO: process.env.GCONF_SLOW_MO || '3000',
        GCONF_CAPTURAR_TRACE: process.env.GCONF_CAPTURAR_TRACE || 'SIM',
        GCONF_GRAVAR_VIDEO: process.env.GCONF_GRAVAR_VIDEO || 'NAO',
    };
    const planos = montarPlanos();
    const status = [];
    console.log('Monitor de Contratos - Execução visual prioritária');
    console.log('Velocidade entre ações Playwright: ' + ambiente.GCONF_SLOW_MO + ' ms');
    console.log('Total previsto: 30 CTs selecionados (4 auditorias + 2 integrais + 9 complementares + 15 anteriores).');
    console.log('Os CTs 24-30 não executam salvamentos; os demais preservam suas autorizações.');

    for (const plano of planos) {
        console.log('\n========== ' + plano.titulo + ' ==========');
        const resultado = spawnSync(plano.comando, {
            shell: true,
            stdio: 'inherit',
            cwd: raiz,
            env: ambiente,
            windowsHide: false,
        });
        const codigo = resultado.status === null ? 1 : resultado.status;
        if (resultado.error) console.error('Erro de inicialização: ' + resultado.error.message);
        preservarEvidencias(plano);
        status.push({ fase: plano.titulo, codigo });
        // As falhas de validação são evidências e NÃO impedem a próxima fase.
    }
    console.log('\n========== EXECUÇÃO VISUAL ENCERRADA ==========');
    for (const fase of status) {
        console.log(fase.fase + ': ' + (fase.codigo === 0 ? 'Concluída sem falhas fatais'
            : 'Com falhas: consultar o resumo e o HTML'));
    }
    console.log('Evidências disponíveis em test-results\\resumo-monitor-*.md.');
    process.exitCode = status.some(fase => fase.codigo !== 0) ? 1 : 0;
}

if (require.main === module) executar();
module.exports = { montarPlanos };
