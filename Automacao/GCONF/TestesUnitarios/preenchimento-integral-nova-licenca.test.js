// [DESCOBERTA] Confere a matriz de 28 campos informada pelo inventário real MONITOR-CT18.
// [VALIDAÇÃO] Evita que um campo desabilitado entre nos passos de preenchimento.
// [EVIDÊNCIAS ESPERADAS] 13 editáveis, 15 bloqueados, nenhum campo duplicado.
const { test } = require('node:test');
const assert = require('node:assert/strict');
const { readFileSync } = require('node:fs');
const { join } = require('node:path');

const codigo = readFileSync(join(__dirname, '../Steps/MonitorContratos/NovaLicenca/preenchimento_integral_nova_licenca.steps.js'), 'utf8');

function coletar(nome) {
    const bloco = codigo.match(new RegExp('const ' + nome
        + ' = Object\\.freeze\\(\\[([\\s\\S]*?)\\]\\);'));
    assert.ok(bloco, 'Matriz de ' + nome + ' não encontrada nos steps');
    return [...bloco[1].matchAll(/'(lic_[a-z_]+)'/g)].map(resultado => resultado[1]);
}

test('inventário da Nova licença mantém 13 habilitados e 15 desabilitados, sem duplicatas', () => {
    const habilitados = coletar('habilitados');
    const bloqueados = coletar('bloqueados');
    assert.equal(habilitados.length, 13);
    assert.equal(bloqueados.length, 15);
    const todos = [...habilitados, ...bloqueados];
    assert.equal(new Set(todos).size, 28);
    assert.ok(habilitados.includes('lic_fl_prime'));
    assert.ok(habilitados.includes('lic_cd_empresa'));
    assert.ok(habilitados.includes('lic_tp_classificacao'));
    assert.ok(habilitados.includes('lic_cd_mes_reajuste'));
    assert.ok(habilitados.includes('lic_dd_faturamento'));
    for (const id of [
        'lic_vl_everest', 'lic_vl_datacenter', 'lic_vl_adicional',
        'lic_vl_desconto', 'lic_vl_acrescimo', 'lic_vl_total',
        'lic_dh_criacao', 'lic_dh_liberacao', 'lic_chave', 'lic_id_licenca',
    ]) {
        assert.ok(bloqueados.includes(id), 'Campo protegido foi omitido: ' + id);
        assert.ok(!habilitados.includes(id), 'Campo protegido não pode ser preenchido: ' + id);
    }
});

test('cenários integrais são executados prioritariamente e nunca salvam', () => {
    const raizFeatures = join(__dirname, '../Feature/MonitorContratos/NovaLicenca');
    const nomes = [
        'monitor_ct24_nova_licenca_preenchimento_total_a.feature',
        'monitor_ct25_nova_licenca_preenchimento_total_b_e_datas.feature',
    ];
    for (const nome of nomes) {
        const conteudo = readFileSync(join(raizFeatures, nome), 'utf8');
        assert.match(conteudo, /@preenchimento-total-primeiro/);
        assert.match(conteudo, /@sem-escrita/);
        assert.match(conteudo, /os treze controles habilitados/);
        assert.match(conteudo, /nenhuma ação de salvamento/);
        assert.doesNotMatch(conteudo, /^\s*(?:Quando|E)\s+(?:tento\s+)?salvar\b/gim);
    }
});
