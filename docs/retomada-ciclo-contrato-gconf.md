# Retomada do Codex — ciclo positivo GCONFIG (MONITOR-CT32)

## Histórico e objetivo

O Codex havia publicado `MONITOR-CONTRATOS-CT19` no commit `350b687` da branch
`qa/estabiliza-regressao-gconf`. As alterações posteriores exibidas no histórico
do usuário não estavam nesse commit, portanto foram reconstruídas a partir da
gravação e da versão publicada. O ciclo foi integrado como `MONITOR-CT32`
na estrutura atual, que já separa **Positivos** e **Negativos**, sem excluir cenários.

## Fluxo principal

1. Abre `Monitor de Contratos → Nova licença`.
2. Seleciona empresa e cliente principal, Demonstração, hospedagem Data center ACOM,
   classificação B, Prime, Homologado, mês Dezembro, dia 31 e Lucro Presumido
   na linha do CNPJ configurado. As datas e os cabeçalhos permanecem configuráveis
   quando a gravação não revelou identificadores inequívocos.
3. Gera número e série por execução; confirma mensagem de criação e captura o
   **ID da licença**.
4. Pesquisa **ID e número** na mesma linha Pendente; reabre a licença e altera
   a quantidade de usuários; reabre para conferir a persistência.
5. Reajusta a licença pelo número e ID, situação elegível, datas e percentual.
   A operação é protegida para uma única linha e só é aprovada após confirmação
   e comparação do valor na mesma linha. Se o contrato não tiver base monetária,
   o caso interrompe a etapa em vez de afirmar um reajuste financeiro inexistente.
6. Publica a licença pela ação da própria linha e exige Pendente → Ativo.
   A ordem publicação/reajuste depende da situação efetivamente elegível.
7. Entra em Comissão de Contrato, usa o **cliente da Comissão** (que pode ser
   diferente do cliente principal da licença), mas exige que o **contrato**
   contenha número e série **gerados neste teste**. Não reutiliza o contrato
   `-2022-1234` observado na gravação.
8. Salva a comissão, confere a mensagem de sucesso, recarrega o contrato,
   verifica percentual, parcelas e beneficiário e retorna ao Monitor.

## Massa de homologação

Use `Automacao/Config_Geral/Variaveis/dados_ciclo_contrato.example.json` como
modelo para criar **localmente** `dados_ciclo_contrato.local.json`. O exemplo
já inclui opções de teste gravadas como Demonstração, classificação B,
Lucro Presumido, Dezembro, dia 31, PARCEIRO, VMARKET, 10% e 2 parcelas.

**Não são conhecidos com segurança no Codegen:** cabeçalho exato da coluna
Regime, rótulos de alguns controles de data e mês, coluna monetária de
Reajuste, nomes acessíveis dos seletores de Comissão e o texto exibido
depois de `Carregar Contrato` com o número e a série gerados.
Preencha esses rótulos com dados da interface; não copie `-2022-1234`
para o ciclo. O CNPJ da linha também deve ser confirmado na massa local.

O exemplo contém campos `<...>`; eles são intencionalmente bloqueantes.
A pré-validação lista quais faltam e **não envia requisições**.

## Pré-validação (sem escrita)

```cmd
npm run test:gconf:monitor:ciclo:preflight
npm run test:unit
```

## Execução funcional autorizada (CRIA E ALTERA DADOS)

Execute **apenas na homologação** depois que a pré-validação estiver aprovada
e depois de conferir os rótulos no navegador:

```cmd
set "GCONF_CONTRATOS_E2E=1"
set "GCONF_PERMITIR_GRAVACAO_NOVOS=SIM"
set "GCONF_PERMITIR_GRAVACAO_LICENCA=SIM"
npm run test:gconf:monitor:ciclo
set "GCONF_CONTRATOS_E2E="
set "GCONF_PERMITIR_GRAVACAO_NOVOS="
set "GCONF_PERMITIR_GRAVACAO_LICENCA="
```

Não execute simultaneamente com outra regressão que utilize o mesmo ambiente
e massa. Uma falha após criar a licença pode deixar registro e parte das
operações persistidos. **Não repita a etapa de reajuste ou comissão sem conferir
o ID capturado no relatório**. O CT32 não possui rollback automático.

## Status

Código integrado e verificações unitárias preparadas. **Não há comprovação
de execução bem-sucedida no navegador**. A cobertura integral de campos
depende de inventário da interface e das regras condicionais, não apenas
de selectors do Codegen.
