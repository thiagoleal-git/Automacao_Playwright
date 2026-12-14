// [DESCOBERTA] Confere a árvore funcional e a regra de navegação da interface GCONF.
// Entrada: código versionado. Saída: falha unitária caso um menu principal seja posto em Cadastros.
const { test } = require('node:test');
const assert = require('node:assert/strict');
const { existsSync, readdirSync, readFileSync } = require('node:fs');
const { resolve, join } = require('node:path');
const { validarNivelMenu } = require('../Recursos/navegacao');

const raiz = resolve(__dirname, '..');
const features = join(raiz, 'Feature');
const steps = join(raiz, 'Steps');

function listarFeatures(pasta) {
    return readdirSync(pasta, { withFileTypes: true }).flatMap(item => {
        const caminho = join(pasta, item.name);
        if (item.isDirectory()) return listarFeatures(caminho);
        return item.isFile() && item.name.endsWith('.feature') ? [caminho] : [];
    });
}

test('Dashboard e Monitor são menus principais, nunca submenus de Cadastros', () => {
    for (const nome of ['Dashboard', 'Monitor de Contratos']) {
        assert.doesNotThrow(() => validarNivelMenu(nome, false));
        assert.throws(() => validarNivelMenu(nome, true), /menu principal/);
    }
});

test('Sistemas, Aplicativos, Tipos de Serviço e Serviços são submenus de Cadastros', () => {
    for (const nome of ['Sistemas', 'Aplicativos', 'Tipos de Serviço', 'Serviços']) {
        assert.doesNotThrow(() => validarNivelMenu(nome, true));
        assert.throws(() => validarNivelMenu(nome, false), /submenu Cadastros/);
    }
});

test('Monitor de Contratos e a ação Nova licença ficam fora de Cadastro e possuem os 32 cenários', () => {
    const monitor = join(features, 'MonitorContratos');
    const novaLicenca = join(monitor, 'NovaLicenca');
    assert.ok(existsSync(monitor), 'Pasta do Monitor não encontrada');
    assert.ok(existsSync(novaLicenca), 'Pasta da ação Nova licença não encontrada');
    assert.equal(existsSync(join(monitor, 'Licencas')), false, 'A antiga pasta não deve continuar duplicada');
    assert.equal(listarFeatures(monitor).length, 32);
    assert.equal(listarFeatures(novaLicenca).length, 20);
    assert.equal(listarFeatures(monitor).length - listarFeatures(novaLicenca).length, 12);
    assert.equal(existsSync(join(features, 'Cadastro', 'MonitorContratos')), false);
    assert.equal(existsSync(join(features, 'Cadastro', 'NovaLicenca')), false);
});

test('Passos navegam pelo menu principal e não usam entrarNoCadastro', () => {
    for (const caminho of [
        join(steps, 'MonitorContratos', 'monitor_contratos.steps.js'),
        join(steps, 'MonitorContratos', 'NovaLicenca', 'nova_licenca.steps.js'),
    ]) {
        const conteudo = readFileSync(caminho, 'utf8');
        assert.match(conteudo, /entrarNoMenu\(page,\s*'Monitor de Contratos'\)/);
        assert.doesNotMatch(conteudo, /entrarNoCadastro\(page,\s*'Monitor de Contratos'\)/);
    }
    assert.equal(existsSync(join(steps, 'Cadastro', 'MonitorContratos')), false);
    assert.equal(existsSync(join(steps, 'Cadastro', 'NovaLicenca')), false);
});

test('GCONF mantém 77 CTs únicos com Gherkin e catálogo sincronizado', () => {
    const arquivos = listarFeatures(features);
    assert.equal(arquivos.length, 77);
    const codigos = new Set();

    for (const caminho of arquivos) {
        const conteudo = readFileSync(caminho, 'utf8');
        assert.ok(conteudo.startsWith('# language: pt'), 'Idioma ausente em ' + caminho);
        const codigo = conteudo.match(/^\s*Cenário:\s+([A-Z]+-CT\d+)/m)?.[1];
        assert.ok(codigo, 'Cenário sem ID válido: ' + caminho);
        assert.equal(codigos.has(codigo), false, 'Código CT duplicado: ' + codigo);
        codigos.add(codigo);
    }

    const catalogo = readFileSync(join(raiz, '..', '..', 'docs', 'cenarios-gconf.md'), 'utf8');
    const documentados = [...catalogo.matchAll(/^\|\s+\[([A-Z]+-CT\d+)\]/gm)]
        .map(resultado => resultado[1]);
    assert.equal(documentados.length, arquivos.length, 'Catálogo deve conter todos os CTs');
    assert.deepEqual(new Set(documentados), codigos, 'Catálogo precisa listar os mesmos IDs das features');
});


test('Nova licença mantém nomenclatura do Monitor e códigos MONITOR-CT12 a MONITOR-CT31', () => {
    const pasta = join(features, 'MonitorContratos', 'NovaLicenca');
    const registros = listarFeatures(pasta).map(caminho => ({
        caminho, conteudo: readFileSync(caminho, 'utf8'),
    }));
    assert.equal(registros.length, 20);
    const ids = registros.map(({ caminho, conteudo }) => {
        assert.match(conteudo, /@nova-licenca/);
        assert.match(conteudo, /^Funcionalidade: Monitor de Contratos - Nova licença - /m);
        assert.match(conteudo, /^\s*Cenário:\s+MONITOR-CT\d+\s+-\s+Nova licença\s+-/m);
        assert.doesNotMatch(conteudo, /LICENCA-CT|@licencas/);
        const id = conteudo.match(/^\s*Cenário:\s+(MONITOR-CT\d+)/m)?.[1];
        assert.ok(id, 'A feature deve identificar a tela real: ' + caminho);
        return id;
    }).sort((a, b) => Number(a.split('CT')[1]) - Number(b.split('CT')[1]));
    const esperado = Array.from({ length: 20 },
        (_, indice) => 'MONITOR-CT' + String(indice + 12).padStart(2, '0'));
    assert.deepEqual(ids, esperado);
});
