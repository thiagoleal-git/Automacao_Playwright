const { createHash, randomBytes } = require('node:crypto');
const { test } = require('@playwright/test');
const { codigoDoCenario } = require('./identificar-cenario');

const sementesPorTeste = new WeakMap();

async function preencherCamposEmOrdemVariada(grupo, campos) {
    const teste = test.info();
    if (!sementesPorTeste.has(teste)) {
        const semente = process.env.GCONF_SEMENTE_ORDEM?.trim() || randomBytes(8).toString('hex');
        sementesPorTeste.set(teste, semente);
        // A anotação aparece no HTML e permite repetir a ordem de preenchimento.
        teste.annotations.push({ type: 'GCONF_SEMENTE_ORDEM', description: semente });
    }

    const semente = sementesPorTeste.get(teste);
    const codigo = codigoDoCenario(teste.title) ?? teste.title;
    const camposOrdenados = Object.entries(campos).map(([nome, preencher]) => ({
        nome,
        preencher,
        prioridade: createHash('sha256')
            .update(JSON.stringify([semente, codigo, grupo, nome]))
            .digest(),
    }));
    // As prioridades dão uma ordem reproduzível sem fixar os dados do formulário.
    camposOrdenados.sort((a, b) => a.prioridade.compare(b.prioridade));

    const ordem = camposOrdenados.map(campo => campo.nome).join(' → ');
    console.log(`[${codigo}] Ordem de ${grupo} | semente ${semente} | ${ordem}`);
    await test.step(`Preencher campos de ${grupo}`, async () => {
        for (const campo of camposOrdenados) {
            await test.step(`Preencher ${campo.nome}`, campo.preencher);
        }
    });
}

module.exports = { preencherCamposEmOrdemVariada };
