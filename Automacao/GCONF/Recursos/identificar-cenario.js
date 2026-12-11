const { test } = require('@playwright/test');

function codigoDoCenario(titulo) {
    return titulo.match(/^([A-Z][A-Z0-9]*(?:-[A-Z0-9]+)*-CT\d{2,})(?=\s|$)/i)?.[1].toUpperCase();
}

function registrarNoCenario(mensagem) {
    const { title } = test.info();
    const codigo = codigoDoCenario(title) ?? title;
    console.log(`[${codigo}] ${mensagem}`);
}

module.exports = { codigoDoCenario, registrarNoCenario };
