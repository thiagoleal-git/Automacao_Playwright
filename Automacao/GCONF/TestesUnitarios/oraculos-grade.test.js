// Testes de oráculos independentes do navegador e dos dados da empresa.
const { test } = require('node:test');
const assert = require('node:assert/strict');
const { normalizarTexto, localizarColuna, confrontarColuna } = require('../Recursos/oraculos-grade');

test('normaliza acentos, caixa e espaços sem converter status inválidos', () => {
 assert.equal(normalizarTexto('  SÍTUAÇÃO   ATIVA '), 'situacao ativa');
 assert.notEqual(normalizarTexto('Cancelado'), normalizarTexto('Ativo'));
});

test('identifica a coluna de situação por cabeçalho sem confundir outras colunas', () => {
 assert.equal(localizarColuna(['Código', 'Cliente', 'Situação contrato'], /situacao|status/), 2);
 assert.throws(() => localizarColuna(['Status contrato', 'Status licença'], /status/),
    /Cabeçalho não identificado/);
});

test('rejeita conteúdo filtrado com linhas de situação diferente', () => {
 assert.equal(confrontarColuna(['Ativo', ' ATIVO '], 'Ativo'), 2);
 assert.throws(() => confrontarColuna(['Ativo', 'Cancelado'], 'Ativo'), /1\/2 linhas/);
 assert.throws(() => confrontarColuna([], 'Ativo'), /Sem registros/);
});

test('permite conferência de empresa por nome completo dentro da célula', () => {
 assert.equal(confrontarColuna(['123 - ACME Ltda'], 'ACME Ltda', { parcial: true }), 1);
 assert.throws(() => confrontarColuna(['ACME Ltda', 'Outra empresa'], 'ACME Ltda',
    { parcial: true }), /1\/2 linhas/);
});

test('Monitor real: distingue Situação de Status Licença e Entidade de Cliente Principal', () => {
 const cabecalhos = [
   'Licença', 'T. Licença', 'Situação', 'N. Usuários',
   'Cliente Principal', 'Contrato', 'Série', 'Entidade', 'V. Contrato',
   'V. Data Center', 'V. Adicional', 'V. Total', 'Dia Vcto',
   'T. Hospedagem', 'Classif.', 'Prime', 'Status Licença',
   'D. Homologação', 'Segmento', 'D. Emissão', 'D. Liberação',
   'D. Venc. Contrato', 'D. Cancelamento', 'Ações',
 ];
 assert.equal(localizarColuna(cabecalhos, /^situacao$/i), 2);
 assert.equal(localizarColuna(cabecalhos, /^entidade$/i), 7);
 assert.notEqual(localizarColuna(cabecalhos, /^situacao$/i),
   cabecalhos.indexOf('Status Licença'));
 assert.throws(() => localizarColuna(cabecalhos, /situacao|status/),
   /Cabeçalho não identificado/);
});
