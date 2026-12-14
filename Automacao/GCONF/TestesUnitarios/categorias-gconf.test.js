// [DESCOBERTA] Lê todas as features do GCONF, sem executar navegação ou gravação.
// [VALIDAÇÃO] Impede CT simultaneamente positivo/negativo, sem categoria ou sem subtipo.
// [EVIDÊNCIAS ESPERADAS] 77 CTs, IDs únicos, 37 positivos e 40 negativos.
'use strict';
const { test } = require('node:test');
const assert = require('node:assert/strict');
const { readdirSync, readFileSync } = require('node:fs');
const path = require('node:path');
const { obterPlano } = require('../../../scripts/executar-categoria-gconf');
const { ordenarCampos } = require('../Recursos/preencher-campos');

const raiz = path.resolve(__dirname, '../Feature');
function listar(dir) {
    return readdirSync(dir, { withFileTypes: true }).flatMap(entrada => {
        const p = path.join(dir, entrada.name);
        return entrada.isDirectory() ? listar(p) : entrada.isFile() && p.endsWith('.feature') ? [p] : [];
    });
}

test('GCONF possui somente as duas categorias principais, sem sobreposição', () => {
    const arquivos = listar(raiz);
    assert.equal(arquivos.length, 77);
    const ids = new Set();
    const counts = { positivo: 0, negativo: 0, cadastro: 0, consulta: 0 };
    for (const file of arquivos) {
        const src = readFileSync(file, 'utf8');
        const tags = src.slice(0, src.indexOf('Funcionalidade:'));
        const pos = /@positivo\b/.test(tags);
        const neg = /@negativo\b/.test(tags);
        assert.notEqual(pos, neg, 'CT sem categoria ou com categorias conflitantes: ' + file);
        const id = src.match(/Cenário:\s+([A-Z]+-CT\d+)/)?.[1];
        assert.ok(id, 'CT sem ID: ' + file);
        assert.equal(ids.has(id), false, 'ID duplicado: ' + id);
        ids.add(id);
        counts[pos ? 'positivo' : 'negativo']++;
        if (pos) {
            const cad = /@cadastro-positivo\b/.test(tags);
            const con = /@consulta-positiva\b/.test(tags);
            assert.notEqual(cad, con, 'Positivo sem subtipo único: ' + id);
            counts[cad ? 'cadastro' : 'consulta']++;
        } else {
            assert.ok(/@validacao-negativa\b|@exploratorio\b/.test(tags),
                'Negativo sem qualificação: ' + id);
        }
    }
    assert.deepEqual(counts, { positivo: 37, negativo: 40, cadastro: 22, consulta: 15 });
});

test('duas suítes isolam relatórios e permitem focar somente em cadastro', () => {
    const a = obterPlano('positivos');
    const b = obterPlano('negativos');
    const c = obterPlano('positivos-cadastro');
    assert.equal(a.tag, '@positivo');
    assert.equal(b.tag, '@negativo');
    assert.equal(c.tag, '@cadastro-positivo');
    assert.notEqual(a.arquivoResumo, b.arquivoResumo);
    assert.notEqual(a.destinoExecucao, b.destinoExecucao);
    assert.match(c.pasta, /Positivos[/\\]Cadastros$/);
    assert.throws(() => obterPlano('nao-existe'), /Categoria inválida/);
});

test('pesquisa inexistente é negativa e fechar pesquisa é fluxo positivo de consulta', () => {
    const folder = path.join(raiz, 'MonitorContratos', 'NovaLicenca');
    const a = readFileSync(path.join(folder,
        'monitor_ct12_nova_licenca_empresa_inexistente.feature'), 'utf8');
    const b = readFileSync(path.join(folder,
        'monitor_ct14_nova_licenca_fechar_busca_empresa.feature'), 'utf8');
    assert.match(a, /@negativo\b/);
    assert.doesNotMatch(a, /@positivo\b/);
    assert.match(b, /@positivo\b/);
    assert.doesNotMatch(b, /@negativo\b/);
});

test('cadastro positivo mantém ordem fixa; negativo mantém ordem reprodutível por semente', () => {
    const campos = { terceiro: () => {}, primeiro: () => {}, segundo: () => {} };
    const pos = ordenarCampos('Teste', campos, { positivo: true, codigo: 'CT01' })
        .map(x => x.nome);
    const negA = ordenarCampos('Teste', campos,
        { positivo: false, codigo: 'CT01', semente: 'qa123' }).map(x => x.nome);
    const negB = ordenarCampos('Teste', campos,
        { positivo: false, codigo: 'CT01', semente: 'qa123' }).map(x => x.nome);
    assert.deepEqual(pos, Object.keys(campos));
    assert.deepEqual(negA, negB);
    assert.deepEqual([...negA].sort(), Object.keys(campos).sort());
});

test('CT31 é exploratório e mapeia abas sem salvar contrato', () => {
    const novo = readFileSync(path.join(raiz, 'MonitorContratos', 'NovaLicenca',
        'monitor_ct31_nova_licenca_auditar_abas_prime.feature'), 'utf8');
    assert.match(novo, /@negativo\b/);
    assert.match(novo, /@exploratorio\b/);
    assert.match(novo, /@sem-escrita\b/);
    assert.match(novo, /audito abas e campos condicionais/);
    const steps = readFileSync(path.join(__dirname, '../Steps/MonitorContratos/NovaLicenca',
        'mapa_abas_cadastro_licenca.steps.js'), 'utf8');
    for (const aba of ['Cadastro', 'Plugins', 'Everest 4.0', 'FollowUp']) {
        assert.ok(steps.includes("'" + aba + "'"));
    }
    assert.doesNotMatch(steps, /getByRole\('button',\s*\{\s*name:\s*'Salvar'/);
    assert.doesNotMatch(steps, /\.fill\(/);
    assert.match(steps, /colunasGrade/);
    assert.match(steps, /modalPesquisa/);
});

test('CT32 permanece classificado como positivo e usa permissão antes de gravar', () => {
    const arq = readFileSync(path.join(raiz, 'MonitorContratos', 'CicloDeContrato',
        'monitor_ct32_ciclo_completo_positivo.feature'), 'utf8');
    assert.match(arq, /@positivo\b/);
    assert.match(arq, /@cadastro-positivo\b/);
    assert.match(arq, /@escrita\b/);
    assert.match(arq, /MONITOR-CT32/);
});
