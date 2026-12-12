# Análise de execução GCONF — 12/12/2026

## Base do diagnóstico

Fonte: log CMD de homologação fornecido pelo QA após atualização da branch `qa/implementa-regressao-p0-gconf`. Verificações de código foram feitas sobre o mesmo commit e as correções instrumentais foram publicadas somente na branch `qa/diagnostica-persistencia-regressao-gconf`.

## Resultados confirmados no log

| Execução | Selecionados | Aprovados | Falharam | Ignorados |
| --- | ---: | ---: | ---: | ---: |
| Regressão completa anterior (53 CTs, câmera lenta) | 53 | 25 | 4 | 24 |
| Rodada atual (Login-CT09/11/17 e Dashboard) | 7 | 5 | 0 | 2 |
| Descoberta de cenários BDD na versão atual | 60 | — | — | — |
| Testes unitários da versão atual | 13 | 13 | 0 | 0 |

Os aprovados da rodada atual foram `LOGIN-CT09`, `LOGIN-CT11`, `LOGIN-CT17`, `DASHBOARD-CT02` e `DASHBOARD-CT03`. `DASHBOARD-CT01` e `DASHBOARD-CT04` foram ignorados por falta de dados de referência do ambiente. **Não interpretar ignorado como aprovado.**

## Falhas da regressão completa anterior ainda abertas

| CT | Esperado | Observado | Interpretação que pode ser sustentada |
| --- | --- | --- | --- |
| CADASTRO-CT01 | Criar três documentos e identificar cada um na grade | O terceiro documento `NOVO DOCUMENTO 79565` não apareceu na listagem após Salvar; os anteriores chegaram à etapa de criação | Possível falha de persistência, atualização da grade ou renderização/paginação; o log não distingue qual. |
| CADASTRO-CT07 | Flag **Listar** permanece marcada no Relatório | Após reabrir, `#fl_listar` estava desmarcado | Persistência/normalização da flag divergente do valor esperado pelo CT; não remover o assert. |
| CADASTRO-CT09 | Antes da edição, as cinco flags originais persistem | Após reabrir a inclusão, **Listar** já estava desmarcada, antes de qualquer mudança das flags | Reforça o comportamento observado em CT07. Não é efeito exclusivo da etapa posterior de edição. |
| CADASTRO-CT10 | Título editado da EVEREST Store persiste | Reabriu com o título original, não com a edição | Alteração aparentemente não persistiu como esperado; exige inspecionar save/abas e contexto. |

### Ajustes implementados nesta branch

- **Documentos:** não exige que toda a listagem esteja renderizada para começar. Registra total anunciado e linhas de fato renderizadas. Após Salvar procura o registro por 12 segundos; se não aparecer, recarrega a listagem **uma vez** e repete a verificação. Caso continue ausente, mantém o CT como **falha** e informa total de registros e número de linhas renderizadas para investigar paginação/virtualização versus persistência.
- **Aplicativos — flags:** antes dos asserts, coleta todos os cinco estados reais, compara com os esperados, registra a comparação e adiciona anexo JSON no relatório. Isso permite distinguir configuração anterior ao save de dados reabertos.
- **Aplicativos — EVEREST Store:** registra título e texto esperados versus recebidos antes do assert, com anexo JSON. **Não altera a expectativa do teste**, para preservar detecção de regressão.
- **Nenhuma correção de regra de negócio** foi suposta ou publicada; os ajustes são de visibilidade, diagnóstico e tolerância controlada a uma grade desatualizada.

## Execução recomendada com trace de falha

```cmd
cd /d "%USERPROFILE%\Automacao_Playwright"
git fetch origin
git switch qa/diagnostica-persistencia-regressao-gconf
git pull --ff-only origin qa/diagnostica-persistencia-regressao-gconf
npm run test:unit
npm run test:gconf -- --list
set "GCONF_SLOW_MO=800"
set "GCONF_CAPTURAR_TRACE=SIM"
npm run test:gconf:regressao -- --grep "CADASTRO-CT01|CADASTRO-CT07|CADASTRO-CT09|CADASTRO-CT10" --headed
```

O comando roda 4 CTs individualmente, sem interrupção entre falhas. Para não gravar vídeo grande, `GCONF_GRAVAR_VIDEO` permanece desligado. O trace com falhas permite analisar ações, eventos e elementos renderizados; revise dados pessoais antes de encaminhá-lo.

## Próximas evidências necessárias

Para cada falha persistente, enviar o arquivo Markdown `GCONF-...-CT...md` e respectivo PNG/trace da mesma tentativa. Em especial: estado da grade após terceiro documento, comparação de flags do CT07/09 e estado dos dois campos da EVEREST Store ao reabrir. O relatório HTML também pode ser utilizado.

## Critérios de conclusão

Corrigir somente após identificar se a divergência vem do DOM, tempo de atualização, fluxo de gravação ou regra efetiva do GCONF. Reexecutar CT isolado, depois fluxo de Aplicativos/Documentos e somente então regressão completa. Não aprovar por ocultar flags divergentes, substituir erro por skip ou reduzir assert.
