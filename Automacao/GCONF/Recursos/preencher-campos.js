// [DESCOBERTA] Define a ordem de preenchimento com base na categoria BDD.
// [VALIDAÇÃO] Positivo: caminho feliz em ordem estável; Negativo: ordem aleatória reproduzível.
// [EVIDÊNCIAS ESPERADAS] Log por CT com categoria, ordem e semente quando exploratório.
'use strict';
const { createHash, randomBytes } = require('node:crypto');
const { test } = require('@playwright/test');
const { codigoDoCenario } = require('./identificar-cenario');

const sementesPorTeste = new WeakMap();

function ordenarCampos(grupo, campos, { positivo, semente, codigo } = {}) {
    const itens = Object.entries(campos).map(([nome, preencher]) => ({ nome, preencher }));
    if (!positivo) {
        itens.sort((a, b) => {
            const chave = nome => createHash('sha256')
                .update(JSON.stringify([semente, codigo, grupo, nome])).digest();
            return chave(a.nome).compare(chave(b.nome));
        });
    }
    return itens;
}

async function preencherCamposEmOrdemVariada(grupo, campos) {
    const info = test.info();
    const codigo = codigoDoCenario(info.title) ?? info.title;
    const tags = Array.isArray(info.tags) ? info.tags : [];
    const positivo = tags.includes('@positivo') || /(?:^|\s)@positivo\b/.test(info.title);

    let semente = null;
    if (!positivo) {
        if (!sementesPorTeste.has(info)) {
            const valor = process.env.GCONF_SEMENTE_ORDEM?.trim() || randomBytes(8).toString('hex');
            sementesPorTeste.set(info, valor);
            info.annotations.push({ type: 'GCONF_SEMENTE_ORDEM', description: valor });
        }
        semente = sementesPorTeste.get(info);
    } else {
        info.annotations.push({
            type: 'GCONF_ORDEM_POSITIVA',
            description: 'Deterministica; dados do cadastro permanecem exclusivos por execução.',
        });
    }

    const ordenados = ordenarCampos(grupo, campos, { positivo, semente, codigo });
    console.log('[' + codigo + '] ' + (positivo ? 'POSITIVO (ordem fixa)' :
        'NEGATIVO/EXPLORATORIO (ordem variada, semente ' + semente + ')')
        + ' | ' + grupo + ': ' + ordenados.map(x => x.nome).join(' → '));

    await test.step('Preencher campos de ' + grupo, async () => {
        for (const item of ordenados) await test.step('Preencher ' + item.nome, item.preencher);
    });
}

module.exports = { preencherCamposEmOrdemVariada, ordenarCampos };
