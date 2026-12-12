// [DESCOBERTA] Observa operações HTTP de escrita sem ler URLs, payloads ou credenciais.
// [VALIDAÇÃO] Aguarda requestfinished/requestfailed e janela de rede estável após Salvar.
// [EVIDÊNCIAS ESPERADAS] Registra método, status e conclusão; HTTP 2xx não prova persistência.
const METODOS_ESCRITA = new Set(['POST', 'PUT', 'PATCH', 'DELETE']);

function observarEscritas(page) {
    const registros = [];
    const pendentes = new Map();
    let ultimaAtividade = Date.now();

    function aoSolicitar(req) {
        const metodo = String(req.method()).toUpperCase();
        if (!METODOS_ESCRITA.has(metodo)) return;
        const registro = {
            ordem: registros.length + 1,
            metodo,
            tipo: req.resourceType(),
            status_http: null,
            resultado: 'em-andamento',
        };
        registros.push(registro);
        pendentes.set(req, registro);
        ultimaAtividade = Date.now();
    }

    function aoResponder(resposta) {
        const registro = pendentes.get(resposta.request());
        if (!registro) return;
        registro.status_http = resposta.status();
        registro.resultado = 'resposta-recebida';
        ultimaAtividade = Date.now();
    }

    function aoFinalizar(req) {
        const registro = pendentes.get(req);
        if (!registro) return;
        registro.resultado = registro.status_http === null
            ? 'finalizada-sem-status'
            : registro.status_http >= 200 && registro.status_http < 300
                ? 'concluida-2xx'
                : 'concluida-nao-2xx';
        pendentes.delete(req);
        ultimaAtividade = Date.now();
    }

    function aoFalhar(req) {
        const registro = pendentes.get(req);
        if (!registro) return;
        registro.resultado = 'falha-de-rede';
        pendentes.delete(req);
        ultimaAtividade = Date.now();
    }

    page.on('request', aoSolicitar);
    page.on('response', aoResponder);
    page.on('requestfinished', aoFinalizar);
    page.on('requestfailed', aoFalhar);

    return {
        async aguardarConclusao({ timeoutMs = 15000, silencioMs = 600 } = {}) {
            if (timeoutMs <= 0 || silencioMs < 0) {
                throw new RangeError('Prazos de observação precisam ser válidos.');
            }
            const inicio = Date.now();
            while (Date.now() - inicio < timeoutMs) {
                if (pendentes.size === 0 && Date.now() - ultimaAtividade >= silencioMs) {
                    return registros;
                }
                await new Promise(resolve => setTimeout(resolve, 50));
            }
            const pendencias = [...pendentes.values()]
                .map(registro => registro.metodo + ':' + registro.resultado).join(', ');
            throw new Error('Salvar encerrou a tela, mas ' + pendentes.size
                + ' requisição(ões) de escrita não finalizaram em ' + timeoutMs
                + ' ms. Pendências: ' + (pendencias || '(nenhuma; rede não estabilizou)'));
        },
        encerrar() {
            page.off('request', aoSolicitar);
            page.off('response', aoResponder);
            page.off('requestfinished', aoFinalizar);
            page.off('requestfailed', aoFalhar);
            const resultado = registros.map(registro => ({ ...registro }));
            pendentes.clear();
            return resultado;
        },
    };
}

module.exports = { observarEscritas };
