// [VALIDAÇÃO] Telemetria de salvamento sem dados sigilosos e sem browser real.
// Entrada: eventos Playwright simulados. Saída: método/status/tipo, sem URL ou payload.
const { test } = require('node:test');
const assert = require('node:assert/strict');
const { EventEmitter } = require('node:events');
const { observarEscritas } = require('../Recursos/telemetria-salvamento');

test('registra requisições mutáveis e seus códigos HTTP sem dados de clientes', () => {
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
    pagina.emit('response', { request: () => req, status: () => 200, ok: () => true });
    const eventos = observar.encerrar();

    assert.equal(eventos.length, 1);
    assert.deepEqual(eventos[0], {
        ordem: 1, metodo: 'PUT', tipo: 'fetch',
        status_http: 200, resultado: 'resposta-2xx',
    });
    const serializado = JSON.stringify(eventos);
    assert.doesNotMatch(serializado, /CNPJ|senha|exemplo.invalid/);
});

test('identifica resposta não-2xx e falha de rede sem inventar persistência', () => {
    const pagina = new EventEmitter();
    const observar = observarEscritas(pagina);
    const req1 = { method: () => 'POST', resourceType: () => 'xhr' };
    const req2 = { method: () => 'PATCH', resourceType: () => 'fetch' };
    pagina.emit('request', req1);
    pagina.emit('response', { request: () => req1, status: () => 422, ok: () => false });
    pagina.emit('request', req2);
    pagina.emit('requestfailed', req2);
    const eventos = observar.encerrar();
    assert.equal(eventos[0].status_http, 422);
    assert.equal(eventos[0].resultado, 'resposta-nao-2xx');
    assert.equal(eventos[1].resultado, 'falha-de-rede');
    assert.equal(eventos[1].status_http, null);
});

test('remove observadores após salvar, sem coletar requests de outros passos', () => {
    const pagina = new EventEmitter();
    const observar = observarEscritas(pagina);
    assert.equal(pagina.listenerCount('request'), 1);
    observar.encerrar();
    assert.equal(pagina.listenerCount('request'), 0);
    assert.equal(pagina.listenerCount('response'), 0);
    assert.equal(pagina.listenerCount('requestfailed'), 0);
    pagina.emit('request', { method: () => 'DELETE', resourceType: () => 'fetch' });
});
