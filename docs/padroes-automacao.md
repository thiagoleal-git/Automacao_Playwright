# Padrões da automação web

Use o [README](../README.md) para configurar e executar a suíte. O [catálogo do GCONF](cenarios-gconf.md) descreve os casos existentes e relaciona os códigos antigos às chaves atuais.

## Da especificação à execução

- O arquivo `.feature` descreve em Gherkin o comportamento esperado. Use `Dado` para preparar o estado, `Quando` para a ação testada e `Então` para verificar o resultado.
- Um arquivo em `Steps/` implementa as frases em JavaScript, usando localizadores e verificações do Playwright. Reutilize as definições de passos da funcionalidade. Vários casos podem usar o mesmo arquivo `.steps.js`.
- Em `Recursos/` ficam rotinas reaproveitadas, como login, localizadores e a função de preenchimento em ordem variada. Mantenha ali os recursos realmente compartilhados.
- O `playwright-bdd` gera os testes a partir das features e dos passos em `.features-gen/`. O Playwright os executa no navegador. Faça as alterações na feature, nos passos ou nos recursos de origem.

Por exemplo, [LOGIN-CT01](../Automacao/GCONF/Feature/Login/ct01_acessar_gconf_com_credenciais_validas.feature) usa [login.steps.js](../Automacao/GCONF/Steps/Login/login.steps.js) para entrar com o [recurso de login](../Automacao/GCONF/Recursos/login.js) e então conferir se o menu Cadastros ficou visível.

## Como nomear e organizar um caso

| Fluxo | Pasta | Numeração |
| --- | --- | --- |
| Login | `Automacao/GCONF/Feature/Login/` | Sequência de Login. Por exemplo, `LOGIN-CT01`. |
| Cadastros | `Feature/Cadastro/{Documentos,Sistemas,Aplicativos,TiposServico,Servicos}/` | Submenus de Cadastros. Sequência `CADASTRO-CTxx`. |
| Monitor de Contratos | `Feature/MonitorContratos/` | Menu principal, separado de Cadastros. Sequência `MONITOR-CTxx`. |
| Licenças | `Feature/MonitorContratos/Licencas/` | Funcionalidade acessada pelo Monitor de Contratos. Sequência `LICENCA-CTxx`. |

1. Crie **um arquivo `.feature` por caso**. Use o número e o comportamento como nome de arquivo em minúsculas, sem acentos, separados por sublinhados. Um exemplo é `ct01_cadastrar_e_excluir_documentos.feature`.
2. Comece o título do cenário com sua chave completa. Use o código do fluxo em maiúsculas, um hífen e o CT com pelo menos dois dígitos. O título correspondente seria `Cenário: CADASTRO-CT01 - Cadastrar três documentos e excluir os dois primeiros`.
3. Para o próximo caso, consulte o fluxo no [catálogo](cenarios-gconf.md), use o próximo número disponível e adicione uma linha à tabela. Para Cadastro, verifique as três subpastas antes de escolher o número. Preserve os identificadores de casos já publicados para manter a ligação com cards, evidências e sementes.
4. Mantenha as tags de funcionalidade, como `@aplicativos` para os casos de Aplicativos. Confirme a descoberta com `npm run test:gconf -- --list` e a seleção com `--grep "CADASTRO-CT01\b"` ou a chave do caso alterado.

## Dados, preenchimento e asserções

- Prepare os dados de cada caso dentro do próprio teste. Use nomes, descrições e preços dinâmicos para campos livres. Preserve os valores exigidos pela regra em teste e respeite máscaras e faixas.
- Use [preencherCamposEmOrdemVariada](../Automacao/GCONF/Recursos/preencher-campos.js) para campos independentes. Escolha um nome estável para cada grupo. Para repetir uma falha, use a semente, a mesma chave de cenário e o mesmo grupo. O replay cobre a ordem, enquanto os dados livres permanecem dinâmicos.
- Mantenha pré-requisitos na sequência exigida pela tela. Por exemplo, quando um combo só habilita outro depois de uma seleção, trate esse vínculo como parte do fluxo e verifique a regra em um caso de teste confirmado.
- Após salvar, localize o registro pelo nome ou ID exato e confira o que ficou persistido, de preferência reabrindo o formulário. Em exclusões, limite-se aos registros criados no próprio teste e confirme o que permanece.
- Em casos de campo obrigatório, prepare os demais campos e verifique a indicação de erro no campo em teste. Prefira localizadores por papel e nome acessível, rótulo ou identificador estável. Use `expect` e as esperas automáticas do Playwright.
- Separe ações que podem falhar em etapas com nomes úteis. Para diagnosticar uma falha, o relatório deve indicar a ação ou o campo e o resultado esperado. Os nomes das evidências usam a chave completa do cenário, como `err-CADASTRO-CT07-reabrir-o-formulario-de.png`.

## Atualizar e revisar a documentação

- Atualize o [catálogo](cenarios-gconf.md) no mesmo PR que criar ou alterar a finalidade de um caso. Registre sua chave, caminho e comportamento verificado. Quando houver uma migração de nomenclatura, mantenha o código anterior como referência.
- Atualize o [README](../README.md) se mudar um comando, uma variável de ambiente ou onde a equipe encontra os resultados. Mantenha este guia alinhado aos padrões que a suíte usa.
- Liste os cenários e rode o caso isolado em homologação. Quando viável, rode a regressão do módulo. No PR, informe a revisão testada, o comando e o resultado. Diferencie geração/listagem de execução de ponta a ponta.
- Use conta de teste, credenciais por variável de ambiente ou configuração local ignorada pelo Git. Mantenha credenciais, dados reais, artefatos gerados e evidências fora dos commits. Para gravar com `npx playwright codegen --target=playwright-test`, desligue a gravação durante o login e revise o arquivo antes de compartilhar.

<sub>Documentação mantida por Thiago Abe Leal da Costa.</sub>

## Navegação, prevenção de falsos positivos e identificação de erros

- Para novos fluxos use os helpers `Recursos/navegacao.js` e `Recursos/fluxos-cadastro.js`. Não clique no primeiro ícone da linha nem descarte um formulário para liberar a tela.
- Cada CT parte de contexto/página isolados. Trate dialogs conhecidos e informativos somente; modais desconhecidos devem causar falha rastreável, sem clicar em Salvar, Descartar ou Excluir.
- Se o item do menu não aparecer, registre quais opções estavam visíveis e consulte a gravação. Não adivinhe rotas nem transforme um elemento ausente em sucesso.
- Identifique registros criados pelo CT por nome exato. Em grids virtuais, percorra a lista antes de concluir ausência. Reabra formulários para validar persistência.
- Novos casos negativos devem preencher os outros campos com dados válidos. Caso a regra de rejeição não esteja especificada, mantenha o teste como exploratório até obter evidência.

## Evidência de falha: convenção única

Para cada tentativa inesperadamente falha, o reporter renomeia screenshot e contexto para `GCONF-<Fluxo>-<CT>-T<tentativa>-<instante>-<sufixo>-<etapa>.png/.md`. O arquivo Markdown sempre será gerado, inclusive quando o browser fechar antes de permitir screenshot. O resumo da regressão lista os nomes dos artefatos.

Não considere sucesso estrutural (`--list`) uma aprovação. Não altere asserções de persistência para esconder diferenças reais entre o valor informado e o reaberto. Consulte [auditoria da regressão](auditoria-regressao-gconf-2026-12-12.md).

## Hierarquia validada pela interface

A captura do GCONF confirmou **Dashboard** e **Monitor de Contratos** no nível principal. Sob **Cadastros** aparecem **Aplicações/Documentos**, **Sistemas**, **Aplicativos**, **Tipos de Serviço** e **Serviços**. As pastas `Cadastro/MonitorContratos` e `Cadastro/Licencas` não devem ser recriadas. Use `entrarNoMenu(page, 'Monitor de Contratos')` para Monitor e Licenças; `entrarNoCadastro` somente para submenus reais. Os testes unitários de estrutura executados por `npm run test:unit` verificam esse contrato.
