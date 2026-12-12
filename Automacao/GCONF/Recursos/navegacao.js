// Navegação central do GCONF. Não descarta formulários nem ignora erros de UI.
const { expect, test } = require('@playwright/test');
const { registrarNoCenario } = require('./identificar-cenario');

// Estrutura confirmada no menu lateral do GCONF (evidência visual de homologação).
const menusPrincipais = new Set(['Dashboard', 'Monitor de Contratos']);
const submenusCadastros = new Set(['Sistemas', 'Aplicativos', 'Tipos de Serviço', 'Serviços']);

function validarNivelMenu(nome, dentroDeCadastros) {
    if (menusPrincipais.has(nome) && dentroDeCadastros) {
        throw new Error('Estrutura de navegação inválida: "' + nome
            + '" é menu principal e não pertence a Cadastros.');
    }
    if (submenusCadastros.has(nome) && !dentroDeCadastros) {
        throw new Error('Estrutura de navegação inválida: "' + nome
            + '" pertence ao submenu Cadastros.');
    }
}

function alvosSemanticos(page, nome) {
    // Botões, links e itens de menu são equivalentes de navegação, não elementos arbitrários.
    return page.getByRole('button', { name: nome, exact: true })
        .or(page.getByRole('link', { name: nome, exact: true }))
        .or(page.getByRole('menuitem', { name: nome, exact: true }))
        .or(page.getByRole('tab', { name: nome, exact: true }))
        .filter({ visible: true });
}

async function identificarDestino(page, nome) {
    const alvos = alvosSemanticos(page, nome);
    const quantidade = await alvos.count();
    if (quantidade > 1) {
        throw new Error('Navegação ambígua para "' + nome + '": ' + quantidade + ' controles visíveis.');
    }
    if (quantidade === 1) return alvos;

    // Alguns menus usam elementos com texto clicável sem role acessível.
    const texto = page.getByText(nome, { exact: true }).filter({ visible: true });
    const encontrados = await texto.count();
    if (encontrados > 1) {
        throw new Error('Navegação ambígua para "' + nome + '": ' + encontrados + ' textos visíveis.');
    }
    return encontrados === 1 ? texto : null;
}

async function tratarAvisosInformativos(page) {
    // Um teste recebe seu próprio contexto/página; nunca tenta descartar edições de outro CT.
    // Fecha somente avisos informativos identificados, sem clicar em Salvar/Descartar/Excluir.
    const dialogos = page.getByRole('dialog').or(page.getByRole('alertdialog')).filter({ visible: true });
    const quantidade = await dialogos.count();
    for (let indice = 0; indice < quantidade; indice++) {
        const dialogo = dialogos.nth(indice);
        const titulo = (await dialogo.getByRole('heading').allTextContents()).join(' ');
        const informativo = /boas[- ]vindas|novidades|aviso|comunicado|informações|atualização/i.test(titulo);
        const fechar = dialogo.getByRole('button', { name: /^(Fechar|Entendi|OK|Continuar)$/i });
        if (informativo && await fechar.count() === 1 && await fechar.isEnabled()) {
            await fechar.click();
            await expect(dialogo).toBeHidden();
            registrarNoCenario('Aviso informativo fechado antes de navegar: ' + titulo.slice(0, 65));
            continue;
        }
        throw new Error('Há um diálogo aberto após o login que não é seguro fechar automaticamente. '
            + 'Inspecione a evidência; nenhum cadastro ou confirmação foi descartado.');
    }
}

async function descobrirEmSecoesExpansiveis(page, nome) {
    // Varre apenas acordeões da navegação: expande e restaura cada seção sem
    // navegar a outra página e sem depender de nomes presumidos de submenus.
    const menu = page.locator('nav, aside, [role="navigation"], .MuiDrawer-root');
    const controles = await menu.locator('button[aria-expanded="false"]')
        .filter({ visible: true }).all();
    for (const controle of controles.slice(0, 12)) {
        if (page.isClosed()) break;
        try {
            if (!await controle.isVisible() || await controle.getAttribute('aria-expanded') !== 'false') continue;
            await controle.click();
            const destino = await identificarDestino(page, nome);
            if (destino) return destino;
            if (await controle.getAttribute('aria-expanded') === 'true') await controle.click();
        } catch (erro) {
            // Se o menu remontou um acordeão, prossegue a busca pelos demais.
            registrarNoCenario('Acordeão de navegação remapeado: ' + (erro.name || 'erro'));
        }
    }
    return null;
}

async function diagnosticarDestinoAusente(page, nome) {
    if (page.isClosed()) {
        throw new Error('A página do GCONF foi fechada antes de localizar "' + nome + '". '
            + 'Verifique o relatório e se houve encerramento externo do navegador.');
    }
    const botoes = (await page.getByRole('button').filter({ visible: true }).allTextContents())
        .map(texto => texto.trim()).filter(Boolean).slice(0, 30);
    throw new Error('Destino "' + nome + '" não encontrado no menu atualmente aberto. '
        + 'Botões visíveis: ' + (botoes.join(' | ') || '(nenhum)') + '. '
        + 'Verifique a rota real na gravação; não utilizar um clique aproximado.');
}

async function abrirSecaoCadastros(page) {
    const cadastros = page.getByRole('button', { name: 'Cadastros', exact: true });
    await expect(cadastros, 'O menu Cadastros precisa estar disponível após o login').toBeVisible();
    // Se estiver explicitamente expandido, clicar novamente o fecharia.
    if (await cadastros.getAttribute('aria-expanded') !== 'true') {
        await cadastros.click();
    }
}

async function abrirDestino(page, nome, { dentroDeCadastros = true } = {}) {
    validarNivelMenu(nome, dentroDeCadastros);
    return test.step('Navegar até ' + nome, async () => {
        if (page.isClosed()) {
            throw new Error('Página fechada antes de iniciar a navegação para ' + nome);
        }
        await tratarAvisosInformativos(page);
        let destino = await identificarDestino(page, nome);
        if (!destino && dentroDeCadastros) {
            await abrirSecaoCadastros(page);
            destino = await identificarDestino(page, nome);
            if (!destino) {
                // A expansão da seção pode ter animação/atualização assíncrona.
                try {
                    await expect(alvosSemanticos(page, nome)).toBeVisible({ timeout: 4000 });
                } catch {
                    // A captura de diagnóstico abaixo diferencia rota inexistente de timeout.
                }
                destino = await identificarDestino(page, nome);
            }
        }
        // Menus principais não dependem de expandir Cadastros nem outros acordeões.
        if (!destino && dentroDeCadastros) destino = await descobrirEmSecoesExpansiveis(page, nome);
        if (!destino) await diagnosticarDestinoAusente(page, nome);
        await expect(destino, 'A opção ' + nome + ' precisa estar visível e habilitada').toBeEnabled();
        await destino.click();
        registrarNoCenario('Menu aberto: ' + nome);
    });
}

module.exports = { abrirDestino, tratarAvisosInformativos, validarNivelMenu };
