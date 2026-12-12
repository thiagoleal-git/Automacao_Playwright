const { Given, When, Then } = require('playwright-bdd').createBdd();
const { expect, test } = require('@playwright/test');
const {
  entrarNoCadastro, permiteGravacao, habilitarExploratorios, nomeUnico,
  inteiroAleatorio, preencherVariado, mudarCheckbox, selecionarOpcao,
  procurarEEditar, registrarDados, conferirRejeicao, valorAmbiente,
} = require('../../../Recursos/fluxos-cadastro');
const estado = new WeakMap();
const campo = (page,id) => page.locator('#'+id);
const aba = (page,nome) => page.getByRole('tab',{name:nome,exact:true});
const caixa = (page,nome) => page.getByRole('checkbox',{name:nome,exact:true});

Given('que acesso o cadastro de tipos de serviço no GCONF', async ({page}) => {
  permiteGravacao();
  await entrarNoCadastro(page,'Tipos de Serviço');
  await expect(page.getByRole('button',{name:'Novo tipo de serviço'})).toBeVisible();
});
When('preparo um novo tipo de serviço com dados aleatórios válidos', async ({page}) => {
  permiteGravacao();
  const dados={descricao:nomeUnico('QA TIPO SERVICO'),procedimento:nomeUnico('PROC QA'),email: 'qa+'+inteiroAleatorio(100000,999999)+'@example.org'};
  estado.set(page,dados);
  await page.getByRole('button',{name:'Novo tipo de serviço'}).click();
  await preencherVariado('Novo tipo serviço',{
    descricao:()=>campo(page,'ds_tipo_servico').fill(dados.descricao),
    procedimento:()=>campo(page,'ds_procedimento').fill(dados.procedimento),
    email:()=>campo(page,'email_notificacao').fill(dados.email),
  });
  registrarDados('Tipo de serviço criado para teste',{descricao:dados.descricao});
});
When('defino as opções de integração {string} e {string}', async ({page},licenca,inventti) => {
  await aba(page,'Integração API').click();
  await mudarCheckbox(page,'Validar licença de uso',licenca==='marcada');
  await mudarCheckbox(page,'Integrar NFE API Inventti',inventti==='marcada');
  const dados=estado.get(page); dados.licenca=licenca==='marcada';dados.inventti=inventti==='marcada';
});
When('informo dados de integração de homologação', async ({page}) => {
  const usuario=valorAmbiente('GCONF_INTEGRACAO_USUARIO');
  const senha=valorAmbiente('GCONF_INTEGRACAO_SENHA');
  test.skip(!usuario||!senha,'Informe GCONF_INTEGRACAO_USUARIO e GCONF_INTEGRACAO_SENHA; nunca use senhas da gravação');
  await aba(page,'Integração API').click();
  await preencherVariado('Credenciais de integração',{
    usuario:()=>campo(page,'nm_usuario_acesso').fill(usuario),
    senha:()=>campo(page,'sa_usuario_acesso').fill(senha),
    endpoint:()=>campo(page,'nm_endpoint_acesso').fill(valorAmbiente('GCONF_INTEGRACAO_ENDPOINT')),
  });
});
When('salvo o tipo de serviço', async ({page})=>{
  await page.getByRole('button',{name:'Salvar',exact:true}).click();
  await expect(page.getByText(/Tipo de Serviço Cadastrado/i)).toBeVisible();
});
Then('o tipo de serviço deve aparecer na listagem',async ({page})=>{
  const dados=estado.get(page);
  await expect(page.getByRole('gridcell',{name:dados.descricao,exact:true})).toBeVisible();
});
When('reabro o tipo de serviço gerado nesta execução',async ({page})=>{
  const dados=estado.get(page);
  await procurarEEditar(page,dados.descricao,'#ds_tipo_servico');
});
Then('os dados do tipo de serviço devem permanecer gravados',async ({page})=>{
  const dados=estado.get(page);
  await expect(campo(page,'ds_tipo_servico')).toHaveValue(dados.descricao);
  await expect(campo(page,'ds_procedimento')).toHaveValue(dados.procedimento);
  await expect(campo(page,'email_notificacao')).toHaveValue(dados.email);
  if ('licenca' in dados) {
    await aba(page,'Integração API').click();
    await expect(caixa(page,'Validar licença de uso')).toBeChecked({checked:dados.licenca});
    await expect(caixa(page,'Integrar NFE API Inventti')).toBeChecked({checked:dados.inventti});
  }
});
When('altero as opções de integração para {string} e {string}',async ({page},licenca,inventti)=>{
  await aba(page,'Integração API').click();
  await mudarCheckbox(page,'Validar licença de uso',licenca==='marcada');
  await mudarCheckbox(page,'Integrar NFE API Inventti',inventti==='marcada');
  const dados=estado.get(page);dados.licenca=licenca==='marcada';dados.inventti=inventti==='marcada';
});
When('configuro agendamento manual para os dias {string} e horário {string} a {string}',async ({page},dias,inicio,fim)=>{
  await aba(page,'Agendamento').click();
  await mudarCheckbox(page,'Usar configuração de',false);
  for (const dia of dias.split(',')) {
    const botao=page.getByRole('button',{name:dia.trim(),exact:true});
    await expect(botao).toBeVisible();
    await botao.click();
  }
  await preencherVariado('Agendamento do tipo de serviço',{
    intervalo:()=>campo(page,'qt_minutos').fill(inteiroAleatorio(1,10)),
    inicio:()=>campo(page,'hr_inicio_execucao').fill(inicio),
    fim:()=>campo(page,'hr_fim_execucao').fill(fim),
  });
});
When('altero o tipo de serviço e salvo',async ({page})=>{
  await page.getByRole('button',{name:'Salvar',exact:true}).click();
  await expect(page.getByText(/Tipo de Serviço Editado com/i)).toBeVisible();
});
When('inicio o cadastro de um tipo de serviço sem descrição', async ({page})=>{
  permiteGravacao();
  await page.getByRole('button',{name:'Novo tipo de serviço'}).click();
  await campo(page,'ds_tipo_servico').fill('');
  await campo(page,'ds_procedimento').fill(nomeUnico('PROC QA'));
});
When('tento salvar o tipo de serviço sem descrição',async ({page})=>{
  habilitarExploratorios();
  await page.getByRole('button',{name:'Salvar',exact:true}).click();
});
Then('a descrição obrigatória deve ser sinalizada',async ({page})=>{
  await conferirRejeicao(page,'#ds_tipo_servico','Descrição vazia deve ser rejeitada');
  await expect(page.getByText(/Tipo de Serviço Cadastrado/i)).toHaveCount(0);
});
When('preencho e-mail inválido no novo tipo de serviço',async ({page})=>{
  permiteGravacao();habilitarExploratorios();
  await page.getByRole('button',{name:'Novo tipo de serviço'}).click();
  await campo(page,'ds_tipo_servico').fill(nomeUnico('QA TIPO EMAIL'));
  await campo(page,'ds_procedimento').fill(nomeUnico('PROC'));
  await campo(page,'email_notificacao').fill('endereco-sem-arroba');
});
When('tento salvar o tipo de serviço com e-mail inválido',async ({page})=>{
  await page.getByRole('button',{name:'Salvar',exact:true}).click();
});
Then('o e-mail inválido deve ser sinalizado',async ({page})=>{
  await conferirRejeicao(page,'#email_notificacao','E-mail malformado deve ser validado');
  await expect(page.getByText(/Tipo de Serviço Cadastrado/i)).toHaveCount(0);
});
