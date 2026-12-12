// [VALIDAÇÃO] Telemetria de salvamento sem dados sigilosos e sem navegador real.
// Entrada: eventos Playwright simulados. Saída: requisições concluídas, sem URLs/payloads.
const { test } = require('node:test');
const assert = require('node:assert/strict');
const { EventEmitter } = require('node:events');
const { observarEscritas } = require('../Recursos/telemetria-salvamento');

test('registra somente metadados de escrita e aguarda requestfinished', async () => {
    const pagina = new EventEmitter();
    const observar = observarEscritas(pagina);
    const req = {
        method: () => 'PUT',
        resourceType: () => 'fetch',
        url: () => 'https://exemplo.invalid/api/empresa/CNPJ-999999/senha-secreta',
        postData: () => 'senha=ainda-mais-secreta',
    };
    const get = { method: () => 'GET', resourceType: () => 'fetch' };
    pagina.emit('request', get);
    pagina.emit('request', req);
    pagina.emit('response', { request: () => req, status: () => 200 });
    pagina.emit('requestfinished', req);
    await observar.aguardarConclusao({ timeoutMs: 500, silencioMs: 20 });
    const eventos = observar.encerrar();

    assert.deepEqual(eventos, [{
        ordem: 1, metodo: 'PUT', tipo: 'fetch',
        status_http: 200, resultado: 'concluida-2xx',
    }]);
    const serializado = JSON.stringify(eventos);
    assert.doesNotMatch(serializado, /CNPJ|senha|exemplo.invalid/);
});

test('captura HTTP não-2xx e falha de rede sem considerar sucesso', async () => {
    const pagina = new EventEmitter();
    const observar = observarEscritas(pagina);
    const req1 = { method: () => 'POST', resourceType: () => 'xhr' };
    const req2 = { method: () => 'PATCH', resourceType: () => 'fetch' };
    pagina.emit('request', req1);
    pagina.emit('response', { request: () => req1, status: () => 422 });
    pagina.emit('requestfinished', req1);
    pagina.emit('request', req2);
    pagina.emit('requestfailed', req2);
    await observar.aguardarConclusao({ timeoutMs: 500, silencioMs: 20 });
    const eventos = observar.encerrar();
    assert.equal(eventos[0].status_http, 422);
    assert.equal(eventos[0].resultado, 'concluida-nao-2xx');
    assert.equal(eventos[1].resultado, 'falha-de-rede');
});

test('não encerra observação enquanto o segundo POST está pendente', async () => {
    const pagina = new EventEmitter();
    const observar = observarEscritas(pagina);
    const primeiro = { method: () => 'POST', resourceType: () => 'fetch' };
    const segundo = { method: () => 'POST', resourceType: () => 'fetch' };

    pagina.emit('request', primeiro);
    pagina.emit('response', { request: () => primeiro, status: () => 200 });
    pagina.emit('requestfinished', primeiro);
    pagina.emit('request', segundo);
    setTimeout(() => {
        pagina.emit('response', { request: () => segundo, status: () => 200 });
        pagina.emit('requestfinished', segundo);
    }, 90);

    const registros = await observar.aguardarConclusao({ timeoutMs: 500, silencioMs: 30 });
    assert.equal(registros.length, 2);
    assert.ok(registros.every(registro => registro.resultado === 'concluida-2xx'));
    observar.encerrar();
});

test('falha de modo rastreável se o POST permanece incompleto', async () => {
    const pagina = new EventEmitter();
    const observar = observarEscritas(pagina);
    pagina.emit('request', { method: () => 'POST', resourceType: () => 'fetch' });
    await assert.rejects(
        observar.aguardarConclusao({ timeoutMs: 75, silencioMs: 0 }),
        /1 requisição\(ões\) de escrita não finalizaram/,
    );
    const registros = observar.encerrar();
    assert.equal(registros[0].resultado, 'em-andamento');
});

test('remove todos os observadores depois de salvar', () => {
    const pagina = new EventEmitter();
    const observar = observarEscritas(pagina);
    assert.equal(pagina.listenerCount('request'), 1);
    observar.encerrar();
    for (const nome of ['request', 'response', 'requestfinished', 'requestfailed']) {
        assert.equal(pagina.listenerCount(nome), 0);
    }
});
