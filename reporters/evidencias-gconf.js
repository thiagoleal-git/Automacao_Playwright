const { mkdirSync, renameSync, writeFileSync } = require('node:fs');
const { basename, dirname, extname, isAbsolute, join, relative, sep } = require('node:path');
const { codigoDoCenario } = require('../Automacao/GCONF/Recursos/identificar-cenario');

const situacoes = {
    passed: 'Aprovado',
    failed: 'Falhou',
    timedOut: 'Tempo esgotado',
    skipped: 'Ignorado',
    interrupted: 'Interrompido',
    flaky: 'Instável (resultado variou entre tentativas)',
    expectedFailure: 'Falha esperada',
    unexpectedPass: 'Passou quando deveria falhar',
    notRun: 'Não executado',
};

const resultadosDaRodada = {
    passed: 'Aprovada',
    failed: 'Com falhas',
    timedout: 'Tempo esgotado',
    interrupted: 'Interrompida',
};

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

function situacaoFinal(teste, tentativas) {
    const ultima = tentativas.at(-1);
    if (!ultima) {
        return teste.expectedStatus === 'skipped' ? 'skipped' : 'notRun';
    }

    const desfecho = teste.outcome();
    if (desfecho === 'flaky') {
        return 'flaky';
    }
    if (ultima.status === 'failed' && desfecho === 'expected') {
        return 'expectedFailure';
    }
    if (ultima.status === 'passed' && desfecho === 'unexpected') {
        return 'unexpectedPass';
    }
    return ultima.status;
}

function caminhosDeEvidencia(resultado, pasta, codigo) {
    const caminhos = [];
    for (const anexo of resultado.attachments) {
        const evidencia = anexo.name === 'screenshot' || anexo.name === 'error-context'
            || anexo.name.startsWith(`err-${codigo}-`);
        if (!anexo.path || !evidencia) {
            continue;
        }

        const caminho = relative(pasta, anexo.path);
        const naPasta = caminho && !isAbsolute(caminho) && !caminho.startsWith(`..${sep}`);
        caminhos.push(naPasta ? caminho.split(sep).join('/') : basename(anexo.path));
    }
    return caminhos;
}

function duracaoFormatada(milissegundos) {
    return `${(milissegundos / 1000).toFixed(2).replace('.', ',')} s`;
}

class EvidenciasGconf {
    errosGlobais = 0;

    onBegin(config, suite) {
        const raiz = config.configFile ? dirname(config.configFile) : config.rootDir;
        this.pasta = join(raiz, 'test-results');
        this.testes = suite.allTests();
        this.houveResultado = false;
    }

    onError() {
        this.errosGlobais++;
    }

    onTestEnd(teste, resultado) {
        this.houveResultado = true;
        const codigo = codigoDoCenario(teste.title);
        if (!codigo || resultado.status === 'skipped' || resultado.status === teste.expectedStatus) {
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
            const nome = `err-${codigo}-${etapa}${sufixo}${extensao}`;
            const destino = join(dirname(anexo.path), nome);

            try {
                renameSync(anexo.path, destino);
                anexo.path = destino;
                if (print) {
                    anexo.name = nome;
                }
                // O nome interno error-context mantém a visualização nativa do Playwright.
            } catch (erro) {
                console.warn(`[${codigo}] Falha ao nomear a evidência (${erro.code ?? erro.name}).`);
            }
        }
    }

    onEnd(rodada) {
        // A listagem descobre os testes, mas não produz resultados de execução.
        if (process.argv.includes('--list') || !this.testes || (!this.houveResultado && !this.errosGlobais)) {
            return;
        }

        const contagens = new Map();
        const casos = [];
        const falhas = [];
        let executados = 0;

        for (const teste of this.testes) {
            const codigo = codigoDoCenario(teste.title);
            const nome = codigo ? teste.title.slice(codigo.length).replace(/^\s*-\s*/, '') : teste.title;
            const caso = codigo ?? 'Sem código CT';
            const tentativas = teste.results.filter(resultado => resultado.status !== 'skipped'
                && resultado.workerIndex >= 0);
            const situacao = situacaoFinal(teste, tentativas);
            const tempo = tentativas.reduce((total, resultado) => total + resultado.duration, 0);
            contagens.set(situacao, (contagens.get(situacao) ?? 0) + 1);
            executados += Number(tentativas.length > 0);
            casos.push(`| ${caso} | ${nome.replaceAll('|', '\\|')} | ${situacoes[situacao]} | ${tentativas.length} | ${duracaoFormatada(tempo)} |`);

            for (const resultado of tentativas) {
                if (resultado.status === teste.expectedStatus) {
                    continue;
                }

                const etapa = nomeDaEtapa(etapaComFalha(resultado.steps) ?? 'execução');
                const evidencias = caminhosDeEvidencia(resultado, this.pasta, codigo);
                const arquivos = evidencias.length
                    ? evidencias.map(caminho => `\`${caminho}\``).join(', ')
                    : 'sem arquivo local';
                falhas.push(`- **${caso}**, tentativa ${resultado.retry + 1}, etapa \`${etapa}\`: ${arquivos}.`);
            }
        }

        const resumo = [
            '# Resumo da regressão do GCONF',
            '',
            `- Resultado da rodada: ${resultadosDaRodada[rodada.status]}`,
            `- Duração total: ${duracaoFormatada(rodada.duration)}`,
            `- Casos selecionados: ${this.testes.length}`,
            `- Casos com tentativa executada: ${executados}`,
            ...Array.from(contagens, ([situacao, total]) => `- ${situacoes[situacao]}: ${total}`),
            '',
            '| Caso | Cenário | Resultado final | Tentativas executadas | Duração das tentativas |',
            '| --- | --- | --- | ---: | ---: |',
            ...casos,
        ];

        if (this.errosGlobais) {
            resumo.push(
                '',
                `- Erros fora dos casos: ${this.errosGlobais}. Consulte o terminal ou o relatório HTML para os detalhes.`,
            );
        }

        if (falhas.length) {
            resumo.push(
                '',
                '## Tentativas com resultado inesperado',
                '',
                ...falhas,
                '',
                'Os caminhos são relativos à pasta deste resumo. Para arquivos em outra pasta, só o nome é exibido. Consulte o HTML ou o contexto do erro para ver a ação e o resultado esperado e observado quando disponíveis.',
            );
        }

        try {
            mkdirSync(this.pasta, { recursive: true });
            const destino = join(this.pasta, 'resumo-gconf.md');
            writeFileSync(destino, `${resumo.join('\n')}\n`, 'utf8');
            console.log(`Resumo do GCONF salvo em ${relative(process.cwd(), destino)}.`);
        } catch (erro) {
            console.warn(`Não foi possível salvar o resumo do GCONF (${erro.code ?? erro.name}).`);
        }
    }
}

module.exports = EvidenciasGconf;
