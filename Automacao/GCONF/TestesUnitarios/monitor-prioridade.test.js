// [DESCOBERTA] Verifica a presença e identificação dos novos cenários de preenchimento.
// [VALIDAÇÃO] Confirma a precedência das duas fases e ausência de Salvar nos CTs novos.
// [EVIDÊNCIAS ESPERADAS] Comando monitor:visual seleciona dois CTs de preenchimento integral antes dos demais.
const { test } = require('node:test');
const assert = require('node:assert/strict');
const { readFileSync } = require('node:fs');
const path = require('node:path');
const { montarPlanos } = require('../../../scripts/monitor-visual-prioritario');

const raiz = path.resolve(__dirname, '../../..');
const arquivos = [
    'Automacao/GCONF/Feature/MonitorContratos/NovaLicenca/monitor_ct18_nova_licenca_auditar_campos_licenca.feature',
    'Automacao/GCONF/Feature/MonitorContratos/NovaLicenca/monitor_ct19_nova_licenca_preencher_campos_gerais.feature',
    'Automacao/GCONF/Feature/MonitorContratos/NovaLicenca/monitor_ct20_nova_licenca_variar_preenchimento.feature',
    'Automacao/GCONF/Feature/MonitorContratos/NovaLicenca/monitor_ct21_nova_licenca_datas_e_faturamento.feature',
    'Automacao/GCONF/Feature/MonitorContratos/NovaLicenca/monitor_ct22_nova_licenca_campo_monetario.feature',
    'Automacao/GCONF/Feature/MonitorContratos/NovaLicenca/monitor_ct23_nova_licenca_preenchimento_geral_datas_valores.feature',
    'Automacao/GCONF/Feature/MonitorContratos/monitor_ct10_auditar_preencher_filtros.feature',
    'Automacao/GCONF/Feature/MonitorContratos/monitor_ct11_preencher_todos_filtros.feature',
    'Automacao/GCONF/Feature/MonitorContratos/NovaLicenca/monitor_ct24_nova_licenca_preenchimento_total_a.feature',
    'Automacao/GCONF/Feature/MonitorContratos/NovaLicenca/monitor_ct25_nova_licenca_preenchimento_total_b_e_datas.feature',
    'Automacao/GCONF/Feature/MonitorContratos/NovaLicenca/monitor_ct26_nova_licenca_campos_bloqueados.feature',
    'Automacao/GCONF/Feature/MonitorContratos/NovaLicenca/monitor_ct27_nova_licenca_auditoria_demonstracao.feature',
    'Automacao/GCONF/Feature/MonitorContratos/NovaLicenca/monitor_ct28_nova_licenca_auditoria_locacao.feature',
    'Automacao/GCONF/Feature/MonitorContratos/NovaLicenca/monitor_ct29_nova_licenca_auditoria_venda.feature',
    'Automacao/GCONF/Feature/MonitorContratos/NovaLicenca/monitor_ct30_nova_licenca_auditoria_servicos.feature',
];

test('novos CTs têm códigos únicos e prioridade explícita', () => {
    const codigos = [];
    for (const arquivo of arquivos) {
        const texto = readFileSync(path.join(raiz, arquivo), 'utf8');
        assert.match(texto, /@preenchimento-prioritario/);
        assert.match(texto, /@sem-escrita/);
        assert.doesNotMatch(texto, /^\s*(?:E|Quando)\s+.*\bsalvo\b/gim);
        const codigo = texto.match(/Cenário:\s+(MONITOR-CT\d+)/);
        assert.ok(codigo, 'CT precisa de código único: ' + arquivo);
        codigos.push(codigo[1]);
    }
    assert.deepEqual(codigos, [
        'MONITOR-CT18', 'MONITOR-CT19', 'MONITOR-CT20',
        'MONITOR-CT21', 'MONITOR-CT22', 'MONITOR-CT23', 'MONITOR-CT10', 'MONITOR-CT11',
        'MONITOR-CT24', 'MONITOR-CT25', 'MONITOR-CT26',
        'MONITOR-CT27', 'MONITOR-CT28', 'MONITOR-CT29', 'MONITOR-CT30',
    ]);
    assert.equal(new Set(codigos).size, arquivos.length);
});

test('executor visual executa auditoria antes do preenchimento e preserva quatro relatórios', () => {
    const planos = montarPlanos();
    assert.equal(planos.length, 4);
    assert.match(planos[0].comando, /--grep "@auditoria-condicional"/);
    assert.match(planos[1].comando, /--grep "MONITOR-CT24\|MONITOR-CT25"/);
    assert.match(planos[2].comando, /--grep "@preenchimento-prioritario"/);
    assert.match(planos[2].comando, /--grep-invert "MONITOR-CT24\|MONITOR-CT25\|@auditoria-condicional"/);
    assert.match(planos[3].comando, /--grep "MONITOR-CT"/);
    assert.match(planos[3].comando, /--grep-invert "@preenchimento-prioritario"/);
    assert.ok(planos.every(p => p.comando.includes('--headed')));
    assert.equal(new Set(planos.map(p => p.resumo)).size, 4);
    assert.equal(new Set(planos.map(p => p.html)).size, 4);
});
