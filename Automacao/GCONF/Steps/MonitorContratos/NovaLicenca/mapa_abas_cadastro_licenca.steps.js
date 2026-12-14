// [DESCOBERTA] Investiga TODAS as abas observadas no Codegen de Nova licença.
// [VALIDAÇÃO] Compara campos visíveis/habilitados/obrigatórios no Prime N e S.
// [EVIDÊNCIAS ESPERADAS] JSON com matriz de campos e pesquisa Incluir Empresa sem gravar.
// NÃO preenche dados reais, NÃO confirma vínculo, NÃO pressiona Salvar.
'use strict';
const { mkdirSync, writeFileSync } = require('node:fs');
const { join } = require('node:path');
const { When, Then } = require('playwright-bdd').createBdd();
const { expect, test } = require('@playwright/test');
const { padraoOpcao } = require('../../../Recursos/rotulos-opcoes');

const estados = new WeakMap();
const abas = Object.freeze(['Cadastro', 'Plugins', 'Everest 4.0', 'FollowUp']);

function identificado() {
    const codigo = test.info().title.match(/MONITOR-CT\d+/);
    if (!codigo) throw new Error('A auditoria exige um CT com ID MONITOR-CT');
    return codigo[0];
}

async function clicarAba(page, nome) {
    const aba = page.getByRole('tab', { name: nome, exact: true }).filter({ visible: true });
    await expect(aba, 'A aba ' + nome + ' precisa existir no cadastro').toHaveCount(1);
    await expect(aba).toBeEnabled();
    await aba.click();
    await expect(aba).toHaveAttribute('aria-selected', 'true');
}

async function escolherEmpresa(page) {
    const empresa = (process.env.GCONF_LICENCA_EMPRESA || '').trim()
        || 'ACOM SISTEMAS CORPORATIVOS';
    const campo = page.locator('#lic_cd_empresa');
    await expect(campo).toBeVisible();
    await expect(campo).toBeEnabled();
    await campo.click();
    // A gravação abrevia a razão social; a interface também pode mostrar LTDA.
    const regex = padraoOpcao(empresa, { aceitarLtda: true });
    const opcoes = page.getByRole('option', { name: regex }).filter({ visible: true });
    const labels = page.getByLabel(regex).filter({ visible: true });
    const encontrada = opcoes.or(labels);
    await expect(encontrada, 'Empresa de teste deve ser identificada de forma inequívoca')
        .toHaveCount(1, { timeout: 10000 });
    await encontrada.click();
}

async function coletarCampos(page, identificacao, selecionarDialogoPesquisa = false) {
    // Captura apenas metadados de estrutura; não lê value/texto preenchido.
    const resultado = await page.evaluate((pesquisa) => {
        const visivel = el => Boolean(el && el.getClientRects().length)
            && getComputedStyle(el).display !== 'none'
            && getComputedStyle(el).visibility !== 'hidden';
        const formulario = document.getElementById('lic_at_tipo_licenca');
        const dialogoCadastro = formulario?.closest('[role="dialog"], .MuiDialog-paper, .MuiDrawer-paper');
        const pesquisaCampo = [...document.querySelectorAll('input')]
            .find(el => el.getAttribute('placeholder') === 'Digite pelo menos 3 caracteres'
                && visivel(el));
        const dialogoPesquisa = pesquisaCampo?.closest('[role="dialog"], .MuiDialog-paper, .MuiDrawer-paper');
        const raiz = pesquisa && dialogoPesquisa ? dialogoPesquisa : (dialogoCadastro || document.body);
        const campos = [...raiz.querySelectorAll(
            'input,select,textarea,[role="combobox"],[role="switch"],[role="spinbutton"],[role="checkbox"]'
        )].filter(visivel).filter(el => el.getAttribute('type') !== 'hidden');
        const lista = campos.map((el, i) => {
            const id = el.id || null;
            const role = el.getAttribute('role') || null;
            const nome = el.getAttribute('name') || null;
            const label = id ? raiz.querySelector('label[for="' + CSS.escape(id) + '"]') : null;
            const textoLabel = (label?.textContent || '').replace(/\*/g, '').trim();
            // Nunca registrar nomes de cliente/CNPJ; apenas rótulos sem números longos.
            const rotulo = textoLabel && !/\d{3}/.test(textoLabel)
                ? textoLabel.slice(0, 70) : null;
            const pai = el.closest('.MuiFormControl-root');
            return {
                chave: id || nome || (role || el.tagName.toLowerCase()) + '-sem-id-' + i,
                id, nome, rotulo,
                tipo: el.getAttribute('type') || el.tagName.toLowerCase(),
                role,
                habilitado: !el.matches(':disabled') && !el.disabled
                    && el.getAttribute('aria-disabled') !== 'true',
                somenteLeitura: Boolean(el.readOnly)
                    || el.getAttribute('aria-readonly') === 'true',
                obrigatorio: Boolean(el.required)
                    || el.getAttribute('aria-required') === 'true'
                    || Boolean(pai?.querySelector('.MuiFormLabel-asterisk')),
            };
        });
        // Cabeçalhos da seção Empresas da licença: Regime e % Rateio
        // são dados de grade, não necessariamente controles lic_*.
        const colunasGrade = [...raiz.querySelectorAll('[role="columnheader"]')]
            .filter(visivel)
            .map(el => (el.textContent || '').replace(/\s+/g, ' ').trim().slice(0, 70))
            .filter(Boolean);
        return { totalControles: lista.length, campos: lista, colunasGrade };
    }, selecionarDialogoPesquisa);
    return { identificacao, ...resultado };
}

function comparar(a, b) {
    const esquerdo = new Map(a.campos.map(x => [x.chave, x]));
    const direito = new Map(b.campos.map(x => [x.chave, x]));
    const chaves = [...new Set([...esquerdo.keys(), ...direito.keys()])].sort();
    const propriedades = ['habilitado', 'somenteLeitura', 'obrigatorio'];
    return chaves.flatMap(chave => {
        const c1 = esquerdo.get(chave);
        const c2 = direito.get(chave);
        if (!c1 || !c2) return [{
            chave, alteracao: c1 ? 'ausente_no_prime_S' : 'novo_no_prime_S',
        }];
        const alteracoes = propriedades.filter(p => c1[p] !== c2[p])
            .map(p => ({ propriedade: p, antes: c1[p], depois: c2[p] }));
        return alteracoes.length ? [{ chave, alteracoes }] : [];
    });
}

async function gravar(dados) {
    // O JSON é parcial se a interface não disponibilizar uma aba.
    const destino = join(process.cwd(), 'test-results');
    mkdirSync(destino, { recursive: true });
    const arquivo = 'auditoria-abas-' + dados.ct + '.json';
    const texto = JSON.stringify(dados, null, 2);
    writeFileSync(join(destino, arquivo), texto, 'utf8');
    await test.info().attach(arquivo, {
        body: Buffer.from(texto, 'utf8'),
        contentType: 'application/json',
    });
    console.log('[AUDITORIA-ABAS] Evidência test-results\\' + arquivo);
}

When('audito abas e campos condicionais da Nova licença sem salvar', async ({ page }) => {
    const resultado = {
        ct: identificado(),
        objetivo: 'Preparar cadastro completo; identificar campos reais em todas as abas',
        modo: 'SEM ESCRITA',
        capturas: [],
        diferencasPrime: [],
        pesquisaEmpresa: null,
    };
    estados.set(page, resultado);
    try {
        await clicarAba(page, 'Cadastro');
        await escolherEmpresa(page);
        const prime = page.locator('#lic_fl_prime');
        await expect(prime, 'Controle Prime precisa ser único').toHaveCount(1);
        await expect(prime).toBeVisible();
        await expect(prime).toBeEnabled();

        for (const marcado of [false, true]) {
            await clicarAba(page, 'Cadastro');
            await prime.setChecked(marcado);
            await expect(prime).toBeChecked({ checked: marcado });
            for (const nome of abas) {
                await clicarAba(page, nome);
                const capturada = await coletarCampos(page, nome + '/Prime=' + (marcado ? 'S' : 'N'));
                resultado.capturas.push({
                    aba: nome, prime: marcado ? 'S' : 'N', ...capturada,
                });
                console.log('[AUDITORIA-ABAS] ' + nome + ', Prime=' + (marcado ? 'S' : 'N')
                    + ', controles visíveis=' + capturada.totalControles);
            }
        }

        for (const nome of abas) {
            const n = resultado.capturas.find(x => x.aba === nome && x.prime === 'N');
            const s = resultado.capturas.find(x => x.aba === nome && x.prime === 'S');
            if (n && s) resultado.diferencasPrime.push({ aba: nome, campos: comparar(n, s) });
        }

        // Inspeção da pesquisa de empresa sem selecionar CNPJ e sem confirmar.
        await clicarAba(page, 'Cadastro');
        await prime.uncheck();
        const incluir = page.getByRole('button', { name: 'Incluir Empresa', exact: true })
            .filter({ visible: true });
        if (await incluir.count() === 1 && await incluir.isEnabled()) {
            await incluir.click();
            resultado.pesquisaEmpresa = await coletarCampos(page, 'Incluir Empresa - pesquisa', true);
            const pesquisa = page.getByRole('textbox', { name: 'Digite pelo menos 3 caracteres' });
            const modalPesquisa = page.getByRole('dialog').filter({ has: pesquisa });
            if (await modalPesquisa.count() === 1) {
                const fechar = modalPesquisa.getByRole('button',
                    { name: 'Fechar', exact: true }).filter({ visible: true });
                if (await fechar.count() === 1) {
                    await fechar.click();
                    resultado.pesquisaEmpresa.fechamentoSeguro = true;
                } else {
                    resultado.pesquisaEmpresa.fechamentoSeguro = false;
                }
            } else {
                // Sem alvo inequívoco, não clicar em um Fechar que pode
                // pertencer ao cadastro principal. A página é descartada.
                resultado.pesquisaEmpresa.fechamentoSeguro = false;
            }
        } else {
            resultado.pesquisaEmpresa = { indisponivel: true,
                motivo: 'Ação Incluir Empresa não estava única e habilitada' };
        }
        resultado.conclusao = 'Mapeamento da interface executado; nenhum salvamento';
    } catch (erro) {
        resultado.erro = { nome: erro.name, mensagem: String(erro.message).slice(0, 900) };
        throw erro;
    } finally {
        await gravar(resultado);
    }
});

Then('todas as abas devem ter inventários comparáveis para Prime N e S', async ({ page }) => {
    const dados = estados.get(page);
    expect(dados, 'Resultado da auditoria deve estar disponível').toBeTruthy();
    for (const nome of abas) {
        for (const prime of ['N', 'S']) {
            expect(dados.capturas.find(x => x.aba === nome && x.prime === prime),
                'Falta inventário da aba ' + nome + ' com Prime ' + prime).toBeTruthy();
        }
    }
    expect(dados.diferencasPrime.length).toBe(abas.length);
    expect(dados.conclusao).toMatch(/nenhum salvamento/);
});
