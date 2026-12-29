// Completa somente pendências conhecidas da massa local para a primeira execução.
// Não cria nem modifica registros no GCONF.
const fs = require('node:fs');
const path = require('node:path');
const os = require('node:os');
const { dadosGCONF } = require('../login');
const arquivo = path.join(__dirname, '../../../Config_Geral/Variaveis/dados_ciclo_contrato.local.json');
const { carregarMassaDoCiclo } = require('./massa');

const massa = JSON.parse(fs.readFileSync(arquivo, 'utf8'));
if (massa.origemHomologacao !== new URL(dadosGCONF().url).origin) {
    throw new Error('AMBIENTE_DIVERGENTE');
}
const clienteConfirmado = 'ESQUINA CENTENARIA DO CHOPP LANCHONETE L';
if (massa.clientePrincipal !== clienteConfirmado) {
    throw new Error('CLIENTE_DIVERGENTE: o diagnóstico de Comissão confirma somente a massa de referência.');
}
const pendente = v => v === undefined || v === null || typeof v === 'string' && (!v.trim() || v.startsWith('<'));
const hoje = new Date();
const fim = new Date(hoje.getFullYear(), hoje.getMonth(), hoje.getDate() + 30);
const iso = d => [d.getFullYear(), String(d.getMonth() + 1).padStart(2, '0'), String(d.getDate()).padStart(2, '0')].join('-');
const preencher = (obj, campo, valor) => { if (pendente(obj[campo])) obj[campo] = valor; };
// Datas de entrada escolhidas para o teste, não limites da regra de negócio.
preencher(massa.licenca, 'data', iso(hoje));
preencher(massa.reajuste, 'dataInicio', iso(hoje));
preencher(massa.reajuste, 'dataFim', iso(fim));
preencher(massa.reajuste, 'colunaValor', 'V. Total');
preencher(massa.comissao, 'clienteComissao', clienteConfirmado);
preencher(massa.comissao, 'participante', 'VMARKET');
if (massa.comissao.clienteComissao !== clienteConfirmado || massa.reajuste.colunaValor !== 'V. Total') {
    throw new Error('MASSA_DIVERGENTE: revise cliente da Comissão e coluna de Reajuste.');
}
const backup = path.join(os.tmpdir(), 'massa-ct19-antes-execucao-' + Date.now() + '.json');
fs.copyFileSync(arquivo, backup);
try {
    fs.writeFileSync(arquivo, JSON.stringify(massa, null, 2) + '\n', 'utf8');
    carregarMassaDoCiclo();
} catch (erro) {
    fs.copyFileSync(backup, arquivo);
    throw erro;
}
console.log('MASSA_CT19=VALIDADA | BACKUP=' + backup);
