const { mkdirSync, renameSync, writeFileSync, readFileSync, unlinkSync } = require('node:fs');
const { randomBytes } = require('node:crypto');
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

// Identifica a funcionalidade pelo caminho da feature, não só pelo prefixo do CT.
function fluxoDoCenario(teste) {
    const arquivo = (teste.location?.file || '').replaceAll('\\', '/');
    const partes = (arquivo.split('/Feature/')[1] || '').split('/');
    if (partes[0] === 'Cadastro') return partes[1] || 'Cadastro';
    if (partes[0] === 'MonitorContratos' && partes[1] === 'NovaLicenca') return 'MonitorContratos-NovaLicenca';
    return partes[0] || 'GCONF';
}
function rotuloSeguro(texto, limite = 45) {
    return String(texto).normalize('NFD').replace(/[\u0300-\u036f]/g, '')
        .replace(/[^a-zA-Z0-9-]+/g, '-').replace(/-+/g, '-')
        .replace(/^-|-$/g, '').slice(0, limite) || 'nao-identificado';
}
function nomeUnicoDoErro(teste, resultado, etapa) {
    const fluxo = rotuloSeguro(fluxoDoCenario(teste), 24);
    const codigo = rotuloSeguro(codigoDoCenario(teste.title) || 'SEM-CT', 25);
    const tentativa = String(resultado.retry + 1).padStart(2, '0');
    const instante = new Date().toISOString().replace(/\D/g, '').slice(0, 17);
    const aleatorio = randomBytes(3).toString('hex');
    return 'GCONF-' + fluxo + '-' + codigo + '-T' + tentativa + '-'
        + instante + '-' + aleatorio + '-' + rotuloSeguro(etapa, 24);
}
function ocultarSegredos(texto) {
    let seguro = String(texto || '');
    for (const [chave, valor] of Object.entries(process.env)) {
        if (/SENHA|TOKEN|PASSWORD|SECRET|CREDENTIAL/i.test(chave) && valor?.length >= 4) {
            seguro = seguro.replaceAll(valor, '[SEGREDO-OCULTO]');
        }
    }
    return seguro;
}
function descricaoDoErro(teste, resultado, etapa) {
    const erro = resultado.error?.message
        || resultado.errors?.map(item => item.message).filter(Boolean).join('\n')
        || 'O executor não disponibilizou uma mensagem de erro.';
    return [
        '# Diagnóstico de falha GCONF',
        '',
        '- Fluxo: ' + fluxoDoCenario(teste),
        '- CT: ' + (codigoDoCenario(teste.title) || teste.title),
        '- Cenário: ' + teste.title,
        '- Etapa: ' + etapa,
        '- Semente da ordem dos campos: ' + (teste.annotations?.find(a => a.type === 'GCONF_SEMENTE_ORDEM')?.description || 'não aplicável'),
        '- Tentativa: ' + (resultado.retry + 1),
        '- Status: ' + resultado.status,
        '- Duração: ' + (resultado.duration / 1000).toFixed(2) + ' s',
        '- Gerado em: ' + new Date().toISOString(),
        '',
        '## Erro apresentado pelo Playwright',
        '',
        '~~~text',
        ocultarSegredos(erro),
        '~~~',
        '',
    ].join('\n');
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
            || anexo.name.startsWith('GCONF-') || anexo.name.startsWith(`err-${codigo}-`);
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

// Motivos vêm de anotações reais do Playwright, nunca de suposições sobre o teste.
function motivoDoSkip(teste) {
    const anotacoes = Array.isArray(teste.annotations) ? teste.annotations : [];
    const motivos = anotacoes.filter(anotacao => anotacao.type === 'skip'
        && typeof anotacao.description === 'string' && anotacao.description.trim());
    const descricao = motivos.at(-1)?.description || 'Motivo não disponibilizado pelo executor';
    return ocultarSegredos(descricao).replace(/\s+/g, ' ').replaceAll('|', '\\|');
}

function categoriaDoSkip(motivo) {
    if (/GCONF_PERMITIR_GRAVACAO_LICENCA|cria[cç][aã]o\/edi[cç][aã]o de licen[cç]as/i.test(motivo)) {
        return 'Autorização para Nova licença';
    }
    if (/GCONF_PERMITIR_GRAVACAO_NOVOS|Cadastros novos exigem/i.test(motivo)) {
        return 'Autorização de cadastros';
    }
    if (/GCONF_EXECUTAR_EXPLORATORIOS|Regra negativa ainda n[aã]o comprovada/i.test(motivo)) {
        return 'Exploratório não autorizado';
    }
    if (/configure|informe|refer[eê]ncia|fixture|dados de homologa[cç][aã]o/i.test(motivo)) {
        return 'Dados de homologação';
    }
    if (/indispon[ií]vel|n[aã]o foi identificado|sem registros|sem linha/i.test(motivo)) {
        return 'Interface ou registros';
    }
    return 'Motivo não classificado';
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
        // Ignora skips e testes que tiveram o resultado esperado.
        if (!codigo || resultado.status === 'skipped' || resultado.status === teste.expectedStatus) return;
        const etapa = nomeDaEtapa(etapaComFalha(resultado.steps) || 'execucao');
        const nomeBase = nomeUnicoDoErro(teste, resultado, etapa);
        const capturas = resultado.attachments.filter(anexo =>
            anexo.path && anexo.name === 'screenshot' && extname(anexo.path) === '.png');
        const contextoNativo = resultado.attachments.find(anexo =>
            anexo.path && anexo.name === 'error-context' && extname(anexo.path) === '.md');
        const pastaDoCaso = dirname(contextoNativo?.path || capturas[0]?.path
            || join(this.pasta, 'diagnosticos', 'arquivo.md'));
        mkdirSync(pastaDoCaso, { recursive: true });

        // Nomes únicos incluem fluxo, CT, tentativa, instante e etapa.
        for (let indice = 0; indice < capturas.length; indice++) {
            const anexo = capturas[indice];
            const sufixo = indice === 0 ? '' : '-' + (indice + 1);
            const nome = nomeBase + sufixo + '.png';
            const destino = join(pastaDoCaso, nome);
            try {
                renameSync(anexo.path, destino);
                anexo.path = destino;
                anexo.name = nome;
            } catch (erro) {
                console.warn('[' + codigo + '] Screenshot não renomeado: ' + (erro.code || erro.name));
            }
        }

        // Sempre produz um Markdown, mesmo se o navegador fechar e não houver error-context.
        const arquivo = nomeBase + '.md';
        const destino = join(pastaDoCaso, arquivo);
        let contexto = '';
        if (contextoNativo) {
            try {
                contexto = readFileSync(contextoNativo.path, 'utf8');
            } catch (erro) {
                contexto = 'Contexto nativo indisponível: ' + (erro.code || erro.message);
            }
        }
        const capturasNomeadas = capturas.map(anexo => anexo.name).join(', ') || 'Screenshot indisponível';
        const logs = [...(resultado.stdout || []), ...(resultado.stderr || [])]
            .map(linha => typeof linha === 'string' ? linha : linha.toString('utf8')).join('')
            .slice(-5000);
        const conteudo = descricaoDoErro(teste, resultado, etapa)
            + '## Evidências da tentativa\n\n' + capturasNomeadas + '\n\n'
            + (contexto ? '## Contexto nativo da página\n\n' + ocultarSegredos(contexto) + '\n' : '')
            + (logs ? '\n## Últimas mensagens de execução\n\n~~~text\n'
                + ocultarSegredos(logs) + '\n~~~\n' : '');
        try {
            writeFileSync(destino, conteudo, 'utf8');
            if (contextoNativo) {
                try {
                    if (contextoNativo.path !== destino) unlinkSync(contextoNativo.path);
                } catch (erro) {
                    console.warn('[' + codigo + '] Contexto antigo não removido: ' + (erro.code || erro.name));
                }
                contextoNativo.path = destino;
                contextoNativo.name = arquivo;
            } else {
                resultado.attachments.push({ name: arquivo, contentType: 'text/markdown', path: destino });
            }
            console.log('[' + codigo + '] Diagnóstico salvo: ' + relative(this.pasta, destino));
        } catch (erro) {
            console.warn('[' + codigo + '] Falha ao salvar diagnóstico: ' + (erro.code || erro.name));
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
        const ignorados = [];
        const causasIgnorados = new Map();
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
            if (situacao === 'skipped') {
                const motivo = motivoDoSkip(teste);
                const categoria = categoriaDoSkip(motivo);
                ignorados.push({ caso, nome, categoria, motivo });
                causasIgnorados.set(categoria, (causasIgnorados.get(categoria) || 0) + 1);
            }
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

        if (ignorados.length) {
            resumo.push(
                '',
                '## CTs ignorados — motivo da execução',
                '',
                'Um CT ignorado não valida comportamento funcional. Os motivos abaixo são os informados por anotações do executor Playwright, não inferências a partir do nome do cenário.',
                '',
                '| CT | Cenário | Categoria | Motivo registrado |',
                '| --- | --- | --- | --- |',
                ...ignorados.map(item => '| ' + item.caso + ' | ' + item.nome.replaceAll('|', '\\|')
                    + ' | ' + item.categoria + ' | ' + item.motivo + ' |'),
                '',
                '### Distribuição dos ignorados por causa',
                '',
                ...[...causasIgnorados].sort((a,b) => b[1] - a[1])
                    .map(([categoria, quantidade]) => '- ' + categoria + ': ' + quantidade),
            );
        }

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
            if (ignorados.length) {
                console.log('[GCONF] CTs ignorados: ' + ignorados.length
                    + '. Motivos no resumo-gconf.md, seção "CTs ignorados".');
                for (const [categoria, total] of [...causasIgnorados].sort((a,b) => b[1] - a[1])) {
                    console.log('  - ' + categoria + ': ' + total);
                }
            }
        } catch (erro) {
            console.warn(`Não foi possível salvar o resumo do GCONF (${erro.code ?? erro.name}).`);
        }
    }
}

module.exports = EvidenciasGconf;
