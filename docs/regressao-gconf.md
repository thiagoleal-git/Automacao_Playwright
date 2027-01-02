# Regressão GCONF em homologação

Rodada de 01/01/2027 na branch `qa/estabiliza-regressao-gconf`. Chromium headless, um worker, sem retentativas e sem interrupção após falha. Os retestes isolados ficam fora da soma da rodada integral.

## Resultado da última rodada integral

**54 de 58 aprovados, quatro falhas, nenhum ignorado.** Duração de 479,30 segundos. O processo terminou com código 1.

| Área | Executados | Aprovados | Falhas |
| --- | ---: | ---: | --- |
| Aplicativos | 11 | 9 | CT07 e CT09 |
| Documentos, Sistemas e Serviços | 8 | 8 | — |
| Tipos de Serviço | 9 | 7 | CT14 e CT18 |
| Dashboard e Login | 5 | 5 | — |
| Menus | 6 | 6 | — |
| Monitor de Contratos | 19 | 19 | — |

Os CT14 e CT18 de Cadastro passaram em reteste separado após correções de automação. O CT14 permaneceu no menu sem abrir a tela. A seleção passou a usar o teclado e aguardar a ação de inclusão. O CT18 mostrou a integração ativa ao reabrir o formulário, mas outra sessão confirmou a desativação persistida. O teste agora recarrega a tela antes de conferir a integração e a validação de licença. A rodada integral não foi repetida após essas duas últimas correções.

As demais falhas, CT07 e CT09 de Cadastro, persistem no produto. O resultado do Monitor inclui o CT19 completo, com criação, edição, vínculo, publicação, reajuste, comissão e consulta final.

## Execução

Na raiz do projeto, com os arquivos locais de acesso e de [homologação](ciclo-contrato-gconf.md) configurados, execute em PowerShell.

```powershell
npm.cmd run test:gconf:completa -- --gravar
```

A preparação seleciona a empresa e o cliente configurados, confere o CNPJ e procura no Monitor uma licença do tipo configurado com número de contrato. O maior ID entre as linhas compatíveis exibidas serve somente para consultas. O ciclo cria outro contrato e confere licença, número e série antes de gravar. O comando gera novos registros de homologação a cada rodada.

O resumo individual fica em `test-results/resumo-gconf.md` e o relatório HTML em `playwright-report/index.html`. Esses arquivos ficam locais.

## Diagnóstico de Aplicativos

**CADASTRO-CT07 e CADASTRO-CT09 — defeito funcional reproduzido no GCONF.** No cadastro de Relatório e na edição de Aplicativo, o controle “Listar” estava habilitado e marcado antes de salvar. O GCONF confirmou sucesso. Ao reabrir, o campo estava desmarcado. No CT09 as outras quatro opções persistiram desmarcadas conforme solicitado.

A reprodução independente usou o teclado para marcar o campo, retirou o foco, conferiu o estado antes de salvar e consultou os dois registros em novas sessões do Chromium. O resultado foi o mesmo. A falha independe de `setChecked` e do estado da grade em memória. A camada interna responsável não foi determinada. No CT09, a divergência anterior à edição reprova o caso e permite verificar também a persistência após a edição. Nenhum caso foi marcado como falha esperada.

## Ciclo de contrato

O CT19 integrado passou em reteste desde a criação. Uma demonstração sem itens começou com valor zero. Após salvar a licença, a empresa ficou disponível para o vínculo do documento fiscal mantido pelo CT01 da mesma rodada. O preço entrou como adicional. A consulta do contrato pendente não trouxe linha no Reajuste. Após a publicação, o contrato ativo apareceu com base positiva.

O teste confere o valor após reabrir, a situação ativa, a seleção de uma única licença, os centavos de acréscimo, o desconto zero, o total e as datas persistidas. Na Comissão, o tipo pertence à coluna Comissionado e o participante ao Indicador. Ao recarregar, é exigida uma única linha persistida com os valores corretos. O editor da próxima linha deve estar vazio.

Durante o diagnóstico, uma execução intermediária parou no retorno ao Monitor, depois de confirmar o reajuste. A comissão dessa execução não foi comprovada. A navegação passou a usar a ação lateral identificada pelo rótulo do Monitor, evitando a ambiguidade com a aba aberta.

## Auditoria de menus e lacunas

O levantamento considera as telas expostas ao perfil de homologação. O [catálogo](cenarios-gconf.md) detalha os fluxos. A abertura de uma grade confirma acesso e estrutura. Não comprova suas ações de gravação.

| Área | Cobertura | Lacunas de negócio |
| --- | --- | --- |
| Login e Dashboard | Acesso, rejeição, pesquisa sem opção e consulta positiva por nome e ID | Recuperação de senha, lembrar acesso e expiração de sessão. O login inválido devolveu “Sessão expirada”. |
| Aplicações/Documentos e Sistemas | Cadastro, preço, exclusão seletiva e edição de executável | Duplicidade, cancelamento da exclusão e vínculos impeditivos |
| Aplicativos | Tipos, publicação, situação, opções, preços, Store, obrigatoriedade e descarte | Persistência de “Listar”, combinações adicionais, limites e duplicidade de sigla |
| Serviços e Tipos de Serviço | Persistência, SSL, filtros, integração, agenda, campos condicionais e descarte | Conexão real, integração externa e execução agendada |
| Grupos de Usuários e Usuários | MENUS-CT01 e CT02 validam abertura e colunas | Criação, mudança de grupo, permissões, exclusão e duplicidade |
| Monitor de Contratos | Consultas, quatro situações, três períodos, rascunhos, criação, edição, documento e publicação | Aditivo, bloqueio, cancelamento, FollowUp, funções Everest 4.0 e múltiplas empresas |
| Reajuste e Comissão | Acréscimo individual, persistência, indicador, percentual e parcelas | Desconto isolado, valores limites, seleção múltipla e comissões concorrentes |
| Configuração API | MENUS-CT03 e CT04 conferem cabeçalhos de Token/Entidade e Usuários e Parceiros | Edição, validação de conexão e integração com parceiros |
| Configurações | MENUS-CT05 valida a grade de regras | Faixas sobrepostas, edição e exclusão de regras |
| Faturamento | MENUS-CT06 valida a grade de contratos | Seleção, cálculo, faturamento e estorno com massa específica |

As seis verificações de menu compartilham um único esquema com exemplos. Os CT07 e CT09 de Aplicativos compartilham um sintoma, mas cobrem operações diferentes. Os quatro filtros de situação e os três de data também têm resultados esperados distintos. O antigo caso duplicado de agenda permanece consolidado no CADASTRO-CT28.
