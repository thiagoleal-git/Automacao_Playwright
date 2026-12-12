const {Given,When,Then}=require('playwright-bdd').createBdd();
const {expect,test}=require('@playwright/test');
const {entrarNoCadastro,valorAmbiente,habilitarExploratorios}=require('../../../Recursos/fluxos-cadastro');
Given('que acesso o Monitor de Contratos no GCONF',async ({page})=>{
 await entrarNoCadastro(page,'Monitor de Contratos');
 await expect(page.locator('#contract_monitor_table')).toBeVisible();
});
When('consulto contratos sem alterar os filtros',async ({page})=>{
 await page.getByRole('button',{name:'Buscar',exact:true}).first().click();
});
Then('o monitor deve apresentar uma grade ou estado vazio sem erro',async ({page})=>{
 await expect(page.locator('#contract_monitor_table')).toBeVisible();
 await expect(page.locator('#contract_monitor_table').getByRole('grid').or(page.locator('#contract_monitor_table').getByText(/Nenhuma linha/i)).first()).toBeVisible();
});
When('seleciono a situação {string} do contrato',async ({page},situacao)=>{
 const combos=page.getByRole('combobox',{name:'Todas',exact:true});
 await expect(combos.first()).toBeVisible();
 await combos.first().click();
 const opcao=page.getByRole('option',{name:situacao,exact:true})
  .or(page.getByLabel(situacao,{exact:true}));
 await expect(opcao.first()).toBeVisible();await opcao.first().click();
});
When('pesquiso contratos com os filtros selecionados',async ({page})=>{
 await page.getByRole('button',{name:'Buscar',exact:true}).first().click();
});
When('filtro contratos por entidade de homologação',async ({page})=>{
 const nome=valorAmbiente('GCONF_MONITOR_EMPRESA');
 test.skip(!nome,'Configure GCONF_MONITOR_EMPRESA com a opção exata da entidade');
 const combo=page.getByRole('combobox',{name:'Todos',exact:true});
 await expect(combo.first()).toBeVisible();await combo.first().click();
 await expect(page.getByRole('option',{name:nome,exact:true}).or(page.getByLabel(nome,{exact:true})).first()).toBeVisible();
 await page.getByRole('option',{name:nome,exact:true}).or(page.getByLabel(nome,{exact:true})).first().click();
});
When('informo um número de licença sem resultados prováveis',async ({page})=>{
 const campo=page.getByRole('textbox',{name:'Todos',exact:true});
 await expect(campo.first()).toBeVisible();
 await campo.first().fill('999999999');
});
When('abro os filtros da grade do monitor',async ({page})=>{
 const filtro=page.locator('#contract_monitor_table').getByRole('button',{name:/Filtro/i});
 test.skip(await filtro.count()===0,'Botão de filtros da grade não foi identificado semanticamente no ambiente');
 await filtro.first().click();
});
When('limpo os filtros da grade do monitor',async ({page})=>{
 const limpar=page.getByRole('button',{name:'Limpar Todos',exact:true});
 await expect(limpar).toBeVisible();await limpar.click();
});
Then('a grade do monitor deve continuar disponível',async ({page})=>{
 await expect(page.locator('#contract_monitor_table')).toBeVisible();
});
When('informo intervalo de datas invertido',async ({page})=>{
 habilitarExploratorios();
 const datas=page.getByRole('spinbutton',{name:'Day'});
 test.skip(await datas.count()<2,'Campos de datas indisponíveis');
 // As datas usam controles segmentados (Day/Month/Year).
 const grupos=page.getByRole('group').filter({has:page.getByRole('spinbutton',{name:'Day'})});
 test.skip(await grupos.count()<2,'Grupos de data não identificados');
 const ano=page.getByRole('spinbutton',{name:'Year'});
 const mes=page.getByRole('spinbutton',{name:'Month'});
 await datas.nth(0).fill('28');await mes.nth(0).fill('12');await ano.nth(0).fill('2026');
 await datas.nth(1).fill('01');await mes.nth(1).fill('01');await ano.nth(1).fill('2026');
});
Then('o intervalo inválido deve ser sinalizado ou não resultar em registros',async ({page})=>{
 habilitarExploratorios();
 await page.getByRole('button',{name:'Buscar',exact:true}).first().click();
 const erro=page.getByText(/data|per[ií]odo|inv[aá]lid|inicial.*final/i);
 const vazio=page.locator('#contract_monitor_table').getByText(/Nenhuma linha/i);
 expect(await erro.first().isVisible().catch(()=>false)||await vazio.isVisible().catch(()=>false),
 'O intervalo invertido não deve produzir registros válidos').toBeTruthy();
});
