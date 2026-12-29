const { expect } = require('@playwright/test');
const { loginGCONF } = require('./login');

async function abrirMonitorDeContratos(page) {
    await loginGCONF(page);
    await page.getByRole('button', { name: 'Monitor de Contratos', exact: true }).click();
    await expect(page.locator('#contract_monitor_table'), 'A grade do Monitor de Contratos deve aparecer')
        .toBeVisible();
}

const tabelaId = '#contract_monitor_table';
const semLinhasTexto = 'Nenhuma linha';

function tabelaDoMonitor(page) {
    return page.locator(tabelaId);
}

function formularioDoMonitor(page) {
    return page.locator('form').filter({
        has: page.getByRole('button', { name: 'Buscar', exact: true }),
    });
}

function linhasDeDados(tabela) {
    return tabela.getByRole('row').filter({ has: tabela.page().getByRole('gridcell') });
}

// O Codegen não inclui a URL da API. Dê preferência às transições da própria grade;
// só aceite a rede como alternativa em consulta fetch/XHR de contratos ou licenças.
function requisicaoDeConsulta(request) {
    return ['fetch', 'xhr'].includes(request.resourceType())
        && /(?:contrat|contract|licen[cçs])/i.test(new URL(request.url()).pathname);
}

async function observarGrade(tabela) {
    return tabela.evaluateHandle(raiz => {
        const seletorCarregamento = '.MuiDataGrid-loadingOverlay,[role="progressbar"],[aria-busy="true"]';
        const seletorResultados = '[role="rowgroup"],[data-rowindex],.MuiDataGrid-overlay,.MuiDataGrid-overlayWrapper';
        const estado = { atualizou: false, carregou: false };
        const estaCarregando = () => raiz.matches(seletorCarregamento)
            || Array.from(raiz.querySelectorAll(seletorCarregamento)).some(item => item.getClientRects().length > 0);
        const contemResultado = no => no.nodeType === Node.ELEMENT_NODE
            && (no.matches(seletorResultados) || no.querySelector(seletorResultados));
        const observador = new MutationObserver(mudancas => {
            estado.carregou ||= estaCarregando();
            estado.atualizou ||= mudancas.some(({ type, target, addedNodes, removedNodes }) =>
                type === 'childList' && (target.parentElement?.closest('[role="rowgroup"]')
                    || target.nodeType === Node.ELEMENT_NODE && target.matches('[role="rowgroup"],[data-rowindex]')
                    || [...addedNodes, ...removedNodes].some(contemResultado)));
        });
        observador.observe(raiz, { childList: true, subtree: true, attributes: true, attributeFilter: ['aria-busy'] });
        return {
            ler: () => ({ ...estado, carregando: estaCarregando() }),
            desligar: () => observador.disconnect(),
        };
    });
}

async function buscar(page) {
    const tabela = tabelaDoMonitor(page);
    const buscar = formularioDoMonitor(page).getByRole('button', { name: 'Buscar', exact: true });
    const observacao = await observarGrade(tabela);
    const pendentes = new Set();
    let concluidas = 0;
    let falhas = 0;
    const aoIniciar = request => {
        if (requisicaoDeConsulta(request)) {
            pendentes.add(request);
        }
    };
    const aoConcluir = async request => {
        if (!pendentes.has(request)) {
            return;
        }
        try {
            const resposta = await request.response();
            if (resposta?.ok()) {
                concluidas++;
            } else {
                falhas++;
            }
        } catch {
            falhas++;
        } finally {
            pendentes.delete(request);
        }
    };
    const aoFalhar = request => {
        if (pendentes.delete(request)) {
            falhas++;
        }
    };

    page.on('request', aoIniciar);
    page.on('requestfinished', aoConcluir);
    page.on('requestfailed', aoFalhar);
    try {
        await buscar.click();
        await expect.poll(async () => {
            const { atualizou, carregou, carregando } = await observacao.evaluate(estado => estado.ler());
            const linhas = await linhasDeDados(tabela).count();
            const vazio = await tabela.getByText(semLinhasTexto, { exact: true }).isVisible();
            return {
                processouBusca: Boolean(atualizou || carregou || concluidas > 0),
                resultadoRecebido: (linhas > 0) !== vazio,
                carregando,
                requisicoesPendentes: pendentes.size,
                requisicoesComFalha: falhas,
            };
        }, {
            timeout: 10000,
            message: 'Buscar deve atualizar o Monitor de Contratos e concluir com linhas ou estado vazio',
        }).toEqual({
            processouBusca: true,
            resultadoRecebido: true,
            carregando: false,
            requisicoesPendentes: 0,
            requisicoesComFalha: 0,
        });
    } finally {
        page.off('request', aoIniciar);
        page.off('requestfinished', aoConcluir);
        page.off('requestfailed', aoFalhar);
        await observacao.evaluate(estado => estado.desligar()).catch(() => {});
        await observacao.dispose();
    }
}

module.exports = { abrirMonitorDeContratos, tabelaDoMonitor, formularioDoMonitor, linhasDeDados, buscar };

