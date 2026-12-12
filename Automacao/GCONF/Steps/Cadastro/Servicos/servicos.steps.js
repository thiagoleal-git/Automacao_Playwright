const { Given, When, Then }=require('playwright-bdd').createBdd();
const {expect,test}=require('@playwright/test');
const {entrarNoCadastro,permiteGravacao,habilitarExploratorios,nomeUnico,inteiroAleatorio,
  preencherVariado,mudarCheckbox,procurarEEditar,conferirRejeicao,valorAmbiente,registrarDados}=require('../../../Recursos/fluxos-cadastro');
const dadosExecucao=new WeakMap();
const c=(page,id)=>page.locator('#'+id);
const env=(nome)=>valorAmbiente(nome);
Given('que acesso o cadastro de serviços no GCONF',async ({page})=>{
 permiteGravacao();
 await entrarNoCadastro(page,'Serviços');
 await expect(page.getByRole('button',{name:'Novo serviço',exact:true})).toBeVisible();
});
When('cadastro um novo serviço com configuração de log e tempo dinâmicos',async ({page})=>{
 permiteGravacao();
 const dados={nome:nomeUnico('QA SERVICO'),controle:inteiroAleatorio(1,10),alerta:inteiroAleatorio(11,45),
  servidor:nomeUnico('QA LOG'),usuario:env('GCONF_LOG_USUARIO'),porta:env('GCONF_LOG_PORTA')};
 test.skip(!env('GCONF_SERVICO_TIPO')||!dados.usuario||!env('GCONF_LOG_SENHA')||!dados.porta,
  'Configure GCONF_SERVICO_TIPO, GCONF_LOG_USUARIO, GCONF_LOG_SENHA e GCONF_LOG_PORTA');
 dadosExecucao.set(page,dados);
 await page.getByRole('button',{name:'Novo serviço'}).click();
 await preencherVariado('Dados gerais do serviço',{
  descricao:()=>c(page,'ds_servico').fill(dados.nome),
  controle:()=>c(page,'nr_minutos_execucao_controle').fill(dados.controle),
  alerta:()=>c(page,'nr_minutos_execucao_alerta').fill(dados.alerta),
 });
 // A gravação mostra um combo "Select..." que escolhe o tipo pela lista de opções.
 const combos=page.getByRole('combobox',{name:'Select...'});
 await combos.first().fill(env('GCONF_SERVICO_TIPO').slice(0,4));
 const opcao=page.getByRole('option',{name:env('GCONF_SERVICO_TIPO'),exact:true})
  .or(page.getByLabel(env('GCONF_SERVICO_TIPO'),{exact:true}));
 await expect(opcao.first()).toBeVisible();
 await opcao.first().click();
 await preencherVariado('Configuração de log',{
  servidor:()=>c(page,'log_ds_servidor').fill(dados.servidor),
  usuario:()=>c(page,'log_ds_usuario').fill(dados.usuario),
  senha:()=>c(page,'log_ds_senha').fill(env('GCONF_LOG_SENHA')),
  porta:()=>c(page,'log_nr_porta').fill(dados.porta),
  banco:()=>c(page,'log_ds_banco_autenticacao').fill(env('GCONF_LOG_BANCO')||nomeUnico('QA AUTH')),
 });
 await mudarCheckbox(page,'Reiniciar',false);
 await mudarCheckbox(page,'Usar SSL',false);
 registrarDados('Serviço',{nome:dados.nome,controle:dados.controle,alerta:dados.alerta});
});
When('salvo o serviço cadastrado',async ({page})=>{
 await page.getByRole('button',{name:'Salvar',exact:true}).click();
 await expect(page.getByText(/Serviço Cadastrado com sucesso/i)).toBeVisible();
});
Then('o novo serviço deve estar disponível na grade',async ({page})=>{
 const d=dadosExecucao.get(page);
 const busca=page.locator('#Services_table').getByRole('textbox',{name:'Buscar'});
 await busca.fill(d.nome);
 await busca.press('Enter');
 await expect(page.getByRole('gridcell',{name:d.nome,exact:true})).toBeVisible();
});
When('reabro o serviço criado nesta execução',async ({page})=>{
 const d=dadosExecucao.get(page);
 await procurarEEditar(page,d.nome,'#ds_servico','#Services_table');
});
Then('o serviço deve manter seus dados gerais',async ({page})=>{
 const d=dadosExecucao.get(page);
 await expect(c(page,'ds_servico')).toHaveValue(d.nome);
 await expect(c(page,'nr_minutos_execucao_controle')).toHaveValue(d.controle);
 await expect(c(page,'nr_minutos_execucao_alerta')).toHaveValue(d.alerta);
});
When('alterno a opção de SSL para {string} e salvo',async ({page},estado)=>{
 await mudarCheckbox(page,'Usar SSL',estado==='marcado');
 dadosExecucao.get(page).ssl=estado==='marcado';
 await page.getByRole('button',{name:'Salvar',exact:true}).click();
 await expect(page.getByText(/Serviço Editado com sucesso/i)).toBeVisible();
});
Then('a opção SSL deve permanecer conforme a edição',async ({page})=>{
 const d=dadosExecucao.get(page);
 await procurarEEditar(page,d.nome,'#ds_servico','#Services_table');
 await expect(page.getByRole('checkbox',{name:'Usar SSL'})).toBeChecked({checked:d.ssl});
});
When('abro a inclusão de banco para o serviço',async ({page})=>{
 await page.getByRole('button',{name:'Adicionar banco de dados'}).click();
 await expect(c(page,'ds_servidor')).toBeVisible();
});
When('configuro um banco de dados de homologação com dados variados',async ({page})=>{
 permiteGravacao();
 const chaves=['GCONF_BANCO_CLIENTE','GCONF_BANCO_USUARIO','GCONF_BANCO_SENHA','GCONF_BANCO_NOME'];
 const ausentes=chaves.filter(k=>!env(k));test.skip(ausentes.length>0,'Configure '+ausentes.join(', '));
 const d=dadosExecucao.get(page);
 d.banco={servidor:nomeUnico('QA HOST'),nome:env('GCONF_BANCO_NOME'),usuario:env('GCONF_BANCO_USUARIO'),
  tabela:nomeUnico('QA LOG').replaceAll(' ','_'),porta:env('GCONF_BANCO_PORTA')||'8080'};
 const combo=page.getByRole('combobox',{name:'Select...'}).last();
 await combo.click();
 const cliente=page.getByRole('option',{name:env('GCONF_BANCO_CLIENTE'),exact:true})
  .or(page.getByLabel(env('GCONF_BANCO_CLIENTE'),{exact:true}));
 await expect(cliente.first()).toBeVisible();await cliente.first().click();
 await preencherVariado('Banco de dados',{
  servidor:()=>c(page,'ds_servidor').fill(d.banco.servidor),
  banco:()=>c(page,'ds_banco').fill(d.banco.nome),
  usuario:()=>c(page,'ds_usuario').fill(d.banco.usuario),
  senha:()=>c(page,'ds_senha').fill(env('GCONF_BANCO_SENHA')),
  porta:()=>c(page,'nr_porta').fill(d.banco.porta),
  tabela:()=>c(page,'ds_tabela_log').fill(d.banco.tabela),
  intervalo:()=>c(page,'nr_minutos_execucao').fill(inteiroAleatorio(1,10)),
 });
 await mudarCheckbox(page,'Habilitado',true);
});
When('configuro os dias de execução do banco',async ({page})=>{
 await mudarCheckbox(page,'Controlar por dia e horário',true);
 for(const dia of ['SEG','QUA','SEX']){
  const botao=page.getByRole('button',{name:dia,exact:true});
  await expect(botao).toBeVisible();await botao.click();
 }
 await preencherVariado('Horário do banco',{
  inicio:()=>c(page,'hr_inicio').fill('08:30'),
  termino:()=>c(page,'hr_termino').fill('18:30'),
 });
});
When('salvo o banco de dados do serviço',async ({page})=>{
 await page.getByRole('button',{name:'Salvar',exact:true}).last().click();
});
Then('o banco cadastrado deve aparecer vinculado ao serviço',async ({page})=>{
 const d=dadosExecucao.get(page);
 await expect(page.getByText(d.banco.tabela,{exact:false}).first()).toBeVisible();
});
When('inicio novo serviço sem descrição',async ({page})=>{
 permiteGravacao();
 await page.getByRole('button',{name:'Novo serviço'}).click();
 await c(page,'ds_servico').fill('');
});
When('tento salvar serviço sem descrição',async ({page})=>{
 habilitarExploratorios();
 await page.getByRole('button',{name:'Salvar',exact:true}).click();
});
Then('a descrição do serviço deve ser exigida',async ({page})=>{
 await conferirRejeicao(page,'#ds_servico');
 await expect(page.getByText(/Serviço Cadastrado com sucesso/i)).toHaveCount(0);
});
When('informo minutos negativos para o serviço',async ({page})=>{
 permiteGravacao();habilitarExploratorios();
 await page.getByRole('button',{name:'Novo serviço'}).click();
 await c(page,'ds_servico').fill(nomeUnico('QA MINUTOS'));
 await c(page,'nr_minutos_execucao_controle').fill('-1');
});
When('tento salvar serviço com intervalo negativo',async ({page})=>{
 await page.getByRole('button',{name:'Salvar',exact:true}).click();
});
Then('o intervalo negativo deve ser recusado',async ({page})=>{
 await conferirRejeicao(page,'#nr_minutos_execucao_controle');
 await expect(page.getByText(/Serviço Cadastrado com sucesso/i)).toHaveCount(0);
});
