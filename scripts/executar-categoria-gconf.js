// [DESCOBERTA] Dois grupos exclusivos de cenários GCONF: @positivo e @negativo.
// [VALIDAÇÃO] Executa Playwright com filtro de grupo sem perder motivos de skips ou falhas.
// [EVIDÊNCIAS ESPERADAS] Relatórios MD, HTML e capturas separados por categoria.
'use strict';
const { spawnSync } = require('node:child_process');
const { existsSync, mkdirSync, copyFileSync, cpSync, rmSync, readFileSync } = require('node:fs');
const path = require('node:path');

const raiz = path.resolve(__dirname, '..');
const casos = Object.freeze({
    positivos: { tag: '@positivo', pasta: 'Positivos', titulo: 'POSITIVOS: CAMINHO FELIZ' },
    negativos: { tag: '@negativo', pasta: 'Negativos', titulo: 'NEGATIVOS: ERROS E EXPLORATORIOS' },
    'positivos-cadastro': { tag: '@cadastro-positivo', pasta: 'Positivos/Cadastros',
        titulo: 'POSITIVOS: CADASTROS' },
    'positivos-consulta': { tag: '@consulta-positiva', pasta: 'Positivos/Consultas',
        titulo: 'POSITIVOS: CONSULTAS' },
});

function obterPlano(chave) {
    if (!Object.hasOwn(casos, chave)) {
        throw new Error('Categoria inválida: ' + chave
            + '. Use positivos, negativos, positivos-cadastro ou positivos-consulta.');
    }
    const plano = casos[chave];
    const pasta = path.join(raiz, 'test-results', ...plano.pasta.split('/'));
    return { ...plano, pasta, arquivoResumo: path.join(pasta, 'resumo.md'),
        pastaHtml: path.join(pasta, 'html'),
        destinoExecucao: path.join(pasta, 'tentativas') };
}

function executar(chave) {
    const plano = obterPlano(chave);
    mkdirSync(plano.pasta, { recursive: true });
    const resumoGlobal = path.join(raiz, 'test-results', 'resumo-gconf.md');
    // Não reaproveitar erroneamente um resumo de uma execução anterior.
    rmSync(resumoGlobal, { force: true });
    console.log('\n========== ' + plano.titulo + ' ==========');
    console.log('[SUITE] Tag Gherkin: ' + plano.tag);
    console.log('[SUITE] Evidências: ' + path.relative(raiz, plano.pasta));
    const comando = 'npm run test:gconf:regressao -- --grep "' + plano.tag
        + '" --output="' + path.relative(raiz, plano.destinoExecucao).replaceAll('\\', '/') + '"';
    const resultado = spawnSync(comando, {
        shell: true, stdio: 'inherit', cwd: raiz, env: process.env, windowsHide: false,
    });
    if (resultado.error) console.error('[SUITE] Falha ao iniciar: ' + resultado.error.message);
    const temResumo = existsSync(resumoGlobal);
    if (temResumo) {
        copyFileSync(resumoGlobal, plano.arquivoResumo);
        const conteudo = readFileSync(resumoGlobal, 'utf8');
        const selecionados = Number(conteudo.match(/Casos selecionados:\s*(\d+)/)?.[1] ?? 0);
        if (!selecionados) console.error('[SUITE] ATENÇÃO: nenhum cenário selecionado.');
        const resultados = conteudo.match(/^- (?:Passou|Falhou|Ignorado|Com falhas|Inesperado|Flaky):\s*\d+$/gm) || [];
        for (const linha of resultados) console.log('[SUITE] ' + linha.slice(2));
        if (/^- Ignorado:\s*[1-9]\d*$/m.test(conteudo)) {
            console.log('[SUITE] Atenção: CTs ignorados NÃO estão validados. Motivos no resumo.');
        }
    } else {
        console.error('[SUITE] Resumo não gerado; não considerar como execução validada.');
    }
    const html = path.join(raiz, 'playwright-report');
    if (existsSync(html)) cpSync(html, plano.pastaHtml, { recursive: true, force: true });
    const codigo = resultado.status === 0 && temResumo
        && Number(readFileSync(resumoGlobal, 'utf8')
            .match(/Casos selecionados:\s*(\d+)/)?.[1] ?? 0) > 0 ? 0 : 1;
    console.log('[SUITE] ' + (codigo ? 'EXECUÇÃO COM FALHAS OU SEM RESULTADOS' : 'EXECUÇÃO SEM FALHAS FATAIS')
        + ' — relatório: ' + path.relative(raiz, plano.arquivoResumo));
    process.exitCode = codigo;
}

if (require.main === module) executar(process.argv[2]);
module.exports = { obterPlano };
