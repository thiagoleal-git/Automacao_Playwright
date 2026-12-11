const { renameSync } = require('node:fs');
const { dirname, extname, join } = require('node:path');

function etapaComFalha(etapas) {
    for (const etapa of etapas) {
        const detalhada = etapaComFalha(etapa.steps);
        if (detalhada) {
            return detalhada;
        }
        if (etapa.error && ['test.step', 'hook', 'fixture'].includes(etapa.category)) {
            return etapa.title;
        }
    }
}

function nomeDaEtapa(titulo) {
    // Argumentos entre aspas podem conter dados gerados durante a execução.
    const nome = titulo.replace(/"[^"]*"|'[^']*'/g, '')
        .normalize('NFD')
        .replace(/[\u0300-\u036f]/g, '')
        .toLowerCase()
        .replace(/[^a-z0-9]+/g, '-')
        .replace(/^-+|-+$/g, '')
        .slice(0, 52)
        .replace(/-+$/, '');
    return nome || 'execucao';
}

class EvidenciasGconf {
    onTestEnd(teste, resultado) {
        const ct = teste.title.match(/\bCT\d+\b/i)?.[0]?.toUpperCase();
        if (!ct || resultado.status === 'skipped' || resultado.status === teste.expectedStatus) {
            return;
        }

        const etapa = nomeDaEtapa(etapaComFalha(resultado.steps) ?? 'execução');
        const contagemPorExtensao = new Map();
        for (const anexo of resultado.attachments) {
            if (!anexo.path) {
                continue;
            }
            const extensao = extname(anexo.path);
            const print = anexo.name === 'screenshot' && extensao === '.png';
            const contexto = anexo.name === 'error-context' && extensao === '.md';
            if (!print && !contexto) {
                continue;
            }

            const numero = (contagemPorExtensao.get(extensao) ?? 0) + 1;
            contagemPorExtensao.set(extensao, numero);
            const sufixo = numero === 1 ? '' : `-${numero}`;
            const nome = `err-${ct}-${etapa}${sufixo}${extensao}`;
            const destino = join(dirname(anexo.path), nome);

            try {
                renameSync(anexo.path, destino);
                anexo.path = destino;
                if (print) {
                    anexo.name = nome;
                }
                // O nome interno error-context mantém a visualização nativa do Playwright.
            } catch (erro) {
                console.warn(`[${ct}] Falha ao nomear a evidência (${erro.code ?? erro.name}).`);
            }
        }
    }
}

module.exports = EvidenciasGconf;
