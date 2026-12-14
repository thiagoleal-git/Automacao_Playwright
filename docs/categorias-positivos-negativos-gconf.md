# Categorias de teste GCONF — Positivos e Negativos

[Ver os 37 casos positivos](casos-positivos-gconf.md) · [Ver os 40 casos negativos](casos-negativos-gconf.md)

## Positivos (37 cenários)

Caminhos válidos que precisam terminar com evidência funcional. São **22 cadastros**
(`@cadastro-positivo`) e **15 consultas/autenticações/navegações** (`@consulta-positiva`).
Os testes de consulta **não criam registros**, pois não representam um cadastro.

O caminho feliz usa **ordem de preenchimento estável**, mesmo que os nomes, preços e identificadores válidos sejam novos a cada execução. Só os testes negativos/exploratórios variam a ordem das ações por semente rastreável. Dados aleatórios **válidos e únicos** em um cadastro positivo não caracterizam teste negativo.

Nos cadastros, a meta obrigatória é gerar um registro diferente a cada execução,
preencher **todos os campos aplicáveis e habilitados**, respeitando regras condicionais,
clicar **Salvar**, verificar **mensagem de sucesso específica** e conferir persistência
na grade/reabertura. Campos calculados, bloqueados e somente leitura são conferidos,
não alterados. **A etiqueta positiva não equivale a aprovação**: a mensagem, a
cobertura integral e a persistência precisam constar em evidências da execução.
As implementações legadas que ainda não comprovam todas essas verificações precisam
ser ampliadas; não afirmar cobertura completa somente por estarem categorizadas.

## Negativos (40 cenários)

Erros de preenchimento, entradas inválidas, bloqueio de ações, pesquisa inexistente,
validação de rejeições e cenários `@exploratorio` de alternância, dados aleatórios
e inventários sem salvamento. Um teste negativo **pode passar** quando a aplicação
bloqueia corretamente uma ação inválida. Os cenários de auditoria `MONITOR-CT27`
a `MONITOR-CT30` são diagnósticos exploratórios, e não defeitos comprovados.

## Comandos CMD

```cmd
npm run test:gconf:positivos
npm run test:gconf:positivos:cadastro
npm run test:gconf:positivos:consulta
npm run test:gconf:negativos
npm run test:unit
```

Relatórios separados, sem sobrescrever a execução da outra categoria:

- `test-results/Positivos/resumo.md` e `test-results/Positivos/html/`
- `test-results/Positivos/Cadastros/resumo.md`
- `test-results/Positivos/Consultas/resumo.md`
- `test-results/Negativos/resumo.md` e `test-results/Negativos/html/`

As categorias preservam a estrutura de pastas por funcionalidade. A organização
é feita por etiquetas Gherkin e comandos, não por duplicação de arquivos.

## Segurança e pendências funcionais

A gravação de licenças permanece protegida por `GCONF_PERMITIR_GRAVACAO_NOVOS=SIM`
e `GCONF_PERMITIR_GRAVACAO_LICENCA=SIM`; nunca criar uma licença em ambiente
incerto. O Monitor de Contratos **ainda não possui teste de criação de licença
comprovadamente completo**: a gravação revelou obrigação de informar regime do
CNPJ, e a regra de campos condicionais Prime/hospedagem ainda exige execução
da auditoria corrigida no frontend. Nenhuma dessas verificações deve ser
considerada aprovada sem execução real.

Nos demais cadastros, os dados exclusivos são gerados por execução e as
confirmações já são verificadas em rotinas de Tipos de Serviço e Serviços;
o cadastro de Aplicativos será reforçado com validação explícita da mensagem.
O objetivo de preenchimento integral depende de comparar o inventário
real de cada tela com seus passos; campos obrigatórios não podem ser assumidos
com base apenas no nome de uma coluna SQL.

## Mapeamento da Nova licença para preenchimento integral

O `MONITOR-CT31` registra campos de todas as abas **Cadastro / Plugins / Everest 4.0 / FollowUp**, estados em Prime N e S, e cabeçalhos de grade como Regime e % Rateio. Também abre a pesquisa **Incluir Empresa** sem confirmar vínculo ou salvar. Execute `npm run test:gconf:monitor:mapa-abas` e analise `test-results/auditoria-abas-MONITOR-CT31.json` antes de criar cenários positivos de licença.

## MONITOR-CT32 — ciclo completo positivo

O CT32 foi retomado da implementação do Codex e integrado à estrutura atual. Requer massa de homologação, autorização de escrita e identificação dinâmica de contrato nas três telas. Não há execução funcional concluída; veja [Retomada do CT32](retomada-ciclo-contrato-gconf.md). Os CTs exploratórios CT27–CT31 permanecem negativos.
