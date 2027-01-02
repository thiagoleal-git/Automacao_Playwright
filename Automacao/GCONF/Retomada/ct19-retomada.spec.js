// Recuperação pontual após criação ou edição confirmada da licença.
// Não faz parte da regressão BDD e não comprova uma nova criação.
const { test, expect } = require('@playwright/test');
const { abrirMonitorDeContratos } = require('../Recursos/monitor-de-contratos');
const { carregarMassaDoCiclo } = require('../Recursos/CicloDeContrato/massa');
const { consultarLicenca, editarLicenca, conferirEdicaoLicenca, publicarLicenca } = require('../Recursos/CicloDeContrato/licenca');
const { reajustarContrato } = require('../Recursos/CicloDeContrato/reajuste');
const { comissionarContrato } = require('../Recursos/CicloDeContrato/comissao');

test('Retomada CT19 após criação confirmada (não valida nova criação)', async ({ page }) => {
    test.setTimeout(180_000);
    expect(process.env.GCONF_CONTRATOS_E2E, 'Habilitação explícita para gravar em homologação').toBe('1');
    const etapa = process.env.GCONF_CT19_RETOMADA_ETAPA || 'apos-criacao';
    expect(['apos-criacao', 'apos-edicao'], 'Informe um ponto de retomada suportado').toContain(etapa);
    const massa = carregarMassaDoCiclo();
    const [id, numero, serie] = (process.env.GCONF_CT19_RETOMADA || '').split(':');
    expect(id, 'Informe ID confirmado pelo log da criação').toMatch(/^\d+$/);
    expect(numero, 'Informe o número do contrato da mesma criação').toMatch(/^\d+$/);
    expect(serie, 'Informe a série da mesma criação').toMatch(/^\d{4}$/);
    expect(massa.licenca.usuarios, 'A massa original deve conter a quantidade de usuários usada na criação').toBeDefined();
    const usuarios = massa.licenca.usuarios;
    const usuariosEditados = etapa === 'apos-edicao'
        ? process.env.GCONF_CT19_USUARIOS_EDITADOS
        : String(usuarios + 1);
    expect(usuariosEditados, 'Informe GCONF_CT19_USUARIOS_EDITADOS registrado na edição').toMatch(/^\d+$/);
    expect(Number(usuariosEditados) - usuarios).toBeGreaterThanOrEqual(1);
    expect(Number(usuariosEditados) - usuarios).toBeLessThanOrEqual(10);
    const dados = { id, numero, serie, usuarios: String(usuarios), usuariosEditados };
    console.log('RETOMADA_CT19 | ID=' + id + ' | CONTRATO=' + numero + ' | SERIE=' + serie);
    await test.info().attach('Identificação da retomada', { body: JSON.stringify({ ...dados, etapa }), contentType: 'application/json' });
    await abrirMonitorDeContratos(page);
    expect(new URL(page.url()).origin).toBe(new URL(massa.origemHomologacao).origin);
    await test.step('Consultar a licença pendente previamente criada', () => consultarLicenca(page, dados, 'Pendente', massa));
    if (etapa === 'apos-edicao') {
        await test.step('Conferir edição já gravada, sem salvar novamente', () => conferirEdicaoLicenca(page, dados, massa));
    } else {
        await test.step('Editar e reabrir a mesma licença, conferindo a massa original', () => editarLicenca(page, dados, massa));
    }
    console.log('RETOMADA_CT19 | EDICAO_CONFIRMADA');
    const reajustar = () => test.step('Reajustar e conferir a licença', () => reajustarContrato(page, massa, dados));
    const publicar = () => test.step('Publicar e confirmar Ativo', () => publicarLicenca(page, dados));
    if (massa.reajuste.situacao === 'Pendente') {
        await reajustar();
        console.log('RETOMADA_CT19 | REAJUSTE_CONFIRMADO');
        await publicar();
        console.log('RETOMADA_CT19 | PUBLICACAO_CONFIRMADA');
    } else {
        await publicar();
        console.log('RETOMADA_CT19 | PUBLICACAO_CONFIRMADA');
        await reajustar();
        console.log('RETOMADA_CT19 | REAJUSTE_CONFIRMADO');
    }
    await consultarLicenca(page, dados, 'Ativo');
    await test.step('Comissionar e reabrir o contrato', () => comissionarContrato(page, massa, dados));
    await consultarLicenca(page, dados, 'Ativo');
    console.log('RETOMADA_CT19 | ETAPAS_RESTANTES_CONFIRMADAS');
});
