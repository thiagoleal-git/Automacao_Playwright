// [DESCOBERTA] Executa somente consultas do Monitor de Contratos - Nova licença que não clicam em Salvar.
// [VALIDAÇÃO] Acompanha os dois CTs com progresso no console sem navegador visível.
// [EVIDÊNCIAS ESPERADAS] Grava log completo e diferencia passou/falhou/ignorado.
'use strict';

const { spawn } = require('node:child_process');
const fs = require('node:fs');
const path = require('node:path');

const raiz = path.resolve(__dirname, '..');
const total = 2;
const destino = path.join(raiz, 'gconf-consultas.log');
const estados = new Map();
const inicio = Date.now();
let parcial = '';
let falhaAoIniciar = null;

const semCor = texto => String(texto).replace(/\x1b\[[0-9;]*m/g, '');
const comando = 'npm run test:gconf:regressao -- --grep "MONITOR-CT12|MONITOR-CT14"';

function registrarTrecho(texto) {
    parcial += semCor(texto);
    const linhas = parcial.split(/\r?\n/);
    parcial = linhas.pop() || '';
    for (const linha of linhas) {
        const resultado = linha.match(/^\s*(ok|x|-)\s+(\d+)\s+\[chromium\]/);
        if (resultado) estados.set(Number(resultado[2]), resultado[1]);
    }
}

function progresso() {
    const concluidos = estados.size;
    const aprovados = [...estados.values()].filter(estado => estado === 'ok').length;
    const falhas = [...estados.values()].filter(estado => estado === 'x').length;
    const ignorados = [...estados.values()].filter(estado => estado === '-').length;
    const largura = 20;
    const preenchido = Math.max(0, Math.min(largura, Math.floor(concluidos * largura / total)));
    const barra = '[' + '#'.repeat(preenchido) + '.'.repeat(largura - preenchido) + ']';
    return barra + ' ' + concluidos + '/' + total
        + ' | OK: ' + aprovados + ' | Falhas: ' + falhas + ' | Ignorados: ' + ignorados;
}

const saida = fs.createWriteStream(destino, { flags: 'w' });
const ambiente = { ...process.env, GCONF_SLOW_MO: '0', FORCE_COLOR: '0' };

console.log('Regressão GCONF — consultas do Monitor de Contratos - Nova licença (sem salvar dados)');
console.log('CTs: MONITOR-CT12 e MONITOR-CT14. Log: ' + destino);
console.log('Credenciais são lidas somente de variáveis ou configurações locais.');

const filho = spawn(comando, {
    cwd: raiz,
    env: ambiente,
    shell: true,
    windowsHide: true,
    stdio: ['ignore', 'pipe', 'pipe'],
});

function capturar(dados) {
    const texto = dados.toString('utf8');
    saida.write(texto);
    registrarTrecho(texto);
}

filho.stdout.on('data', capturar);
filho.stderr.on('data', capturar);
filho.on('error', erro => {
    falhaAoIniciar = erro;
    saida.write('\nErro ao iniciar: ' + erro.message + '\n');
});

const indicador = setInterval(() => {
    process.stdout.write('\r' + progresso().padEnd(90));
}, 1000);

filho.on('close', codigo => {
    clearInterval(indicador);
    if (parcial) registrarTrecho('\n');
    saida.end(() => {
        const tempo = ((Date.now() - inicio) / 1000).toFixed(1);
        const ok = codigo === 0 && !falhaAoIniciar;
        console.log('\r' + progresso().padEnd(90));
        console.log('========== REGRESSÃO ' + (ok ? 'FINALIZADA' : 'CONCLUÍDA COM FALHAS') + ' ==========');
        console.log('Duração: ' + tempo + 's | Código de saída: ' + (codigo ?? 'indisponível'));
        console.log('Log: ' + destino);
        const texto = fs.readFileSync(destino, 'utf8');
        const resumo = texto.split(/\r?\n/).filter(linha =>
            /^\s*\d+\s+(?:passed|failed|skipped)\b/i.test(semCor(linha)));
        if (resumo.length) {
            console.log('Resultado do Playwright:');
            for (const linha of resumo.slice(-4)) console.log('  ' + linha.trim());
        } else {
            console.log('Resumo final não identificado. Consulte o log para verificar a causa.');
        }
        process.exitCode = ok ? 0 : (codigo || 1);
    });
});
