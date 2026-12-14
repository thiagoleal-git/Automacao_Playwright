const fs = require('node:fs');
const path = require('node:path');
const { elementos_Login } = require('./localizadores');

function dadosGCONF() {
    const arquivo = path.join(__dirname, '../../Config_Geral/Variaveis/dados_acesso.local.json');
    const local = fs.existsSync(arquivo)
        ? JSON.parse(fs.readFileSync(arquivo, 'utf8')).GCONF ?? {}
        : {};

    return {
        url: process.env.GCONF_URL || local.url,
        usuario: process.env.GCONF_USUARIO || local.usuario,
        senha: process.env.GCONF_SENHA || local.senha,
    };
}

async function preencherLogin(page, url, usuario, senha) {
    if (!url || !usuario || !senha) {
        throw new Error('Configure GCONF_URL, GCONF_USUARIO e GCONF_SENHA ou o arquivo local indicado no README.');
    }

    const campos = elementos_Login.LOGIN;
    await page.goto(url);
    await page.locator(campos.campo_usuario).fill(usuario);
    await page.locator(campos.campo_senha).fill(senha);
    await page.getByRole(campos.botao_acessar.role, { name: campos.botao_acessar.name, exact: true }).click();
}

async function loginGCONF(page) {
    const { url, usuario, senha } = dadosGCONF();
    await preencherLogin(page, url, usuario, senha);
}

async function loginInvalido(page, usuario, senha) {
    await preencherLogin(page, dadosGCONF().url, usuario, senha);
}

// Testa entradas inválidas sem reaproveitar um usuário real ou enviar credenciais válidas.
// Campos vazios podem deixar o botão desabilitado: isso é um resultado válido de bloqueio.
async function tentarLoginInvalido(page, usuario, senha, { porEnter = false } = {}) {
    const { url } = dadosGCONF();
    if (!url) throw new Error('Configure GCONF_URL ou a URL no arquivo local de homologação.');
    const campos = elementos_Login.LOGIN;
    await page.goto(url);
    await page.locator(campos.campo_usuario).fill(usuario);
    await page.locator(campos.campo_senha).fill(senha);
    const botao = page.getByRole(campos.botao_acessar.role, {
        name: campos.botao_acessar.name, exact: true,
    });
    if (porEnter) {
        await page.locator(campos.campo_senha).press('Enter');
    } else if (await botao.isEnabled()) {
        await botao.click();
    }
}

// Fluxo de teclado com credenciais válidas, sem registrar usuário/senha em evidências.
async function loginGCONFPorEnter(page) {
    const { url, usuario, senha } = dadosGCONF();
    if (!url || !usuario || !senha) {
        throw new Error('Configure GCONF_URL, GCONF_USUARIO e GCONF_SENHA em homologação.');
    }
    await page.goto(url);
    await page.locator(elementos_Login.LOGIN.campo_usuario).fill(usuario);
    const campoSenha = page.locator(elementos_Login.LOGIN.campo_senha);
    await campoSenha.fill(senha);
    await campoSenha.press('Enter');
}

module.exports = { dadosGCONF, loginGCONF, loginInvalido, tentarLoginInvalido, loginGCONFPorEnter };
