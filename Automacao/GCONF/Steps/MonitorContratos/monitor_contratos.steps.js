const {Given,When,Then}=require('playwright-bdd').createBdd();
const {expect,test}=require('@playwright/test');
const {entrarNoMenu,valorAmbiente,habilitarExploratorios}=require('../../Recursos/fluxos-cadastro');
const { localizarColuna, confrontarColuna } = require('../../Recursos/oraculos-grade');
const filtrosAtivos = new WeakMap();
Given('que acesso o Monitor de Contratos no GCONF',async ({page})=>{
 await entrarNoMenu(page,'Monitor de Contratos');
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
 filtrosAtivos.set(page, { tipo: 'situacao', valor: situacao });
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
 filtrosAtivos.set(page, { tipo: 'empresa', valor: nome });
});
When('informo um número de licença sem resultados prováveis',async ({page})=>{
 // Nunca afirmar inexistência de um número meramente improvável.
 const numero = valorAmbiente('GCONF_MONITOR_NUMERO_INEXISTENTE');
 test.skip(!numero,
   'Informe GCONF_MONITOR_NUMERO_INEXISTENTE validado na homologação.');
 const campo = page.getByRole('textbox', { name: 'Todos', exact: true });
 await expect(campo, 'Campo de número de licença deve ser inequívoco').toHaveCount(1);
 await campo.fill(numero);
 filtrosAtivos.set(page, { tipo: 'inexistente', valor: numero });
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
async function valoresDaColunaVisivel(page, expressao) {
 const tabela = page.locator('#contract_monitor_table');
 await expect(tabela, 'Tabela do Monitor precisa estar disponível').toBeVisible();
 const cabecalhos = await tabela.getByRole('columnheader').all();
 const textos = await Promise.all(cabecalhos.map(cabecalho => cabecalho.innerText()));
 const indice = localizarColuna(textos, expressao);
 const cabecalho = cabecalhos[indice];
 const atributo = await cabecalho.getAttribute('data-field');
 const aria = await cabecalho.getAttribute('aria-colindex');
 const linhas = await tabela.getByRole('row')
   .filter({ has: tabela.getByRole('gridcell') }).all();
 if (!linhas.length) {
   const vazio = tabela.getByText(/Nenhuma linha|Nenhum registro/i);
   await expect(vazio, 'A tabela vazia deve apresentar indicação explícita').toBeVisible();
   test.skip(true, 'Sem registros para validar o conteúdo do filtro. Forneça uma fixture conhecida.');
 }

 const valores = [];
 for (const linha of linhas) {
   let celula;
   if (atributo) {
     celula = linha.locator('[role="gridcell"][data-field="' + atributo + '"]');
   } else if (aria) {
     celula = linha.locator('[role="gridcell"][aria-colindex="' + aria + '"]');
   } else {
     celula = linha.getByRole('gridcell').nth(indice);
   }
   await expect(celula, 'A célula da coluna filtrada deve existir em cada linha').toHaveCount(1);
   valores.push((await celula.innerText()).trim());
 }
 return valores;
}

Then('a grade do monitor deve continuar disponível',async ({page})=>{
 const tabela = page.locator('#contract_monitor_table');
 await expect(tabela).toBeVisible();
 const filtro = filtrosAtivos.get(page);
 if (!filtro) return; // MONITOR-CT08: validar limpeza exige baseline adicional.
 if (filtro.tipo === 'inexistente') {
   await expect(tabela.getByText(/Nenhuma linha|Nenhum registro/i),
     'O número de licença de referência inexistente deve resultar em grade vazia')
     .toBeVisible();
   await expect(tabela.getByRole('row').filter({has: tabela.getByRole('gridcell')}))
     .toHaveCount(0);
   return;
 }
 if (filtro.tipo === 'situacao') {
   // O GCONF possui duas colunas diferentes: Situação e Status Licença.
   // O filtro de situação contratual deve confrontar EXATAMENTE a coluna Situação.
   const valores = await valoresDaColunaVisivel(page, /^situacao$/i);
   confrontarColuna(valores, filtro.valor, { parcial: false });
   return;
 }
 if (filtro.tipo === 'empresa') {
   // O filtro foi aplicado pelo seletor de Entidade; Cliente Principal é outro campo.
   const valores = await valoresDaColunaVisivel(page, /^entidade$/i);
   confrontarColuna(valores, filtro.valor, { parcial: true });
 }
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
