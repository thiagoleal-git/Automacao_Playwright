# Ciclo completo de contrato no GCONF

O `MONITOR-CONTRATOS-CT19` acompanha uma licença de homologação desde a criação até a publicação, o reajuste e a comissão. Cada execução gera número e série próprios. O relatório registra esses números e o ID recebido na confirmação de criação. As operações seguintes confirmam a identidade do registro antes de gravar.

## Massa de homologação

Use uma empresa, um cliente principal, um cliente da Comissão, um CNPJ e um beneficiário autorizados no GCONF de homologação. Use a configuração de acesso do [README](../README.md#configurar-o-gconf) e copie [dados_ciclo_contrato.example.json](../Automacao/Config_Geral/Variaveis/dados_ciclo_contrato.example.json) para `dados_ciclo_contrato.local.json` na mesma pasta. O Git ignora o arquivo local. Ajuste os campos ao ambiente antes de habilitar o caso.

| Campo | O que preencher |
| --- | --- |
| `origemHomologacao` | Esquema, host e porta, quando houver, da URL de homologação. O teste compara essa origem com a configuração de acesso e com a página aberta antes de criar a licença. |
| `empresa`, `clientePrincipal`, `cnpj` | Opções exatas exibidas pelos seletores e CNPJ da linha de teste. Para reutilizar a gravação, pegue o cliente principal da tentativa que gerou a licença e a empresa usada na consulta dessa licença. |
| `licenca` | Tipo elegível ao ciclo, classificação, regime, data no formato `AAAA-MM-DD`, mês e dia de faturamento. O modelo já traz Demonstração, classificação B, Lucro Presumido, dezembro, dia 31 e 28 usuários observados no cadastro. |
| `reajuste` | Situação elegível, acréscimo percentual inteiro, duas datas em `AAAA-MM-DD` e cabeçalho da coluna que reflete o valor reajustado. O modelo usa Pendente, a situação selecionada na gravação. |
| `comissao` | Configure `clienteComissao` com o cliente exibido na Comissão, `participante` com o beneficiário e informe tipo, percentual e parcelas. O `clientePrincipal` da licença tem seu próprio campo. |

Os campos entre `<>` no exemplo precisam ser substituídos. A gravação mostra os dias escolhidos nos calendários e os valores digitados no Reajuste, mas os rótulos das datas, a coluna monetária e o cálculo combinado de desconto e acréscimo precisam de confirmação. O CT19 confere separadamente um acréscimo sobre uma base positiva. O cenário interrompe a etapa antes de aplicar se o acréscimo não alterar o valor.

### Quando a tela precisar de um rótulo explícito

- Para a licença, `licenca.campoData`, `licenca.campoMes` e `licenca.campoRegime` permitem identificar os controles quando houver mais de uma correspondência. Use o rótulo acessível do campo ou o cabeçalho exibido na grade do CNPJ.
- Para o reajuste, informe `reajuste.campoDataInicio` e `reajuste.campoDataFim` juntos se os calendários do formulário não puderem ser identificados pelo par de controles gravado.
- Para a comissão, o bloco `comissao.ui` é opcional. Informe apenas os controles que exigirem indicação explícita na sua tela. `cliente`, `contrato`, `tipo` e `participante` são nomes acessíveis. `percentual`, `parcelas` e `beneficiario` são cabeçalhos de coluna. `grade` é o seletor estável da grade. `rotuloContrato` aceita um molde exato contendo `{numero}` e `{serie}`. Quando a grade já estiver visível antes de carregar, configure também `contratoCarregado` e `identidadeCarregada` para verificar o contrato carregado fora dos filtros.

## Diagnóstico de regras dos formulários

Antes de habilitar o ciclo, configure a origem, empresa, cliente principal (o **nome completo** exibido na sugestão de pesquisa) e CNPJ vinculado na massa local. O preenchimento de cliente pesquisa pelo texto, aguarda e seleciona uma sugestão única com o nome completo, e confere o CNPJ carregado na grade. Não basta apenas digitar o nome.

Na raiz do projeto, execute:

```cmd
node Automacao/GCONF/Recursos/CicloDeContrato/diagnostico-regras.js
```

A tela Nova Licença não expõe `role=dialog`. O localizador compartilhado usa o ancestral mais próximo que reúne os IDs de empresa, cliente, tipo e contrato e a ação Salvar; não usa classes CSS geradas. O diagnóstico também captura o estado inicial e os botões de navegação para conferir o fechamento/volta do rascunho.

O diagnóstico utiliza a mesma função de vínculo do CT19, inventaria os controles por tipo de licença, hospedagem e estado de Prime (quando habilitado), lista opções dos principais seletores e inspeciona Reajuste e Comissão. As evidências JSON são gravadas em `test-results/`, pasta ignorada pelo Git; envie o arquivo para análise antes de definir os valores e datas do ciclo. O diagnóstico não salva, publica, aplica reajuste nem registra comissão. Os estados observados são evidências da interface, e não validação completa das regras de negócio ou da persistência.

Para executar sem abrir a janela do navegador, acrescente `--headless`.

## Resultados do inventário e descoberta complementar

No inventário de 29/12/2026, os quatro tipos de licença aceitaram as duas hospedagens e Prime marcado/desmarcado no rascunho. As opções de classificação, status, mês e dia foram iguais nas 16 combinações. Os seis campos monetários estavam desabilitados e em 0,00 nos estados capturados; isso não comprova sua condição após gravação nem autoriza forçar seu preenchimento. Há três calendários no formulário atual, portanto a identificação semântica da data deve ser confirmada antes do CT19. A ausência de `required` no DOM não comprova que um campo seja opcional.

O botão Fechar está no cabeçalho, fora do corpo do formulário. A identificação de mês usa o ID `lic_cd_mes_reajuste`. A Comissão apresenta `#client` e `#contract`, com o contrato inicialmente desabilitado. O Reajuste possui `#nr_contrato`, `#bt_buscar`, `#pr_desconto`, `#pr_acrescimo` e, no estado inicial, `#bt_salvar`; a grade virtualiza colunas e precisa ser inspecionada após consultar o contrato.

Para levantar rótulos dos calendários, máscaras de rascunho, cabeçalhos não visíveis pela virtualização e o vínculo de um número de contrato conhecido nas duas telas, execute:

```cmd
node Automacao/GCONF/Recursos/CicloDeContrato/diagnostico-detalhes.js --contrato=NUMERO_CONHECIDO
```

Use um contrato de referência de homologação que já exista. A sondagem não grava o novo rascunho, não salva reajustes e não altera comissões; quando o contrato aparece inequivocamente, apenas consulta/carrega seus dados. O JSON local fica em `test-results/`.

## Diagnóstico complementar de 29/12/2026

- O contrato de referência foi encontrado apenas na Comissão pelo cliente principal, no formato série-ano-número. A grade carregada apresentou `Comissionado *`, `% Comissão`, `V. Comissão (R$)` e `Q. Parcelas *`. O indicador utiliza `#partnerIndicator`.
- A série digitada de cinco caracteres ficou vazia após perder o foco. O gerador passa a usar quatro caracteres, como no contrato observado, e exige o valor preservado antes de gravar. A aceitação de uma série nova ainda precisa ser executada.
- A data obrigatória de emissão tem rótulo externo `D. Emissão *`; o localizador usa esse rótulo em vez da posição dos calendários.
- Reajuste usa os IDs `#nr_contrato`, `#bt_buscar`, `#bt_salvar`. A situação é conferida no Monitor, pois não existe a coluna Situação na grade de Reajuste observada.
- Não foi localizada nenhuma linha do contrato de referência na consulta de Reajuste. Os cabeçalhos financeiros foram identificados, mas a base do percentual, o valor persistido e a regra de elegibilidade continuam pendentes.
- Para inspecionar uma série de quatro caracteres, emissão, linha de referência de Reajuste, e opções de Comissão sem salvar, acrescente `--pontual` ao diagnóstico complementar.

## Regras e hipóteses levantadas na sondagem pontual

| Regra/comportamento | Evidência e consequência |
| --- | --- |
| Série | 12345 foi rejeitado; 2864 e 1234 permaneceram após perder o foco. Usar quatro dígitos no perfil novo, sem afirmar que todas as séries históricas são numéricas (há séries CON e LOC na grade). |
| Data de emissão | Preenchimento segmentado de 29/12/2026 conservou dia, mês e ano. A regra de período permitido ainda depende do salvamento. |
| Seleção de reajuste | Marcada, a caixa muda de nome para Deselecionar linha. O contador global mostrou 1 marcada(s) e Salvar ficou habilitado. O timeout de desmarcação foi corrigido; não houve gravação. |
| Valores | Uma linha apresentou V. Contrato 2.395,00, V. Data Center 200,00, V. Bruto 2.595,00, desconto 100,00, acréscimo 13,89 e V. Total 2.508,89. A soma fecha; 0,58% de 2.395,00 arredonda para 13,89. A base do novo acréscimo percentual sobre V. Contrato é uma hipótese a validar por salvamento, não uma regra universal já provada. Outras linhas com base zero e valores fixos demonstram que não se pode aplicar uma fórmula única a todos os modos. |
| Comissão | O editor dentro da coluna Comissionado oferece PARCEIRO; o indicador externo #partnerIndicator oferece VMARKET. A grade tem campos distintos para percentual, valor monetário e parcelas. A gravação anterior não comprova persistência no contrato recém-criado. |

A nova execução compara separadamente valor de contrato, Data Center, bruto, acréscimo, total, percentual e datas. Se a base da licença recém-criada for zero, bloqueia a gravação do reajuste e registra a falha: não é prova de cálculo percentual. Não se deve inventar preço em campos desabilitados, nem alterar outro contrato para mascarar a falha do ciclo.

## Executar

No CMD do Windows, a partir da raiz do projeto, habilite o caso para essa execução. O teste deixa o registro sintético disponível para conferência. Para a massa de referência já configurada, o utilitário abaixo preenche somente pendências confirmadas e datas de teste (dia atual e período de 30 dias), cria backup e valida o JSON antes da execução. Outras massas precisam ser configuradas conforme as opções do ambiente.

```cmd
node Automacao/GCONF/Recursos/CicloDeContrato/preparar-massa.js
set "GCONF_CONTRATOS_E2E=1"
npm run test:gconf:regressao -- --grep "MONITOR-CONTRATOS-CT19\b" --headed
set "GCONF_CONTRATOS_E2E="
```

Com a variável desativada, o Playwright registra o caso como ignorado. Para executar na regressão geral, mantenha a variável ativa somente naquela sessão de homologação.

## O que conferir

1. A licença deve ser criada com o cadastro e o regime da massa de teste. A consulta confirma o ID recebido e o número do contrato na mesma linha **Pendente**.
2. A edição altera a quantidade de usuários. Ao reabrir, o teste confere a quantidade gravada e a identidade do registro.
3. Com situação elegível **Pendente**, o reajuste vem antes da publicação. Com **Ativo**, vem depois. A publicação confere que a licença criada aparece como **Ativo**. O reajuste compara o valor da mesma linha antes e depois do acréscimo, com arredondamento ao centavo.
4. A Comissão carrega o contrato ativo da mesma execução, grava percentual e parcelas para o beneficiário de teste e recarrega para conferir a linha persistida.
5. A verificação final retorna ao Monitor e localiza a licença ativa criada no caso.

Na primeira execução em homologação, confirme a identificação das linhas, a coluna monetária e o contrato carregado na Comissão. Se ocorrer uma falha depois de gravar, use o relatório e o ID registrado para consultar o estado da licença.

<sub>Documentação mantida por Thiago Abe Leal da Costa.</sub>



## Retomada após criação confirmada

Em 29/12/2026 a execução de homologação confirmou a criação da licença. A consulta seguinte falhou no nome acessível do filtro de situação. O contexto da retomada mostrou que o rótulo real do campo Todos é Nº Contrato e a consulta pelo ID retornou zero registros. A consulta do ciclo usa o número de contrato e confirma as colunas Licença, Contrato, Série e Situação na mesma linha. A retomada seguinte confirmou a pesquisa e a edição persistida ao reabrir. A falha aconteceu somente no fechamento, por haver um segundo botão Fechar na notificação de sucesso. O localizador foi limitado ao cabeçalho da tela, excluindo alertas. A edição também confere série e vínculo da massa antes de gravar. Os casos dedicados de filtros de situação permanecem na regressão.

Se a execução falhar **antes da primeira edição**, selecione `apos-criacao`. Se a edição já tiver sido gravada e o reajuste ainda não tiver sido executado, selecione `apos-edicao`: a retomada reabre a licença, confirma a quantidade editada e fecha sem salvar novamente. Use os três identificadores do log da execução e preserve a massa original. Ambos os pontos exigem situação Pendente; a quantidade esperada depende da etapa. A execução isolada não conta como aprovação integral do CT19 e não acrescenta cenário à regressão.

```cmd
set "GCONF_CONTRATOS_E2E=1"
set "GCONF_CT19_RETOMADA=ID:NUMERO:SERIE"
set "GCONF_CT19_RETOMADA_ETAPA=apos-criacao"
npx playwright test --config playwright.retomada-ct19.config.js
```

Para uma edição já confirmada, troque a etapa por `apos-edicao` antes de executar. Se houver nova falha, especialmente após reajustar ou publicar, não repita a retomada automaticamente. Confira as evidências para definir o próximo ponto seguro.


A execução seguinte voltou a retornar zero correspondências antes de editar ou reajustar. O filtro obrigatório Empresa agora é selecionado conforme a massa original, e o número é confirmado após sair do campo e após Buscar. Se a linha não for encontrada, a consulta é repetida uma única vez, sem gravação, com diagnóstico dos identificadores e da situação das linhas renderizadas. A identificação exata permanece obrigatória. A causa da intermitência ainda precisa ser confirmada em homologação.
