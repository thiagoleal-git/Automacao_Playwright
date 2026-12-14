const { expect, test } = require('@playwright/test');
const { createBdd } = require('playwright-bdd');
const { entrarNoMenu, permiteLicenca } = require('../../../Recursos/fluxos-cadastro');
const { registrarNoCenario } = require('../../../Recursos/identificar-cenario');
const { carregarMassaDoCiclo, gerarDadosDoCiclo } = require('../../../Recursos/CicloDeContrato/massa');
const { criarLicenca, consultarLicenca, editarLicenca, publicarLicenca } = require('../../../Recursos/CicloDeContrato/licenca');
const { reajustarContrato } = require('../../../Recursos/CicloDeContrato/reajuste');
const { comissionarContrato } = require('../../../Recursos/CicloDeContrato/comissao');

const { Given, When, Then } = createBdd();
const ciclos = new WeakMap();

Given('que o ciclo de contrato está habilitado com dados de homologação', async ({ page }) => {
    test.skip(process.env.GCONF_CONTRATOS_E2E !== '1',
        'Configure a massa de homologação e habilite GCONF_CONTRATOS_E2E=1 para executar o ciclo com gravações.');
    permiteLicenca();
    test.setTimeout(360_000);
    ciclos.set(page, { massa: carregarMassaDoCiclo(), dados: gerarDadosDoCiclo() });
});

Given('que acesso o Monitor de Contratos para executar o ciclo completo', async ({ page }) => {
    const { massa } = ciclos.get(page);
    await entrarNoMenu(page, 'Monitor de Contratos');
    expect(new URL(page.url()).origin, 'O Monitor deve abrir na origem de homologação configurada')
        .toBe(new URL(massa.origemHomologacao).origin);
});

When('crio uma licença para o novo contrato de teste', async ({ page }) => {
    const { massa, dados } = ciclos.get(page);
    registrarNoCenario(`Contrato de teste | número ${dados.numero} | série ${dados.serie}`);
    dados.id = await criarLicenca(page, massa, dados);
    test.info().annotations.push({ type: 'GCONF_LICENCA_CRIADA', description: String(dados.id) });
    registrarNoCenario(`Licença criada | ID ${dados.id} | contrato ${dados.numero} | série ${dados.serie}`);
    await test.info().attach('Identificação dos dados sintéticos', {
        body: JSON.stringify({ idLicenca: dados.id, numero: dados.numero, serie: dados.serie }),
        contentType: 'application/json',
    });
});

Then('encontro a licença pendente pelo identificador criado', async ({ page }) => {
    const { dados } = ciclos.get(page);
    await consultarLicenca(page, dados, 'Pendente');
});

When('altero a quantidade de usuários da mesma licença', async ({ page }) => {
    const { dados } = ciclos.get(page);
    await editarLicenca(page, dados);
});

When('reajusto e publico a licença na ordem permitida pela situação do contrato', async ({ page }) => {
    const { massa, dados } = ciclos.get(page);
    const reajustar = () => test.step('Aplicar e conferir o reajuste no contrato criado',
        () => reajustarContrato(page, massa, dados));
    const publicar = () => test.step('Publicar e conferir a situação da licença criada',
        () => publicarLicenca(page, dados));
    if (massa.reajuste.situacao === 'Pendente') {
        await reajustar();
        await publicar();
    } else {
        await publicar();
        await reajustar();
    }
});

When('cadastro a comissão percentual para o mesmo contrato ativo', async ({ page }) => {
    const { massa, dados } = ciclos.get(page);
    await consultarLicenca(page, dados, 'Ativo');
    await comissionarContrato(page, massa, dados);
});

Then('o Monitor de Contratos continua mostrando a licença ativa criada no cenário', async ({ page }) => {
    const { dados } = ciclos.get(page);
    await consultarLicenca(page, dados, 'Ativo');
});
