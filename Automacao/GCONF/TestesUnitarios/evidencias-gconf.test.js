// Testes unitários do protocolo de evidências; não acessam homologação.
const { test } = require('node:test');
const assert = require('node:assert/strict');
const { mkdtempSync, mkdirSync, writeFileSync, readFileSync, existsSync, rmSync } = require('node:fs');
const { tmpdir } = require('node:os');
const { join, basename } = require('node:path');
const EvidenciasGconf = require('../../../reporters/evidencias-gconf');

const raiz = mkdtempSync(join(tmpdir(), 'gconf-evidencias-'));

test.after(() => rmSync(raiz, { recursive: true, force: true }));

function cenario(codigo, pasta) {
    return {
        title: codigo + ' - Exemplo de falha controlada',
        location: {
            file: join(raiz, '.features-gen', 'Automacao', 'GCONF', 'Feature', pasta, 'cenario.feature.spec.js'),
        },
        expectedStatus: 'passed',
    };
}

function falha(attachments = [], retry = 0) {
    return {
        status: 'failed', retry, duration: 1500, attachments,
        steps: [{ category: 'test.step', title: 'Abrir menu alvo', error: new Error('Falha'), steps: [] }],
        error: { message: 'Falha de teste simulada' },
    };
}

test('gera nomes do fluxo e do CT, preservando screenshot e contexto', () => {
    const pasta = join(raiz, 'um-teste');
    mkdirSync(pasta, { recursive: true });
    const screenshot = join(pasta, 'screenshot.png');
    const contexto = join(pasta, 'error-context.md');
    writeFileSync(screenshot, 'png-de-teste');
    writeFileSync(contexto, 'Contexto de tela simulado');
    const resultado = falha([
        { name: 'screenshot', path: screenshot, contentType: 'image/png' },
        { name: 'error-context', path: contexto, contentType: 'text/markdown' },
    ]);
    const reporter = new EvidenciasGconf();
    reporter.pasta = raiz;
    reporter.onTestEnd(cenario('MONITOR-CT09', 'MonitorContratos'), resultado);

    const anexos = resultado.attachments;
    assert.equal(anexos.length, 2);
    const md = anexos.find(item => item.path.endsWith('.md'));
    const png = anexos.find(item => item.path.endsWith('.png'));
    assert.match(basename(md.path), /^GCONF-MonitorContratos-MONITOR-CT09-T01-/);
    assert.equal(basename(md.path).replace(/\.md$/, ''), basename(png.path).replace(/\.png$/, ''));
    assert.ok(existsSync(md.path));
    assert.ok(existsSync(png.path));
    assert.ok(!existsSync(contexto), 'O contexto genérico deve ser substituído pelo nome exclusivo');
    assert.match(readFileSync(md.path, 'utf8'), /Contexto de tela simulado/);
});

test('produz Markdown mesmo quando o navegador fecha sem screenshot', () => {
    const resultado = falha();
    resultado.error.message = 'Target page, context or browser has been closed';
    const reporter = new EvidenciasGconf();
    reporter.pasta = raiz;
    reporter.onTestEnd(cenario('MONITOR-CT12', 'MonitorContratos/NovaLicenca'), resultado);
    assert.equal(resultado.attachments.length, 1);
    const md = resultado.attachments[0];
    assert.match(basename(md.path), /^GCONF-MonitorContratos-NovaLicenca-MONITOR-CT12-T01-/);
    assert.ok(existsSync(md.path));
    const conteudo = readFileSync(md.path, 'utf8');
    assert.match(conteudo, /Target page, context or browser has been closed/);
    assert.match(conteudo, /Screenshot indisponível/);
});

test('não cria diagnóstico quando o CT é ignorado', () => {
    const resultado = falha();
    resultado.status = 'skipped';
    const reporter = new EvidenciasGconf();
    reporter.pasta = raiz;
    reporter.onTestEnd(cenario('LOGIN-CT03', 'Login'), resultado);
    assert.equal(resultado.attachments.length, 0);
});


test('diagnóstico preserva semente e últimas mensagens sem revelar senha do ambiente', () => {
    const anterior = process.env.GCONF_SENHA;
    process.env.GCONF_SENHA = 'SEGREDO_UNIT_1234';
    try {
        const resultado = falha();
        resultado.stdout = ['Ordem: A -> B; SEGREDO_UNIT_1234'];
        const teste = cenario('LOGIN-CT09', 'Login');
        teste.annotations = [{ type: 'GCONF_SEMENTE_ORDEM', description: 'seed-reproduzivel' }];
        const reporter = new EvidenciasGconf();
        reporter.pasta = raiz;
        reporter.onTestEnd(teste, resultado);
        const texto = readFileSync(resultado.attachments[0].path, 'utf8');
        assert.match(texto, /seed-reproduzivel/);
        assert.match(texto, /Ordem: A -> B/);
        assert.doesNotMatch(texto, /SEGREDO_UNIT_1234/);
        assert.match(texto, /SEGREDO-OCULTO/);
    } finally {
        if (anterior === undefined) delete process.env.GCONF_SENHA;
        else process.env.GCONF_SENHA = anterior;
    }
});


test('resumo lista CTs ignorados com motivo explícito e classifica autorização', () => {
    const skipped = {
        ...cenario('CADASTRO-CT22', 'Cadastro/Servicos'),
        expectedStatus: 'skipped',
        results: [{ status: 'skipped', workerIndex: 0, duration: 0 }],
        annotations: [{ type: 'skip', description:
            'Cadastros novos exigem GCONF_PERMITIR_GRAVACAO_NOVOS=SIM em homologação.' }],
    };
    const reporter = new EvidenciasGconf();
    reporter.pasta = raiz;
    reporter.testes = [skipped];
    reporter.houveResultado = true;
    reporter.onEnd({ status: 'passed', duration: 100 });
    const resumo = readFileSync(join(raiz, 'resumo-gconf.md'), 'utf8');
    assert.match(resumo, /CTs ignorados — motivo da execução/);
    assert.match(resumo, /CADASTRO-CT22/);
    assert.match(resumo, /GCONF_PERMITIR_GRAVACAO_NOVOS=SIM/);
    assert.match(resumo, /Autorização de cadastros: 1/);
});

test('resumo não inventa motivos se o executor não os informa', () => {
    const skipped = {
        ...cenario('MONITOR-CT12', 'MonitorContratos/NovaLicenca'),
        expectedStatus: 'skipped',
        results: [{ status: 'skipped', workerIndex: 0, duration: 0 }],
        annotations: [],
    };
    const reporter = new EvidenciasGconf();
    reporter.pasta = raiz;
    reporter.testes = [skipped];
    reporter.houveResultado = true;
    reporter.onEnd({ status: 'passed', duration: 100 });
    const resumo = readFileSync(join(raiz, 'resumo-gconf.md'), 'utf8');
    assert.match(resumo, /Motivo não disponibilizado pelo executor/);
    assert.match(resumo, /Motivo não classificado: 1/);
});
