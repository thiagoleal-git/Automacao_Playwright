const {Given,When,Then}=require('playwright-bdd').createBdd();
const {expect,test}=require('@playwright/test');
const {entrarNoMenu,valorAmbiente,registrarDados}=require('../../Recursos/fluxos-cadastro');
const estado=new WeakMap();
Given('que estou no Dashboard do GCONF',async ({page})=>{
 await entrarNoMenu(page,'Dashboard');
 await expect(page.getByRole('combobox',{name:'Pesquisar licença'})).toBeVisible();
});
When('pesquiso uma licença com o termo de homologação',async ({page})=>{
 const termo=valorAmbiente('GCONF_DASHBOARD_PESQUISA');
 test.skip(!termo,'Configure GCONF_DASHBOARD_PESQUISA com entidade de homologação conhecida');
 estado.set(page,termo);
 await page.getByRole('combobox',{name:'Pesquisar licença'}).fill(termo);
});
Then('a pesquisa deve apresentar uma opção correspondente ao termo',async ({page})=>{
 const termo=estado.get(page);
 const opcoes=page.getByRole('option');
 await expect(opcoes.first()).toBeVisible();
 const textos=await opcoes.allTextContents();
 expect(textos.some(t=>t.toLocaleLowerCase('pt-BR').includes(termo.toLocaleLowerCase('pt-BR')))).toBeTruthy();
});
When('seleciono a primeira licença encontrada',async ({page})=>{
 const opcao=page.getByRole('option').first();
 await expect(opcao).toBeVisible();
 await opcao.click();
});
Then('a visualização deve apresentar dados da licença',async ({page})=>{
 await expect(page.getByText('Status da licença',{exact:false}).first()).toBeVisible();
 await expect(page.getByText('Nº de usuários',{exact:false}).first()).toBeVisible();
 await expect(page.getByText('Empresas da licença',{exact:false}).first()).toBeVisible();
});
When('pesquiso uma licença inexistente com identificador aleatório',async ({page})=>{
 const termo='QA_INEXISTENTE_'+require('node:crypto').randomBytes(10).toString('hex');
 estado.set(page,termo);
 await page.getByRole('combobox',{name:'Pesquisar licença'}).fill(termo);
 registrarDados('Pesquisa sem resultados',{termo});
});
Then('não deve aparecer uma licença com o identificador inexistente',async ({page})=>{
 const termo=estado.get(page);
 const pesquisa = page.getByRole('combobox', { name: 'Pesquisar licença' });
 await expect(pesquisa).toHaveValue(termo);

 // A ausência de options ANTES de receber o resultado é um falso positivo.
 // Exige o estado definitivo sem resultados do componente Autocomplete MUI.
 const semResultados = page.locator('.MuiAutocomplete-noOptions').filter({ visible: true });
 await expect(semResultados,
   'A busca precisa informar explicitamente que não encontrou a licença').toBeVisible({ timeout: 12000 });
 await expect(page.getByRole('option').filter({ hasText: termo })).toHaveCount(0);
});
When('limpo a pesquisa de licenças',async ({page})=>{
 await page.getByRole('combobox',{name:'Pesquisar licença'}).fill('');
});
Then('o campo de pesquisa deve permanecer acessível e vazio',async ({page})=>{
 await expect(page.getByRole('combobox',{name:'Pesquisar licença'})).toHaveValue('');
});


When('seleciono uma licença com identificação exata de referência', async ({page}) => {
 const referencia = valorAmbiente('GCONF_DASHBOARD_LICENCA_EXATA');
 test.skip(!referencia,
   'Configure GCONF_DASHBOARD_LICENCA_EXATA com o texto exato de uma opção da homologação.');
 const pesquisa = page.getByRole('combobox', { name: 'Pesquisar licença' });
 await pesquisa.fill(referencia);
 const lista = page.getByRole('listbox').filter({ visible: true });
 const opcao = lista.getByRole('option', { name: referencia, exact: true });
 await expect(opcao, 'A referência deve identificar exatamente uma licença')
   .toHaveCount(1, { timeout: 12000 });
 await opcao.click();
 estado.set(page, referencia);
});

Then('a licença exata selecionada deve apresentar seus detalhes',async ({page})=>{
 const referencia = estado.get(page);
 await expect(page.getByRole('combobox', { name: 'Pesquisar licença' }))
   .toHaveValue(referencia);
 for (const titulo of ['Status da licença', 'Nº de usuários', 'Empresas da licença']) {
   await expect(page.getByText(titulo, { exact: false }).first(),
     'Os detalhes devem incluir ' + titulo).toBeVisible();
 }
});