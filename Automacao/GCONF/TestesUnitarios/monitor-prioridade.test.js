// [DESCOBERTA] Verifica a presença e identificação dos novos cenários de preenchimento.
// [VALIDAÇÃO] Confirma a precedência das duas fases e ausência de Salvar nos CTs novos.
// [EVIDÊNCIAS ESPERADAS] Comando monitor:visual seleciona oito CTs novos antes dos 15 antigos.
const { test } = require('node:test');
const assert = require('node:assert/strict');
const { readFileSync } = require('node:fs');
const path = require('node:path');
const { montarPlanos } = require('../../../scripts/monitor-visual-prioritario');

const raiz = path.resolve(__dirname, '../../..');
const arquivos = [
    'Automacao/GCONF/Feature/MonitorContratos/Licencas/licenca_ct07_auditar_campos_licenca.feature',
    'Automacao/GCONF/Feature/MonitorContratos/Licencas/licenca_ct08_preencher_campos_gerais.feature',
    'Automacao/GCONF/Feature/MonitorContratos/Licencas/licenca_ct09_variar_preenchimento.feature',
    'Automacao/GCONF/Feature/MonitorContratos/Licencas/licenca_ct10_datas_e_faturamento.feature',
    'Automacao/GCONF/Feature/MonitorContratos/Licencas/licenca_ct11_campo_monetario.feature',
    'Automacao/GCONF/Feature/MonitorContratos/Licencas/licenca_ct12_preenchimento_geral_datas_valores.feature',
    'Automacao/GCONF/Feature/MonitorContratos/monitor_ct10_auditar_preencher_filtros.feature',
    'Automacao/GCONF/Feature/MonitorContratos/monitor_ct11_preencher_todos_filtros.feature',
];

test('novos CTs têm códigos únicos e prioridade explícita', () => {
    const codigos = [];
    for (const arquivo of arquivos) {
        const texto = readFileSync(path.join(raiz, arquivo), 'utf8');
        assert.match(texto, /@preenchimento-prioritario/);
        assert.match(texto, /@sem-escrita/);
        assert.doesNotMatch(texto, /^\s*(?:E|Quando)\s+.*\bsalvo\b/gim);
        const codigo = texto.match(/Cenário:\s+((?:LICENCA|MONITOR)-CT\d+)/);
        assert.ok(codigo, 'CT precisa de código único: ' + arquivo);
        codigos.push(codigo[1]);
    }
    assert.deepEqual(codigos, [
        'LICENCA-CT07', 'LICENCA-CT08', 'LICENCA-CT09',
        'LICENCA-CT10', 'LICENCA-CT11', 'LICENCA-CT12', 'MONITOR-CT10', 'MONITOR-CT11',
    ]);
    assert.equal(new Set(codigos).size, arquivos.length);
});

test('executor visual roda preenchimentos antes dos CTs anteriores e preserva evidências', () => {
    const planos = montarPlanos();
    assert.equal(planos.length, 2);
    assert.match(planos[0].comando, /--grep "@preenchimento-prioritario"/);
    assert.match(planos[0].comando, /--headed/);
    assert.doesNotMatch(planos[0].comando, /--grep-invert/);
    assert.match(planos[1].comando, /MONITOR-CT\|LICENCA-CT/);
    assert.match(planos[1].comando, /--grep-invert "@preenchimento-prioritario"/);
    assert.match(planos[1].comando, /--headed/);
    assert.notEqual(planos[0].resumo, planos[1].resumo);
    assert.notEqual(planos[0].html, planos[1].html);
});
