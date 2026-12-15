const { randomInt } = require('node:crypto');
const { readFileSync } = require('node:fs');
const { join } = require('node:path');
const { dadosGCONF } = require('../login');

const caminhoMassa = join(__dirname, '../../../Config_Geral/Variaveis/dados_ciclo_contrato.local.json');
const camposTexto = [
    'origemHomologacao', 'empresa', 'clientePrincipal', 'cnpj',
    'licenca.tipo', 'licenca.classificacao', 'licenca.regime', 'licenca.mes',
    'reajuste.situacao', 'reajuste.colunaValor',
    'comissao.clienteComissao', 'comissao.tipo', 'comissao.participante',
];
const rotulosOpcionais = [
    'licenca.campoRegime', 'licenca.campoData', 'licenca.campoMes',
    'reajuste.campoDataInicio', 'reajuste.campoDataFim',
    'comissao.ui.cliente', 'comissao.ui.contrato', 'comissao.ui.tipo', 'comissao.ui.participante',
    'comissao.ui.parcelas', 'comissao.ui.grade', 'comissao.ui.percentual', 'comissao.ui.beneficiario',
    'comissao.ui.rotuloContrato', 'comissao.ui.contratoCarregado', 'comissao.ui.identidadeCarregada',
];

function lerMassa() {
    try {
        return JSON.parse(readFileSync(caminhoMassa, 'utf8'));
    } catch (erro) {
        if (erro.code === 'ENOENT') {
            throw new Error('Crie dados_ciclo_contrato.local.json a partir do arquivo de exemplo antes de habilitar o CT19.');
        }
        if (erro instanceof SyntaxError) {
            throw new Error('dados_ciclo_contrato.local.json contém JSON inválido.');
        }
        throw erro;
    }
}

function textoValido(valor) {
    return typeof valor === 'string' && valor.trim() === valor && valor.length > 0 && !valor.startsWith('<');
}

function validarTexto(massa) {
    for (const caminho of [...camposTexto, ...rotulosOpcionais]) {
        const valor = caminho.split('.').reduce((objeto, chave) => objeto?.[chave], massa);
        if (valor === undefined && rotulosOpcionais.includes(caminho)) {
            continue;
        }
        if (!textoValido(valor)) {
            throw new Error(`Preencha "${caminho}" na massa local do CT19.`);
        }
    }
}

function dataIsoValida(valor) {
    if (typeof valor !== 'string' || !/^\d{4}-\d{2}-\d{2}$/.test(valor)) {
        return false;
    }
    const data = new Date(`${valor}T00:00:00Z`);
    return Number.isFinite(data.valueOf()) && data.toISOString().slice(0, 10) === valor;
}

function validarOrigem(origem) {
    let configurada;
    let acesso;
    try {
        configurada = new URL(origem);
        acesso = new URL(dadosGCONF().url);
    } catch {
        throw new Error('Configure a URL do GCONF e a origem de homologação do CT19 com endereços HTTP válidos.');
    }
    if (!['http:', 'https:'].includes(configurada.protocol)
        || configurada.href !== `${configurada.origin}/`
        || configurada.origin !== acesso.origin) {
        throw new Error('A origem de homologação da massa do CT19 deve corresponder à origem da URL configurada para o GCONF.');
    }
}

function carregarMassaDoCiclo() {
    const massa = lerMassa();
    validarTexto(massa);
    validarOrigem(massa.origemHomologacao);

    const { licenca, reajuste, comissao } = massa;
    if (massa.cnpj.replace(/\D/g, '').length !== 14) {
        throw new Error('Informe o CNPJ de 14 dígitos da empresa de teste.');
    }
    if (![licenca.data, reajuste.dataInicio, reajuste.dataFim].every(dataIsoValida)
        || reajuste.dataInicio > reajuste.dataFim) {
        throw new Error('Informe datas válidas no formato AAAA-MM-DD e um período de reajuste em ordem cronológica.');
    }
    if (!Number.isInteger(licenca.diaFaturamento) || licenca.diaFaturamento < 1 || licenca.diaFaturamento > 31) {
        throw new Error('licenca.diaFaturamento deve ser um dia inteiro de 1 a 31.');
    }
    if (licenca.usuarios !== undefined && (!Number.isSafeInteger(licenca.usuarios) || licenca.usuarios < 1)) {
        throw new Error('Quando informado, licenca.usuarios deve ser um número inteiro positivo.');
    }
    if (!['Pendente', 'Ativo'].includes(reajuste.situacao)) {
        throw new Error('reajuste.situacao deve ser Pendente ou Ativo, conforme a regra da homologação.');
    }
    const { campoDataInicio, campoDataFim } = reajuste;
    if (Boolean(campoDataInicio) !== Boolean(campoDataFim) || (campoDataInicio && campoDataInicio === campoDataFim)) {
        throw new Error('Se configurar os controles de data do Reajuste, informe ambos com rótulos distintos.');
    }
    if (!Number.isSafeInteger(reajuste.percentualAcrescimo) || reajuste.percentualAcrescimo <= 0
        || !Number.isSafeInteger(comissao.percentual) || comissao.percentual <= 0 || comissao.percentual > 100
        || !Number.isSafeInteger(comissao.parcelas) || comissao.parcelas <= 0) {
        throw new Error('Informe acréscimo e comissão em percentuais inteiros positivos e quantidade de parcelas maior que zero.');
    }
    const ui = comissao.ui ?? {};
    if (typeof ui !== 'object' || Array.isArray(ui)) {
        throw new Error('Quando informado, comissao.ui deve ser um objeto de seletores e rótulos.');
    }
    const colunasComissao = [ui.percentual, ui.parcelas, ui.beneficiario].filter(Boolean);
    if (new Set(colunasComissao).size !== colunasComissao.length || /R\$|valor fixo/i.test(ui.percentual ?? '')) {
        throw new Error('Use colunas distintas para percentual, parcelas e beneficiário no formulário de Comissão.');
    }
    if (Boolean(ui.contratoCarregado) !== Boolean(ui.identidadeCarregada)) {
        throw new Error('Configure juntos o seletor e o texto da confirmação de contrato carregado na Comissão.');
    }
    for (const molde of [ui.rotuloContrato, ui.identidadeCarregada].filter(Boolean)) {
        if (!molde.includes('{numero}') || !molde.includes('{serie}')) {
            throw new Error('Os dois moldes de identificação de contrato da Comissão precisam incluir {numero} e {serie}.');
        }
    }
    return massa;
}

function gerarDadosDoCiclo(massa) {
    const usuarios = massa.licenca.usuarios ?? randomInt(20, 90);
    return {
        numero: String(randomInt(10_000_000, 100_000_000)),
        serie: String(randomInt(10_000, 100_000)),
        usuarios: String(usuarios),
        usuariosEditados: String(usuarios + randomInt(1, 11)),
    };
}

module.exports = { carregarMassaDoCiclo, gerarDadosDoCiclo };
