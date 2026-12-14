// [DESCOBERTA] Matriz real no GCONFWEB: Demonstração/ACOM, Locação/ACOM,
// Venda/ACOM, Venda/próprio, Serviços/ACOM; Prime S observado em 2 de 157 licenças.
// [VALIDAÇÃO] Audita habilitação, visibilidade, obrigatoriedade e leitura para cada combinação.
// [EVIDÊNCIAS ESPERADAS] JSON por CT e comparativos Prime N x S, sem valores pessoais ou salvamento.
// ATENÇÃO: o banco comprova associação, não prova causalidade de habilitação na interface.
'use strict';

const { mkdirSync, writeFileSync } = require('node:fs');
const { join } = require('node:path');
const { When, Then } = require('playwright-bdd').createBdd();
const { expect, test } = require('@playwright/test');
const { padraoOpcao } = require('../../../Recursos/rotulos-opcoes');

const auditorias = new WeakMap();
const hospACOM = 'Data center ACOM';
const hospProprio = 'Data center próprio';
const combinacoesPorTipo = Object.freeze({
    'Demonstração': [hospACOM],
    'Locação': [hospACOM],
    'Venda': [hospACOM, hospProprio],
    'Serviços': [hospACOM],
});

function idCaso() {
    const match = test.info().title.match(/MONITOR-CT\d+/);
    if (!match) throw new Error('Cenário sem identificador MONITOR-CT para auditoria');
    return match[0];
}

function controle(page, id) {
    return page.locator('#' + id);
}

async function escolherOpcao(page, id, rotulo) {
    const alvo = controle(page, id);
    await expect(alvo, 'Seletor ausente: ' + id).toHaveCount(1);
    await expect(alvo, 'Seletor não visível: ' + id).toBeVisible();
    await expect(alvo, 'Seletor não habilitado: ' + id).toBeEnabled();
    await alvo.click();

    // Diagnóstico MONITOR-CT27 a CT30: a lista real exibe
    // "ACOM SISTEMAS CORPORATIVOS LTDA.", enquanto o Codegen usa
    // "ACOM SISTEMAS CORPORATIVOS". O padrão aceita ambos, sem
    // selecionar outras empresas com prefixos semelhantes.
    const padrao = padraoOpcao(rotulo, { aceitarLtda: id === 'lic_cd_empresa' });
    const porOpcao = page.getByRole('option', { name: padrao }).filter({ visible: true });
    const porLabel = page.getByLabel(padrao).filter({ visible: true });
    const candidata = porOpcao.or(porLabel);

    // Espera o carregamento do menu MUI e rejeita rótulos ambíguos.
    await expect(candidata,
        'Esperada exatamente uma opção visível em ' + id + ' para ' + rotulo)
        .toHaveCount(1, { timeout: 10000 });
    await candidata.click();
}

async function registrarEstado(page, contexto) {
    // Não captura os valores digitados, textos, CNPJs ou outros dados comerciais.
    const estado = await page.evaluate(() => {
        const controles = [...document.querySelectorAll('[id^="lic_"]')]
            .filter(el => el.matches(
                'input,select,textarea,[role="checkbox"],[role="combobox"],[role="spinbutton"],[role="switch"]'
            ))
            .map(el => {
                const wrapper = el.closest('.MuiFormControl-root');
                const visivel = el.getClientRects().length > 0
                    && getComputedStyle(el).visibility !== 'hidden'
                    && getComputedStyle(el).display !== 'none'
                    && el.getAttribute('type') !== 'hidden';
                return {
                    id: el.id,
                    tipo: el.getAttribute('type') || el.getAttribute('role')
                        || el.tagName.toLowerCase(),
                    visivel,
                    habilitado: !el.matches(':disabled')
                        && !el.disabled && el.getAttribute('aria-disabled') !== 'true',
                    somenteLeitura: Boolean(el.readOnly)
                        || el.getAttribute('aria-readonly') === 'true',
                    obrigatorioNativo: Boolean(el.required),
                    obrigatorioAria: el.getAttribute('aria-required') === 'true',
                    asteriscoVisual: Boolean(wrapper?.querySelector('.MuiFormLabel-asterisk')),
                    // Só registra o estado binário de Prime, nunca valores dos demais inputs.
                    primeMarcado: el.id === 'lic_fl_prime' ? Boolean(el.checked) : null,
                };
            });
        const calendarios = ['Day', 'Month', 'Year'].map(parte => ({
            parte,
            quantidade: [...document.querySelectorAll('[role="spinbutton"]')]
                .filter(el => el.getAttribute('aria-label') === parte
                    && el.getClientRects().length > 0).length,
        }));
        return { campos: controles, calendarios };
    });
    expect(estado.campos.length, 'Formulário não possui controles lic_ no DOM').toBeGreaterThan(0);
    const habilitados = estado.campos.filter(x => x.visivel && x.habilitado).length;
    const bloqueados = estado.campos.filter(x => x.visivel && !x.habilitado).length;
    console.log('[AUDITORIA-CONDICIONAL] ' + contexto
        + ' | controles DOM=' + estado.campos.length
        + ', visíveis habilitados=' + habilitados
        + ', visíveis bloqueados=' + bloqueados);
    return { contexto, ...estado };
}

function diferencas(primeN, primeS) {
    const a = new Map(primeN.campos.map(x => [x.id, x]));
    const b = new Map(primeS.campos.map(x => [x.id, x]));
    const ids = [...new Set([...a.keys(), ...b.keys()])].sort();
    const atributos = [
        'visivel', 'habilitado', 'somenteLeitura', 'obrigatorioNativo',
        'obrigatorioAria', 'asteriscoVisual',
    ];
    return ids.flatMap(id => {
        const alteracoes = atributos.filter(chave => a.get(id)?.[chave] !== b.get(id)?.[chave])
            .map(chave => ({ propriedade: chave, antes: a.get(id)?.[chave] ?? null,
                depois: b.get(id)?.[chave] ?? null }));
        return alteracoes.length ? [{ id, alteracoes }] : [];
    });
}

async function inspecionarPrime(page, tipo, hospedagem, destino) {
    const prime = controle(page, 'lic_fl_prime');
    await expect(prime, 'Checkbox Prime deve existir').toHaveCount(1);
    const elegivel = await prime.isVisible() && await prime.isEnabled();
    if (!elegivel) {
        destino.combinacoes.push({
            tipo, hospedagem, status: 'Prime não interativo nesta combinação',
            estado: await registrarEstado(page, tipo + '/' + hospedagem + '/Prime indisponível'),
        });
        return;
    }

    // Alterações apenas em formulário NOVO, sem clicar Salvar.
    await prime.uncheck();
    const antes = await registrarEstado(page, tipo + '/' + hospedagem + '/Prime=N');
    await prime.check();
    const depois = await registrarEstado(page, tipo + '/' + hospedagem + '/Prime=S');
    const mudancas = diferencas(antes, depois);
    destino.combinacoes.push({ tipo, hospedagem, status: 'comparado', primeN: antes,
        primeS: depois, diferencasPrime: mudancas });
    console.log('[AUDITORIA-CONDICIONAL] ' + tipo + '/' + hospedagem
        + ' | alterações de estado por Prime: '
        + (mudancas.map(x => x.id).join(', ') || 'nenhuma detectada'));
    // Restauração do estado inicial antes do próximo conjunto.
    await prime.uncheck();
}

async function persistirAuditoria(page, resultado) {
    resultado.observacao = 'Auditoria de metadados do formulário novo. '
        + 'Sem gravação, sem validação de persistência e sem diagnóstico automático de defeitos.';
    const json = JSON.stringify(resultado, null, 2);
    const pasta = join(process.cwd(), 'test-results');
    mkdirSync(pasta, { recursive: true });
    const nome = 'auditoria-condicional-' + resultado.ct + '.json';
    writeFileSync(join(pasta, nome), json, 'utf8');
    await test.info().attach(nome, {
        body: Buffer.from(json, 'utf8'), contentType: 'application/json',
    });
    console.log('[AUDITORIA-CONDICIONAL] Evidência: test-results\\' + nome);
}

When('audito os campos da Nova licença para o tipo {string} sem gravar',
    async ({ page }, tipo) => {
        const hospedagens = combinacoesPorTipo[tipo];
        expect(hospedagens, 'Tipo fora das combinações identificadas no GCONFWEB').toBeTruthy();
        // Navegação prévia já abriu Nova licença. Não usa editar licenças existentes.
        await expect(controle(page, 'lic_at_tipo_licenca')).toBeVisible();
        const resultado = {
            ct: idCaso(),
            bancoReferencia: 'GCONFWEB (comparação de combinações; sem consultas SQL durante o CT)',
            tipo, combinacoes: [],
            inicio: await registrarEstado(page, tipo + '/estado inicial'),
        };
        auditorias.set(page, resultado);
        try {
            // Pré-condição reproduzida do Codegen: selecionar empresa antes do tipo.
            // A empresa foi registrada na gravação; nenhuma licença será salva.
            const empresaReferencia = (process.env.GCONF_LICENCA_EMPRESA || '').trim()
                || 'ACOM SISTEMAS CORPORATIVOS';
            await escolherOpcao(page, 'lic_cd_empresa', empresaReferencia);
            resultado.aposEmpresa = await registrarEstado(page, tipo + '/empresa selecionada');
            await escolherOpcao(page, 'lic_at_tipo_licenca', tipo);
            resultado.aposTipo = await registrarEstado(page, tipo + '/selecionado');

            for (const hospedagem of hospedagens) {
                await escolherOpcao(page, 'lic_at_tipo_hospedagem', hospedagem);
                await inspecionarPrime(page, tipo, hospedagem, resultado);
            }
        } finally {
            // Mesmo em falha, conserva as descobertas concluídas e identifica possível bloqueio.
            await persistirAuditoria(page, resultado);
        }
    });

Then('devo possuir evidências das combinações condicionais sem salvar licença',
    async ({ page }) => {
        const resultado = auditorias.get(page);
        expect(resultado, 'Auditoria não foi realizada').toBeTruthy();
        expect(resultado.combinacoes.length, 'Nenhuma combinação inspecionada')
            .toBeGreaterThan(0);
        expect(resultado.combinacoes.length,
            'Nem todas as hospedagens observadas no banco foram verificadas')
            .toBe(combinacoesPorTipo[resultado.tipo].length);
        // O teste garante execução da auditoria, não que Prime altere campos.
        expect(resultado.observacao).toMatch(/Sem gravação/);
    });
