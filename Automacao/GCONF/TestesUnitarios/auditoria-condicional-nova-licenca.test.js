// [DESCOBERTA] Valida a matriz de combinações identificada no GCONFWEB.
// [VALIDAÇÃO] Confere a natureza diagnóstica dos CTs e a ausência de escrita.
// [EVIDÊNCIAS ESPERADAS] 4 CTs, 5 combinações e nenhuma ação Salvar.
'use strict';
const { test } = require('node:test');
const assert = require('node:assert/strict');
const { readFileSync } = require('node:fs');
const path = require('node:path');

const raiz = path.resolve(__dirname, '../../..');
const local = 'Automacao/GCONF/Feature/MonitorContratos/NovaLicenca/';
const casos = [
    ['27', 'demonstracao', 'Demonstração'],
    ['28', 'locacao', 'Locação'],
    ['29', 'venda', 'Venda'],
    ['30', 'servicos', 'Serviços'],
];

test('4 CTs de auditoria usam o Monitor e nunca salvam', () => {
    for (const [numero, sufixo, nome] of casos) {
        const arquivo = path.join(raiz, local
            + 'monitor_ct' + numero + '_nova_licenca_auditoria_' + sufixo + '.feature');
        const fonte = readFileSync(arquivo, 'utf8');
        assert.match(fonte, /^# language: pt/);
        assert.match(fonte, /@auditoria-condicional/);
        assert.match(fonte, /@sem-escrita/);
        assert.match(fonte, new RegExp('MONITOR-CT' + numero));
        assert.ok(fonte.includes('tipo "' + nome + '" sem gravar'));
        assert.match(fonte, /devo possuir evidências das combinações condicionais/);
        assert.doesNotMatch(fonte, /^\s*(?:Quando|E)\s+(?:tento\s+)?salvar\b/gim);
    }
});

test('auditoria considera somente as 5 combinações que existem no banco', () => {
    const fonte = readFileSync(path.join(raiz,
        'Automacao/GCONF/Steps/MonitorContratos/NovaLicenca/'
            + 'auditoria_condicional_nova_licenca.steps.js'), 'utf8');
    assert.match(fonte, /'Demonstração': \[hospACOM\]/);
    assert.match(fonte, /'Locação': \[hospACOM\]/);
    assert.match(fonte, /'Venda': \[hospACOM, hospProprio\]/);
    assert.match(fonte, /'Serviços': \[hospACOM\]/);
    assert.doesNotMatch(fonte, /\.fill\(/);
    assert.doesNotMatch(fonte, /\.inputValue\(/);
    assert.doesNotMatch(fonte, /\.value\b/);
    assert.doesNotMatch(fonte, /getByRole\('button',\s*\{\s*name:\s*'Salvar'/);
});
