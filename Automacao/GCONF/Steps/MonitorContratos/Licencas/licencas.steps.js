const {Given,When,Then}=require('playwright-bdd').createBdd();
const {expect,test}=require('@playwright/test');
const {entrarNoMenu,permiteLicenca,habilitarExploratorios,
  valorAmbiente,inteiroAleatorio,preencherVariado,conferirRejeicao,registrarDados}=require('../../../Recursos/fluxos-cadastro');
const estado=new WeakMap();
const c=(p,id)=>p.locator('#'+id);
async function escolher(page,id,nome){
 await c(page,id).click();
 const op=page.getByRole('option',{name:nome,exact:true}).or(page.getByLabel(nome,{exact:true}));
 await expect(op.first()).toBeVisible();await op.first().click();
}
// A navegação não grava licenças: pesquisas podem ser executadas em modo leitura.
Given('que acesso a gestão de licenças pelo Monitor de Contratos',async ({page})=>{
 await entrarNoMenu(page,'Monitor de Contratos');
 await expect(page.getByRole('button',{name:'Nova licença'})).toBeVisible();
});
// Apenas abre o formulário. A permissão de gravação é checada no ato de Salvar.
When('inicio uma nova licença de homologação',async ({page})=>{
 await page.getByRole('button',{name:'Nova licença'}).click();
 await expect(c(page,'lic_at_tipo_licenca')).toBeVisible();
});
When('preencho os dados obrigatórios da licença de maneira variável',async ({page})=>{
 permiteLicenca();
 const cliente=valorAmbiente('GCONF_LICENCA_CLIENTE');
 const empresa=valorAmbiente('GCONF_LICENCA_EMPRESA');
 test.skip(!cliente||!empresa,'Configure GCONF_LICENCA_CLIENTE e GCONF_LICENCA_EMPRESA; confirmar com o time antes de criar contratos');
 const d={contrato:inteiroAleatorio(100000,999999),serie:inteiroAleatorio(10,90),
 usuarios:inteiroAleatorio(1,30)};
 estado.set(page,d);
 await preencherVariado('Licença - campos livres',{
  usuarios:()=>c(page,'lic_nr_usuarios').fill(d.usuarios),
  contrato:()=>c(page,'lic_nr_contrato').fill(d.contrato),
  serie:()=>c(page,'lic_cd_serie').fill(d.serie),
 });
 await escolher(page,'lic_at_tipo_licenca','Locação');
 await escolher(page,'lic_at_tipo_hospedagem','Data center ACOM');
 await escolher(page,'lic_cd_cliente',cliente);
 // Não tenta escolher a empresa sem um controle inequívoco.
 registrarDados('Licença preparada',{contrato:d.contrato,serie:d.serie,usuarios:d.usuarios,empresa});
});
When('seleciono a situação da licença {string}',async ({page},situacao)=>{
 await escolher(page,'lic_at_status_licenca',situacao);
});
When('seleciono o segmento {string} da licença',async ({page},segmento)=>{
 await escolher(page,'lic_at_segmento',segmento);
});
When('tento salvar uma licença sem número de usuários',async ({page})=>{
 habilitarExploratorios();
 permiteLicenca();
 await c(page,'lic_nr_usuarios').fill('');
 await page.getByRole('button',{name:'Salvar',exact:true}).click();
});
Then('o número de usuários obrigatório deve ser sinalizado',async ({page})=>{
 await conferirRejeicao(page,'#lic_nr_usuarios');
 await expect(page.getByText(/Licença nº.*criada/i)).toHaveCount(0);
});
When('tento salvar uma licença sem número de contrato',async ({page})=>{
 habilitarExploratorios();
 permiteLicenca();
 await c(page,'lic_nr_usuarios').fill(inteiroAleatorio(1,30));
 await c(page,'lic_nr_contrato').fill('');
 await page.getByRole('button',{name:'Salvar',exact:true}).click();
});
Then('o número de contrato obrigatório deve ser sinalizado',async ({page})=>{
 await conferirRejeicao(page,'#lic_nr_contrato');
 await expect(page.getByText(/Licença nº.*criada/i)).toHaveCount(0);
});
When('tento salvar licença com quantidade negativa de usuários',async ({page})=>{
 habilitarExploratorios();
 permiteLicenca();
 await c(page,'lic_nr_usuarios').fill('-1');
 await page.getByRole('button',{name:'Salvar',exact:true}).click();
});
Then('a quantidade negativa de usuários deve ser rejeitada',async ({page})=>{
 await conferirRejeicao(page,'#lic_nr_usuarios');
 await expect(page.getByText(/Licença nº.*criada/i)).toHaveCount(0);
});
When('abro a pesquisa de empresa para incluir na licença',async ({page})=>{
 await page.getByRole('button',{name:'Incluir Empresa'}).click();
 await expect(page.getByRole('textbox',{name:'Digite pelo menos 3 caracteres'})).toBeVisible();
});
When('pesquiso empresa com texto inexistente',async ({page})=>{
 const termo='QA'+require('node:crypto').randomBytes(12).toString('hex');
 const campo=page.getByRole('textbox',{name:'Digite pelo menos 3 caracteres'});
 await campo.fill(termo);
 await page.getByRole('button',{name:'Filtrar'}).first().click();
});
Then('a pesquisa de empresas deve informar ausência de registros',async ({page})=>{
 await expect(page.locator('#empresa_resultados_table').getByText('Nenhuma linha')).toBeVisible();
});
When('pesquiso empresa com menos de três caracteres',async ({page})=>{
 habilitarExploratorios();
 const campo=page.getByRole('textbox',{name:'Digite pelo menos 3 caracteres'});
 await campo.fill('a');
 const botao=page.getByRole('button',{name:'Filtrar'}).first();
 if(await botao.isEnabled())await botao.click();
});
Then('nenhuma empresa não correspondente deve ser incluída automaticamente',async ({page})=>{
 await expect(page.getByRole('textbox',{name:'Digite pelo menos 3 caracteres'})).toHaveValue('a');
 await expect(page.getByText(/Licença nº.*criada/i)).toHaveCount(0);
});
When('fecho a pesquisa de empresas sem selecionar registros',async ({page})=>{
 await page.getByRole('button',{name:'Fechar',exact:true}).click();
});
Then('o cadastro de licença deve continuar aberto',async ({page})=>{
 await expect(c(page,'lic_at_tipo_licenca')).toBeVisible();
});
