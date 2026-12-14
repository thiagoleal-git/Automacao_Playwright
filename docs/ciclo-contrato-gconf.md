# Ciclo completo de contrato no GCONF

O `MONITOR-CONTRATOS-CT19` acompanha uma licença de homologação desde a criação até a publicação, o reajuste e a comissão. Cada execução gera número e série próprios. O relatório registra esses números e o ID recebido na confirmação de criação. As operações seguintes confirmam a identidade do registro antes de gravar.

## Massa de homologação

Use uma empresa, um cliente principal, um cliente da Comissão (que pode ser diferente), um CNPJ e um beneficiário autorizados no GCONF de homologação. Use a configuração de acesso do [README](../README.md#configurar-o-gconf) e copie [dados_ciclo_contrato.example.json](../Automacao/Config_Geral/Variaveis/dados_ciclo_contrato.example.json) para `dados_ciclo_contrato.local.json` na mesma pasta. O Git ignora o arquivo local. Ajuste os campos ao ambiente antes de habilitar o caso.

| Campo | O que preencher |
| --- | --- |
| `origemHomologacao` | Esquema, host e porta, quando houver, da URL de homologação. O teste compara essa origem com a configuração de acesso e com a página aberta antes de criar a licença. |
| `empresa`, `clientePrincipal`, `cnpj` | Opções exatas exibidas pelos seletores e CNPJ da linha de teste. |
| `licenca` | Tipo elegível ao ciclo, classificação, regime e cabeçalho da coluna de regime. Informe os rótulos precisos dos controles de data e mês, a data no formato `AAAA-MM-DD`, o mês e o dia de faturamento. |
| `reajuste` | Situação elegível, acréscimo percentual inteiro, rótulos precisos dos dois campos de data, datas em `AAAA-MM-DD` e cabeçalho da coluna que reflete o valor reajustado. Confirme com o responsável qual valor serve de base. |
| `comissao` | Configure `clienteComissao` conforme o seletor de cliente da Comissão, separadamente do `clientePrincipal` da licença; informe tipo, beneficiário, percentual inteiro e parcelas. O contrato deve ter número e série criados no cenário. |
| `comissao.ui` | Nomes acessíveis dos seletores, cabeçalhos da grade e seletores estáveis das regiões. Preencha `rotuloContrato` com o texto da opção e `identidadeCarregada` com o texto de confirmação após **Carregar Contrato**, ambos com os marcadores `{numero}` e `{serie}`. |

Os campos entre `<>` no exemplo precisam ser substituídos. A gravação registra algumas interações de data, regime, reajuste e comissão por posição. Use os rótulos e cabeçalhos da versão disponível em homologação para vincular os controles aos campos corretos. O tipo da licença e a massa escolhida precisam produzir uma base positiva na coluna de reajuste. O cenário interrompe a etapa antes de aplicar se o acréscimo não alterar o valor.

## Executar

No CMD do Windows, a partir da raiz do projeto, habilite o caso para essa execução. O teste deixa o registro sintético disponível para conferência.

```cmd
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

Na primeira execução em homologação, confirme a identificação das linhas, os nomes dos controles de data, a coluna monetária e o contrato carregado na Comissão. Etapas que gravam dados devem ser retomadas a partir do relatório e do ID registrado se houver uma falha durante a rodada.

<sub>Documentação mantida por Thiago Abe Leal da Costa.</sub>
