// [DESCOBERTA] MUI exibe a razão social completa, às vezes com sufixo LTDA.
// [VALIDAÇÃO] Gera uma expressão regular ancorada sem aceitar empresas parecidas.
// [EVIDÊNCIAS ESPERADAS] Correspondência única e inequívoca no menu da interface.
'use strict';

function escaparRegex(valor) {
    return valor.replace(/[.*+?^$(){}|[\]\\]/g, '\\$&');
}

function padraoOpcao(rotulo, { aceitarLtda = false } = {}) {
    if (typeof rotulo !== 'string' || !rotulo.trim()) {
        throw new Error('Rótulo da opção precisa ser um texto não vazio.');
    }
    const normalizado = rotulo.trim();
    const base = aceitarLtda ? normalizado.replace(/\s+LTDA\.?$/i, '') : normalizado;
    const sufixo = aceitarLtda ? '(?:\\s+LTDA\\.?)?' : '';
    return new RegExp('^' + escaparRegex(base) + sufixo + '$', 'i');
}

module.exports = { padraoOpcao };
