// Coleta metadados de requisições de escrita durante o clique Salvar.
// Não coleta URLs, headers, cookies, corpos, CNPJs nem credenciais.
const METODOS_ESCRITA = new Set(['POST', 'PUT', 'PATCH', 'DELETE']);

function observarEscritas(page) {
    const registros = [];
    const pendentes = new Map();

    function aoSolicitar(req) {
        const metodo = String(req.method()).toUpperCase();
        if (!METODOS_ESCRITA.has(metodo)) return;
        const registro = {
            ordem: registros.length + 1,
            metodo,
            tipo: req.resourceType(),
            status_http: null,
            resultado: 'sem-resposta-observada',
        };
        registros.push(registro);
        pendentes.set(req, registro);
    }

    function aoResponder(resposta) {
        const req = resposta.request();
        const registro = pendentes.get(req);
        if (!registro) return;
        registro.status_http = resposta.status();
        registro.resultado = resposta.ok() ? 'resposta-2xx' : 'resposta-nao-2xx';
    }

    function aoFalhar(req) {
        const registro = pendentes.get(req);
        if (!registro) return;
        registro.resultado = 'falha-de-rede';
    }

    page.on('request', aoSolicitar);
    page.on('response', aoResponder);
    page.on('requestfailed', aoFalhar);

    return {
        encerrar() {
            page.off('request', aoSolicitar);
            page.off('response', aoResponder);
            page.off('requestfailed', aoFalhar);
            pendentes.clear();
            return registros;
        },
    };
}

module.exports = { observarEscritas };
