// Oráculos de regressão da grade: não considerar tabela visível como filtro aprovado.
function normalizarTexto(valor) {
    return String(valor ?? '').normalize('NFD').replace(/[\u0300-\u036f]/g, '')
        .toLocaleLowerCase('pt-BR').trim().replace(/\s+/g, ' ');
}

function localizarColuna(cabecalhos, expressao) {
    if (!Array.isArray(cabecalhos) || !(expressao instanceof RegExp)) {
        throw new TypeError('Informar array de cabeçalhos e expressão de busca.');
    }
    const encontradas = cabecalhos.map((nome, indice) => ({ nome, indice }))
        .filter(coluna => expressao.test(normalizarTexto(coluna.nome)));
    if (encontradas.length !== 1) {
        throw new Error('Cabeçalho não identificado de forma inequívoca: encontrados '
            + encontradas.length + '. Cabeçalhos: ' + cabecalhos.join(' | '));
    }
    return encontradas[0].indice;
}

function confrontarColuna(valores, esperado, { parcial = false } = {}) {
    if (!Array.isArray(valores) || valores.length === 0) {
        throw new Error('Sem registros para conferir conteúdo da coluna filtrada.');
    }
    const referencia = normalizarTexto(esperado);
    if (!referencia) throw new Error('Valor esperado vazio não permite validar filtro.');
    const divergentes = valores.map((valor, indice) => ({ valor, indice }))
        .filter(item => {
            const obtido = normalizarTexto(item.valor);
            return parcial ? !obtido.includes(referencia) : obtido !== referencia;
        });
    if (divergentes.length) {
        throw new Error('Filtro "' + esperado + '" não corresponde a '
            + divergentes.length + '/' + valores.length + ' linhas visíveis. '
            + 'Divergências: ' + divergentes.map(x => '[' + (x.indice + 1)
                + '] ' + JSON.stringify(x.valor)).join(', '));
    }
    return valores.length;
}
module.exports = { normalizarTexto, localizarColuna, confrontarColuna };
