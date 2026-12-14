// [DESCOBERTA] Continuação do CT19 Codex, integrado como MONITOR-CT32.
// [VALIDAÇÃO] Verifica identidade única, cliente da Comissão distinto e regra monetária pura.
// [EVIDÊNCIAS ESPERADAS] Teste unitário sem navegador, sem SQL e sem gravação.
'use strict';
const { test } = require('node:test');
const assert = require('node:assert/strict');
const { readFileSync } = require('node:fs');
const path = require('node:path');
const { configurarComissao, preencherMoldeContrato } = require('../Recursos/CicloDeContrato/comissao');
const { lerCentavos, reajustarCentavos, validarMassa } = require('../Recursos/CicloDeContrato/reajuste');
const { gerarDadosDoCiclo } = require('../Recursos/CicloDeContrato/massa');

const raiz = path.resolve(__dirname, '../../..');
const feature = path.join(raiz, 'Automacao/GCONF/Feature/MonitorContratos/CicloDeContrato',
    'monitor_ct32_ciclo_completo_positivo.feature');

function dados() {
    return { id: '180', numero: '28645792', serie: '28642' };
}

function configComissao(cliente = 'CLIENTE COMISSAO') {
    return {
        clientePrincipal: 'CLIENTE LICENCA',
        comissao: {
            cliente,
            tipo: 'PARCEIRO',
            participante: 'BENEFICIARIO TESTE',
            percentual: 10, parcelas: 2,
            ui: {
                cliente: 'Cliente', contrato: 'Contrato', tipo: 'Tipo',
                participante: 'Participante', grade: '#grade',
                percentual: 'Percentual', parcelas: 'Parcelas',
                beneficiario: 'Beneficiario', rotuloContrato: '{numero}-{serie}',
                contratoCarregado: '#detalhes',
                identidadeCarregada: 'Contrato {numero}/{serie}',
            },
        },
    };
}

test('CT32 é positivo e não é habilitado sem autorização de gravação', () => {
    const codigo = readFileSync(feature, 'utf8');
    assert.match(codigo, /@positivo\b/);
    assert.match(codigo, /@cadastro-positivo\b/);
    assert.match(codigo, /@escrita\b/);
    assert.match(codigo, /MONITOR-CT32/);
    const steps = readFileSync(path.join(raiz,
        'Automacao/GCONF/Steps/MonitorContratos/CicloDeContrato/ciclo_de_contrato.steps.js'), 'utf8');
    assert.match(steps, /GCONF_CONTRATOS_E2E/);
    assert.match(steps, /permiteLicenca\(\)/);
    assert.match(steps, /dados\.id = await criarLicenca/);
});

test('Comissão utiliza seu cliente, não o cliente principal da licença', () => {
    const comissao = configurarComissao(configComissao(), dados());
    assert.equal(comissao.clienteComissao, 'CLIENTE COMISSAO');
    assert.notEqual(comissao.clienteComissao, 'CLIENTE LICENCA');
    assert.equal(comissao.rotuloContrato, '28645792-28642');
    assert.equal(comissao.identidadeCarregada, 'Contrato 28645792/28642');
});

test('Não é possível carregar comissão sem identificação dinâmica do contrato', () => {
    const massa = configComissao();
    massa.comissao.ui.rotuloContrato = '2022-1234';
    assert.throws(() => configurarComissao(massa, dados()), /precisam conter/);
    assert.throws(() => preencherMoldeContrato('{numero}', dados()), /precisam conter/);
    massa.comissao.ui.rotuloContrato = '{numero}-{serie}';
    massa.comissao.ui.identidadeCarregada = 'Contrato antigo';
    assert.throws(() => configurarComissao(massa, dados()), /precisam conter/);
});

test('Reajuste rejeita identificação inválida e datas contraditórias', () => {
    const cfg = {
        situacao: 'Pendente',
        percentualAcrescimo: 155,
        campoDataInicio: 'Data início',
        campoDataFim: 'Data fim',
        dataInicio: '2026-12-14',
        dataFim: '2026-12-14',
        colunaValor: 'Valor contrato',
    };
    assert.doesNotThrow(() => validarMassa(cfg, dados()));
    assert.throws(() => validarMassa(cfg, { ...dados(), id: '28645792' }), /ID/);
    assert.throws(() => validarMassa({ ...cfg, dataInicio: '2026-12-15' }, dados()),
        /anteceder/);
});

test('Cálculo do acréscimo em centavos e números novos por execução', () => {
    assert.equal(lerCentavos('R$ 1.234,56'), 123456n);
    assert.equal(reajustarCentavos(10000n, 10), 11000n);
    const a = gerarDadosDoCiclo();
    const b = gerarDadosDoCiclo();
    assert.match(a.numero, /^\d{8}$/);
    assert.match(a.serie, /^\d{5}$/);
    assert.notEqual(a.idExecucao, b.idExecucao);
    assert.notEqual(a.usuarios, a.usuariosEditados);
});
